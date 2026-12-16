# Ankademia AI — Master Product Blueprint

**Status:** Living source of truth  
**Last consolidated:** 2026-12-15  
**Working product name:** Ankademia AI

This is the canonical description of Ankademia. New ideas, prototypes, business plans, architecture decisions, or feature discussions should be reconciled back into this document and the linked topic documents so the project does not fragment across chats.

## 1. North-star vision

Ankademia is intended to become an **AI-native operating system for academic life, research, learning, publishing, collaboration, and opportunity discovery**.

It is not only a chatbot, paper summarizer, citation generator, Ph.D. finder, learning assistant, file store, social network, or Slack/Drive replacement. The long-term product is one coherent academic environment in which these functions share identity, context, files, evidence, permissions, and AI memory.

> **Find knowledge → work with evidence → create outputs → connect with people and opportunities → preserve academic context.**

The user should not need to repeatedly move the same papers, notes, code, datasets, deadlines, messages, opportunities, and academic identity between unrelated tools.

## 2. Core problems

### Fragmented academic workflow
Researchers move among scholarly search engines, PDF readers, reference managers, writing tools, coding environments, file storage, messaging, project management, journal websites, opportunity sites, calendars, and general AI assistants. Context is repeatedly lost.

### Trust and provenance
General AI can generate fluent academic text even when a citation is wrong or unsupported. Ankademia should make provenance, verification, and evidence first-class product primitives.

### Attention overload
Researchers are flooded with papers, calls, deadlines, messages, grants, opportunities, and updates. Ankademia should help answer: **what deserves this user's attention right now?**

## 3. Product principles

1. **Save academic time.**
2. **Evidence first.**
3. **Persistent context.**
4. **Do, not only answer.**
5. **Trust by design.**
6. **Human authorship and decision authority.**
7. **Model flexibility.**
8. **One coherent product, modular internals.**
9. **Useful before network effects.**
10. **Global by design.**

## 4. Primary users

### Undergraduate students
Course understanding, exam preparation, study artifacts, early research experience, mentor/project discovery.

### Master's and Ph.D. students
The first core audience: literature discovery, large-document understanding, citation-grounded synthesis, analysis, writing, publication, presentations, deadlines, and opportunity discovery.

### Postdocs and early-career researchers
Advanced research workflows, publication preparation, grants, collaboration discovery, peer review, jobs, and persistent project memory.

### Professors / PIs
Research intelligence, lab memory, collaborator/student discovery, grants, reviewer support, teaching preparation, and lower administrative overhead.

### Research groups / labs
Shared files, discussions, datasets, code, decisions, tasks, meetings, and durable AI-searchable group memory.

### Universities and research institutions
Secure enterprise deployment, identity, governance, library/LMS integration, research support, collaboration infrastructure, and institutional knowledge preservation.

## 5. Shared foundation

### Academic Brain
Permissioned long-term academic memory covering projects, papers, notes, datasets, drafts, outputs, decisions, advisor feedback, deadlines, research interests, goals, and preferences.

### Academic Passport
User-visible, user-controlled academic identity including education, institutions, courses, degrees, interests, methods, programming languages, skills, projects, publications, datasets, ORCID, GitHub, languages, availability, collaboration goals, location/remote preferences, career goals, funding constraints, and target fields/countries.

Over time Ankademia should distinguish between purely self-declared skills and skills supported by evidence in the user's work, while keeping the user in control of what becomes visible.

### Academic Knowledge Graph
Relationships among papers, authors, institutions, topics, datasets, methods, citations, claims, projects, outputs, collaborators, opportunities, grants, and user context.

### Evidence Ledger
A traceability layer such as:

`claim → supporting passage → source → DOI/identifier → verification status`

and for analysis:

`figure/table → code → data → preprocessing → parameters → environment`

## 6. Product pillars

### A. Research and evidence
- Scholarly search across open and permitted sources.
- Large project libraries containing hundreds and eventually thousands of documents.
- PDF/DOCX/PPTX/XLSX/CSV/text ingestion.
- OCR, layout, table, figure, citation, section, and metadata extraction.
- Cross-document Q&A.
- Literature synthesis and comparison.
- User-defined literature matrices.
- Research-gap exploration.
- Citation and paper graphs.
- Foundational/follow-up paper discovery.
- Supporting and contradicting evidence discovery.
- DOI/reference verification.
- Retraction/correction awareness.
- Passage/page/section/source-linked answers.
- Saved searches and project-specific research memory.

