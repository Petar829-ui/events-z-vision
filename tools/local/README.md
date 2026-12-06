# EventsZVision local restoration

Updated production preparation and verified launch blockers are in
[deploy/README.md](../../deploy/README.md) (1 December 2026). No deployment is authorized.

This directory contains development-only verification tools. The original application,
payment algorithms, database schemas, UI, and all existing features are retained.
Do not deploy the sandbox runner or its guard as the production startup command.

## Verified runtime and installation

Verified on Windows with Node **24.22.3**, npm **11.19.1**, and the existing Chrome
installation. `.nvmrc` selects Node 24. The application targets Node 24 LTS; other
major versions have not been tested. The backend now uses TypeScript's `Node20`
module mode with `Node16` resolution, which models synchronous ESM imports from
CommonJS on modern Node. This fixes the `node-fetch` compilation errors without
rewriting or replacing the original imports.

Run these commands from the repository root:

```powershell
npm ci --no-audit --no-fund
npm ci --prefix server --no-audit --no-fund
npm ci --prefix tools/local --no-audit --no-fund
npm run local:verify
```

No existing locked dependency versions were upgraded. The server lockfile was
missing the optional `fsevents` package required by its existing development tree;
that entry was restored. The root and server manifests record the tested Node major.
`pdfkit` and `qrcode` remain root dependencies: install both dependency trees and
keep the root directory above `server/`. The native bcrypt package loaded successfully.

The verification command needs Chrome installed. The local application itself does
not require a browser automation package or browser installation.

The first sandbox run downloads the pinned MongoDB **8.0.17** Community binary from
MongoDB's distribution service and checks its MD5. The Windows archive is approximately
756 MB; allow additional local disk space for extraction, build output, and verification
artifacts. Downloads are cached in `.restoration-local/mongodb-binaries/`. No cloud
account, Atlas connection, Docker installation, SMTP account, or payment credentials
are needed for this isolated verification.

## Start the local website

```powershell
npm run local
```

This builds the existing frontend and backend, starts a new disposable loopback
MongoDB replica set, and runs the compiled **existing Express production entry point**.
The command prints the loopback URL. Open that URL in a browser. Generated local-only
admin login details are saved to `.restoration-local/access.json`; they are not printed
or committed. Stop with Ctrl+C. Every new run uses a fresh database and fresh credentials.

An interactive run starts with an empty database and a local-only admin. Missing
original blog/event/partner records are not reconstructed or presented as real data.
The verification command creates clearly labelled synthetic fixtures, then discards
the database when it finishes. Test uploads remain under `.restoration-local/uploads/`
for inspection and are separate from the original `public/` files.

The sandbox:

- Supplies its own configuration and ignores inherited service credentials and `.env` files.
- Binds the application and MongoDB to loopback.
- Blocks non-local backend connections and all SMTP sends.
- Mocks the existing reCAPTCHA verification request; the test token is `local-sandbox-token`.
- Prevents production Paysera navigation by replacing the checkout response URL with
  a local notice **in the test harness only**. It does not simulate completed payment
  or ticket delivery. The application's Paysera source remains unchanged.
- Blocks external browser subresources through a sandbox-only Content Security Policy.
  Google CAPTCHA widgets, translation, web fonts, analytics, consent services, and
  external stock photos therefore may be unavailable in this isolated preview.
- Uses `.restoration-local/dist/` without clearing the existing `dist/`. Build output, logs, screenshots,
  temporary credentials, and test artifacts stay in the ignored `.restoration-local/` directory.

## Existing startup commands

| Directory | Command | Meaning |
|---|---|---|
| Root | `npm run dev` | Vite frontend development server on loopback; `/api`, Socket.IO, and upload-image paths proxy to local port 5000 |
| Root | `npm run build` | Existing Vite build to `dist/`; Vite normally clears this output directory, so preserve existing archives before using it |
| Root | `npm run build:local` | Build into the isolated `.restoration-local/dist/` directory |
| Root | `npm run preview` | Vite preview of `dist/`; it is not the integrated backend |
| `server/` | `npm run build` | Compile TypeScript beside the existing JavaScript entry point |
| `server/` | `npm start` | Existing `node server.js`; requires an explicitly supplied non-production test database for local use |
| `server/` | `npm run dev` | Existing `ts-node-dev --respawn --transpile-only server.ts`; same configuration requirements |

Use `npm run local` for the verified single-origin, integrated preview. Running the
ordinary server commands directly does **not** install the sandbox protections.
Never point them at the original database during local verification.
The recovered legacy `dist/` contains its original production URLs; do not use
`npm run preview` for isolated testing. Use `npm run local` instead.

## Minimum configuration for the ordinary server

