# Ankademia AI — Research Workspace V0.1

Ankademia is being built as an AI-native operating system for academic life, research and collaboration. This repository is the first focused working slice: **research library → scholarly discovery → source-grounded Q&A → evidence tracing**.

## What works in this prototype
- Modern dashboard and project-oriented information architecture.
- Upload and parse PDF, DOCX, XLS/XLSX, CSV, TXT and Markdown.
- Search scholarly works through OpenAlex.
- Add discovered paper metadata/abstracts to the active project.
- Ask questions across project sources.
- Retrieve and display supporting passages in an Evidence panel.
- Seed surfaces for Opportunities, Signals, Library and Academic Passport.

The current answer engine is deliberately **extractive**, not generative: it retrieves relevant source passages and does not fabricate unsupported citations. A provider-neutral LLM synthesis layer is the next backend step after retrieval quality is tested.

## Run locally
```bash
npm install
npm run dev
```
Then open `http://localhost:3000`.

## Environment
Copy `.env.example` to `.env.local` when adding persistence/model providers.

## Product architecture
See `docs/ARCHITECTURE.md`, `docs/ROADMAP.md`, and `supabase/schema.sql`.

## Immediate production steps
1. Connect Supabase Auth + private Storage.
2. Create RLS policies and persistent projects/documents.
3. Move file parsing to queued asynchronous ingestion for large uploads.
4. Add DOI/full-text resolver and normalized scholarly metadata.
5. Evaluate source retrieval on manually reviewed research questions.
6. Add model synthesis only with evidence-constrained prompts and post-generation claim checks.
7. Add XLSX/DOCX literature-matrix export.

## Repository status
This is an early public development repository. Features described as roadmap items are not yet production-ready.

## License
Publicly visible does **not** mean open source. Unless a file states otherwise, Ankademia AI source code and project materials are proprietary and all rights are reserved. See `LICENSE.md`.

## Security
Do not commit credentials, private datasets, unpublished research, or institutional secrets. See `SECURITY.md`.
