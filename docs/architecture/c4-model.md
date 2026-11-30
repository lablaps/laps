# C4 Model

**Language:** English · [Português (Brasil)](../pt-br/architecture/c4-model.md) · [Architecture description](README.md)

This page presents the platform at the first three levels of the
[C4 model](https://c4model.com): system context, containers and components. Each diagram is
followed by a short reading guide. The narrative description of each element is in the
[arc42 architecture description](README.md).

**Notation.** The diagrams follow C4 conventions and are drawn as Mermaid flowcharts, which
GitHub renders directly. Mermaid's dedicated C4 syntax was not used: it is experimental, and
its automatic layout overlaps labels at this level of detail.

| Element | Representation |
|---|---|
| Person | Dark blue box |
| Software system under description | Blue box |
| Container | Medium blue box; cylinder for a database |
| Component | Light blue box |
| External system | Grey box |
| System or container boundary | Dashed outline |

Each box states the element's name, its type in brackets and, where useful, its technology
and responsibility. Each arrow states the interaction and, in brackets, the protocol.

## Level 1: System context

Who uses the platform, and which external systems it depends on.

```mermaid
flowchart TB
    visitor["<b>Visitor</b><br/>[Person]<br/>Prospective students, researchers,<br/>institutional partners"]
    member["<b>Lab member</b><br/>[Person]<br/>Undergraduate, master's or doctoral<br/>researcher, collaborator, head"]
    admin["<b>Administrator</b><br/>[Person]<br/>Member with management access<br/>to the Central de Comando"]
    laps["<b>LAPS platform</b><br/>[Software system]<br/>Public website, member portal<br/>and administrative console"]
    cloudinary["<b>Cloudinary</b><br/>[External system]<br/>Media storage and delivery"]
    email["<b>Brevo or Resend</b><br/>[External system]<br/>Transactional email"]
    translate["<b>MyMemory</b><br/>[External system]<br/>Machine translation<br/>between PT, EN and FR"]

    visitor -- "Reads public pages<br/>[HTTPS]" --> laps
    member -- "Maintains own profile<br/>[HTTPS]" --> laps
    admin -- "Manages members and content<br/>[HTTPS]" --> laps
    laps -- "Stores photos<br/>[HTTPS, optional]" --> cloudinary
    laps -- "Sends verification codes<br/>[HTTPS, optional]" --> email
    laps -- "Translates biographies<br/>and project texts<br/>[HTTPS, optional]" --> translate

    classDef person fill:#08427b,stroke:#052e56,color:#ffffff
    classDef system fill:#1168bd,stroke:#0b4884,color:#ffffff
    classDef external fill:#999999,stroke:#6b6b6b,color:#ffffff
    class visitor,member,admin person
    class laps system
    class cloudinary,email,translate external
```

**Reading guide.** Three human roles share one system. The three external systems are
optional: when one is not configured, the platform keeps working with reduced behaviour
([ADR 0005](../adr/0005-degrade-external-integrations.md)).

## Level 2: Containers

The deployable and runnable units that make up the platform.

```mermaid
flowchart TB
    user["<b>Visitor, member or administrator</b><br/>[Person]"]

    subgraph laps["LAPS platform (software system)"]
        spa["<b>Single page application</b><br/>[Container: React 19]<br/>Interface in PT, EN and FR,<br/>built to static files in dist/client"]
        api["<b>API application</b><br/>[Container: Spring Boot 3.5, Java 21]<br/>REST API under /api/v1: authentication,<br/>authorisation, business rules"]
        db[("<b>Database</b><br/>[Container: PostgreSQL 16]<br/>Schema managed by Flyway")]
        media["<b>Media directory</b><br/>[Container: file system]<br/>Photos, when Cloudinary<br/>is not configured"]
    end

    ext["<b>External services</b><br/>[External systems]<br/>Cloudinary, Brevo or Resend, MyMemory"]

    user -- "Uses<br/>[HTTPS]" --> spa
    spa -- "Calls<br/>[JSON over HTTPS, session cookie]" --> api
    api -- "Reads and writes<br/>[JDBC]" --> db
    api -- "Stores files" --> media
    api -- "Calls<br/>[HTTPS]" --> ext

    classDef person fill:#08427b,stroke:#052e56,color:#ffffff
    classDef container fill:#438dd5,stroke:#2e6295,color:#ffffff
    classDef external fill:#999999,stroke:#6b6b6b,color:#ffffff
    class user person
    class spa,api,db,media container
    class ext external
    style laps fill:none,stroke:#888888,stroke-dasharray:6 4
```

**Reading guide.** The single page application and the API are separate containers. They
can be packaged in a single image ([ADR 0001](../adr/0001-single-deployable-monolith.md)) or
deployed apart ([ADR 0008](../adr/0008-static-frontend-on-vercel.md)). At the time of writing
only the single page application is deployed.

## Level 3: Components of the API application

The main components inside the API, grouped by Java package under `br.uema.laps`.

```mermaid
flowchart TB
    spa["<b>Single page application</b><br/>[Container: React 19]"]

    subgraph api["API application (container: Spring Boot 3.5)"]
        security["<b>Security filter chain</b><br/>[Component: security, config]<br/>Proof of work, rate limits, JWT cookie,<br/>authority resolved on every request"]
        public["<b>Public read API</b><br/>[Component: member, project, publication,<br/>area, professor, graph, news]<br/>Anonymous reads; member data<br/>redacted by MemberPublicView"]
        portal["<b>Member portal API</b><br/>[Component: portal, media]<br/>Self-service under /api/v1/me"]
        console["<b>Administrative API</b><br/>[Component: admin, invite, news]<br/>Central de Comando under /api/v1/admin"]
        audit["<b>Audit and role history</b><br/>[Component: audit, roletracking]<br/>Append-only audit log,<br/>history of academic roles"]
        integrations["<b>Integrations</b><br/>[Component: media, email, translate]<br/>Adapters with local fallbacks"]
    end

    db[("<b>Database</b><br/>[Container: PostgreSQL 16]")]

    spa -- "Every request<br/>[JSON, session cookie]" --> security
    security -- "Anonymous" --> public
    security -- "MEMBER or MANAGER" --> portal
    security -- "MANAGER only" --> console
    console -- "Records changes" --> audit
    portal -- "Uses" --> integrations
    console -- "Uses" --> integrations
    public -- "Reads" --> db
    portal -- "Reads and writes" --> db
    console -- "Reads and writes" --> db
    audit -- "Inserts only" --> db

    classDef container fill:#438dd5,stroke:#2e6295,color:#ffffff
    classDef component fill:#85bbf0,stroke:#5d82a8,color:#000000
    class spa,db container
    class security,public,portal,console,audit,integrations component
    style api fill:none,stroke:#888888,stroke-dasharray:6 4
```

**Reading guide.** Every request passes through the security filter chain. It identifies the
member from the session cookie and recomputes the member's authority from the database on
each request ([ADR 0002](../adr/0002-session-cookie-and-versioned-jwt.md),
[ADR 0003](../adr/0003-academic-roles-separate-from-permissions.md)). Administrative changes,
such as password resets and role changes, are written to the audit log, which the database
allows only to grow ([ADR 0006](../adr/0006-append-only-audit-log.md)). Sign in and
invitation registration are handled by a separate, permissive filter chain, described in the
[runtime view](README.md#6-runtime-view).

*Verified against the code at commit `e67720d8` (2026-11-30).*
