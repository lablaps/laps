# Contributing

**Language:** English · [Português (Brasil)](pt-br/contributing.md) · [Documentation index](README.md)

## Summary

Changes reach `main` through a branch and a reviewed pull request. Every push to `main`
publishes the frontend on Vercel, so `main` must always be in a deployable state. Before a
pull request, run the checks in [Testing](testing.md); a change in behaviour updates the
documentation in both languages; an architectural change comes with an ADR. Security
problems are never reported in public: follow [`SECURITY.md`](../SECURITY.md).

## 1. Workflow

1. Create a branch from `main` named after the change, for example `fix/news-route-permission`.
2. Make small commits, each with a single purpose. Code, documentation and formatting go in
   separate commits.
3. Run the checks in [Testing](testing.md#1-how-to-run) and record the result in the pull
   request.
4. Open a pull request into `main` describing the problem, the change and the evidence.
5. Merge after review. The push to `main` triggers `.github/workflows/vercel.yml`, which
   publishes the frontend.

**Commit messages** follow Conventional Commits, as in the recent history:
`type(scope): description`, with types such as `feat`, `fix`, `docs`, `ci`, `chore`.

## 2. Code conventions

**Comments explain why, not what.** Most non-obvious blocks in the codebase state the reason
for the code, often naming the defect it prevents. New code follows the same practice; a
comment that repeats the code is removed.

| Area | Convention |
|---|---|
| Backend errors | Throw `ResponseStatusException`; `GlobalExceptionHandler` renders it ([API reference](api-reference.md#errors)) |
| Backend tests | Plain JUnit and Mockito, objects built with `new`, a `@DisplayName` per test written as a claim about behaviour |
| Schema | A new Flyway migration with a prose header; an applied migration is never edited ([ADR 0004](adr/0004-flyway-owns-the-schema.md)) |
| Authorization | Authority is resolved from the database on each request; never read a role from the token ([ADR 0003](adr/0003-academic-roles-separate-from-permissions.md)) |
| Integrations | A new external service degrades instead of failing the request ([ADR 0005](adr/0005-degrade-external-integrations.md)) |
| Interface text | Written in Brazilian Portuguese first, with English and French translations; no dashes |
| Interface code | Portal components live in `routes/portal.tsx`; shared components in `components/` |
| Visual design | Follow [`laps-signal-lab/DESIGN.md`](../laps-signal-lab/DESIGN.md); light theme only |

## 3. Documentation

* Documentation lives in `docs/` (English) and `docs/pt-br/` (Brazilian Portuguese), with the
  same file names in both. A change updates both languages in the same pull request.
* Documents use no dashes, neither in prose nor as decoration.
* Each page ends with the commit at which it was verified against the code; update it when
  the page is checked again.
* An architectural decision is recorded as a new ADR from the template in
  [`adr/README.md`](adr/README.md). An accepted ADR is not rewritten; a new one supersedes it.

## 4. Data and secrets

* Never commit `.env` or any credential. `.env.example` lists the variables with empty or
  example values.
* Never copy real members' personal data into issues, pull requests, test fixtures or
  documentation. Member records are subject to the LGPD.
* Do not create accounts in shared environments without the coordination's agreement.

## 5. Reporting problems

| Kind | Channel |
|---|---|
| Security vulnerability | Email, as described in [`SECURITY.md`](../SECURITY.md); never a public issue |
| Defect | Issue with steps to reproduce, expected and observed behaviour |
| Proposal | Issue that states the problem, the evidence and its horizon in the [Roadmap](roadmap.md#6-proposing-an-item) |

## Next documents

[Testing](testing.md) · [Roadmap](roadmap.md) · [Architectural decisions](adr/README.md)

*Verified against the code at commit `e67720d8` (2026-11-30).*
