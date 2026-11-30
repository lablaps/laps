# 0005. External integrations degrade instead of failing

* Status: Accepted
* Date: 2026-05-24
* Language: English · [Português (Brasil)](../pt-br/adr/0005-degrade-external-integrations.md)

## Context

The laboratory cannot guarantee paid accounts for media, email or translation services, and
a local or test environment usually has none of them.

## Decision

Each integration has a local fallback, and its absence never fails the user's request:

| Integration | Fallback |
|---|---|
| Cloudinary | Files stored in `LAPS_MEDIA_DIR` |
| Brevo or Resend | Verification code displayed on screen |
| MyMemory | Portuguese source text kept |

## Consequences

* The platform runs with only a database configured.
* Showing verification codes on screen is acceptable only where email is unavailable; a
  production deployment should configure an email provider.
* Local media storage requires a persistent volume.
