# Database Schema

**Language:** English · [Português (Brasil)](pt-br/database-schema.md) · [Documentation index](README.md)

## Summary

The platform stores its data in PostgreSQL 16, in 17 tables of the `public` schema. Flyway
owns the schema through 35 versioned migrations, and Hibernate only validates the mapping at
startup ([ADR 0004](adr/0004-flyway-owns-the-schema.md)). The `member` table is the centre
of the model: almost every other table refers to it. This page describes the schema as the
migrations leave it, grouped by subject.

**Verification.** On 2026-11-30, the application was started against an empty PostgreSQL
16.14 database: Flyway applied the 35 migrations without error, Hibernate validated the
mapping against the resulting schema, and the health endpoint answered. The tables, keys and
constraints below were read from that database.

## 1. People, access and records

```mermaid
erDiagram
    member {
        uuid id PK
        varchar slug UK
        varchar full_name
        varchar email UK "unique ignoring case"
        varchar member_role
        varchar status
        bigint auth_version
        timestamp deleted_at
    }
    member_permission {
        uuid member_id PK, FK
        varchar permission PK
        uuid granted_by FK
    }
    role_history {
        bigint id PK
        uuid member_id FK
        varchar member_role
        date started_at
        date ended_at
        uuid recorded_by FK
    }
    invite_tokens {
        uuid id PK
        varchar token_hash UK
        varchar role
        timestamptz expires_at
        uuid created_by FK
        uuid used_by FK
    }
    audit_log {
        bigint id PK
        uuid actor_member_id FK
        varchar action
        varchar entity_type
        timestamp occurred_at
    }
    research_area {
        smallint id PK
        varchar slug UK
    }
    member_area {
        uuid member_id PK, FK
        smallint area_id PK, FK
        boolean is_primary
    }

    member ||--o{ member_permission : "holds"
    member ||--o{ role_history : "has"
    member ||--o{ invite_tokens : "creates"
    member |o--o{ audit_log : "acts in"
    member ||--o{ member_area : "works in"
    research_area ||--o{ member_area : "groups"
```

| Table | Holds | Notes |
|---|---|---|
| `member` | One row per person: identity, academic role, public profile, contact links with per link visibility flags, credentials | Soft deleted through `deleted_at`. `email` is unique, also ignoring case (V29). `auth_version` invalidates every session when incremented ([ADR 0002](adr/0002-session-cookie-and-versioned-jwt.md)). |
| `member_permission` | Hidden capabilities: `MANAGE_PLATFORM`, `ADVISE_PROJECTS` | Separate from the public academic role ([ADR 0003](adr/0003-academic-roles-separate-from-permissions.md)) |
| `role_history` | Each period a member held an academic role | An open period (`ended_at` null) is allowed only for an assignable role |
| `invite_tokens` | Invitations issued in the Central de Comando | Only the SHA-256 hash of the token is stored |
| `audit_log` | Administrative actions | Append only: row level security allows only insert and select, and triggers reject update and delete ([ADR 0006](adr/0006-append-only-audit-log.md)) |
| `research_area` | Research areas, with names in PT, EN and FR and a display colour | Seeded by V2 |
| `member_area` | Areas of each member, one of them marked as primary | |
| `professor` | Institutional profile of the head of the laboratory | Single row, seeded by V3; no relations |

## 2. Research content and news

```mermaid
erDiagram
    member {
        uuid id PK
    }
    project {
        uuid id PK
        varchar slug UK
        varchar status
        smallint year
        jsonb tags
    }
    member_project {
        uuid project_id PK, FK
        uuid member_id PK, FK
        varchar role
        varchar contribution
    }
    publication {
        uuid id PK
        text title
        smallint year
        varchar type
        varchar status
        varchar approval_status
        uuid submitted_by FK
        uuid reviewed_by FK
    }
    authorship {
        uuid publication_id FK
        uuid member_id FK "null for external authors"
        varchar external_author_name
        smallint author_order
    }
    research_area {
        smallint id PK
    }
    project_area {
        uuid project_id PK, FK
        smallint area_id PK, FK
    }
    publication_area {
        uuid publication_id PK, FK
        smallint area_id PK, FK
    }
    news {
        uuid id PK
        varchar title_pt
        date published_on
        jsonb tags
    }
    news_category {
        uuid news_id PK, FK
        varchar category PK
    }
    news_member {
        uuid news_id PK, FK
        integer position PK
        uuid member_id FK
    }

    member ||--o{ member_project : "takes part"
    project ||--o{ member_project : "has"
    project ||--o{ project_area : "classified in"
    research_area ||--o{ project_area : ""
    publication ||--o{ authorship : "has"
    member |o--o{ authorship : "authors"
    member |o--o{ publication : "submits, reviews"
    publication ||--o{ publication_area : "classified in"
    research_area ||--o{ publication_area : ""
    news ||--o{ news_category : "tagged"
    news ||--o{ news_member : "mentions"
    member ||--o{ news_member : "appears in"
```

