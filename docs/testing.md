# Testing

**Language:** English · [Português (Brasil)](pt-br/testing.md) · [Documentation index](README.md)

## Summary

The backend has 177 automated tests in 32 classes, all passing, and none of them needs a
database. The frontend has no automated tests; its checks are type checking, lint and the
production build. No continuous integration runs any of these, so every check is run by hand
before a change is integrated. This page describes what the tests cover, how to run them and
where the gaps are.

## 1. How to run

```bash
cd laps-api && mvn -Dskip.frontend=true test      # backend, under a minute

cd laps-signal-lab
npx tsc --noEmit                                   # type checking
npm run lint                                       # ESLint, including formatting rules
npm run build                                      # production build
```

The `-Dskip.frontend=true` option is required: without it, the Maven build runs `npm ci` in
the frontend module and deletes its `node_modules`.

## 2. Backend tests

**Style.** Tests are plain JUnit 5 with Mockito and AssertJ. Objects are built with `new`,
without a Spring context, so the suite is fast and needs no infrastructure. Each test carries
a `@DisplayName` written as a claim about behaviour, for example "the shell fallback does not
swallow API, upload or actuator paths".

**Distribution** at commit `e67720d8`:

| Package | Classes | Tests | Main subjects |
|---|---|---|---|
| `security` | 12 | 60 | Login, cookies, JWT and its version, proof of work, rate limits, manager allowlist, client IP behind proxies, token hashing |
| `portal` | 5 | 36 | Email claim and verification, password change, project links, publication submission |
| `news` | 3 | 19 | Input validation, service rules, migration contract |
| `admin` | 3 | 18 | Management access, publication authorship, exchange placement |
| `web` | 1 | 18 | Forwarding of interface routes to `index.html` |
| Root | 2 | 9 | Application context smoke test; removal of the Impacts module |
| `config` | 1 | 5 | Conversion of Render's `DATABASE_URL` |
| `email` | 1 | 5 | Outbound email budget |
| `member` | 2 | 3 | Contracts of the permission and session version migrations |
| `publication` | 1 | 3 | Visibility of unapproved publications |
| `roletracking` | 1 | 1 | Role transitions |
| **Total** | **32** | **177** | |

**Two special kinds of test.**

* `ApplicationContextSmokeTest` is the only test that starts the application. It uses an
  in-memory H2 database with the schema generated from the entities and Flyway disabled,
  because the migrations are written for PostgreSQL.
* The migration contract tests (`*MigrationContractTest`) read the SQL text of a migration
  and assert properties of it, such as the presence of a constraint. They do not execute it.

## 3. Frontend checks

| Check | Command | State at `e67720d8` |
|---|---|---|
| Type checking | `npx tsc --noEmit` | Passes |
| Lint | `npm run lint` | 589 errors, of which 576 are formatting that `npm run lint -- --fix` resolves |
| Build | `npm run build` | Produces `dist/client` |

## 4. Gaps

| Gap | Consequence | Suggested remedy |
|---|---|---|
| No continuous integration | A regression can reach `main` unnoticed | A workflow that runs the four commands above on every pull request |
| Migrations are never executed by a test | A migration that fails on PostgreSQL is discovered only at deployment | A test with Testcontainers, or a CI job with a PostgreSQL service, that starts the application against an empty database |
| The Hibernate mapping is never validated against the migrated schema | A mismatch stops the application at startup in production (`ddl-auto: validate`) | The same test as above |
| No test compares the security rules with the interface routes | `/news` is forwarded by `SpaController` but not permitted in `SecurityConfig`, so an anonymous visitor receives 401 on the single image deployment | A test that requests every interface route anonymously through the full filter chain |
| No frontend tests | Interface behaviour is verified only by hand | Component tests for the portal and console forms, then end to end tests for sign in and invitation |

The second and third gaps were checked by hand on 2026-11-30: the application started
against an empty PostgreSQL 16.14 database, Flyway applied the 35 migrations, and Hibernate
accepted the schema ([Database schema](database-schema.md)). The same run confirmed the
`/news` defect.

## Next documents

[Contributing](contributing.md) · [Getting started](getting-started.md)

*Verified against the code at commit `e67720d8` (2026-11-30).*
