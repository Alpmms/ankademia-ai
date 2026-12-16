# RLS test plan

Before any production launch, run RLS allow/deny tests against a local Supabase instance.

Required cases:
- anonymous users cannot read profiles/projects/documents/chunks;
- user A cannot read user B's private project;
- owner can create/update/delete own project;
- invited member can read project/documents but cannot delete the project;
- member can upload only beneath the project's storage prefix and their own user prefix;
- non-member cannot list/download project files;
- uploader can delete own file; project owner can delete project files;
- opportunities are readable, but only service-side ingestion writes them;
- saved opportunities are private per user.

Use `supabase test db` with pgTAP as this project moves into a connected Supabase environment.
