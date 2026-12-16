-- Ankademia AI Phase 1.2: source deduplication and integrity constraints

-- Normalize new DOI values in application code and protect project libraries
-- against duplicate scholarly records.
create unique index if not exists documents_project_doi_unique
  on public.documents (project_id, lower(doi))
  where source_type = 'paper' and doi is not null;

create unique index if not exists documents_project_openalex_unique
  on public.documents (project_id, (metadata ->> 'openalex_id'))
  where source_type = 'paper'
    and (metadata ->> 'openalex_id') is not null;

-- Uploaded files are identified by SHA-256 within a project.
create unique index if not exists documents_project_sha256_unique
  on public.documents (project_id, sha256)
  where source_type = 'upload' and sha256 is not null;
