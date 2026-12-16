-- Ankademia AI Phase 1.1: scalable project full-text retrieval
-- Adds a GIN-backed tsvector and a project-scoped ranked RPC.
-- RLS remains authoritative; this function is SECURITY INVOKER.

alter table public.document_chunks
  add column if not exists fts tsvector
  generated always as (to_tsvector('english', coalesce(text_content, ''))) stored;

create index if not exists document_chunks_fts_idx
  on public.document_chunks using gin (fts);

create or replace function public.search_project_chunks(
  p_project_id uuid,
  p_search_text text,
  p_limit integer default 30
)
returns table (
  chunk_id bigint,
  document_id uuid,
  source_name text,
  passage text,
  locator jsonb,
  doi text,
  source_url text,
  rank real
)
language sql
stable
security invoker
set search_path = ''
as $$
  with query as (
    select websearch_to_tsquery('english', nullif(trim(p_search_text), '')) as q
  )
  select
    dc.id as chunk_id,
    dc.document_id,
    coalesce(d.title, d.original_name) as source_name,
    dc.text_content as passage,
    dc.locator,
    d.doi,
    d.source_url,
    ts_rank_cd(dc.fts, query.q) as rank
  from public.document_chunks dc
  join public.documents d on d.id = dc.document_id
  cross join query
  where d.project_id = p_project_id
    and public.is_project_member(p_project_id)
    and query.q is not null
    and dc.fts @@ query.q
  order by rank desc, dc.id
  limit least(greatest(coalesce(p_limit, 30), 1), 50);
$$;

revoke all on function public.search_project_chunks(uuid, text, integer) from public;
grant execute on function public.search_project_chunks(uuid, text, integer) to authenticated;
