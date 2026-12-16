# Development Status

**Updated:** 2026-12-15  
**Current code milestone:** V0.2.1 — persistent research + integrity foundation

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
- GIN-indexed Postgres full-text retrieval with ranked project-scoped RPC.
- Persistent project Q&A over stored document chunks, with application fallback when FTS has no match.
- Persistent paper metadata and abstract indexing.
- DOI verification tool using exact scholarly lookup.
- Pulled/retracted source warnings preserved in project metadata.
- Project source deduplication by DOI/OpenAlex ID and uploaded-file SHA-256.
- XLSX literature-matrix export including scholarly integrity status.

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
- GitHub Actions lint/build CI (green on the V0.2 codebase).
- CI concurrency cancels superseded runs.
- Next.js flat ESLint configuration.
- pgTAP schema/RLS structure tests ready for a connected Supabase development stack.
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
- keyword/full-text retrieval is active in code; vector embeddings and true lexical+semantic hybrid reranking are not yet active,
- exact DOI metadata verification is implemented; downloadable full-text/open-access resolution is not yet implemented,
- model synthesis with claim-level verification is not yet enabled,
- literature matrix uses core metadata columns; custom extraction columns come later,
- DOCX/PDF research exports are not yet implemented,
- opportunity ingestion and Academic Signal still use prototype/static data,
- collaboration matching, lab channels, messaging and campus features remain later phases.

## Immediate engineering sequence
1. Connect a real Supabase development project and run migrations.
2. Run pgTAP tests against the development stack and add identity-aware allow/deny cases.
3. Add resumable/background ingestion.
4. Add embeddings + lexical/semantic hybrid retrieval and reranking.
5. Expand DOI verification into full-text/open-access resolution and claim-to-citation verification.
6. Add evidence-constrained LLM synthesis.
7. Expand literature matrix to user-defined columns and DOCX/PDF export.
8. Start 5–10 graduate-researcher pilot and benchmark retrieval quality.
