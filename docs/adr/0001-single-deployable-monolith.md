# 0001. Single deployable monolith

* Status: Accepted
* Date: 2026-05-24
* Language: English · [Português (Brasil)](../pt-br/adr/0001-single-deployable-monolith.md)

## Context

The platform is maintained by one person at a time and must run on free or institutional
infrastructure. Separate frontend and backend services would require two deployments,
cross-origin configuration and coordinated releases.

## Decision

The React frontend is compiled into the `static/` directory of the Spring Boot application
during the image build ([`Dockerfile`](../../Dockerfile), three stages). One artefact serves
both the REST API and the user interface from the same origin.

## Consequences

* Same-origin requests: no CORS configuration on the normal path, and the session cookie
  works without cross-site considerations.
* One image to build, deploy and roll back.
* The frontend can still be built and published separately, as
  [ADR 0008](0008-static-frontend-on-vercel.md) does.
