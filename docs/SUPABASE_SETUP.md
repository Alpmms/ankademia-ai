# Supabase Setup — Ankademia V0.2

This document connects the V0.2 persistence code to a real Supabase development environment.

## 1. Create a development Supabase project

Use a dedicated development project first. Do not connect unpublished research or real student records while the product is still in prototype validation.

## 2. Apply migrations

Apply these files in order:

1. `supabase/migrations/20261215_001_phase1_persistence.sql`
2. `supabase/migrations/20261215_002_profile_backfill.sql`
3. `supabase/migrations/20261215_003_full_text_retrieval.sql`

The first migration creates:
- profiles,
- projects,
- project memberships,
- documents and chunks,
- research notes,
- evidence claims/links,
- opportunities,
- saved opportunities,
- private `project-files` storage,
- RLS policies,
- profile trigger,
- project access helper functions.

Migration 003 adds:
- a generated Postgres `tsvector` for document chunks,
- a GIN full-text index,
- project-scoped ranked `search_project_chunks` RPC using `websearch_to_tsquery` and `ts_rank_cd`.

Use the Supabase CLI migration workflow for repeatability when possible. If using the SQL Editor for an initial development project, keep the repository migration files as the canonical schema history.

## 3. Configure environment variables

Copy `.env.example` to `.env.local`.

Required for persistence:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLISHABLE_KEY
SUPABASE_SERVICE_ROLE_KEY=YOUR_SERVER_ONLY_SERVICE_ROLE_KEY
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

### Security rule

`SUPABASE_SERVICE_ROLE_KEY` is server-only. Never prefix it with `NEXT_PUBLIC_`, never expose it in browser code, and never commit it to Git.

The service-role key is currently used only after a normal authenticated/RLS access check to persist extracted chunks during server-side ingestion.

## 4. Configure Auth URLs

In Supabase Auth settings, configure:
- local development URL: `http://localhost:3000`
- confirmation redirect: `http://localhost:3000/auth/confirm`
- production deployment URL when available.

Update `NEXT_PUBLIC_SITE_URL` per deployment.

## 5. Install and run

```bash
npm install
npm run dev
```

Open:
- `/auth` to create/sign into an account,
- `/projects` to create a persistent research project,
- `/research?project=<PROJECT_ID>` to use persistent research mode,
- `/passport` to edit the Academic Passport,
- `/library` to inspect accessible persistent sources.

## 6. Persistence flow

For a private project upload:

`authenticated user → RLS project check → private storage → documents row → parse → chunks → persistent evidence retrieval`

Storage object paths follow:

`<project_uuid>/<user_uuid>/<generated-file-name>`

Storage RLS verifies the first path segment is a project the current user can access.

## 7. Development upload limit

The current direct persistent-upload route is capped at 50 MB. This is deliberately lower than the long-term Ankademia goal.

The next architecture for large files is:

`resumable upload → queue → isolated parser worker → chunk/index pipeline → status events`

Do not increase the direct request limit to 500 MB as a shortcut.

## 8. Run database tests

With the local Supabase stack running:

```bash
supabase test db
```

Current pgTAP tests live under `supabase/tests/database/` and verify schema, RLS enablement, policy presence, the private storage bucket, and the full-text retrieval index/RPC.

## 9. Before any pilot with sensitive data

Complete:
- local RLS allow/deny tests,
- storage policy tests,
- deletion tests,
- signed download tests,
- malware scanning,
- audit logging,
- retention/deletion workflow,
- dependency/security review,
- privacy notice and pilot consent language.

See `SECURITY.md` and `docs/SECURITY_PRIVACY_COMPLIANCE.md`.
