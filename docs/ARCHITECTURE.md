# Ankademia AI — V0.1 architecture

## Product rule
The first version must be valuable to one graduate researcher without depending on a social network. It focuses on one repeatable workflow:

**Discover/import → ask across sources → trace evidence → compare → export**

The long-term platform remains broader: Academic Brain/Passport, learning, code/data, publishing, career discovery, signals, lab workspaces, messaging, consent-based matching, grants and campus deployments.

## Current prototype
- Next.js App Router + TypeScript.
- Research Workspace UI with project library, scholarly search, grounded Q&A and Evidence panel.
- OpenAlex public scholarly search.
- Server-side parsing for PDF, DOCX, XLS/XLSX, CSV, TXT and Markdown.
- Deterministic extractive retrieval for evidence-first answers; it deliberately refuses to invent unsupported evidence.
- Opportunity, Signal, Library and Academic Passport surfaces are already present so the old opportunity product and new AI direction converge into one IA.

## Production target

### Experience layer
- Web app first; desktop companion/browser extension later.
- Persistent project, library, evidence and opportunity views.
- Chat is an interaction layer, not the whole product.

### Academic services
- Source ingestion service.
- Scholarly search and metadata normalization.
- Citation/DOI verification.
- Evidence Ledger.
- Literature matrix and exports.
- Opportunity ingestion and matching.
- Later: journal, code/data sandbox, learning/audio, lab channels and network.

### AI orchestration
- Provider-neutral model router.
- Retrieval before generation.
- Claim/evidence validation after generation.
- Structured tool actions with user approval for consequential external actions.

### Data layer
- Private object storage for originals.
- Postgres for users/projects/metadata.
- pgvector or dedicated vector store for chunks.
- Graph layer for citations, authors, methods and project relationships.
- Event/audit store for agent actions.

### Security
- Encryption in transit and at rest.
- Tenant/project isolation.
- RLS and least privilege.
- Malware scanning before parsing.
- Sandboxed code execution.
- User-controlled retention/export/deletion.
- Private academic material never used for model training without explicit permission.

## Why extraction is used in V0.1
A model-generated answer can sound authoritative even when evidence is weak. The first executable prototype therefore uses transparent retrieval so the product can be tested on the central trust question: did Ankademia surface the correct supporting passage? A model adapter can be added after retrieval evaluation without changing the UX or data model.
