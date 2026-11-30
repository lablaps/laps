# Getting Started

**Language:** English · [Português (Brasil)](pt-br/getting-started.md) · [Documentation index](README.md)

## Summary

The platform runs locally in one of two modes. **Development mode** runs the API and the
frontend as separate processes with live reload. **Full stack mode** runs the production
image and a PostgreSQL database through Docker Compose. Both read configuration from a
`.env` file derived from [`.env.example`](../.env.example).

## 1. Prerequisites

| Tool | Version | Purpose |
|---|---|---|
| JDK | 21 | Build and run the API (`laps-api`) |
| Maven | 3.9, or the bundled `mvnw` | API build and tests |
| Node.js | 20 or 22 | Frontend build and development server (`laps-signal-lab`) |
| PostgreSQL | 16 | Database (development mode only) |
| Docker with Compose | current | Full stack mode only |

The frontend uses **npm** (`package-lock.json`). The `bun.lock` file is present but is not
used by any build or deployment path.

## 2. Configuration

```bash
cp .env.example .env
```

`.env.example` is the authoritative list of variables. The minimum set is:

| Variable | Meaning |
|---|---|
| `DB_NAME`, `DB_USERNAME`, `DB_PASSWORD` | PostgreSQL access |
| `LAPS_JWT_SECRET` | Key that signs session tokens |
| `LAPS_MANAGER_EMAILS` | Addresses granted access to the administrative console |

The API imports a `.env` file from its **working directory** when one is present
(`spring.config.import: optional:file:.env[.properties]`). Docker Compose reads the file at
the repository root. The file must never be committed; both `.gitignore` files exclude it.

External integrations are optional. Each one degrades to a simpler behaviour when it is not
configured ([ADR 0005](adr/0005-degrade-external-integrations.md)):

| Integration | Variables | Behaviour when absent |
|---|---|---|
| Cloudinary (media) | `CLOUDINARY_*` | Files are stored on local disk (`LAPS_MEDIA_DIR`) |
| Brevo or Resend (email) | `LAPS_EMAIL_*` | Verification codes are shown on screen |
| MyMemory (translation of biographies and project texts) | `LAPS_TRANSLATE_*` | The original text is kept |

## 3. Development mode

**Database.** Without a `.env`, the API connects to database `lapsnew` on `localhost:5432`
as user `postgres`. Flyway creates the schema on first start.

**API** (port 8080). Started through Maven, the API runs with `laps-api/` as its working
directory, so the `.env` at the repository root is not read. Link it once:

```bash
ln -s ../.env laps-api/.env      # once, from the repository root; copying also works
cd laps-api
mvn -Dskip.frontend=true spring-boot:run
```

The `-Dskip.frontend=true` flag is required for backend work. Without it, the Maven build
runs `npm ci` in the frontend module and deletes its `node_modules`.

**Frontend** (port 5173):

```bash
cd laps-signal-lab
npm ci
npm run dev
```

In development the frontend calls the API at `http://<host>:8080`. Set `VITE_API_BASE` to
use a different API.

## 4. Full stack mode

```bash
docker compose up --build -d
```

Two containers start: `laps-db` (PostgreSQL 16) and `laps-app` (the API serving the
compiled frontend). The application listens on `http://localhost:8080`, or on
`APP_HOST_PORT` when set. Uploaded media persist in the `laps-uploads` volume.

## 5. First administrator

On an empty database, set `LAPS_BOOTSTRAP_EMAIL`, `LAPS_BOOTSTRAP_FULL_NAME`,
`LAPS_BOOTSTRAP_SLUG` and `LAPS_BOOTSTRAP_PASSWORD`, and add the same address to
`LAPS_MANAGER_EMAILS`. On startup `BootstrapAdminRunner` creates the account if it does not
exist. All further members join by invitation from the administrative console.

## 6. Verification

There is no continuous integration for tests. Run the following before any change is
merged:

```bash
cd laps-api && mvn -Dskip.frontend=true test     # no database needed

cd laps-signal-lab
npx tsc --noEmit                                  # type check
npm run lint
npm run build
```

State at the time of writing: the backend suite passes (177 tests) and the type check passes.
`npm run lint` reports 589 errors, 576 of which are formatting issues that
`npm run lint -- --fix` resolves; a formatting commit is pending
([risks](architecture/README.md#11-risks-and-technical-debt)).

## Next

[Architecture](architecture/README.md) · [Deployment](deployment.md)

*Verified against the code at commit `e67720d8` (2026-11-30).*