| Table | Holds | Notes |
|---|---|---|
| `project` | Research projects, with title and description in PT, EN and FR | `slug` is unique |
| `member_project` | Participation of members in projects | `role` is `LEAD`, `CO_LEAD` or `RESEARCHER` |
| `project_area` | Areas of each project | |
| `publication` | Publications and their moderation state | `approval_status` is `PENDING`, `APPROVED` or `REJECTED`; submissions from the portal start as pending |
| `authorship` | Ordered authors of each publication, members or external | No primary key; rows are written by native queries in `PublicationRepository` |
| `publication_area` | Areas of each publication | |
| `news` | News items with title and subtitle in three languages, image, optional link and free tags | At most 12 tags, stored as a JSON array ([ADR 0007](adr/0007-news-replaces-impacts.md)) |
| `news_category` | Categories of each item: `AWARD`, `SCHOLARSHIP`, `NATIONAL`, `INTERNATIONAL` | |
| `news_member` | Members associated with an item, in display order | |

## 3. Value domains

Some columns are restricted by `CHECK` constraints in the database; others only by Java
enumerations in the application.

| Column | Values | Enforced by |
|---|---|---|
| `member.member_role`, open `role_history` periods, unused `invite_tokens` | `UNDERGRAD`, `MASTER`, `DOCTORATE`, `COLLABORATOR`, `HEAD` | Database |
| `member_permission.permission` | `MANAGE_PLATFORM`, `ADVISE_PROJECTS` | Database |
| `publication.approval_status` | `PENDING`, `APPROVED`, `REJECTED` | Database |
| `news_category.category` | `AWARD`, `SCHOLARSHIP`, `NATIONAL`, `INTERNATIONAL` | Database |
| `member.joined_semester`, `member.joined_month` | Formats `YYYY.1` or `YYYY.2`, and `YYYY-MM` | Database |
| `member.exchange_state` | A Brazilian state code, only when `exchange_country` is `BR` | Database |
| `member.status` | `ACTIVE`, `COMPLETED`, `INACTIVE` | Application |
| `member.undergrad_program` | `COMPUTER_ENGINEERING`, `ARTIFICIAL_INTELLIGENCE` | Application |
| `project.status` | `ACTIVE`, `COMPLETED` | Application |
| `publication.type` | `JOURNAL`, `CONFERENCE`, `DISSERTATION`, `THESIS` | Application |
| `publication.status` | `PUBLISHED`, `IN_PROGRESS`, `COMPLETED` | Application |

The legacy roles `MANAGER` and `COORDINATOR` still exist in the Java enumeration so that old
rows can be read, but V31 migrated them and the database no longer accepts them.

## 4. Deletion behaviour

Members are soft deleted, so their rows remain. If a member row is ever removed physically,
the database cascades the removal to `member_area`, `member_permission`, `member_project`,
`news_member` and `role_history`, and sets the reference to null in `authorship`,
`publication` and `audit_log`. References from `invite_tokens`, `member_permission.granted_by`
and `role_history.recorded_by` have no delete rule, so they prevent the removal of a member
who issued invitations, granted permissions or recorded role changes.

## 5. Personal data

The `member` table holds personal data under the LGPD: name, login and contact email,
photo, biographies, profile links, academic programme, exchange country and state, date of
joining, and credential hashes. Visibility flags (`show_email`, `show_linkedin` and others)
control which contact data the public API returns. The `audit_log.payload_json` column may
record changed values. The institutional documentation on personal data, scheduled for the
third phase, builds on this inventory.

## 6. Migration conventions

* Migrations live in `laps-api/src/main/resources/db/migration` and are named `V<n>__<description>.sql`.
* An applied migration is never edited; every change is a new migration.
* Each migration opens with a prose header that states its intent and consequences.
* V2 to V5 and V13 load initial data: research areas, the professor, members, publications and biographies.
* Before the first deployment against existing data, run the triage query in V29, which finds emails that differ only in case.

## Next documents

[API reference](api-reference.md) · [Architecture: building blocks](architecture/README.md#5-building-block-view)

*Verified against the code at commit `e67720d8` (2026-11-30).*
