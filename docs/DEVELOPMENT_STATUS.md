# Development Status

**Updated:** 2026-12-15

## Current status
Ankademia has moved from concept-only planning into an early Research Workspace codebase.

### Active public repository
`Alpmms/ankademia-ai`

### Active concept site
`https://ankademia-ai-research-workspace.metehan28.chatgpt.site/`

### V0.1 code currently contains
- Next.js / TypeScript application shell,
- dashboard and sidebar/navigation,
- Research page,
- Library page,
- Opportunities page,
- Academic Passport page,
- Signals page,
- API route for document parsing,
- API route for paper search,
- API route for research Q&A,
- PDF/DOCX/XLSX/CSV/TXT parsing support,
- OpenAlex search adapter,
- extractive evidence retrieval,
- opportunity seed data,
- Supabase/pgvector schema skeleton,
- security and architecture documentation.

### Not yet production-ready
- persistent authentication and user accounts,
- real project persistence,
- production private file storage,
- queued ingestion for very large uploads,
- full hybrid/vector retrieval,
- LLM synthesis with claim-level verification,
- DOI/full-text resolver stack,
- export engine,
- production opportunity ingestion,
- Academic Signal ingestion/ranking,
- email/calendar integrations,
- network/matching,
- lab messaging/storage,
- university SSO/enterprise controls.

## Immediate engineering sequence
1. Supabase Auth and durable project/profile storage.
2. Private object storage and project-scoped permissions.
3. Async ingestion pipeline.
4. Chunk/metadata persistence and hybrid retrieval.
5. DOI and scholarly metadata normalization.
6. Evidence-constrained model synthesis.
7. Citation/claim verification evaluation.
8. Literature matrix and XLSX/DOCX export.
9. Pilot analytics and feedback loop.
10. Opportunity data pipeline and Academic Signal prototype.
