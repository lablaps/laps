# 0003. Academic roles separate from permissions

* Status: Accepted
* Date: 2026-08-21 (migration V31)
* Language: English · [Português (Brasil)](../pt-br/adr/0003-academic-roles-separate-from-permissions.md)

## Context

The academic hierarchy contained the values `MANAGER` and `COORDINATOR`, which granted
administrative access. A public title therefore doubled as a security privilege, and
appointing someone to manage the site changed how they were presented publicly.

## Decision

* `MemberRole` describes the person only: `UNDERGRAD`, `MASTER`, `DOCTORATE`,
  `COLLABORATOR`, `HEAD`.
* Administrative capabilities are hidden permissions in `MemberPermission`:
  `MANAGE_PLATFORM` and `ADVISE_PROJECTS`.
* V31 migrated existing `MANAGER` and `COORDINATOR` members to the corresponding
  permissions without loss of access. The legacy values remain in the enum, are marked
  deprecated and are rejected on every write.
* Authority is `MANAGER` when the email is in `LAPS_MANAGER_EMAILS` or the member holds
  `MANAGE_PLATFORM`; otherwise `MEMBER`.

## Consequences

* The public presentation of a member is independent of their administrative duties.
* Two sources grant management access (allowlist and permission); both must be reviewed
  when access is audited.
* Detailed plan: [`superpowers/plans/2026-08-21-member-roles-management-permission.md`](../superpowers/plans/2026-08-21-member-roles-management-permission.md).
