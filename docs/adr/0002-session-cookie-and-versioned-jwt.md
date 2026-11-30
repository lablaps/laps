# 0002. Session cookie with versioned JWT

* Status: Accepted
* Date: 2026-11-14 (authentication version, migration V33); cookie session since 2026-05-24
* Language: English · [Português (Brasil)](../pt-br/adr/0002-session-cookie-and-versioned-jwt.md)

## Context

A token readable by JavaScript can be stolen by any script injected into the page. A token
whose claims are trusted keeps granting a revoked privilege until it expires. A token that
cannot be revoked survives a password change.

## Decision

* The session is a signed JWT in a cookie with the `HttpOnly`, `Secure` (on HTTPS) and
  `SameSite=Lax` attributes. The token is not returned in the response body.
* The token carries only the member identifier and an authentication version. Default
  lifetime is one hour (`LAPS_JWT_TTL=PT1H`).
* `JwtAuthFilter` loads the member on every request, rejects the token if its version
  differs from the stored one, and recomputes the authority.
* A password change by the member or a reset by an administrator increments the version.
* CSRF tokens are disabled; `SameSite=Lax` together with state changes only through
  non-GET methods provides the protection.

## Consequences

* Demotion and password change take effect on the next request.
* One database read per authenticated request.
* The frontend and the API must be on the same site. If they are deployed on different
  registrable domains, browsers will not send the cookie and login fails
  ([Deployment](../deployment.md#2-connecting-the-frontend-to-the-backend)).
