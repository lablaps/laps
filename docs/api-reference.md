# API Reference

**Language:** English · [Português (Brasil)](pt-br/api-reference.md) · [Documentation index](README.md)

## Summary

The API is a REST interface under `/api/v1` that exchanges JSON over HTTPS and keeps the
session in a cookie. Its endpoints fall into four groups by access level: public reads,
authentication and invitations, the member portal, and the administrative console (Central
de Comando). This page lists every endpoint with its purpose. Request and response fields
are defined by the Java records declared in each controller, which are the authoritative
contract.

## 1. Conventions

| Aspect | Rule |
|---|---|
| Base path | `/api/v1` |
| Format | JSON. Uploads use `multipart/form-data` with a single field named `file`. |
| Session | Cookie `laps_jwt` (`HttpOnly`, `Secure`, `SameSite=Lax`), set by login or by invitation registration. Browser clients must send credentials (`credentials: "include"`). |
| Access levels | Anonymous; `MEMBER`; `MANAGER`. The level is recomputed from the database on every request ([ADR 0003](adr/0003-academic-roles-separate-from-permissions.md)). |
| Identifiers | Members and projects accept either the public slug or the UUID; other resources use the UUID. |
| Pagination | Paged endpoints accept `page` (from 0) and `size`, and return a Spring Data page object (`content`, `number`, `size`, `totalElements`, `totalPages`). Endpoints that accept `sort` are marked. |
| Locked accounts | A member whose password is temporary receives `403` on portal writes until the password is changed. |

### Proof of work

Login, first password setup and invitation registration require a proof of work
([ADR 0009](adr/0009-authentication-abuse-controls.md)). The client obtains a challenge from
`GET /auth/challenge`, which returns `nonce`, `difficultyBits` and `expiresInSeconds`. It then
searches for a string `solution` such that `SHA-256(nonce + ":" + solution)` begins with at
least `difficultyBits` zero bits, and sends both values as `powNonce` and `powSolution`.

### Errors

Every error body has the form `{ "code", "message", "timestamp" }`.

| Status | `code` | Typical cause |
|---|---|---|
| 400 | `validation_failed` | A request field failed validation; `message` lists the fields |
| 400 | `bad_request` | Other invalid input |
| 401 | `unauthenticated` | Invalid credentials |
| 401 | `unauthenticated_v3` | No valid session on a protected path (emitted by the security chain) |
| 403 | `forbidden` | Insufficient access level, or a locked account |
| 404 | `not_found` | Unknown resource |
| 409 | `conflict` | Uniqueness violation, such as an email already in use |
| 410 | `gone` | Expired or used invitation |
| 413 | `file_too_large` | Upload above the size limit |
| 415 | `unsupported_media_type` | Upload of a type that is not accepted |
| 429 | `rate_limited` | Rate limit reached; the `Retry-After` header gives the wait in seconds |

## 2. Public reads

Anonymous access, `GET` only. Member data passes through `MemberPublicView`, which omits
hidden contact fields unless the caller is a manager.

| Method | Path | Purpose |
|---|---|---|
| GET | `/members` | Paged list of members; filters `role`, `status`; accepts `sort` |
| GET | `/members/{slugOrId}` | One member's public profile |
| GET | `/projects` | All projects |
| GET | `/projects/{slugOrId}` | One project |
| GET | `/publications` | Paged search; filters `q`, `yearFrom`, `yearTo`, `memberId`, `status`, `type`, `hasDoi`; accepts `sort` |
| GET | `/areas` | Research areas |
| GET | `/professor` | Institutional profile of the head of the laboratory |
| GET | `/graph` | Nodes and edges of the collaboration network |
| GET | `/news` | Paged news; filters `category` (`AWARD`, `SCHOLARSHIP`, `NATIONAL`, `INTERNATIONAL`), `memberId`; default page size 12 |
| GET | `/news/{id}` | One news item |

## 3. Authentication and invitations

Served by a separate, permissive filter chain; abuse is controlled by proof of work and rate
limits rather than by session ([ADR 0009](adr/0009-authentication-abuse-controls.md)).