### B. Writing and publishing
- Research-question-to-outline workflows.
- Evidence-backed literature review and manuscript drafting.
- Academic Voice based on the user's own writing, without detector evasion as a product goal.
- Citation formatting and export: BibTeX, RIS, EndNote-compatible workflows and major styles.
- Journal discovery and comparison.
- Current author-instruction retrieval.
- Journal-readiness checks for abstract, word count, references, figures, highlights, graphical abstracts, declarations, data availability, AI disclosure, and supplementary materials.
- Journal/conference preparation checklists.
- Reviewer / peer-review workspace.
- Unsupported-claim and citation-mismatch checks.

### C. Data, code, and reproducibility
- Executable Python and R as early priorities.
- Later MATLAB, SQL, C++, Julia, and other research languages when justified.
- Data cleaning, statistics, regression, machine learning, interpretation, and visualization.
- Jupyter/notebook export.
- Publication-quality figures.
- Reproducibility packages containing data snapshots, code, dependencies, random seeds, model settings, figures, and analysis notes.
- Sandboxed execution and strong isolation.

### D. Learning
- Course workspaces from lectures, textbooks, notes, assignments, lab manuals, and past exams.
- Source-grounded explanations.
- Study plans, flashcards, quizzes, practice exams, oral exams, formula sheets, concept maps, and policy-compatible cheat sheets.
- Adaptive review based on weak topics.
- Audio summaries, journal-club discussions, professor/student discussion modes, defense simulation, and research presentation practice.

### E. Academic artifacts
Editable outputs should include, where appropriate:
- DOCX,
- PDF,
- PPTX,
- XLSX,
- LaTeX,
- CSV,
- JSON,
- BibTeX,
- RIS,
- Python files,
- Jupyter notebooks,
- PNG/SVG/PDF/TIFF/EPS scientific figures.

### F. Opportunities and career
- Master's, Ph.D., postdoc, RA, faculty, research scientist, fellowship, scholarship, internship, grant, conference, workshop, and special-issue discovery.
- Official/permitted university, department, lab, opportunity, and scholarly sources.
- Personalized fit explanations using Academic Passport context.
- Professor/lab research summaries.
- Application CRM: saved, contacted, follow-up, documents pending, recommendations, deadline, interview, outcome.
- Personalized outreach drafts.
- User-authorized email/calendar integrations.
- International opportunity discovery as a core requirement.

### G. Academic Signal
A high-signal academic attention feed, not an engagement-maximizing social feed.

Potential signals:
- important new papers,
- papers that challenge or extend saved work,
- citations to the user's work,
- retractions/corrections,
- grants,
- conferences,
- special issues,
- graduate opportunities,
- postdocs/faculty jobs,
- relevant research news,
- deadlines.

The key output is not merely “what is new?” but **“why does this matter to you now?”**

### H. Academic Network and collaboration matching
A verified, permission-controlled professional academic network.

Potential matching:
- student ↔ professor,
- student ↔ student,
- researcher ↔ researcher,
- professor ↔ professor,
- lab ↔ lab,
- university ↔ industry where appropriate.

Matching should be semantic and evidence-based rather than keyword-only, and should explain why a match exists.

#### Private / stealth matching
A professor or researcher can describe a private project or research need to Ankademia without posting it publicly. The agent helps define the needed profile and searches only opted-in verified users. Raw confidential project descriptions are not exposed to candidates.

#### Research Need marketplace
Needs may include a student, professor/mentor, co-author, statistician, ML expert, domain expert, experimental collaborator, dataset, equipment, laboratory access, grant partner, or reviewer.

#### Permission model
Users control discoverability: open, verified faculty only, mutual match, invite-only, institution-only, global collaboration, or hidden.

Ankademia must not become an autonomous admissions or hiring decision maker. It may organize evidence and reduce screening work while humans remain responsible for consequential decisions.

### I. Lab / research-group workspace
A Slack-like and Drive/Box-like academic collaboration environment, but AI-native.

