# Deployment

**Language:** English · [Português (Brasil)](pt-br/deployment.md) · [Documentation index](README.md)

## Summary

The deployment model separates the two parts of the platform
([ADR 0008](adr/0008-static-frontend-on-vercel.md)). The **frontend** is distributed as the
compiled static build in `laps-signal-lab/dist/client` and is published on Vercel. The
**backend** services are used as they are: the Spring Boot application and its PostgreSQL
database, unchanged, on a host still to be selected.

At the time of writing only the frontend is live. Until the backend is deployed and the
frontend is pointed at it, pages that depend on data (team, news, portal, console) cannot
load it.

| Component | Location | Publication |
|---|---|---|
| Frontend (`dist/client`) | Vercel, static files; planned address `lapslab.com.br` | Automatic on every push to `main` |
| Backend API | Not deployed | See section 3 |
| PostgreSQL | Not deployed | Together with the API |

## 1. Frontend on Vercel

The workflow [`.github/workflows/vercel.yml`](../.github/workflows/vercel.yml) runs on every
push to `main`, and on manual dispatch. It installs Node 22, pulls the Vercel project
settings, builds and deploys to production. The resulting URL is written to the run
summary in GitHub Actions.

[`vercel.json`](../vercel.json) defines:

* installation with `npm ci --ignore-scripts`, because the `sharp` post-install step fails on
  the Vercel Linux image and is not needed by the build;
* the build command `npm run build`, publishing `laps-signal-lab/dist/client`;
* a rewrite of every path to `index.html`, so that client-side routing works.

Repository secrets: `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`.

## 2. Connecting the frontend to the backend

A production build calls the API on its own origin unless `VITE_API_BASE` is set at build
time (`laps-signal-lab/src/lib/api.ts`). On Vercel, same-origin calls to `/api/v1/*` are
rewritten to `index.html`. Once the backend has a public address:

1. set `VITE_API_BASE` to that address in the Vercel project environment, and rebuild;
2. add the frontend domain to `LAPS_CORS_ALLOWED_ORIGINS` on the backend;
3. confirm that the session cookie is accepted across the two origins.

The third point needs explicit verification. The session cookie uses `SameSite=Lax`
([ADR 0002](adr/0002-session-cookie-and-versioned-jwt.md)), and browsers do not send `Lax`
cookies on cross-site requests. Two different registrable domains would therefore break
login. For this reason both are published under `lapslab.com.br`
([ADR 0010](adr/0010-single-domain-lapslab.md)): the frontend at `lapslab.com.br` and the
backend at a host under the same domain, for example `api.lapslab.com.br`. In that case
`LAPS_CORS_ALLOWED_ORIGINS` must include `https://lapslab.com.br`.

**Security headers.** The Content Security Policy, `frame-ancestors 'none'`, the referrer
policy and the permissions policy are set by the API (`SecurityConfig`). Pages served by
Vercel do not carry them. They must be declared in `vercel.json` under `headers`, with
`connect-src` extended to the backend address, for example
`connect-src 'self' https://api.lapslab.com.br`. Copied unchanged, `connect-src 'self'` would
block every call to the API.

## 3. Backend hosting options

The repository provides two ready paths. Both build the same [`Dockerfile`](../Dockerfile)
image and run it as a non-root user.

### Option A: institutional server with Docker Compose

```bash
cp .env.example .env      # production values
docker compose up --build -d
```

This starts PostgreSQL 16 and the application, with persistent volumes for the database
(`laps-db-data`) and for media (`laps-uploads`). The health endpoint is
`/actuator/health`. Place an HTTPS reverse proxy in front and set
`LAPS_TRUSTED_PROXY_HOPS` to the number of proxies.

### Option B: Render

[`render.yaml`](../render.yaml) declares a Docker web service (`laps-app`) and a managed
PostgreSQL (`laps-db`) on the free plan. The variables marked `sync: false` must be set in
the Render dashboard. Known limits of the free plan:

* no persistent disk: without Cloudinary, uploaded media are lost on every redeploy;
* Brevo rejects calls from unrecognised IP addresses, so Render's outbound ranges must be
  allowed or verification emails fail;
* `LAPS_TRUSTED_PROXY_HOPS` has not been verified on Render. A value that is too low lets a
  single client exhaust the login rate limit for all members.

## 4. Before the first backend deployment

* Before applying the migrations to an existing database, run the triage query in V29.
  That migration stops startup if two members share an email address ignoring case.
* Back up the database before applying migrations.
* Generate a long random `LAPS_JWT_SECRET`; never reuse the value from `.env.example`.
* Run the verification steps in [Getting started](getting-started.md#6-verification).

## History

A deployment of the whole application as a Vercel container service was attempted
(`89ee1b37`). Pushing the image requires the Vercel Container Registry to be enabled on the
project, so the deployment reverted to the static frontend (`fc0730fb`).

*Verified against the code at commit `e67720d8` (2026-11-30).*
