# 0010. Single domain: lapslab.com.br

* Status: Accepted
* Date: 2026-11-30
* Language: English · [Português (Brasil)](../pt-br/adr/0010-single-domain-lapslab.md)

## Context

[ADR 0008](0008-static-frontend-on-vercel.md) separates the frontend and the backend into two
origins. The session cookie uses `SameSite=Lax`
([ADR 0002](0002-session-cookie-and-versioned-jwt.md)), which browsers do not send on
cross-site requests. A frontend on a `*.vercel.app` address and a backend on another domain
would therefore make login impossible.

## Decision

Both the frontend and the backend are published under the registrable domain
`lapslab.com.br`. The frontend is served at `lapslab.com.br`. The backend is served under the
same domain, for example at a subdomain such as `api.lapslab.com.br`; the exact host name is
set when the backend is deployed.

## Consequences

* Requests from the frontend to the backend are same-site, so the `SameSite=Lax` session
  cookie is sent and login works without weakening the cookie policy.
* They remain cross-origin if the backend uses a subdomain: `VITE_API_BASE` must point to the
  backend address, and `LAPS_CORS_ALLOWED_ORIGINS` must include `https://lapslab.com.br`.
* The domain must be configured on Vercel for the frontend and on the backend host, both with
  HTTPS.
