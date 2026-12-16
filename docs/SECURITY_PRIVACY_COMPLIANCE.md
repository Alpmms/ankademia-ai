# Security, Privacy, and Compliance Direction

This is a planning document, not a claim of current certification.

## Why security is core
Ankademia may eventually process unpublished manuscripts, patent-sensitive ideas, grant drafts, student records, private lab discussions, research datasets, and application materials.

## Baseline architecture requirements
- TLS in transit.
- Encryption at rest.
- Strong tenant/project isolation.
- RBAC / ABAC where appropriate.
- Row-level security in relational storage.
- MFA.
- Audit trails.
- Secret management.
- Malware scanning before parsing uploads.
- Sandboxed code execution.
- Signed/expiring file access where appropriate.
- Backup and disaster recovery.
- Retention, export, and deletion controls.
- Dependency and supply-chain monitoring.

## AI/data policy
Private academic material must not be used to train shared models without explicit permission.

Model providers and subprocessors should be selected based on data-use terms, retention, security, and enterprise requirements.

## Permission boundaries
- Project membership controls data access.
- Lab channels/files inherit explicit workspace permissions.
- Matching uses only data the user has permitted for discovery.
- Stealth projects expose only derived matching requirements until the owner chooses otherwise.
- External actions such as sending email require user authorization and are logged.

## Compliance direction
As the product matures, evaluate requirements including:
- FERPA,
- GDPR,
- state privacy laws,
- accessibility/WCAG,
- SOC 2 readiness,
- higher-education vendor security reviews,
- NIST cybersecurity and AI risk-management practices,
- jurisdiction-specific AI rules for education/employment.

## Consequential decisions
The system should assist with evidence organization and matching but not autonomously make admissions, employment, grading, or similar high-impact decisions.
