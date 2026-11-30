# 0004. Flyway owns the schema

* Status: Accepted
* Date: 2026-05-24 (migration V1)
* Language: English · [Português (Brasil)](../pt-br/adr/0004-flyway-owns-the-schema.md)

## Context

Letting the ORM create or alter tables produces schemas that differ between environments
and changes that cannot be reviewed.

## Decision

All schema changes are versioned SQL migrations in
`laps-api/src/main/resources/db/migration/`, applied by Flyway at startup. Hibernate runs
with `ddl-auto: validate` and refuses to start if the entities and the schema diverge. Each
migration begins with a prose header explaining its intent and consequences.

## Consequences

* The schema history is reviewable and identical in every environment (35 migrations to
  date).
* Every entity change requires a migration.
* A migration that fails stops the application; this is intended (see V29).
