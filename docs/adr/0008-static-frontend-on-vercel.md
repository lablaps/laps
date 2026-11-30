# 0008. Static frontend on Vercel, backend as it is

* Status: Accepted; backend host still open
* Date: 2026-11-23
* Language: English · [Português (Brasil)](../pt-br/adr/0008-static-frontend-on-vercel.md)

## Context

Deploying the whole monolith as a Vercel container service (`89ee1b37`) failed because
pushing the image requires the Vercel Container Registry to be enabled. The frontend was
needed online first.

## Decision

* The frontend is distributed as its compiled build, `laps-signal-lab/dist/client`, and
  published on Vercel by the `vercel.yml` workflow on every push to `main`.
* The backend services are used as they are: the same Spring Boot image and PostgreSQL
  database, without modification, on a host to be selected (institutional server with
  Docker Compose, or Render).

## Consequences

* Until the backend is deployed and `VITE_API_BASE` points to it, production pages that
  depend on data cannot load it.
* The frontend and the backend become two origins. They must share one registrable domain
  so that the `SameSite=Lax` session cookie keeps working
  ([ADR 0002](0002-session-cookie-and-versioned-jwt.md)), and the backend must list the
  frontend in `LAPS_CORS_ALLOWED_ORIGINS`.
* This partially departs from [ADR 0001](0001-single-deployable-monolith.md) for
  production; the single image remains available for self-hosting.
