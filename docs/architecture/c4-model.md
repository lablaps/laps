# C4 Model

**Language:** English · [Português (Brasil)](../pt-br/architecture/c4-model.md) · [Architecture description](README.md)

This page presents the platform at the first three levels of the
[C4 model](https://c4model.com): system context, containers and components. Each diagram is
followed by a short reading guide. The narrative description of each element is in the
[arc42 architecture description](README.md).

The diagrams use Mermaid C4 syntax, which GitHub renders directly.

## Level 1: System context

Who uses the platform, and which external systems it depends on.

```mermaid
C4Context
    title System context: LAPS platform

    Person(visitor, "Visitor", "Public reader: prospective students, researchers, institutional partners")
    Person(member, "Lab member", "Undergraduate, master's or doctoral researcher, collaborator, head")
    Person(admin, "Administrator", "Member with management access to the Central de Comando")

    System(laps, "LAPS platform", "Public website, member portal and administrative console")

    System_Ext(cloudinary, "Cloudinary", "Media storage and delivery")
    System_Ext(email, "Brevo or Resend", "Transactional email")
    System_Ext(translate, "MyMemory", "Machine translation PT to EN and FR")

    Rel(visitor, laps, "Reads team, projects, publications, news", "HTTPS")
    Rel(member, laps, "Maintains own profile and contributions", "HTTPS")
    Rel(admin, laps, "Manages roster, invitations, publications, news", "HTTPS")
    Rel(laps, cloudinary, "Stores photos", "HTTPS, optional")
    Rel(laps, email, "Sends verification codes", "HTTPS, optional")
    Rel(laps, translate, "Translates texts", "HTTPS, optional")
```

**Reading guide.** Three human roles share one system. The three external systems are
optional: when one is not configured the platform keeps working with reduced behaviour
([ADR 0005](../adr/0005-degrade-external-integrations.md)).

## Level 2: Containers

The deployable and runnable units that make up the platform.

```mermaid
C4Container
    title Containers: LAPS platform

    Person(user, "Visitor, member or administrator")

    System_Boundary(laps, "LAPS platform") {
        Container(spa, "Single page application", "React 19, TanStack Router, Vite 7", "User interface in PT, EN and FR. Built to static files in dist/client")
        Container(api, "API application", "Spring Boot 3.5, Java 21", "REST API under /api/v1. Authentication, authorization, business rules. Can also serve the compiled SPA")
        ContainerDb(db, "Database", "PostgreSQL 16", "Members, projects, publications, news, invitations, audit log. Schema managed by Flyway")
        Container(media, "Media directory", "Local filesystem", "Uploaded photos when Cloudinary is not configured")
    }

    System_Ext(ext, "External services", "Cloudinary, Brevo or Resend, MyMemory")

    Rel(user, spa, "Uses", "HTTPS")
    Rel(spa, api, "Calls", "JSON over HTTPS, session cookie")
    Rel(api, db, "Reads and writes", "JDBC")
    Rel(api, media, "Stores files")
    Rel(api, ext, "Calls", "HTTPS")
```

**Reading guide.** The SPA and the API are separate containers that can be packaged in a
single image ([ADR 0001](../adr/0001-single-deployable-monolith.md)) or deployed apart
([ADR 0008](../adr/0008-static-frontend-on-vercel.md)). Today only the SPA is deployed.

## Level 3: Components of the API application

The main components inside the API, grouped by Java package under `br.uema.laps`.

```mermaid
C4Component
    title Components: API application

    Container(spa, "Single page application", "React")
    ContainerDb(db, "Database", "PostgreSQL")

    Container_Boundary(api, "API application") {
        Component(public, "Public read API", "member, project, publication, area, graph, news", "Unauthenticated reads; member data redacted by MemberPublicView")
        Component(portal, "Member portal API", "portal, media", "Self-service under /api/v1/me for the logged-in member")
        Component(console, "Administrative API", "admin, invite, news", "Central de Comando under /api/v1/admin")
        Component(security, "Security", "security, config", "Login, proof of work, rate limits, JWT cookie, per-request authority")
        Component(audit, "Audit and role history", "audit, roletracking", "Append-only audit log and history of academic roles")
        Component(integrations, "Integrations", "media, email, translate", "Adapters with local fallbacks")
    }

    Rel(spa, public, "GET", "JSON")
    Rel(spa, portal, "Calls", "JSON, cookie")
    Rel(spa, console, "Calls", "JSON, cookie")
    Rel(security, portal, "Authenticates")
    Rel(security, console, "Authorizes MANAGER")
    Rel(console, audit, "Records changes")
    Rel(public, db, "Reads")
    Rel(portal, db, "Reads and writes")
    Rel(console, db, "Reads and writes")
    Rel(audit, db, "Inserts only")
    Rel(portal, integrations, "Uses")
    Rel(console, integrations, "Uses")
```

**Reading guide.** Every request passes through the security component, which identifies
the member from the session cookie and recomputes the member's authority from the database
on each request ([ADR 0002](../adr/0002-session-cookie-and-versioned-jwt.md),
[ADR 0003](../adr/0003-academic-roles-separate-from-permissions.md)). Administrative changes
are written to the audit log, which the database allows only to grow
([ADR 0006](../adr/0006-append-only-audit-log.md)).

*Verified against commit `fc0730fb` (2026-11-30).*
