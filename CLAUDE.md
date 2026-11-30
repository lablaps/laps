# LAPS — lab platform (UEMA)

Public site, member portal and admin console for **LAPS** (Laboratório de Aquisição e
Processamento de Sinais) at Universidade Estadual do Maranhão. Portuguese-first,
with EN/FR translations. Runs as a single deployable: one Spring Boot jar serving
both the REST API and the compiled React SPA.

Roughly 7k lines of Java and 23k of TypeScript.

Human-facing documentation is bilingual: English in `docs/`, Brazilian Portuguese in
`docs/pt-br/` (same file names). It includes an arc42 description, C4 diagrams and ADRs.
When behaviour it describes changes, update both languages; the docs use no dashes.

## Layout

```
laps/
├── laps-api/            Spring Boot 3.5.16, Java 21 — REST API + serves the SPA
├── laps-signal-lab/     React 19 SPA (TanStack Start/Router, Vite 7, Tailwind 4)
├── Dockerfile           3-stage: SPA build → Maven build → JRE runtime (non-root)
├── docker-compose.yml   App + Postgres for local/on-prem
├── render.yaml          Render blueprint (web service + managed Postgres)
└── vercel.json          Static SPA deploy on Vercel (via .github/workflows/vercel.yml)
```

**Production today:** only the static SPA is live, on Vercel. The API and Postgres are
not deployed anywhere yet (see `docs/deployment.md`). Target domain: `lapslab.com.br`
for both (ADR 0010).

In the single-image deployment the SPA is compiled into the jar's `static/`, so it is
same-origin with no CORS. The current Vercel split is cross-origin and relies on
`LAPS_CORS_ALLOWED_ORIGINS`.

## Stack

**Backend** — Spring Boot 3.5.16 (web, data-jpa, security, validation, actuator),
Java 21, PostgreSQL, Flyway (35 migrations), Hibernate with `ddl-auto: validate`,
JJWT, Lombok, Cloudinary SDK, JUnit 5 + Mockito + AssertJ (177 tests).

**Frontend** — React 19, TanStack Router + Start, Vite 7, TypeScript 5.8,
Tailwind 4, shadcn/ui/Radix, TanStack Query, react-hook-form + Zod, Framer Motion,
Recharts, d3-force, lucide-react, sonner.

**External services** — Cloudinary (media; falls back to local disk), Brevo or
Resend (transactional email; falls back to on-screen codes), MyMemory (machine
translation of bios and of portal-created project texts; falls back to the source
text). Every integration degrades instead of failing the request.

## Domain

Ten entities: `Member`, `Project`, `Publication`, `ResearchArea`, `Professor`,
`MemberProject`, `News`, `RoleHistory`, `InviteToken`, `AuditLog`. Fifteen controllers
split three ways:

- **Public** (`/api/v1/members`, `/projects`, `/publications`, `/areas`, `/professor`, `/graph`, `/news`) — unauthenticated reads, redacted through `MemberPublicView`.
- **Portal** (`/api/v1/me/**`) — self-service for any logged-in member: profile, bio, research areas, publication submission, project links.
- **Admin** (`/api/v1/admin/**`) — the *Central de Comando*: roster, credentials, publications (authoring, authorship links and moderation), projects, audit log.

`MemberRole` is the public academic role: `UNDERGRAD`, `MASTER`, `DOCTORATE`,
`COLLABORATOR`, `HEAD`. `MANAGER` and `COORDINATOR` are deprecated legacy values
(V31 migrated them) and are not assignable. **This is not the security role.**
Administrative access lives in hidden `MemberPermission` capabilities:
`MANAGE_PLATFORM` (console) and `ADVISE_PROJECTS` (project advisor eligibility).
The security authority is `MEMBER` or `MANAGER`, resolved per request by
`ManagerAllowlist` from either (a) the `LAPS_MANAGER_EMAILS` allowlist or (b) the
`MANAGE_PLATFORM` capability.

## Security model

The distinctive design decisions, most of which exist because something was wrong
before:

- **JWT in an HttpOnly + Secure + SameSite=Lax cookie.** CSRF is disabled; `Lax` plus non-GET mutations is what covers it.
- **Authority is recomputed on every request** in `JwtAuthFilter`, never trusted from the token's claim — so a demotion takes effect immediately.
- **BCrypt cost 12** for passwords and the 6-digit email code; **SHA-256** for high-entropy invite tokens (`TokenHashing` — the split is deliberate and documented there).
- **Proof-of-work** challenge on login, set-password and invite registration.
- **Two-key rate limiting** (per-IP and per-account) in `AuthRateLimiter`, with a bounded key space.
- **`EmailSendBudget`** caps outbound mail: 60s cooldown, 5/account/day, 200/day globally — because the recipient of a verification code is a self-service field.
- **Append-only audit log** (V25).
- **Email is identity.** `member.email` feeds the manager allowlist, so both write paths (portal + invite) refuse allowlisted addresses and case-insensitive collisions, and V29 enforces `UNIQUE (lower(email))`.

## Conventions

**Comments explain why, not what — and name the failure they prevent.** This is
the codebase's strongest convention: most non-obvious block carries the reasoning,
often including the bug that motivated it. Match it. A comment that restates the
code is worse than none.

- Tests are plain JUnit + Mockito, constructed with `new`, no Spring context — except `ApplicationContextSmokeTest`, which is the only one that boots the app.
- `@DisplayName` on every test, written as a claim about behaviour.
- Migrations carry long prose headers explaining intent and consequences.
- Errors are `ResponseStatusException`, rendered by `GlobalExceptionHandler` (which exists because Spring's default resolver turned every one of them into a 401).
- Frontend: PT-BR user-facing strings; portal components live in `routes/portal.tsx`, shared ones in `components/`.

## Build & run

```bash
# Backend — ALWAYS skip the frontend for Java-only work.
# Without this, `npm ci` runs at generate-resources and wipes node_modules.
cd laps-api && mvn -Dskip.frontend=true test

# Frontend
cd laps-signal-lab && npm run dev          # Vite on :5173, expects API on :8080
npx tsc --noEmit && npx eslint src/...     # typecheck + lint

# Full stack
docker compose up --build -d               # needs .env — see .env.example
```

`application.yml` imports an optional `.env`; nothing is committed. `.env.example`
at the repo root is the canonical variable list.

## Open items

- **V29 halts startup if two members' emails collide case-insensitively**, intentionally; run the triage query in the file before migrating existing data. All 35 migrations apply cleanly to an empty Postgres 16 and Hibernate validates the result (checked by hand 2026-11-30; no automated test does this).
- **`/news` is forwarded by `SpaController` but missing from `SecurityConfig`'s permit list**, so anonymous `GET /news` gets 401 on the single-image deployment.
- **No test CI.** The only workflow (`vercel.yml`) deploys the SPA; tests and typecheck are manual.
- If the API is deployed to Render: Brevo blocks API calls from unrecognised IPs; Render's outbound ranges must be allowlisted or verification emails fail with a 502.
- Cloudinary unset on Render free tier means uploaded photos are destroyed on every redeploy.
- `LAPS_TRUSTED_PROXY_HOPS` is unverified on Render — wrong-too-low lets one attacker rate-limit every member out of login.
- Spring Boot 4.x is the eventual upgrade; 3.5 is the last 3.x line.
