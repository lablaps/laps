# Architecture Description

**Language:** English · [Português (Brasil)](../pt-br/architecture/README.md) · [Documentation index](../README.md)

This document describes the architecture of the LAPS platform following the
[arc42](https://arc42.org) template. Sections 1 to 4 give the overall picture. Sections 5 to
8 describe the structure and behaviour in increasing detail. Sections 9 to 12 record
decisions, quality requirements, risks and terminology. The diagrams referred to throughout
are in the [C4 model](c4-model.md).

## Contents

1. [Introduction and goals](#1-introduction-and-goals)
2. [Constraints](#2-constraints)
3. [Context and scope](#3-context-and-scope)
4. [Solution strategy](#4-solution-strategy)
5. [Building block view](#5-building-block-view)
6. [Runtime view](#6-runtime-view)
7. [Deployment view](#7-deployment-view)
8. [Crosscutting concepts](#8-crosscutting-concepts)
9. [Architecture decisions](#9-architecture-decisions)
10. [Quality requirements](#10-quality-requirements)
11. [Risks and technical debt](#11-risks-and-technical-debt)
12. [Glossary](#12-glossary)

## 1. Introduction and goals

### 1.1 Purpose

LAPS (Laboratório de Aquisição e Processamento de Sinais) is a research laboratory at the
Universidade Estadual do Maranhão. The platform presents the laboratory publicly and
supports its internal administration. It has three functional areas:

| Area | Purpose |
|---|---|
| Public website | Presents members, research areas, projects, publications, news, prizes and scholarships, exchange programmes and institutional partners |
| Member portal | Lets each member maintain their own profile, research interests, publications and project participation |
| Central de Comando | Lets administrators manage the roster, invitations, credentials, publications, projects and news, and consult the audit log |

### 1.2 Quality goals

| Priority | Quality goal | Motivation |
|---|---|---|
| 1 | **Confidentiality and integrity of member data** | The platform stores personal data subject to the LGPD; administrative actions must be traceable |
| 2 | **Maintainability by successive maintainers** | Maintainers are students who change over time; the code must explain its own reasoning |
| 3 | **Operability at low cost** | The laboratory has no dedicated operations budget; the system must run on free or institutional infrastructure and tolerate missing external services |
| 4 | **Credibility as a research group** | The public site should present people and their research, not volume metrics |

### 1.3 Stakeholders

| Stakeholder | Expectation |
|---|---|
| Laboratory head and supervisors | Accurate public presentation; clear understanding of how data are handled |
| Members | Control over their own public profile |
| Administrators | Efficient management of the roster and content |
| Maintainers | A system they can run, understand and change safely |
| Visitors | Accessible information in Portuguese, English or French |

## 2. Constraints

| Type | Constraint |
|---|---|
| Technical | Java 21 and Spring Boot 3.5 for the backend; React 19 for the frontend; PostgreSQL as the only database |
| Technical | Hosting on free tier services or institutional servers |
| Organisational | One active maintainer; continuity depends on documentation and code comments |
| Legal | Member data are personal data under the LGPD (Lei nº 13.709/2018) |
| Conventions | Portuguese first interface with EN and FR translations; light theme only; no dashes in interface text |

## 3. Context and scope

### 3.1 Business context

See the [system context diagram](c4-model.md#level-1-system-context).

| Partner | Input to the platform | Output from the platform |
|---|---|---|
| Visitor | Navigation, search | Public pages in three languages |
| Member | Profile data, publications, project links | Personal portal |
| Administrator | Roster changes, invitations, news | Administrative console, audit trail |
| Email provider | Delivery status | Email verification codes |
| Cloudinary | Media URLs | Uploaded photos |
| MyMemory | Translations | Biographies and project texts in their original language |

### 3.2 Technical context

All interaction uses HTTPS. The frontend calls the REST API under `/api/v1` with JSON
bodies and an HTTP-only session cookie. The API reaches PostgreSQL through JDBC and the
external services through their HTTPS APIs.

## 4. Solution strategy

| Goal | Approach |
|---|---|
| Simple operation | One deployable artefact that can serve the API and the compiled frontend together ([ADR 0001](../adr/0001-single-deployable-monolith.md)) |
| Data confidentiality | Session token in an HTTP-only cookie, authority recomputed from the database on every request, tokens invalidated on password change ([ADR 0002](../adr/0002-session-cookie-and-versioned-jwt.md)) |
| Least privilege | Public academic role kept apart from internal permissions ([ADR 0003](../adr/0003-academic-roles-separate-from-permissions.md)) |
| Traceability | Audit log that the database itself makes append-only ([ADR 0006](../adr/0006-append-only-audit-log.md)) |
| Abuse resistance | Proof of work, two-key rate limiting and an email budget on authentication flows ([ADR 0009](../adr/0009-authentication-abuse-controls.md)) |
| Low cost resilience | Every external integration has a local fallback ([ADR 0005](../adr/0005-degrade-external-integrations.md)) |
| Safe evolution | Versioned schema migrations; the ORM only validates ([ADR 0004](../adr/0004-flyway-owns-the-schema.md)) |

## 5. Building block view

### 5.1 Level 1: containers

| Container | Technology | Responsibility | Source |
|---|---|---|---|
| Single page application | React 19, TanStack Router and Start, Vite 7, Tailwind 4 | User interface | `laps-signal-lab/` |
| API application | Spring Boot 3.5.16, Java 21 | REST API, security, business rules | `laps-api/` |
| Database | PostgreSQL 16 | Persistent state | `laps-api/src/main/resources/db/migration/` |

Diagram: [containers](c4-model.md#level-2-containers).

### 5.2 Level 2: API components

The API is organised by subject, one Java package per subject under `br.uema.laps`.

| Package | Responsibility |
|---|---|
| `member` | Members, academic roles, public profile view |
| `project`, `publication`, `area`, `professor` | Research content |
| `news` | News items, including prizes and scholarships |
| `portal` | Self-service for the logged-in member |
| `admin` | Central de Comando |
| `invite` | Invitations for new members |
| `security` | Authentication, session, permissions, rate limiting |
| `audit`, `roletracking` | Audit log and role history |
| `media`, `email`, `translate` | Adapters for external services |
| `graph` | Collaboration network data |
| `config`, `web` | Configuration and delivery of the compiled frontend |

The persistent entities are `Member`, `Project`, `Publication`, `ResearchArea`, `Professor`,
`MemberProject`, `News`, `RoleHistory`, `InviteToken` and `AuditLog`.

The REST API is divided into three groups:

| Group | Prefix | Access |
|---|---|---|
| Public | `/api/v1/members`, `/projects`, `/publications`, `/areas`, `/professor`, `/graph`, `/news` | Anonymous; member data redacted by `MemberPublicView` |
| Portal | `/api/v1/me/**` | Any authenticated member, own data only |
| Administrative | `/api/v1/admin/**` | Members with management access |

Authentication lives under `/api/v1/auth` and invitations under `/api/v1/invites`. Both are
served by a separate filter chain that admits anonymous requests. Uploaded media under
`/uploads/**` are public.

Diagram: [API components](c4-model.md#level-3-components-of-the-api-application).

### 5.3 Level 2: frontend

Each file in `laps-signal-lab/src/routes/` is a page. `src/lib/api.ts` is the typed API
client.

| Route | Page |
|---|---|
| `/` | Home |
| `/team`, `/team/$uuid` | Team and public member profile |
| `/noticias`, `/premios-e-bolsas` | News; prizes and scholarships |
| `/projects`, `/exchange` | Projects; exchange programmes |
| `/aboutus`, `/contact` | About; contact |
| `/login`, `/join/$token` | Sign in; registration by invitation |
| `/portal` | Member portal |
| `/admin` | Central de Comando |

Two addresses redirect: `/news` to `/noticias`, and the former `/impactos` to
`/premios-e-bolsas`.

## 6. Runtime view

### 6.1 Sign in

```mermaid
sequenceDiagram
    participant B as Browser (SPA)
    participant A as API
    participant D as Database
    B->>A: GET /api/v1/auth/challenge
    A-->>B: proof of work challenge
    B->>B: solve challenge
    B->>A: POST /api/v1/auth/login (email, password, solution)
    A->>A: verify solution, check rate limits
    A->>D: load member, verify BCrypt hash
    A-->>B: Set-Cookie: session JWT (HttpOnly, SameSite=Lax)
    Note over B,A: every later request
    B->>A: request with cookie
    A->>D: load member, compare auth version, resolve authority
    A-->>B: response
```

A member whose account has no password yet defines one through
`POST /api/v1/auth/set-password`. The endpoint answers identically whether or not the account
exists, so it cannot be used to discover members.

### 6.2 Registration by invitation

```mermaid
sequenceDiagram
    participant Ad as Administrator
    participant A as API
    participant D as Database
    participant N as New member
    Ad->>A: POST /api/v1/admin/invites
    A->>D: store SHA-256 hash of the invite token
    A-->>Ad: invitation link with token
    Ad-->>N: shares link
    N->>A: GET /api/v1/invites/{token}
    A-->>N: invitation details
    N->>A: POST /api/v1/invites/{token}/register (with proof of work)
    A->>D: create member, consume invitation
    A-->>N: session cookie
```

### 6.3 Password change

A password change by the member, or a password reset by an administrator, increments the
member's authentication version. Every token issued before the change carries the old
version and is rejected by the request filter.

## 7. Deployment view

### 7.1 Current deployment

```mermaid
flowchart LR
    U[Browser] -->|HTTPS| V["Vercel<br/>static files from<br/>laps-signal-lab/dist/client"]
    G[GitHub main branch] -->|workflow vercel.yml| V
```

Only the frontend is in production. The backend has no production host yet; see
[Deployment](../deployment.md).

### 7.2 Target deployment

```mermaid
flowchart LR
    U[Browser] -->|HTTPS| V["Vercel: lapslab.com.br<br/>frontend dist/client"]
    U -->|HTTPS, session cookie| P["Reverse proxy<br/>backend host under lapslab.com.br"]
    P --> A["laps-app container<br/>Spring Boot API"]
    A --> D[(PostgreSQL 16)]
    A --> M[Media volume or Cloudinary]
```

The backend is used as it is: the same Docker image, on an institutional server through
Docker Compose or on Render through `render.yaml`. The choice of host is open
([ADR 0008](../adr/0008-static-frontend-on-vercel.md)); both parts are served under
`lapslab.com.br` ([ADR 0010](../adr/0010-single-domain-lapslab.md)).

## 8. Crosscutting concepts

**Authentication and authorisation.** The session is a signed JWT in an HTTP-only cookie,
valid for one hour by default (`LAPS_JWT_TTL`). The token carries the member identifier and
an authentication version. The member's authority (`MEMBER` or `MANAGER`) is never read from
the token; it is resolved on every request from `LAPS_MANAGER_EMAILS` and the member's
`MANAGE_PLATFORM` permission.

**Academic roles and permissions.** The public role (`UNDERGRAD`, `MASTER`, `DOCTORATE`,
`COLLABORATOR`, `HEAD`) describes the person. The internal permissions (`MANAGE_PLATFORM`,
`ADVISE_PROJECTS`) describe what they may do. The legacy roles `MANAGER` and `COORDINATOR`
were migrated in V31 and can no longer be assigned.

**Security headers.** The API sets a Content Security Policy (`default-src 'self'`,
`connect-src 'self'`, `frame-ancestors 'none'`), a referrer policy and a permissions policy.
They protect the pages only when the API serves them; a separately hosted frontend must
declare them itself ([Deployment](../deployment.md#2-connecting-the-frontend-to-the-backend)).

**Credential storage.** Passwords and email verification codes are hashed with BCrypt (cost
12). Invitation tokens, which are long and random, are hashed with SHA-256. The difference is
deliberate and documented in `TokenHashing`.

**Identity.** The email address identifies a member. The database enforces uniqueness
ignoring case (V29).

**Persistence.** Flyway applies the versioned migrations at startup; Hibernate only validates
the schema. Each migration starts with a prose header that explains its intent and
consequences.

**Error handling.** Errors are raised as `ResponseStatusException` and rendered by
`GlobalExceptionHandler`.

**Internationalisation.** Interface texts are written in Portuguese with English and French
translations. MyMemory machine translates three kinds of content into the other languages:
biographies supplied at registration by invitation, Portuguese biographies saved in the portal
or the console without an English or French version, and the title and description of
projects created in the portal. When translation is unavailable, the original text is kept.

**Media.** Photos are stored on Cloudinary when configured, otherwise on the local media
directory.

**Testing.** Backend tests use JUnit 5, Mockito and AssertJ without starting Spring, except
for one context smoke test. Each test has a `@DisplayName` stated as a behaviour.

**Code comments.** Comments explain why a block exists and which failure it prevents.

## 9. Architecture decisions

The decisions are recorded as [Architecture Decision Records](../adr/README.md).

| ADR | Decision | Status |
|---|---|---|
| [0001](../adr/0001-single-deployable-monolith.md) | Single deployable monolith | Accepted |
| [0002](../adr/0002-session-cookie-and-versioned-jwt.md) | Session cookie with versioned JWT | Accepted |
| [0003](../adr/0003-academic-roles-separate-from-permissions.md) | Academic roles separate from permissions | Accepted |
| [0004](../adr/0004-flyway-owns-the-schema.md) | Flyway owns the schema | Accepted |
| [0005](../adr/0005-degrade-external-integrations.md) | External integrations degrade instead of failing | Accepted |
| [0006](../adr/0006-append-only-audit-log.md) | Append-only audit log | Accepted |
| [0007](../adr/0007-news-replaces-impacts.md) | News replaces the Impacts module | Accepted |
| [0008](../adr/0008-static-frontend-on-vercel.md) | Static frontend on Vercel, backend as it is | Accepted, backend host open |
| [0009](../adr/0009-authentication-abuse-controls.md) | Abuse controls on authentication | Accepted |
| [0010](../adr/0010-single-domain-lapslab.md) | Single domain: lapslab.com.br | Accepted |

## 10. Quality requirements

| Quality | Scenario | Expected response |
|---|---|---|
| Confidentiality | An administrator's management access is revoked | The next request from that member is treated as an ordinary member |
| Confidentiality | A member changes their password | Every other session of that member stops working |
| Integrity | Someone with database owner access tries to edit an audit entry | The database refuses the change |
| Abuse resistance | A script tries many passwords for one account | Requests are blocked per IP and per account after the configured limit (default 10 per minute) |
| Abuse resistance | A script requests many verification emails | Sending is limited to one per 60 seconds, 5 per account per day and 200 per day overall |
| Operability | The email provider is not configured | Verification codes are shown on screen and the flow completes |
| Maintainability | A new maintainer sets up the project | A working local environment following [Getting started](../getting-started.md) |

## 11. Risks and technical debt

| Item | Type | Impact | Mitigation |
|---|---|---|---|
| Backend not deployed | Risk | Data pages in production cannot load content | Select a host and connect the frontend ([Deployment](../deployment.md)) |
| `SameSite=Lax` cookie with frontend and backend on different sites | Risk | Login fails if the two hosts are not on the same site | Both served under `lapslab.com.br` ([ADR 0010](../adr/0010-single-domain-lapslab.md)); verify at deployment |
| V29 stops startup if two emails differ only in case | Risk | The first deployment against existing data may fail | Run the triage query in V29 beforehand |
| Security headers absent on the Vercel-hosted frontend | Risk | Pages are served without Content Security Policy or framing protection | Declare the headers in `vercel.json`, with `connect-src` including the backend address |
| `GET /api/v1/export` is permitted anonymously, but no endpoint implements it | Risk | An export endpoint added later would be public by default | Remove the rule, or review it when such an endpoint is created |
| Audit log protection on self-hosted PostgreSQL | Risk | The superuser created by the official image bypasses row level security | The V25 trigger also blocks the superuser |
| `laps-signal-lab/Dockerfile` (nginx image) copies `dist/` instead of `dist/client` | Debt | The image would not serve the application; no pipeline uses it | Correct or remove it |
| Lint reports 589 errors, mostly formatting | Debt | The lint step cannot serve as a merge gate | Formatting commit, then fix the remainder |
| No continuous integration for tests | Debt | Regressions can reach `main` | Add a test workflow |
| Media loss on Render free plan | Risk | Photos lost on redeploy without Cloudinary | Configure Cloudinary or use persistent storage |
| `LAPS_TRUSTED_PROXY_HOPS` unverified behind a proxy | Risk | One client could exhaust the login rate limit for everyone | Verify against the real proxy chain |
| Spring Boot 3.5 is the last 3.x line | Debt | Future upgrade to 4.x | Plan the upgrade |
| `/news` is forwarded by `SpaController` but not permitted in `SecurityConfig` | Defect | On the single image deployment, an anonymous visitor receives 401 at `/news` (confirmed on 2026-11-30); the Vercel deployment is unaffected | Add the route to the permitted list, with a test that requests every interface route anonymously ([Testing](../testing.md#4-gaps)) |
| No automated test runs the migrations or validates the mapping against PostgreSQL | Risk | A failing migration or a mapping mismatch would surface only at deployment; a manual run on 2026-11-30 passed | A test or CI job that starts the application against an empty PostgreSQL ([Testing](../testing.md#4-gaps)) |
| The audit log stores request contents, which may include personal data, in a table that forbids deletion | Risk | A request to erase personal data under the LGPD cannot be fully honoured | Decide how to reconcile erasure with audit integrity ([Roadmap](../roadmap.md#44-personal-data-governance-lgpd)) |
| `tasks/todo.md` lags behind the code | Debt | Planning documents misstate progress | Update after the documentation sequence |

## 12. Glossary

| Term | Meaning |
|---|---|
| Central de Comando | The administrative console at `/admin` |
| Portal | The member self-service area at `/portal` |
| Academic role | Public position of a member: undergraduate, master's, doctoral, collaborator, head |
| Permission | Internal capability: `MANAGE_PLATFORM` or `ADVISE_PROJECTS` |
| Authority | Security level resolved per request: `MEMBER` or `MANAGER` |
| Authentication version | Counter stored per member; incremented to invalidate older sessions |
| Proof of work | A small computation the browser solves before sensitive requests, to make automated abuse expensive |
| Prêmios e Bolsas | Prizes and scholarships, published as tagged news items |
| SPA | Single page application, the React frontend |
| LGPD | Lei Geral de Proteção de Dados, the Brazilian data protection law |

*Verified against the code at commit `e67720d8` (2026-11-30).*
