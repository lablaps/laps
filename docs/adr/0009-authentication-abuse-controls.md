# 0009. Abuse controls on authentication

* Status: Accepted
* Date: 2026-08-15
* Language: English · [Português (Brasil)](../pt-br/adr/0009-authentication-abuse-controls.md)

## Context

Login, password definition and invitation registration are public endpoints. The address
that receives a verification code is a field members edit themselves, so unrestricted
sending would turn the platform into a mail relay.

## Decision

* **Proof of work:** the browser solves a challenge from `/api/v1/auth/challenge` before
  login, password definition and invitation registration.
* **Two-key rate limiting** in `AuthRateLimiter`, per IP address and per account, with a
  bounded key space (default 10 attempts per minute, 60 second block).
* **Email budget** in `EmailSendBudget`: 60 seconds between messages, 5 per account per
  day, 200 per day overall.
* Client IP addresses are derived according to `LAPS_TRUSTED_PROXY_HOPS`.

## Consequences

* Automated guessing becomes slow and expensive.
* A wrong `LAPS_TRUSTED_PROXY_HOPS` either lets clients spoof their address or groups all
  clients under the proxy address, so one client could block login for everyone. The value
  must be verified on each host.
