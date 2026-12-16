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

## V0.1 prototype

Current code includes:
- Next.js + TypeScript application shell
- Research Workspace UI
- PDF/DOCX/XLSX/CSV/TXT parsing
- OpenAlex scholarly search
- source-grounded extractive Q&A
- Evidence Panel foundation
- Library / Opportunities / Signals / Academic Passport surfaces
- Supabase + pgvector data-model skeleton

The current answer engine is deliberately extractive. A provider-neutral LLM synthesis layer should be added only after retrieval/evidence quality is evaluated.

## Run locally

```bash
npm install
npm run dev
```

Then open `http://localhost:3000`.

Copy `.env.example` to `.env.local` when adding persistence/model providers.

## Immediate engineering priorities

1. Supabase Auth and persistent projects/profiles.
2. Private project-scoped object storage.
3. Async large-document ingestion.
4. Chunk/metadata persistence and hybrid retrieval.
5. DOI/full-text resolver and scholarly metadata normalization.
6. Evidence-constrained model synthesis and claim verification.
7. Literature matrix + XLSX/DOCX/PDF exports.
8. Graduate-researcher pilot and retrieval evaluation.

## Long-term direction

The blueprint intentionally preserves the broader platform vision: Academic Brain/Passport, research and evidence, learning/audio, data/code/reproducibility, writing/journal workflows, opportunity discovery, Academic Signal, verified academic network, private matching, Slack-like lab workspaces, shared research storage, group memory, grants/reviewer tools, and Ankademia Lab/Campus.

These are roadmap items, not claims about the current V0.1 release.

## Concept site

A prior Research Workspace concept surface exists at:
`https://ankademia-ai-research-workspace.metehan28.chatgpt.site/`

The GitHub repository is now the canonical implementation and documentation source.

## Licensing

This repository is publicly visible but **not open source**. Unless explicitly stated otherwise, code, documentation, product concepts and project materials are proprietary and all rights are reserved. See [LICENSE.md](LICENSE.md).

## Security

Do not commit credentials, unpublished private research, student records, institutional secrets, or private datasets. See [SECURITY.md](SECURITY.md).
