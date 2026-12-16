# Supabase database tests

Ankademia uses pgTAP tests through the Supabase CLI.

Current tests:
- `database/001_schema_test.sql` — tables, columns, retrieval RPC, private bucket and indexes.
- `database/002_security_structure_test.sql` — RLS enablement, policy presence and anonymous grant checks.

Run against the local development stack:

```bash
supabase start
supabase test db
```

Supabase CLI v3 also supports explicit remote test targets, but remote testing should only be used intentionally and with the required confirmation/automation flags.

## Next test layer

Once the development Supabase project is connected, add identity-aware allow/deny tests for:
- user A cannot read user B's private project,
- invited member can read but cannot delete a project,
- non-member cannot access project storage,
- uploader and project owner deletion behavior,
- Academic Passport privacy,
- saved opportunities isolation.

Structural tests are not a substitute for those authorization tests.
