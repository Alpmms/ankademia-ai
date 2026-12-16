# Ankademia AI

**An AI-native operating system for academic life, research, learning, publishing and collaboration.**

Ankademia is being built to reduce fragmentation across academic work: literature discovery, large research libraries, evidence verification, writing, data/code, learning, opportunities, collaboration, lab memory, and eventually institutional workflows.

The first product is deliberately narrower: a **Research Workspace** where graduate researchers can import/search papers, ask questions across a project library, trace claims back to evidence, compare studies, and export structured research outputs.

> **Core principle:** No citation without verification. No source claim without provenance.

## Start here

- [Master Product Blueprint](docs/MASTER_BLUEPRINT.md) — canonical long-term vision and source of truth
- [Complete Feature Map](docs/FEATURE_MAP.md)
- [Roadmap](docs/ROADMAP.md)
- [Development Status](docs/DEVELOPMENT_STATUS.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Product Decision Log](docs/DECISIONS_LOG.md)
- [Research & Evidence](docs/RESEARCH_EVIDENCE.md)
- [Academic Network & Matching](docs/NETWORK_MATCHING.md)
- [Career & Academic Signal](docs/CAREER_SIGNALS.md)
- [Lab & Campus](docs/LAB_CAMPUS.md)
- [Security / Privacy / Compliance Direction](docs/SECURITY_PRIVACY_COMPLIANCE.md)
- [Business & GTM](docs/BUSINESS_GTM.md)
- [UX & Brand](docs/UX_BRAND.md)
- [Historical Context](docs/HISTORICAL_CONTEXT.md)

## V0.2.1 persistent research + integrity foundation

Current code includes:
- Next.js 16 + TypeScript application shell
- Supabase SSR authentication and persistent private projects
- Persistent Academic Passport and cross-project Library
- private project file storage with RLS
- PDF/DOCX/XLSX/CSV/TXT parsing and persistent document chunks
- OpenAlex scholarly search
- persistent source-grounded Q&A and Evidence panel
- GIN-indexed Postgres full-text retrieval with ranked project-scoped search
- exact DOI verification and pulled/retracted source warnings
- source deduplication by DOI/OpenAlex ID and uploaded-file SHA-256
- XLSX literature-matrix export with integrity metadata
- Opportunities and Signals prototype surfaces

The current answer engine is deliberately extractive. A provider-neutral LLM synthesis layer should be added only after retrieval/evidence quality is evaluated.

## Run locally

```bash
npm install
npm run dev
```

Then open `http://localhost:3000`.

Copy `.env.example` to `.env.local` when adding persistence/model providers. See [`docs/SUPABASE_SETUP.md`](docs/SUPABASE_SETUP.md) for the persistent backend setup.

## Immediate engineering priorities

1. Connect a real development Supabase project and apply migrations.
2. Run the repository pgTAP tests and add identity-aware RLS allow/deny cases.
3. Add resumable/background large-document ingestion.
4. Add embeddings + hybrid retrieval/reranking.
5. Expand DOI verification into full-text/open-access resolution and claim-to-citation verification.
6. Add evidence-constrained model synthesis and claim verification.
7. Expand literature matrix + DOCX/PDF exports.
8. Run the graduate-researcher pilot and retrieval evaluation.

## Long-term direction

The blueprint intentionally preserves the broader platform vision: Academic Brain/Passport, research and evidence, learning/audio, data/code/reproducibility, writing/journal workflows, opportunity discovery, Academic Signal, verified academic network, private matching, Slack-like lab workspaces, shared research storage, group memory, grants/reviewer tools, and Ankademia Lab/Campus.

These are roadmap items, not claims about the current V0.2 release.

## Concept site

A prior Research Workspace concept surface exists at:
`https://ankademia-ai-research-workspace.metehan28.chatgpt.site/`

The GitHub repository is now the canonical implementation and documentation source.

## Licensing

This repository is publicly visible but **not open source**. Unless explicitly stated otherwise, code, documentation, product concepts and project materials are proprietary and all rights are reserved. See [LICENSE.md](LICENSE.md).

## Security

Do not commit credentials, unpublished private research, student records, institutional secrets, or private datasets. See [SECURITY.md](SECURITY.md).