| Method | Path | Purpose |
|---|---|---|
| GET | `/auth/challenge` | Issue a proof of work challenge |
| POST | `/auth/login` | Sign in with `username` (slug) or `email`, `password` and the proof of work; sets the session cookie |
| POST | `/auth/set-password` | Set the first password of an account that has none; answers identically whether or not the account exists |
| POST | `/auth/logout` | Clear the session cookie |
| GET | `/invites/{token}` | Validate an invitation token |
| POST | `/invites/{token}/register` | Create an account from an invitation, with proof of work; sets the session cookie |

## 4. Member portal

Requires `MEMBER` or `MANAGER`. Every path is relative to the authenticated member.

| Method | Path | Purpose |
|---|---|---|
| GET | `/me` | Own profile and account flags |
| PUT | `/me` | Update own profile |
| PUT | `/me/password` | Change own password; rotates the session |
| POST | `/me/email/request-verification` | Send a verification code to the login email (shown on screen when no email provider is configured) |
| POST | `/me/email/verify` | Confirm the email with the code |
| GET | `/me/advisors` | Members eligible to advise a project |
| GET | `/me/projects` | Own project links |
| PUT | `/me/projects` | Replace own project links |
| POST | `/me/projects/new` | Create a project, optionally with an advisor; title and description are machine translated |
| GET | `/me/publications` | Own publications |
| POST | `/me/publications` | Submit a publication for moderation |
| POST | `/me/media/photo` | Upload a profile photo |
| POST | `/me/media/banner` | Upload a profile banner (scheduled for retirement, see [Roadmap](roadmap.md)) |

## 5. Administrative console

Requires `MANAGER`. Changes to members, credentials and permissions are recorded in the audit
log ([ADR 0006](adr/0006-append-only-audit-log.md)).

**Members and access**

| Method | Path | Purpose |
|---|---|---|
| GET | `/admin/members` | Full roster, with account flags and management access |
| POST | `/admin/members` | Create a member; returns a temporary password |
| PUT | `/admin/members/{id}` | Update a member's record |
| DELETE | `/admin/members/{id}` | Soft delete a member |
| POST | `/admin/members/{id}/promote` | Change the academic role, recorded in the role history |
| PUT | `/admin/members/{id}/management-access` | Grant or revoke access to the Central de Comando |
| POST | `/admin/members/{id}/reset-password` | Issue a temporary password and revoke all sessions |
| PUT | `/admin/members/{id}/projects` | Replace a member's project links |
| GET | `/admin/auth-status` | Password and email verification state of every account |
| POST | `/admin/invites` | Create an invitation for a given academic role |

**Content**

| Method | Path | Purpose |
|---|---|---|
| GET | `/admin/publications` | All publications with their authors |
| POST | `/admin/publications` | Create a publication with author links |
| PUT | `/admin/publications/{id}` | Update a publication and its authors |
| DELETE | `/admin/publications/{id}` | Delete a publication |
| GET | `/admin/publications/pending` | Submissions awaiting moderation |
| POST | `/admin/publications/{id}/approve` | Approve a submission |
| POST | `/admin/publications/{id}/reject` | Reject a submission, with an optional note |
| POST | `/admin/projects` | Create a project |
| PUT | `/admin/projects/{id}` | Update a project |
| PUT | `/admin/projects/{id}/members` | Replace a project's participants |
| DELETE | `/admin/projects/{id}` | Delete a project |
| POST | `/admin/news` | Publish a news item |
| PUT | `/admin/news/{id}` | Update a news item |
| DELETE | `/admin/news/{id}` | Delete a news item |
| POST | `/admin/media/photo` | Upload a photo and return its address |
| GET | `/admin/audit` | Audit log, newest first; `size` is capped at 200 |

## 6. Outside the API

| Path | Purpose |
|---|---|
| `/actuator/health` | Health check used by Docker Compose and by Render |
| `/uploads/**` | Media stored on the local disk when Cloudinary is not configured |
| Interface routes | When the API serves the frontend, `SpaController` returns `index.html` for each route of the single page application |

## Next documents

[Database schema](database-schema.md) · [Architecture: runtime view](architecture/README.md#6-runtime-view)

*Verified against the code at commit `e67720d8` (2026-11-30).*
