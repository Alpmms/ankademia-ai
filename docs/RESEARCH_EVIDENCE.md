# Research, Evidence, and Integrity System

## Core workflow
`discover/import → retrieve → compare/synthesize → verify → create output`

## Research library
A project can contain papers, notes, datasets, code, drafts, presentations, advisor feedback, and saved searches. The system should treat these as one project context while preserving document-level permissions and provenance.

## Retrieval architecture
Large source libraries should use hybrid retrieval rather than loading every file into a model context:
- lexical search,
- embeddings,
- metadata filters,
- citation/graph relationships,
- reranking,
- section/page locators,
- hierarchical summaries.

## Evidence Panel
For each important answer or claim, users should be able to inspect:
- supporting passage,
- page/section,
- source title,
- DOI/identifier or source URL,
- support status,
- verification status.

## Evidence Ledger
Long-term ledger objects may include:
- claims,
- evidence links,
- source passages,
- generated interpretations,
- figures/tables,
- code/data provenance,
- verification events,
- user approvals.

## Current integrity implementation
- Exact DOI verification is available in the Research Workspace.
- Scholarly search deliberately includes pulled works so retracted/withdrawn sources can be surfaced with warnings instead of silently disappearing.
- OpenAlex integrity flags and pull notices are stored with saved paper metadata.
- Uploaded files are deduplicated by SHA-256 within a project.
- Scholarly sources are deduplicated by DOI/OpenAlex ID within a project.

## Citation quality rules
- Do not invent DOI values.
- Do not cite a source that cannot be resolved as if it were verified.
- Distinguish metadata-only discovery from full-text verification.
- Flag when evidence is abstract-only.
- Surface retraction/correction status when available.
- Preserve original passages and locators where permitted.

## Writing integrity
The writing system should optimize for original synthesis, user voice, and evidence quality—not for defeating AI detectors. It may help users revise awkward or generic AI-like prose, but the purpose is authentic authorship and clarity.

## Literature matrix
Users should be able to define columns such as:
- objective,
- dataset,
- sample size,
- method,
- variables,
- validation design,
- performance,
- limitations,
- research gap,
- notes,
- custom domain fields.

Adding a column should trigger structured extraction across selected sources.

## Research graph
Graph functions should support:
- references,
- citations,
- semantic similarity,
- foundational papers,
- follow-up papers,
- co-citation relationships,
- method/dataset/topic relationships,
- conflicting evidence.

The graph is not only visual: agents should be able to reason over it to answer questions such as “which later papers improved this validation method?”
