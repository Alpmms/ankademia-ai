# Security Policy

Ankademia AI is intended to handle academic documents, unpublished research, datasets, and other potentially sensitive materials. Security and privacy are core product requirements.

## Reporting a vulnerability

Please do not disclose suspected vulnerabilities publicly through GitHub Issues. Contact the project owner privately through the verified contact method listed on the GitHub profile until a dedicated security contact is published.

## Security principles

- No secrets or production credentials should be committed to this repository.
- Private academic materials must not be used to train models without explicit permission.
- Production deployments should use encrypted transport and storage, least-privilege access, tenant isolation, audit logging, and sandboxed code execution.
- Environment-specific secrets belong in secret managers or local environment files excluded from version control.
