# Roadmap

**Language:** English · [Português (Brasil)](pt-br/roadmap.md) · [Documentation index](README.md)

## Summary

This roadmap sets out where the platform can go from its current state, in three horizons.
The first puts what exists into production safely. The second completes work that is
already planned. The third proposes directions in which the platform can grow as the
information system of a research group. Items in the first two horizons come from the
[risks and technical debt](architecture/README.md#11-risks-and-technical-debt) and from the
planning documents in [`tasks/`](../tasks/todo.md). Items in the third are proposals: each
needs a decision by the laboratory coordination before work begins.

## 1. Positioning

University management systems typically handle enrolment, courses, grades, timetables and
staff records. LAPS is not such a system and should not become one. Those functions belong
to the university's institutional systems, and duplicating them would create a second,
inconsistent record of academic data. The platform's domain is the research group: its
people and their trajectory in the laboratory, projects, publications, news and recognition.
The directions below deepen that domain instead of moving into the university's.

## 2. Horizon 1: stabilise and deploy

Prerequisite for everything else, in order of execution.

| # | Item | Reason | Source |
|---|---|---|---|
| 1.1 | Permit `/news` in `SecurityConfig` and remove the `GET /api/v1/export` rule | The first returns 401 to anonymous visitors on the single image deployment; the second would expose any future export | [Testing](testing.md#4-gaps), [§11](architecture/README.md#11-risks-and-technical-debt) |
| 1.2 | Declare security headers for the frontend on Vercel | Pages are served without Content Security Policy or framing protection | [Deployment](deployment.md) |
| 1.3 | Add a continuous integration workflow: backend tests, type checking, lint, build | No check runs automatically | [Testing](testing.md#4-gaps) |
| 1.4 | Formatting commit, then the remaining lint errors | Lint becomes usable as a merge gate | [Testing](testing.md#3-frontend-checks) |
| 1.5 | Choose the backend host and deploy the API and database under `lapslab.com.br` | Data pages in production cannot load content | [ADR 0008](adr/0008-static-frontend-on-vercel.md), [ADR 0010](adr/0010-single-domain-lapslab.md) |
| 1.6 | Before the first migration against existing data: run the V29 triage query, take a snapshot, deploy, verify | V29 stops startup if two emails differ only in case | `tasks/todo.md`, task 8 |
| 1.7 | End to end check, anonymous and authenticated, on the deployed platform | Pending checkpoint of the roles plan | `tasks/todo.md` |

## 3. Horizon 2: complete planned work

| # | Item | Source |
|---|---|---|
| 2.1 | Team page: academic tiers as a hierarchy, with the collaboration network below; undergraduates grouped by programme | `tasks/todo.md`, round 3, phase 11 |
| 2.2 | Members change their own undergraduate programme in the portal | Round 3, phase 12 |
| 2.3 | Email first onboarding; password change suggested rather than forced | Round 3, phase 13 |
| 2.4 | Dedicated Google Scholar field on the member profile | Round 1, phase 4 ([profile plan](superpowers/plans/2026-11-14-public-profile-and-credibility.md)) |
| 2.5 | Upload path to replace legacy circular photos | Round 1, phase 5 |
| 2.6 | Retire the banner editor, then the banner columns and `POST /me/media/banner` | Round 1, phase 6 |
| 2.7 | Database as the single source of truth for publications and research areas | Round 1, phase 8 |
| 2.8 | Fix the hooks warnings in `admin.tsx`, remove dead code and the unused `bun.lock` | Round 1, phase 7 |
| 2.9 | Correct or remove `laps-signal-lab/Dockerfile` | [§11](architecture/README.md#11-risks-and-technical-debt) |
| 2.10 | Upgrade to Spring Boot 4; 3.5 is the last 3.x line | §11 |
| 2.11 | Bring `tasks/todo.md` up to date: the session hardening it lists as pending is already implemented ([ADR 0002](adr/0002-session-cookie-and-versioned-jwt.md)) | §11 |

## 4. Horizon 3: directions for growth

Each direction states what exists today, what it would add, and the decision it requires.

### 4.1 Academic trajectory and advising

**Today.** `role_history` records each period a member held an academic role, with dates;
the `ADVISE_PROJECTS` permission marks who may advise; projects record `LEAD`, `CO_LEAD` and
`RESEARCHER` participation.
**Direction.** An internal view of each member's trajectory in the laboratory (entry,
transitions, completion), and advising as an explicit record between members rather than an
inference from projects.
**Decision.** Which advising data the laboratory wants to keep, and on what legal basis.

### 4.2 Bibliographic metadata by identifier

**Today.** Publications are typed by hand, with an optional DOI; members may link a Lattes
curriculum; a Google Scholar field is planned.
**Direction.** Complete a publication from its DOI using a public bibliographic metadata
service, and record each member's ORCID iD, reducing manual entry and errors.
**Decision.** Which service to use. Like every integration, it must degrade instead of
failing the request ([ADR 0005](adr/0005-degrade-external-integrations.md)).

### 4.3 Institutional reports

**Today.** The data needed for reports exists (publications by year and type, projects,
academic roles over time), but there is no way to extract it. A security rule for
`GET /api/v1/export` remains without an endpoint behind it.
**Direction.** An export restricted to managers, covering a chosen period, in formats suited
to institutional and funding agency reports. In line with the site's direction, such figures
belong in internal reports, not as counters on public profiles.
**Decision.** The formats and periods the coordination and the graduate programme require.

### 4.4 Personal data governance (LGPD)

**Today.** Members are soft deleted; visibility flags control which contact data is public;
the audit log is append only.
**Direction.** A self-service export of a member's own data; a defined retention period
after a member leaves; a recorded legal basis for each category of data. One point needs a
decision before any of this: the audit log records request contents, which may include
names and emails, in a table that the database forbids deleting from. Deletion requests and
the integrity of the audit trail must be reconciled, for example by recording identifiers
instead of values.
**Decision.** Retention periods and legal bases, with the university's data protection
officer. This direction connects to the institutional documentation planned for the third
phase.

### 4.5 Accessibility

**Today.** No accessibility assessment has been recorded.
**Direction.** Assess the public site and the portal against WCAG 2.2, level AA, and correct
what is found. Brazilian law requires accessibility on websites maintained by public bodies
(Lei nº 13.146/2015, art. 63).
**Decision.** None beyond scheduling.

## 5. Guidance for future work

These principles keep new work consistent with the decisions already taken.

1. **Change the architecture only through an ADR.** To revisit a decision, such as the single
   deployable ([ADR 0001](adr/0001-single-deployable-monolith.md)), write a new record that
   supersedes it.
2. **Never edit an applied migration.** Every schema change is a new migration with a prose
   header ([ADR 0004](adr/0004-flyway-owns-the-schema.md)).
3. **Integrations degrade.** A missing or failing external service never fails the request
   ([ADR 0005](adr/0005-degrade-external-integrations.md)).
4. **Authority comes from the database.** Never trust a role carried by the token
   ([ADR 0002](adr/0002-session-cookie-and-versioned-jwt.md),
   [ADR 0003](adr/0003-academic-roles-separate-from-permissions.md)).
5. **Keep the site's direction.** The person before the numbers: no volume counters on
   profiles, light theme only, no dashes in interface text or documents.
6. **One phase at a time.** Each phase is approved by the coordination before the next
   begins.
7. **Documentation moves with the code.** A change in behaviour updates the documentation in
   both languages in the same change ([Contributing](contributing.md)).

## 6. Proposing an item

Open an issue that states the problem, the evidence and the horizon it belongs to. An item
that changes the architecture includes a draft ADR. The coordination approves the item and
its place in the order before work begins.

## Next documents

[Contributing](contributing.md) · [Architecture: risks](architecture/README.md#11-risks-and-technical-debt)

*Verified against the code at commit `e67720d8` (2026-11-30).*
