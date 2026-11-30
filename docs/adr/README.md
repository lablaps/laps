# Architecture Decision Records

**Language:** English · [Português (Brasil)](../pt-br/adr/README.md) · [Architecture description](../architecture/README.md)

Each record states one architectural decision, the context that motivated it and its
consequences. Records are not edited after acceptance; a change of decision is a new record
that supersedes the earlier one. Dates come from the repository history.

| ADR | Title | Status | Date |
|---|---|---|---|
| [0001](0001-single-deployable-monolith.md) | Single deployable monolith | Accepted | 2026-05-24 |
| [0002](0002-session-cookie-and-versioned-jwt.md) | Session cookie with versioned JWT | Accepted | 2026-11-14 |
| [0003](0003-academic-roles-separate-from-permissions.md) | Academic roles separate from permissions | Accepted | 2026-08-21 |
| [0004](0004-flyway-owns-the-schema.md) | Flyway owns the schema | Accepted | 2026-05-24 |
| [0005](0005-degrade-external-integrations.md) | External integrations degrade instead of failing | Accepted | 2026-05-24 |
| [0006](0006-append-only-audit-log.md) | Append-only audit log | Accepted | 2026-08-15 |
| [0007](0007-news-replaces-impacts.md) | News replaces the Impacts module | Accepted | 2026-11-14 |
| [0008](0008-static-frontend-on-vercel.md) | Static frontend on Vercel, backend as it is | Accepted, backend host open | 2026-11-23 |
| [0009](0009-authentication-abuse-controls.md) | Abuse controls on authentication | Accepted | 2026-08-15 |
| [0010](0010-single-domain-lapslab.md) | Single domain: lapslab.com.br | Accepted | 2026-11-30 |

## Template

```markdown
# NNNN. Title

* Status: Proposed | Accepted | Superseded by NNNN
* Date: YYYY-MM-DD

## Context
## Decision
## Consequences
```
