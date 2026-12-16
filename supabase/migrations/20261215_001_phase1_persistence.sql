-- Ankademia AI Phase 1: auth, projects, private storage, and RLS
-- Target: Supabase/Postgres. Review in a staging project before production.

create extension if not exists vector;
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  headline text,
  institution text,
  role text,
  research_interests text[] not null default '{}',
  skills text[] not null default '{}',
  collaboration_visibility text not null default 'private'
    check (collaboration_visibility in ('private','invite_only','verified_faculty','mutual','institution','global')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  title text not null check (char_length(title) between 3 and 180),
  description text,
  project_type text not null default 'research',
  status text not null default 'active' check (status in ('active','archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.project_members (
  project_id uuid not null references public.projects(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role text not null default 'member' check (role in ('owner','admin','member','viewer')),
  created_at timestamptz not null default now(),
  primary key(project_id,user_id)
);

create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  uploaded_by uuid references public.profiles(id) on delete set null,
  storage_path text,
  original_name text not null,
  mime_type text,
  size_bytes bigint check (size_bytes is null or size_bytes >= 0),
  sha256 text,
  parse_status text not null default 'queued'
    check (parse_status in ('queued','processing','ready','failed','metadata_only')),
  source_type text not null default 'upload'
    check (source_type in ('upload','paper','url','note','dataset','code')),
  title text,
  doi text,
  source_url text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.document_chunks (
  id bigserial primary key,
  document_id uuid not null references public.documents(id) on delete cascade,
  chunk_index integer not null check (chunk_index >= 0),
  text_content text not null,
  locator jsonb not null default '{}'::jsonb,
  embedding vector(1536),
  created_at timestamptz not null default now(),
  unique(document_id,chunk_index)
);

create table if not exists public.research_notes (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  author_id uuid references public.profiles(id) on delete set null,
  title text,
  body text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.evidence_claims (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  claim_text text not null,
  verification_status text not null default 'unverified'
    check (verification_status in ('unverified','supported','partially_supported','unsupported','conflicting')),
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.evidence_links (
  claim_id uuid not null references public.evidence_claims(id) on delete cascade,
  chunk_id bigint not null references public.document_chunks(id) on delete cascade,
  support_type text not null default 'supports'
    check (support_type in ('supports','contradicts','context')),
  confidence numeric check (confidence is null or (confidence >= 0 and confidence <= 1)),
  created_at timestamptz not null default now(),
  primary key(claim_id,chunk_id)
);

create table if not exists public.opportunities (
  id uuid primary key default gen_random_uuid(),
  source_url text unique,
  title text not null,
  organization text,
  country text,
  opportunity_type text,
  deadline timestamptz,
  funding_text text,
  description text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.saved_opportunities (
  user_id uuid not null references public.profiles(id) on delete cascade,
  opportunity_id uuid not null references public.opportunities(id) on delete cascade,
  status text not null default 'saved',
  notes text,
  created_at timestamptz not null default now(),
  primary key(user_id,opportunity_id)
);

create index if not exists projects_owner_idx on public.projects(owner_id);
create index if not exists project_members_user_idx on public.project_members(user_id);
create index if not exists documents_project_idx on public.documents(project_id);
create index if not exists documents_uploaded_by_idx on public.documents(uploaded_by);
create index if not exists document_chunks_document_idx on public.document_chunks(document_id);
create index if not exists research_notes_project_idx on public.research_notes(project_id);
create index if not exists evidence_claims_project_idx on public.evidence_claims(project_id);
create index if not exists saved_opportunities_user_idx on public.saved_opportunities(user_id);

-- Create a profile row from the Auth user. Keep this function simple because failures can block signup.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles(id, display_name)
  values (new.id, nullif(new.raw_user_meta_data ->> 'display_name', ''))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

-- Security-definer helpers avoid recursive project_members RLS checks.
create or replace function public.is_project_owner(p_project_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.projects p
    where p.id = p_project_id and p.owner_id = (select auth.uid())
  );
$$;

create or replace function public.is_project_member(p_project_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.projects p
    where p.id = p_project_id and p.owner_id = (select auth.uid())
  ) or exists (
    select 1 from public.project_members pm
    where pm.project_id = p_project_id and pm.user_id = (select auth.uid())
  );
$$;

revoke all on function public.is_project_owner(uuid) from public;
revoke all on function public.is_project_member(uuid) from public;
grant execute on function public.is_project_owner(uuid) to authenticated;
grant execute on function public.is_project_member(uuid) to authenticated;

-- RLS
alter table public.profiles enable row level security;
alter table public.projects enable row level security;
alter table public.project_members enable row level security;
alter table public.documents enable row level security;
alter table public.document_chunks enable row level security;
alter table public.research_notes enable row level security;
alter table public.evidence_claims enable row level security;
alter table public.evidence_links enable row level security;
alter table public.opportunities enable row level security;
alter table public.saved_opportunities enable row level security;

-- Keep grants explicit.
revoke all on table public.profiles, public.projects, public.project_members, public.documents,
  public.document_chunks, public.research_notes, public.evidence_claims, public.evidence_links,
  public.opportunities, public.saved_opportunities from anon, authenticated;

grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on public.projects to authenticated;
grant select, insert, update, delete on public.project_members to authenticated;
grant select, insert, update, delete on public.documents to authenticated;
grant select on public.document_chunks to authenticated;
grant select, insert, update, delete on public.research_notes to authenticated;
grant select, insert, update, delete on public.evidence_claims to authenticated;
grant select on public.evidence_links to authenticated;
grant select on public.opportunities to anon, authenticated;
grant select, insert, update, delete on public.saved_opportunities to authenticated;

drop policy if exists "profile_select_self" on public.profiles;
create policy "profile_select_self" on public.profiles for select to authenticated
using ((select auth.uid()) = id);

drop policy if exists "profile_update_self" on public.profiles;
create policy "profile_update_self" on public.profiles for update to authenticated
using ((select auth.uid()) = id)
with check ((select auth.uid()) = id);

drop policy if exists "projects_select_member" on public.projects;
create policy "projects_select_member" on public.projects for select to authenticated
using (public.is_project_member(id));

drop policy if exists "projects_insert_owner" on public.projects;
create policy "projects_insert_owner" on public.projects for insert to authenticated
with check ((select auth.uid()) = owner_id);

drop policy if exists "projects_update_owner" on public.projects;
create policy "projects_update_owner" on public.projects for update to authenticated
using (public.is_project_owner(id))
with check ((select auth.uid()) = owner_id);

drop policy if exists "projects_delete_owner" on public.projects;
create policy "projects_delete_owner" on public.projects for delete to authenticated
using (public.is_project_owner(id));

drop policy if exists "members_select_project" on public.project_members;
create policy "members_select_project" on public.project_members for select to authenticated
using (public.is_project_member(project_id));

drop policy if exists "members_insert_owner" on public.project_members;
create policy "members_insert_owner" on public.project_members for insert to authenticated
with check (public.is_project_owner(project_id));

drop policy if exists "members_update_owner" on public.project_members;
create policy "members_update_owner" on public.project_members for update to authenticated
using (public.is_project_owner(project_id))
with check (public.is_project_owner(project_id));

drop policy if exists "members_delete_owner_or_self" on public.project_members;
create policy "members_delete_owner_or_self" on public.project_members for delete to authenticated
using (public.is_project_owner(project_id) or user_id = (select auth.uid()));

drop policy if exists "documents_select_member" on public.documents;
create policy "documents_select_member" on public.documents for select to authenticated
using (public.is_project_member(project_id));

drop policy if exists "documents_insert_member" on public.documents;
create policy "documents_insert_member" on public.documents for insert to authenticated
with check (public.is_project_member(project_id) and uploaded_by = (select auth.uid()));

drop policy if exists "documents_update_uploader_or_owner" on public.documents;
create policy "documents_update_uploader_or_owner" on public.documents for update to authenticated
using (uploaded_by = (select auth.uid()) or public.is_project_owner(project_id))
with check (public.is_project_member(project_id));

drop policy if exists "documents_delete_uploader_or_owner" on public.documents;
create policy "documents_delete_uploader_or_owner" on public.documents for delete to authenticated
using (uploaded_by = (select auth.uid()) or public.is_project_owner(project_id));

drop policy if exists "chunks_select_project_member" on public.document_chunks;
create policy "chunks_select_project_member" on public.document_chunks for select to authenticated
using (exists (
  select 1 from public.documents d
  where d.id = document_id and public.is_project_member(d.project_id)
));

drop policy if exists "notes_select_member" on public.research_notes;
create policy "notes_select_member" on public.research_notes for select to authenticated
using (public.is_project_member(project_id));

drop policy if exists "notes_insert_member" on public.research_notes;
create policy "notes_insert_member" on public.research_notes for insert to authenticated
with check (public.is_project_member(project_id) and author_id = (select auth.uid()));

drop policy if exists "notes_update_author_or_owner" on public.research_notes;
create policy "notes_update_author_or_owner" on public.research_notes for update to authenticated
using (author_id = (select auth.uid()) or public.is_project_owner(project_id))
with check (public.is_project_member(project_id));

drop policy if exists "notes_delete_author_or_owner" on public.research_notes;
create policy "notes_delete_author_or_owner" on public.research_notes for delete to authenticated
using (author_id = (select auth.uid()) or public.is_project_owner(project_id));

drop policy if exists "claims_select_member" on public.evidence_claims;
create policy "claims_select_member" on public.evidence_claims for select to authenticated
using (public.is_project_member(project_id));

drop policy if exists "claims_insert_member" on public.evidence_claims;
create policy "claims_insert_member" on public.evidence_claims for insert to authenticated
with check (public.is_project_member(project_id) and created_by = (select auth.uid()));

drop policy if exists "claims_update_creator_or_owner" on public.evidence_claims;
create policy "claims_update_creator_or_owner" on public.evidence_claims for update to authenticated
using (created_by = (select auth.uid()) or public.is_project_owner(project_id))
with check (public.is_project_member(project_id));

drop policy if exists "claims_delete_creator_or_owner" on public.evidence_claims;
create policy "claims_delete_creator_or_owner" on public.evidence_claims for delete to authenticated
using (created_by = (select auth.uid()) or public.is_project_owner(project_id));

drop policy if exists "evidence_links_select_member" on public.evidence_links;
create policy "evidence_links_select_member" on public.evidence_links for select to authenticated
using (exists (
  select 1 from public.evidence_claims c
  where c.id = claim_id and public.is_project_member(c.project_id)
));

drop policy if exists "opportunities_read_all" on public.opportunities;
create policy "opportunities_read_all" on public.opportunities for select to anon, authenticated
using (true);

drop policy if exists "saved_opportunities_own" on public.saved_opportunities;
create policy "saved_opportunities_own" on public.saved_opportunities for all to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

-- Private object storage. Path convention: <project_uuid>/<user_uuid>/<generated-name>
insert into storage.buckets(id, name, public)
values ('project-files','project-files',false)
on conflict (id) do update set public = false;

drop policy if exists "project_files_select_member" on storage.objects;
create policy "project_files_select_member" on storage.objects for select to authenticated
using (
  bucket_id = 'project-files'
  and public.is_project_member(((storage.foldername(name))[1])::uuid)
);

drop policy if exists "project_files_insert_member" on storage.objects;
create policy "project_files_insert_member" on storage.objects for insert to authenticated
with check (
  bucket_id = 'project-files'
  and public.is_project_member(((storage.foldername(name))[1])::uuid)
  and ((storage.foldername(name))[2]) = (select auth.uid())::text
);

drop policy if exists "project_files_update_owner_or_project_owner" on storage.objects;
create policy "project_files_update_owner_or_project_owner" on storage.objects for update to authenticated
using (
  bucket_id = 'project-files'
  and (
    owner_id = (select auth.uid())::text
    or public.is_project_owner(((storage.foldername(name))[1])::uuid)
  )
)
with check (
  bucket_id = 'project-files'
  and public.is_project_member(((storage.foldername(name))[1])::uuid)
);

drop policy if exists "project_files_delete_owner_or_project_owner" on storage.objects;
create policy "project_files_delete_owner_or_project_owner" on storage.objects for delete to authenticated
using (
  bucket_id = 'project-files'
  and (
    owner_id = (select auth.uid())::text
    or public.is_project_owner(((storage.foldername(name))[1])::uuid)
  )
);
