begin;

select plan(17);

select has_table('public', 'profiles', 'profiles table exists');
select has_table('public', 'projects', 'projects table exists');
select has_table('public', 'project_members', 'project_members table exists');
select has_table('public', 'documents', 'documents table exists');
select has_table('public', 'document_chunks', 'document_chunks table exists');
select has_table('public', 'evidence_claims', 'evidence_claims table exists');
select has_table('public', 'evidence_links', 'evidence_links table exists');
select has_table('public', 'opportunities', 'opportunities table exists');

select has_column('public', 'document_chunks', 'text_content', 'chunks store extracted text');
select has_column('public', 'document_chunks', 'embedding', 'chunks are vector-ready');
select has_column('public', 'document_chunks', 'fts', 'chunks have full-text search vector');
select has_column('public', 'documents', 'storage_path', 'documents preserve private storage path');

select has_function('public', 'is_project_owner', array['uuid'], 'project owner helper exists');
select has_function('public', 'is_project_member', array['uuid'], 'project membership helper exists');
select has_function(
  'public',
  'search_project_chunks',
  array['uuid','text','integer'],
  'ranked project retrieval RPC exists'
);

select ok(
  exists(select 1 from storage.buckets where id = 'project-files' and public = false),
  'project-files bucket exists and is private'
);

select ok(
  exists(
    select 1
    from pg_indexes
    where schemaname = 'public'
      and tablename = 'document_chunks'
      and indexname = 'document_chunks_fts_idx'
  ),
  'document chunk full-text GIN index exists'
);

select * from finish();
rollback;