Possible features:
- channels/rooms,
- threaded discussions,
- direct/group messages,
- project channels,
- announcements,
- shared papers/files/datasets/code,
- tasks,
- meetings,
- searchable history,
- granular permissions,
- AI channel summaries,
- AI retrieval of old decisions,
- agent actions across group context.

The key advantage is **group memory**: a new student should be able to recover why a method was abandoned years earlier or find the code/dataset used by a former lab member.

> **Your lab's knowledge should not leave when a student graduates.**

### J. Personal Academic Agent
With explicit permission, Ankademia may connect to email, calendar, Google Drive, OneDrive, Box, Zotero, ORCID, GitHub, Overleaf, LMS systems, and other academic services.

The agent may proactively identify approaching deadlines, unfinished revisions, unanswered outreach, corrected/retracted citations, important new papers, grants, or opportunities. External actions with consequences remain user-authorized and auditable.

### K. Grant Agent
- Funding call discovery.
- Eligibility/deadline extraction.
- Fit with active lab projects.
- Past award/public information.
- Required-document checklists.
- Potential collaborator discovery.
- Proposal-development assistance while preserving PI responsibility.

### L. Ankademia Lab / Campus
Enterprise capabilities should extend the same core system:
- university SSO,
- institutional library access,
- LMS integration,
- institutional repositories,
- institution-managed permissions,
- research office / graduate school / career center workflows,
- lab and institutional knowledge memory,
- governance/audit controls,
- enterprise privacy and security commitments.

## 7. File and knowledge scale

The architecture should support substantially larger project libraries than normal chat upload flows.

Initial product limits may expose practical targets such as 100+ files and 250–500 MB per file where technically/economically sensible, but the backend must never assume the whole workspace fits into a model context.

Target ingestion flow:

`upload → object storage → malware scan → parsing/OCR/layout → metadata/citations/tables/figures → chunking → embeddings/lexical index → summaries → graph extraction → retrieval`

Only relevant evidence is assembled for each query. Long-term project libraries should tolerate thousands of sources.

## 8. Scholarly data strategy

Prefer official/open APIs, lawful institutional access, and user-authorized connectors rather than brittle scraping of one website.

Likely infrastructure may include:
- OpenAlex,
- Crossref,
- Semantic Scholar,
- CORE,
- Unpaywall,
- PubMed,
- arXiv and other repositories,
- domain-specific databases,
- publisher APIs where available,
- institutional repositories/library access.

Institutional-access features must not bypass paywalls or access controls. A future browser/desktop companion may use a user's already-authorized institutional session to import content they are legally permitted to access.

## 9. AI architecture

Ankademia should be a **model-orchestration and academic-intelligence company before a foundation-model company**.

Potential model roles:
- reasoning,
- coding,
- document/vision understanding,
- embeddings,
- speech/TTS,
- transcription,
- scientific visual generation,
- local/private enterprise inference.

A provider-neutral router should allow models to improve or change without breaking the product identity.

The durable moat should come from:
- academic workflows,
- Academic Brain and Passport,
- evidence/provenance,
- research graph,
- user artifacts,
- reproducibility,
- lab/institution memory,
- verified network/collaboration data,
- integration depth,
- trust/governance.

## 10. Trust, integrity, and responsible AI

Ankademia should not be positioned as a cheating product or AI-detector bypass tool.

Core rules:
- no fabricated citations,
- no citation presented as verified when it cannot be verified,
- distinguish source evidence from AI interpretation,
- flag unsupported claims,
- detect citation mismatches,
- surface retractions/corrections,
- preserve user authorship and judgment,
- support institutional/course policies,
- human decision authority for admissions, hiring, grading, and similar consequential decisions.

Trust should come from traceability, not claims of infallibility.

## 11. Privacy and security

Ankademia may eventually hold unpublished research, patent-sensitive work, human-subject material, private datasets, grant ideas, application materials, and institutional conversations.

Requirements include:
- encryption in transit and at rest,
- MFA,
- tenant/project isolation,
- RBAC and granular permissions,
- row-level security where appropriate,
- malware scanning,
- sandboxed execution,
- audit logs,
- secure secret handling,
- retention/export/deletion controls,
- backup/recovery,
- incident-response processes,
- explicit training-data policy,
- no training on private academic materials without explicit permission.