`server/.env.example` lists names without real credentials. The sandbox supplies
these automatically; copying the example is unnecessary for `npm run local`.

| Name | Requirement |
|---|---|
| `NODE_ENV` | `production` enables the existing integrated static frontend |
| `PORT` | HTTP port; defaults to 5000 |
| `FRONTEND_URL` | Exact browser origin; required at startup |
| `MONGO_URI` | Working transaction-capable MongoDB deployment; required before the server listens |
| `JWT_SECRET` | Secret for existing admin authentication and login CAPTCHA |
| `SESSION_SECRET` | Secret for the retained session middleware |
| `PUBLIC_ROOT_PATH` | Absolute directory containing original `images/`; production default stays `/home/eventszv/public_html` |
| `UPLOAD_ROOT_PATH` | Durable writable directory containing `images/blogs`, `images/partners`, and `images/events`; defaults to the public root |
| `FRONTEND_DIST_PATH` | Directory containing built `index.html` and `assets/`; defaults to the public root |
| `INITIAL_ADMIN_*` | Existing bootstrap configuration; not necessary to invent when restoring existing users |
| `RECAPTCHA_SECRET` or `RECAPTCHA_SECRET_KEY` | Real public-form verification only; not needed for basic startup |
| `PAYSERA_PROJECT_ID` and `PAYSERA_PROJECT_PASSWORD` or `PAYSERA_PASSWORD` | Existing real checkout configuration; not needed for basic startup |

Frontend API requests now default to same-origin `/api`; an explicit
`VITE_API_BASE_URL` remains available for a separately configured deployment.
There are no SMTP settings in the example, and no email-sending service was configured.

## Verification and remaining limitations

The integration suite checks the production entry point, SPA deep links, all supplied
public assets, original notification audio, actual admin login/CAPTCHA, protected APIs,
content queries, isolated blog/event/partner uploads, enquiry persistence, Socket.IO,
ticket validation and repeat-scan rejection, local checkout construction, invalid
callback rejection, and React/admin rendering in Chrome. Results and a screenshot
are written to each run's `verification.json` and `blog.png`.

These results establish behavior against synthetic local data, not the original database,
production infrastructure, live reCAPTCHA, or a completed Paysera payment. Ticket scanning
was tested through its existing API; physical camera access was not verified.

Known pre-existing blockers are deliberately retained outside the startup-fix scope:

- Partnership submissions now reach the existing implemented handler; the legacy placeholder remains in source.
- `public/images/payments/paysera.svg` is absent.
- The original `server/fonts/Roboto-Regular.ttf` was recovered from the available
  October 2026 hosting backup. PDF/email delivery has not been exercised.
- `public/images/main/Events Z visioN logo1.png` is absent; PDF logo inclusion is optional.
- Browser success messaging still assumes tickets were emailed. No replacement delivery
  flow, purchase pause, or payment-state change was implemented.
- Duplicate expiry jobs, payment-state/callback edge cases, and missing callback checks
  remain payment-launch risks requiring a separately approved change.
- Socket.IO now requires a valid existing admin identity and JWT, and the login limiter
  runs before the login handler. Hardcoded JWT/SMTP fallbacks were removed. The owner
  must rotate any previously exposed credentials; their values are not reproduced here.
- The original email implementation remains in source, off by default. The prepared
  production environment requires `EMAIL_SENDING_ENABLED=false` and has no SMTP settings.
- Frontend TypeScript checking still reports pre-existing unused declarations. Vite's
  production build succeeds. Existing large-chunk and stale Browserslist warnings remain.

The original `notification.wav` was copied unchanged into `public/notification.wav`
so the existing admin notification URL is included in the build. No other original
`public/` images were deleted or replaced.

During verification the standard root build was accidentally invoked and cleared the
ignored `dist/` output. The original 220-file payload was recovered from
`E:\Users\manol\Downloads\backup-11.10.2026_17-28-23_eventszv.tar.gz`:
86 asset bundles, 133 images, and `index.html`, totaling **662,809,607 bytes**, exactly
matching the pre-build inventory of the original bundled ZIP. A SHA-256 manifest is
saved to `.restoration-local/recovered-dist-manifest.json`. The original ZIP container
could not be recovered byte-for-byte; `dist/site-build.zip.zip` was recreated with all
220 recovered files. The accidentally generated newer build was preserved separately
in `.restoration-local/standard-build-output/`. The source files and original `public/`
images were unaffected. Use the isolated build commands above for further verification.

## Which functionality needs the original MongoDB data?

The application can boot against a new compatible local database, but original users,
blog posts, events and seat counts, partners/categories, enquiries/requests, transactions,
tickets/check-ins, reports, and any stored about-member content require the original
records. Static informational pages and supplied images do not require those records.
Sessions also use MongoDB, although existing admin authentication is JWT-based.

