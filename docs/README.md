<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/lablaps/laps/main/laps-signal-lab/src/assets/laps-logo1.png">
    <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/lablaps/laps/main/laps-signal-lab/src/assets/laps-logo.png">
    <img src="https://raw.githubusercontent.com/lablaps/laps/main/laps-signal-lab/src/assets/laps-logo1.png" alt="Signals Acquistion & Processing Laboratory" width="50%">
  </picture>
</p>

<h1 align="center">
<strong>Signals Acquisition and Processing Laboratory</strong>
</h1>
LAPS's Institutional platform, @ State University of Maranhão


# LAPS Platform Documentation

**Language:** English · [Português (Brasil)](pt-br/README.md)

This documentation describes the software platform of LAPS (Laboratório de Aquisição e
Processamento de Sinais), Universidade Estadual do Maranhão: the public website, the member
portal and the administrative console (Central de Comando).

## At a glance

| Aspect | Current state |
|---|---|
| Architecture | Single deployable: a Spring Boot 3.5 API (Java 21) that also serves a React 19 single page application |
| Data | PostgreSQL 16, schema versioned by Flyway (35 migrations) |
| Production | Only the compiled frontend (`laps-signal-lab/dist/client`) is live, as static files on Vercel. The backend is not yet deployed. |
| Languages | Interface in Portuguese, with English and French translations |
| Personal data | Member records are subject to the LGPD (Lei nº 13.709/2018) |

## Reading paths

The documents are ordered from general to specific. Read only as deep as your role requires.

| Reader | Start with | Then |
|---|---|---|
| Supervisor, institutional reader | [Architecture overview](architecture/README.md#1-introduction-and-goals) | [Architectural decisions](adr/README.md), [Roadmap](roadmap.md) |
| Maintainer, developer | [Getting started](getting-started.md) | [Architecture](architecture/README.md), [API reference](api-reference.md), [Database schema](database-schema.md), [Testing](testing.md), [Contributing](contributing.md) |
| Operator | [Deployment](deployment.md) | [Risks and technical debt](architecture/README.md#11-risks-and-technical-debt) |

## Structure

```
docs/
├── README.md              This index
├── getting-started.md     Local environment and verification
├── deployment.md          Current production state and deployment paths
├── api-reference.md       Endpoints, errors and pagination
├── database-schema.md     Tables, relations and value domains
├── testing.md             Test suite, checks and gaps
├── contributing.md        Workflow and conventions
├── roadmap.md             Horizons and directions for future work
├── architecture/
│   ├── README.md          Architecture description (arc42)
│   └── c4-model.md        C4 diagrams: context, containers, components
├── adr/                   Architecture Decision Records
├── archive/               Superseded documents, kept for the record
├── superpowers/           Implementation plans (working documents)
└── pt-br/                 Portuguese version, same structure
```

## Related documents

* [`SECURITY.md`](../SECURITY.md): vulnerability reporting policy
* [`CLAUDE.md`](../CLAUDE.md): technical summary for AI coding agents
* [`laps-signal-lab/DESIGN.md`](../laps-signal-lab/DESIGN.md): visual design guidelines

## Maintenance

Every technical statement in these documents was verified against the source code at the
commit given at the end of each page. A change in behaviour that a document describes must
update that document, in both languages, in the same change.
