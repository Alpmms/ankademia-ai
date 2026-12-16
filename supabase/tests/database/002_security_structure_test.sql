begin;

select plan(15);

select ok(
  (select relrowsecurity from pg_class where oid = 'public.profiles'::regclass),
  'profiles RLS is enabled'
);
select ok(
  (select relrowsecurity from pg_class where oid = 'public.projects'::regclass),
  'projects RLS is enabled'
);
select ok(
  (select relrowsecurity from pg_class where oid = 'public.project_members'::regclass),
  'project_members RLS is enabled'
);
select ok(
  (select relrowsecurity from pg_class where oid = 'public.documents'::regclass),
  'documents RLS is enabled'
);
select ok(
  (select relrowsecurity from pg_class where oid = 'public.document_chunks'::regclass),
  'document_chunks RLS is enabled'
);
select ok(
  (select relrowsecurity from pg_class where oid = 'public.research_notes'::regclass),
  'research_notes RLS is enabled'
);
select ok(
  (select relrowsecurity from pg_class where oid = 'public.evidence_claims'::regclass),
  'evidence_claims RLS is enabled'
);
select ok(
  (select relrowsecurity from pg_class where oid = 'public.evidence_links'::regclass),
  'evidence_links RLS is enabled'
);

select ok(
  exists(select 1 from pg_policies where schemaname='public' and tablename='projects' and policyname='projects_select_member'),
  'projects member-read policy exists'
);
select ok(
  exists(select 1 from pg_policies where schemaname='public' and tablename='documents' and policyname='documents_select_member'),
  'documents member-read policy exists'
);
select ok(
  exists(select 1 from pg_policies where schemaname='public' and tablename='document_chunks' and policyname='chunks_select_project_member'),
  'chunk member-read policy exists'
);
select ok(
  exists(select 1 from pg_policies where schemaname='storage' and tablename='objects' and policyname='project_files_select_member'),
  'private storage member-read policy exists'
);
select ok(
  exists(select 1 from pg_policies where schemaname='storage' and tablename='objects' and policyname='project_files_insert_member'),
  'private storage member-upload policy exists'
);
select ok(
  not has_table_privilege('anon', 'public.projects', 'SELECT'),
  'anonymous role has no direct project SELECT grant'
);
select ok(
  not has_table_privilege('anon', 'public.documents', 'SELECT'),
  'anonymous role has no direct document SELECT grant'
);

select * from finish();
rollback;