Enterprise planning should account for FERPA, GDPR, accessibility/WCAG, higher-education vendor review, SOC 2 direction, NIST AI risk practices, and jurisdiction-specific obligations as the product matures.

## 12. UX direction

Ankademia is **workspace-first, not chat-only**.

Possible navigation:
- Home,
- Projects,
- Research,
- Library,
- Courses,
- Data,
- Create,
- Publish,
- Network,
- Opportunities,
- Signals,
- Labs,
- Messages,
- Passport/Profile.

Chat remains available throughout the product as an interaction layer.

Design direction:
- modern,
- premium,
- scientific,
- calm,
- trustworthy,
- information-dense without clutter.

Avoid generic education clichés such as graduation caps, cartoon owls, open books, or diploma imagery as primary brand symbols.

## 13. Business model hypotheses

Potential tiers:
- Free / entry student,
- Student Pro,
- Researcher Pro,
- Ankademia Lab,
- Ankademia Campus / institutional,
- enterprise/API later.

Pricing remains a validation task. The expected sequence is individual researcher utility → lab/research-group value → university procurement.

## 14. Go-to-market sequencing

### Beachhead
Graduate students and early-career researchers.

They simultaneously search literature, manage many papers, analyze data, write, create presentations, find conferences/opportunities, and manage advisor/deadline work.

### First validated workflow
`project/library → import/search papers → ask across sources → retrieve supporting passages → compare/synthesize → export structured research output`

Initial pilot target: approximately 5–10 graduate researchers or early-career researchers, using manually reviewed research questions and evidence checks.

### Expansion
1. Citation tracing and literature matrix/export.
2. Data/code and reproducibility.
3. Writing/journal workflow.
4. Learning/audio.
5. Opportunities and Academic Signal.
6. Academic network and private matching.
7. Lab workspace and group memory.
8. Institutional/campus deployments.

## 15. Network cold-start strategy

Do not launch as an empty social network. The Research Workspace must be valuable first. As users create Academic Passports, projects, and opt-in availability, Ankademia gains enough structured context to introduce collaboration matching.

## 16. Current development state

### Historical foundation
Ankademia began as a funded M.S./Ph.D. opportunity discovery and matching concept. Earlier work included brand identity, opportunity datasets, an early web interface, student-profile/matching concepts, saved opportunities, outreach/email drafting, and web/LinkedIn presence.

### Current Research Workspace direction
The active V0.1 codebase contains:
- dashboard/workspace UI,
- Research, Library, Opportunities, Signals and Passport surfaces,
- PDF/DOCX/XLSX/CSV/TXT parsing,
- OpenAlex scholarly search,
- source-grounded extractive Q&A,
- Evidence Panel foundation,
- literature-matrix foundation,
- Supabase/pgvector-ready schema.

Concept site:
`https://ankademia-ai-research-workspace.metehan28.chatgpt.site/`

The public GitHub repository is now the canonical source of truth.

## 17. What the MVP is not

The first release should not try to fully rebuild Slack, Box, LinkedIn, Zotero, NotebookLM, Elicit, and every journal platform at once.

It should not claim production readiness for:
- autonomous admissions/hiring ranking,
- institutional compliance,
- human-subject data handling,
- unrestricted 500 MB production ingestion,
- complete publisher access,
- perfect plagiarism detection,
- or every roadmap module.

## 18. Success metrics

Prefer outcome metrics over message counts:
- research hours saved,
- papers meaningfully reviewed,
- verified citations/claims,
- retrieval accuracy on evaluated questions,
- structured outputs created,
- repeat project usage,
- application/opportunity workflows completed,
- meaningful collaborations started,
- lab knowledge recovered,
- retention across academic stages,
- willingness to pay,
- lab/institution pilot conversion.

## 19. Definition of success

A user can begin with Ankademia as a student, continue through graduate school, use it for papers, data, publications and collaborations, use it to find the next opportunity, and eventually return as a professor or PI to run a lab, discover collaborators/students, and preserve institutional knowledge.

Ankademia should become valuable not because it traps users in a social feed, but because it preserves and activates academic context that would otherwise be lost across disconnected tools.
