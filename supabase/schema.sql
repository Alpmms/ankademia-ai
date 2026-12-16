-- Ankademia AI V0.1 production-ready data model skeleton
-- Run only after reviewing RLS and environment-specific policies.

create extension if not exists vector;
create extension if not exists pgcrypto;

create table if not exists profiles (
  id uuid primary key,
  display_name text,
  headline text,
  institution text,
  role text,
  research_interests text[] default '{}',
  skills text[] default '{}',
  collaboration_visibility text default 'private',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists projects (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references profiles(id) on delete cascade,
  title text not null,
  description text,
  project_type text default 'research',
  status text default 'active',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists project_members (
  project_id uuid references projects(id) on delete cascade,
  user_id uuid references profiles(id) on delete cascade,
  role text default 'member',
  primary key(project_id,user_id)
);

create table if not exists documents (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  uploaded_by uuid references profiles(id),
  storage_path text,
  original_name text not null,
  mime_type text,
  size_bytes bigint,
  sha256 text,
  parse_status text default 'queued',
  source_type text default 'upload',
  doi text,
  source_url text,
  metadata jsonb default '{}'::jsonb,
  created_at timestamptz default now()
);

create table if not exists document_chunks (
  id bigserial primary key,
  document_id uuid not null references documents(id) on delete cascade,
  chunk_index integer not null,
  text_content text not null,
  locator jsonb default '{}'::jsonb,
  embedding vector(1536),
  unique(document_id,chunk_index)
);

create index if not exists document_chunks_embedding_idx on document_chunks using ivfflat (embedding vector_cosine_ops) with (lists=100);

create table if not exists research_notes (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  author_id uuid references profiles(id),
  title text,
  body text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists evidence_claims (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  claim_text text not null,
  verification_status text default 'unverified',
  created_by uuid references profiles(id),
  created_at timestamptz default now()
);

create table if not exists evidence_links (
  claim_id uuid references evidence_claims(id) on delete cascade,
  chunk_id bigint references document_chunks(id) on delete cascade,
  support_type text default 'supports',
  confidence numeric,
  primary key(claim_id,chunk_id)
);

create table if not exists opportunities (
  id uuid primary key default gen_random_uuid(),
  source_url text unique,
  title text not null,
  organization text,
  country text,
  opportunity_type text,
  deadline timestamptz,
  funding_text text,
  description text,
  metadata jsonb default '{}'::jsonb,
  created_at timestamptz default now()
);

create table if not exists saved_opportunities (
  user_id uuid references profiles(id) on delete cascade,
  opportunity_id uuid references opportunities(id) on delete cascade,
  status text default 'saved',
  notes text,
  created_at timestamptz default now(),
  primary key(user_id,opportunity_id)
);

alter table profiles enable row level security;
alter table projects enable row level security;
alter table project_members enable row level security;
alter table documents enable row level security;
alter table research_notes enable row level security;
alter table evidence_claims enable row level security;
alter table saved_opportunities enable row level security;

-- Policies are intentionally omitted from this shared skeleton.
-- Production policy rule: only project owners/members may read private project data.