Do not run the original seed scripts as a substitute for a backup. Startup already runs
admin bootstrap and transaction cleanup. Existing TTL indexes can delete expired records
even with the application stopped. The ticket and transaction models assign automatic
expiry dates; inspect backups and retention behavior before any restoration. No schema,
index, retention, or production-database changes are authorized by these local tests.

## Exact later Oracle deployment sequence — not executed

1. Obtain the original MongoDB location/access or complete export, production upload backup,
   existing service configuration, and missing original assets. Verify original IDs, record
   counts, indexes, and file references in an approved isolated restore. Resolve TTL risks
   before enabling restored historical data. Retain an untouched independent backup.
2. Separately resolve approval for the partnership defect, public-launch security issues,
   Paysera callback/reservation risks, and email-dependent buyer experience. Do not enable
   live sales while buyers are promised unavailable ticket delivery.
3. Confirm an eligible Oracle Always Free home-region ARM VM is available. Remain within
   the published free CPU/RAM/storage/transfer limits and do not upgrade or rely on trial
   credits. Confirm the existing MongoDB is suitable and free; use Atlas Free only if all
   documents plus indexes and traffic fit its limits.
4. After deployment authorization, prepare Linux, Node 24 LTS, Caddy, a restricted service
   user, and an independent backup destination. Permit HTTPS/HTTP and restricted SSH;
   keep the application's port 5000 and MongoDB inaccessible from the public internet.
5. Place a complete release under `/srv/eventszvision/releases/<release>/`. Preserve
   the root package and `server/` together. Run `npm ci`, `npm ci --prefix server`, and
   `npm run build --prefix server`. Do not install `tools/local` on the production host.
6. Build the frontend to the release's `frontend/` directory using
   `npm run build -- --outDir frontend`. Confirm the Paysera verification meta tag,
   static assets, SPA deep links, API paths, and notification audio remain present.
7. Keep mutable uploads under `/srv/eventszvision/shared/uploads/images/`. Restore the
   authoritative files with their existing filenames. Never use a release cleanup or
   synchronisation command that deletes shared uploads. Point `current` at the release.
8. Supply a protected server environment file with the original authorized credentials:
   `NODE_ENV=production`, `PORT=5000`, `FRONTEND_URL=https://eventszvision.bg`,
   `PUBLIC_ROOT_PATH=/srv/eventszvision/current/public`,
   `UPLOAD_ROOT_PATH=/srv/eventszvision/shared/uploads`, and
   `FRONTEND_DIST_PATH=/srv/eventszvision/current/frontend`, plus the required secret names
   above. Do not add SMTP credentials. Review the existing hardcoded SMTP fallback and
   email-dependent flow before permitting payment callbacks to dispatch email.
9. Configure the process manager with working directory
   `/srv/eventszvision/current/server` and command `node server.js`. The normal production
   entry point retains all APIs, Socket.IO, existing timers, and frontend serving.
   Do not use `npm run local`, the preload guard, fake credentials, or fixtures in production.
10. Configure Caddy for the existing domain with `reverse_proxy 127.0.0.1:5000`.
    It handles the same-origin HTTP and WebSocket traffic and automatic HTTPS.
    Preserve Caddy's writable certificate storage. Test before any DNS change.
11. After separate acceptance and cutover authorization, perform a consistent final
    database/upload transfer, change only the required DNS records, verify HTTPS and
    callback reachability, and retain a rollback release plus independent data backups.
    Do not overwrite new orders/uploads during rollback.

Oracle free capacity, idle reclamation, lack of an SLA, and Atlas free quotas remain
operational limitations. Domain renewal and Paysera fees remain separate from hosting.

Official references checked during this restoration:

- https://nodejs.org/en/about/previous-releases
- https://www.typescriptlang.org/tsconfig/module.html
- https://docs.oracle.com/en-us/iaas/Content/FreeTier/freetier_topic-Always_Free_Resources.htm
- https://www.mongodb.com/docs/atlas/reference/free-shared-limitations/
- https://caddyserver.com/docs/automatic-https

## Access/files still needed

- Original MongoDB account/location or complete export and the original admin records.
- Authoritative/current production uploads and the missing logo files listed above.
  A local October 2026 hosting backup has been identified, and its original ticket
  font and frontend build were recovered; it must not be assumed to contain later data.
- Existing Paysera project settings/credentials and reCAPTCHA account/key settings,
  provided securely for a later authorized environment.
- Domain/DNS control and an eligible Oracle account for a later authorized deployment.
- A separate decision for the existing email-dependent ticket-delivery flow.

No production database was contacted, no real Paysera payment was made, no email was
sent, and no deployment, DNS change, commit, push, or schema migration was performed.
