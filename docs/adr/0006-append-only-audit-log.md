# 0006. Append-only audit log

* Status: Accepted
* Date: 2026-08-15 (migration V25)
* Language: English · [Português (Brasil)](../pt-br/adr/0006-append-only-audit-log.md)

## Context

The audit log records password resets, role changes and member deletions. Its value depends
on nobody being able to alter it afterwards, including through direct database access.

## Decision

* The application only inserts (`AuditService.record`) and reads (`AdminController`) audit
  entries.
* V25 enables and forces row level security with policies for `SELECT` and `INSERT` only.
* Because a PostgreSQL superuser bypasses row level security, and the official PostgreSQL
  image creates the application user as a superuser, a trigger additionally rejects any
  `UPDATE` or `DELETE`.

## Consequences

* Audit entries cannot be corrected; a correction is a new entry.
* The protection holds both on managed PostgreSQL and on the self-hosted Docker Compose
  deployment.
