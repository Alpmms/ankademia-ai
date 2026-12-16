# Development Status

**Updated:** 2026-12-15  
**Current code milestone:** V0.2 — persistent research foundation

## Active source of truth
- Public repository: `Alpmms/ankademia-ai`
- Concept site: `https://ankademia-ai-research-workspace.metehan28.chatgpt.site/`

## Implemented in code

### Research Workspace
- Next.js 16 / TypeScript application shell.
- OpenAlex scholarly search.
- PDF, DOCX, XLS/XLSX, CSV, TXT and Markdown parsing.
- Project library, research conversation and Evidence panel.
- Extractive evidence-first retrieval.
- Persistent project Q&A over stored document chunks.
- Persistent paper metadata.
- XLSX literature-matrix export.

### Persistence and identity
- Supabase SSR auth integration.
- Next.js 16 `proxy.ts` session refresh.
- Email/password sign-up and sign-in flows.
- Persistent private projects.
- Persistent Academic Passport.
- Persistent cross-project Library.
- Profile creation trigger and existing-user backfill.

### Security foundation
- Project membership model.
- Postgres Row Level Security policies.
- Private `project-files` storage bucket.
- Project/user-scoped storage paths.
- Server-only service-role ingestion helper.
- Private file upload endpoint.
- Document chunk persistence.
- Explicit environment separation for public vs server-only credentials.

### Engineering
- GitHub Actions lint/build CI.
- Next.js flat ESLint configuration.
- Product blueprint, roadmap, architecture, security and business docs in the repository.

## Important deployment status

The persistence code is implemented, but it becomes live only after:
1. a Supabase project is connected,
2. the migrations under `supabase/migrations/` are applied,
3. deployment environment variables are configured.

Until then, the original demo Research Workspace still functions without account persistence.

## Current limitations / next work
- direct persistent upload is intentionally capped at 50 MB; larger files need resumable upload + background queues,
- ingestion currently performs extraction synchronously for the first Phase-1 path,
- vector embeddings and hybrid retrieval are not yet active,
- full-text DOI resolver/open-access resolver is not yet implemented,
- model synthesis with claim-level verification is not yet enabled,
- literature matrix uses core metadata columns; custom extraction columns come later,
- DOCX/PDF research exports are not yet implemented,
- opportunity ingestion and Academic Signal still use prototype/static data,
- collaboration matching, lab channels, messaging and campus features remain later phases.

## Immediate engineering sequence
1. Connect a real Supabase development project and run migrations.
2. Make CI fully green and add database/RLS tests.
3. Add resumable/background ingestion.
4. Add embeddings + lexical/hybrid retrieval and reranking.
5. Add DOI/full-text resolution and citation verification.
6. Add evidence-constrained LLM synthesis.
7. Expand literature matrix to user-defined columns and DOCX/PDF export.
8. Start 5–10 graduate-researcher pilot and benchmark retrieval quality.
