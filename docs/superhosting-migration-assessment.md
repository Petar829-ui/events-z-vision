# Events Z Vision: migration assessment and approval plan

Assessment date: **10 November 2026** (Europe/Bucharest). Status: **assessment complete; implementation and production changes require approval**.

The recommended first migration is one paid, continuously running Render Node web service serving both the React build and Express API, a persistent disk for mutable uploads, the existing MongoDB Atlas deployment, and independent transactional email. Keep Cloudflare DNS and Google Workspace. This is a recommendation, not an existing or provisioned deployment.

**The project is not ready to deploy as it stands.** Restore-tested database backups, reproducible dependencies, isolated staging, payment state transitions, reliable ticket delivery, storage paths, and a tested cutover/rollback procedure are launch gates.

## Evidence and scope

Labels used throughout:

- **Verified:** observed in the workspace, archive, public DNS, or specifically cited vendor documentation during this assessment.
- **Inference:** a conclusion from static code/configuration; not a successful runtime test.
- **Proposed:** a future change or operating procedure, not implemented.
- **Unverified:** requires account access, operational evidence, testing, or an owner decision.

Inputs:

- Workspace: `E:/Users/manol/Documents/Event-Z-FINAL-main`.
- Backup: `E:/Users/manol/Downloads/backup-11.10.2026_17-28-23_eventszv.tar.gz`.
- Backup size: **554,854,882 bytes** (about 529 MiB).
- Backup SHA-256: `48e29aec56b32b3013bfd0c1a7d858abc06290dc2b32ec1708086090c8c9f0a8`.
- Git branch: `main`; HEAD: `5b03eab4a77b9429363a510338f19dab7e39aaed`.

Methods: streamed archive inspection and per-file SHA-256/byte comparisons; line-ending normalization; static source review; in-memory TypeScript transpilation and normalized emitted-statement comparisons; JavaScript syntax checks; public DNS queries; official vendor documentation. The complete gzip stream was read successfully through its checksum/trailer, yielding 839,354,368 uncompressed bytes. No archive contents were extracted onto the project.

No application server, seed, admin initializer, database connection, payment flow, email transport, build, dependency installation, deployment, service provisioning, commit, push, or production settings change was executed. No mailbox contents, payment debug-log contents, or production database records were opened. The only intended workspace addition is this document. Secrets were not copied into this document.

Archive equivalence establishes the state of this backup, not that every current live file still matches it. Current live HTTP behavior was not retested. Full Cloudflare, Atlas, Render/Vercel, Paysera, email-provider, registrar, and Workspace account settings remain unverified.

## A. Local project structure and current state

| Location | Verified contents and implications |
| --- | --- |
| `src/` | 69 files; React 18, Vite, React Router, admin screens, inquiry/partnership forms, events, checkout and reporting. |
| `public/` | 133 image files, 659,932,536 bytes; all match the corresponding backup `public_html` files byte-for-byte. Contains static design assets and snapshots of mutable uploads. |
| `dist/` | 221 files, 1,166,643,371 bytes. 220 files match production backup paths. Its additional `site-build.zip.zip` is 503,833,764 bytes and must never be published as a web asset. |
| `server/` | 67 files; 31 `.ts` sources and corresponding 31 `.js` files, package files, one image, and an older `backend.zip`. Start command is `node server.js`. |
| Root package/lock | Frontend build scripts and several backend dependencies mixed together. Root lock contains newer versions than the server lock, including Nodemailer 8 versus server Nodemailer 7. |
| `server/package.json` | Express 5, Mongoose, Mongo sessions, Socket.IO, Multer, JWT, bcrypt, Nodemailer, reCAPTCHA integration. Missing direct PDF/QR dependencies used by its runtime. |
| `server/tsconfig.json` | `Node16` module/resolution settings; emits into the source directory. A future build could overwrite checked-in JS, so do not build in this checkout during assessment. |
| Root `index.html` | Source HTML differs from the production-matching `dist/index.html` only by normal Vite entry-script/stylesheet injection. This does not establish that a fresh source build equals production. |
| Deployment/test configuration | No applicable `AGENTS.md` found in workspace/checked ancestor locations. No Dockerfile, Render blueprint, Vercel configuration, automated application test files, or environment example found. |
| Environment files | No `.env*` files found in the workspace or named as such in the backup. Production environment names are present in Passenger configuration instead. |
| Dependencies on disk | Root `node_modules` exists; `server/node_modules` does not. Parent dependency resolution can hide an incomplete server package manifest. |

### Existing user work preserved

The initial Git status contains one modified tracked file: `src/components/Header.tsx`, changing the training navigation link from the Cyrillic slug to `/tiimbildingi/obuchitelni`. That destination is present in `src/App.tsx` and the archived sitemap. It must survive any future reconciliation or build.

Initial file SHA-256: `16eb75c219479f510d7ff43bec895da269ae9ccabaef32475b469f8a40712b5d`.

No reset, checkout, clean, stash, source edit, or overwrite was performed. Ignored `dist/` and installed dependencies were left in place.

### Public DNS verified during this assessment

| Record | Observed result |
| --- | --- |
| Apex A | `185.80.2.212` |
| Apex NS | `devin.ns.cloudflare.com`, `nataly.ns.cloudflare.com` |
| `www` CNAME | `eventszvision.bg` |
| `mail` CNAME | `eventszvision.bg` |
| Apex MX | Priority 1, `smtp.google.com` |
| Apex SPF | Includes `a`, `mx`, two SuperHosting IPs and two SuperHosting SPF includes; no explicit Google Workspace include. |
| DMARC | `p=none`, reporting to Brevo. |
| Other TXT | Google verification and Brevo verification records are present; values intentionally omitted. |
| Apex AAAA query | No AAAA answer observed; this is not a full-zone IPv6 audit. |

The Google MX destination is valid according to [Google's Workspace MX documentation](https://knowledge.workspace.google.com/admin/domains/set-up-mx-records-for-google-workspace). Leave it and the Cloudflare nameservers unchanged. DNS alone does not establish mailbox operation, Workspace ownership, Cloudflare proxy mode, or a usable Brevo account.

## B. Differences from the production backup

### Backend comparison

Mapping: archive `homedir/backend_api/` to local `server/`, including files and assets, excluding no backend regular files.

| Result | Count | Meaning |
| --- | --- | --- |
| Byte-identical | 30 | Includes `server.js`, all models, admin initialization, most routes/middleware, and the backend-local image. |
| Only line endings differ | 3 | `routes/payments.js`, `routes/sendTicket.js`, `package-lock.json`. Their decoded lines are identical. |
| Substantive content differences | 2 | `package.json`, `tsconfig.json`. |
| Backup files absent locally | 3 | PDF font, payment debug log, Passenger restart marker. |
| Total backup backend regular files | 38 | Complete backend regular-file comparison, not a sample. |

**Correction to the earlier raw-difference interpretation:** there is no detected payment/ticket JavaScript logic divergence between local JS and this production backup. Those two files differ only in line endings. The lockfile also differs only in line endings. Dependency/configuration differences and the missing font still make direct deployment unsafe.

| File/difference | Production impact |
| --- | --- |
| `package.json`: production declares `pdfkit ^0.17.2`, `qrcode ^1.5.4`; local server does not | A clean isolated backend installation cannot be relied on to load `sendTicket.js`, which imports both at module load. Installing the frontend first can mask this. |
| `package.json`: production declares Nodemailer `^7.0.13`; local server declares `^7.0.6` | Runtime email behavior must be reproduced from a reviewed, regenerated server lock. Do not incidentally upgrade to the root package's Nodemailer 8. |
| `tsconfig.json`: production CommonJS/node versus local Node16/Node16 | Build configuration drift. Choose one supported compilation strategy and verify it in an isolated build location. |
| `fonts/Roboto-Regular.ttf` absent locally; 168,260 bytes in backup | PDF generation calls `doc.font()` with this path. Recover/package the exact font with license evidence; verify Bulgarian glyphs. |
| `routes/PAYSERA_DEBUG.txt` absent locally | Sensitive runtime history, not application source. Keep it in protected backup retention; never publish or commit it. Its contents were not read. |
| `tmp/restart.txt` absent locally | Passenger restart marker; irrelevant to the new host's process lifecycle. |

The production backend's own lockfile is stale relative to its manifest: it lacks PDFKit/QR dependencies and resolves Nodemailer 7.0.6. A separate lock under `homedir/nodevenv/backend_api/20/lib/` records the actual cPanel environment, including PDFKit 0.17.2, QRCode 1.5.4, Nodemailer 7.0.13, Mongoose 8.19.1, and TypeScript 5.9.3. The local server lock resolves Mongoose 8.18.2 and TypeScript 5.9.2. Do not copy cPanel `node_modules`; reconcile direct dependencies and produce a reproducible lock on the target runtime.

The backup backend has JS but no corresponding TS source. All **31 local TypeScript sources**, transpiled in memory using TypeScript 5.9.3/CommonJS/ES2020, matched the normalized runtime statements of their local JS counterparts after ignoring comments and compiler import helpers. All **31 backend JS files passed `node --check`**. These checks establish source/emitted-code consistency and syntax, not type correctness, dependency resolution, successful startup, or business correctness. No full build or runtime tests were run.

Local-only backend material is the 31 TS source files and `backend.zip`. The ZIP is an older release with multiple differing routes/models/configuration and no PDF font; it is not the release source of truth. Root `dist.zip` is also a separate historical artifact. Neither should be automatically deployed or used to replace the current project.

### Frontend, assets and Apache behavior

All **220 files common to local `dist/` and backup `public_html/` are byte-identical**: `index.html`, 86 generated JS/CSS assets, and 133 images. The backup has 232 regular public-root files in total. Current frontend source cannot be proven equivalent to its compiled production build without a clean build and functional review; the existing Header change is intentionally newer.

The 12 production-root files absent at their matching local `dist/` paths are:

| File(s) | Required disposition |
| --- | --- |
| `sitemap.xml`, `robots.txt`, `favicon.ico` | Preserve reviewed SEO/icon assets in the future build input. They are also absent from `public/`. |
| `About-C_Mu5-5j.js`, `VigorPal-DN4YZ2L7.js`, `index-BUyWbX7I.js` at the public root | Additional root-level bundles. Check references/cached clients; retain compatible legacy assets through the cutover rather than assuming they are unused. |
| `.htaccess`, `api/.htaccess` | Replace SPA fallback and Passenger routing with host/Express behavior. `api/.htaccess` contains environment secrets and must never enter a public artifact. |
| `htaccess-sh.txt` | Hosting configuration artifact; do not publish configuration without review. |
| `.ftpquota`, `cgi-bin/php5.fcgi`, `.well-known/pki-validation/2E3668072EF2ED8406DC54B60966B037.txt` | Hosting/old validation artifacts; archive privately. Do not migrate as executable web functionality unless an actual dependency is identified. |

Passenger is configured with app root `/home/eventszv/backend_api`, base URI `/api`, startup `server.js`, and Node runtime directory `20`. Express itself mounts `/api/...`; preserve the public prefix exactly once. Socket.IO uses its default `/socket.io/` path, separate from `/api`.

Production image inventory:

| Group | Files | Bytes | Classification for migration |
| --- | --- | --- | --- |
| `images/main` | 92 | 657,728,832 | Static design assets, including SVGs up to 25,362,211 bytes. |
| `images/payments` | 2 | 5,058 | Static UI assets. |
| `images/blogs` | 21 | 1,256,383 | Mutable uploads. |
| `images/partners` | 17 | 880,543 | Mutable uploads. |
| `images/events` | 1 | 61,720 | Mutable uploads. |

There are also four files under backup `homedir/public/images/{blogs,partners}`, totaling 245,116 bytes, and a backend-local blog image. The four alternate filenames are absent at the same local public paths, although identical content exists under other filenames. Preserve these filenames until database references have been checked. A `public_html`-only copy is not a sufficient uploads migration inventory.

The root `notification.wav` is referenced as `/notification.wav` by admin UI code but is not in local `public/`, the matching `dist/`, or backup `public_html/`. Sound notification delivery requires an explicit staging check and likely packaging correction.

## C. Recommended hosting architecture

### Preferred first migration: one paid Node service

```mermaid
flowchart LR
    U[Website and admin users] --> CF[Cloudflare DNS / optional web proxy]
    CF --> N[Paid Render Node service: React + Express + Socket.IO]
    P[Paysera] -->|signed callbacks| N
    N --> A[Existing MongoDB Atlas: data + sessions + proposed email outbox]
    N --> D[Persistent disk: mutable uploads]
    N --> M[Independent transactional email provider]
    G[Google Workspace: incoming mail] --- CF
```

**Proposed topology:** an EU Render region selected for proximity to Atlas and the audience; one paid, non-sleeping instance; Node 24 LTS pinned after compatibility testing; immutable frontend build and server release; `/var/data/uploads` persistent storage; existing Atlas database retained at cutover. A 2 GB RAM instance and 2 GiB upload disk are starting sizing hypotheses, not measured requirements or approved purchases. Profile concurrent PDFs, checkout, reports and uploads before selecting the plan. Budget separately for compute, disk, transfer, backup exports, email, Atlas and staging.

Render supports inbound WebSockets on its web services. Bind HTTP and Socket.IO to the same platform `PORT` on `0.0.0.0`; verify reconnects during restarts. [Render WebSockets](https://render.com/docs/websocket), [web services](https://render.com/docs/web-services).

The disk persists runtime uploads, but is attached to one instance, unavailable during build/pre-deploy, and prevents zero-downtime deploys or horizontal scaling for that service. Plan short maintenance for disk-backed releases. Daily snapshots with seven-day availability are useful but insufficient as the only backup; retain independent, versioned upload exports. [Render persistent disks](https://render.com/docs/disks).

Static `images/main`/`images/payments` stay in immutable release assets; only blogs/partners/events and confirmed alternate upload files belong on the upload disk. Mounting a disk over the frontend build directory would hide release files and is prohibited in the proposed design. Serve mutable paths before immutable assets, using the same directory configuration for upload, read, replace and delete operations.

Node 20 is listed as EOL; do not reproduce it as the new long-term runtime. Node 24 is an available LTS option; validate CommonJS/ESM interoperation, `node-fetch`, native bcrypt, PDF/fonts and date/ICU behavior on the pinned version. [Node release status](https://nodejs.org/en/about/previous-releases).

If measured availability or scaling requirements cannot accept disk-backed service interruptions, select stateless Node plus versioned object storage instead. That entails more upload/delete/URL changes and another service, so it is an escalation option rather than the smallest first migration. A VPS is technically suitable, but adds OS patching, process supervision, proxy/TLS and backup administration; it is not the simplest managed operational choice here.

### Vercel frontend + Render backend versus one Node host

| Area | One Render Node service | Vercel frontend + Render backend |
| --- | --- | --- |
| Operations | One web release and origin; fewer moving parts. | Two releases/providers and explicit version compatibility. |
| API | Same-origin `/api`; replace hardcoded domain for safe staging. | Use reviewed `/api/*` proxy rewrites or direct `api` subdomain with CORS. Rewrites must precede SPA fallback. |
| Socket.IO | Same-origin `/socket.io/`, matching current client behavior. | Configure clients explicitly for the Render API/socket origin; do not assume HTTP rewrites proxy WebSocket upgrades. |
| Uploaded image URLs | Existing `/images/...` paths can stay unchanged. | Forward mutable `/images/blogs/*`, `/images/partners/*`, `/images/events/*` or use a dedicated media origin. API rewrites alone are insufficient. |
| Authentication | Fewer cookie/proxy variables, though JWT and Mongo sessions still require tests. | Explicit origins, credentials, cookie attributes, preflights and preview-domain policy. Default preview domains can encounter third-party cookie restrictions. |
| Frontend delivery | Node serves assets; Cloudflare may cache reviewed static paths. | Separate static delivery and independent frontend release/rollback are advantages. |
| Asset volume | Large static assets still need bandwidth and startup/build measurements. | About 660 MB of images plus historical ZIPs requires packaging/plan review. Never upload the whole existing `dist/`. |
| Backend/storage/jobs | Persistent Node, disk and coordinated jobs. | The same Render backend/disk/jobs are still required. |
| Recommendation | **Preferred first migration**, subject to downtime/budget approval. | Viable if independent frontend delivery is worth the additional routing and configuration work. |

Vercel supports Vite; SPA deep links require routing configuration. External-origin rewrites can proxy HTTP API requests. [Vite on Vercel](https://vercel.com/docs/frameworks/frontend/vite), [rewrites](https://vercel.com/docs/routing/rewrites). Vercel's CLI source-upload limits are plan-dependent; the documented limits are 100 MB for Hobby and 1 GB for Pro. These are not per-image limits or a conclusion about Git-based build output. [Vercel limits](https://vercel.com/docs/limits).

**All-Vercel is not the recommended first move.** Current Vercel documentation supports WebSockets and Socket.IO configured with WebSocket transport, with connections bounded by function duration. It is inaccurate to reject Vercel solely by claiming it has no WebSocket support. The existing default Socket.IO transport, in-process timers, local uploads, runtime filesystem assumptions, and ticket-email reliability would still require adaptation. [Vercel WebSockets](https://vercel.com/docs/functions/websockets). Durable uploads need an appropriate storage solution; bundled read assets and writable temporary files do not constitute durable upload storage. [Vercel file handling](https://vercel.com/kb/guide/how-can-i-use-files-in-serverless-functions).

## D. Required code and infrastructure changes

Everything in this section is **proposed**, not performed.

### 1. Reproducible release and routing

- Reconcile the server manifest and lock against production installed dependency evidence. Declare PDFKit, QRCode and required TS types directly in the backend package. Avoid accidental upgrades caused by root dependency resolution.
- Compile TS into a dedicated output folder; package font/logo/static assets with explicit paths. Decide whether JS artifacts remain tracked; do not silently regenerate the user's current checkout.
- Build frontend from reviewed source in an isolated location; preserve the Header fix. Compare visual behavior and routes with the saved production build, including Bulgarian paths, `/en`, admin deep links, checkout return URLs, sitemap, icons and legal pages.
- Introduce frontend API configuration with a same-origin `/api` default and optional explicit staging/split-host override. Review both Axios and the relative `fetch('/api/messages')` caller.
- Keep `/api/transactions/callback`, `/payment/success`, `/payment/cancel`, and `/socket.io/` intact. API and missing-media requests must never fall through to SPA HTML.
- Replace Passenger/Apache assumptions with platform process/start/health configuration. Add readiness after database connectivity and a separate liveness check; health checks must not seed data or generate orders.
- Handle SIGTERM, stop timers, drain HTTP/socket requests, finish or safely retry work, then close Mongo connections. Exclude backups, logs, `.env`, Passenger secret configuration, ZIPs, temporary markers and source maps with sensitive data from published artifacts.

### 2. Unified upload and asset storage

Verified path inconsistencies occur in `server/server.js:45`, `routes/events.js:16`, `routes/uploads.js:15`, `middlewares/uploadPartners.js:13`, `routes/partnerships.js:25`, and `middlewares/upload.js:12`. Some use hardcoded `/home/eventszv/public_html`, others sibling `public_html`, others sibling `public`. Partner deletion can address a different root from partner upload. Preserve URLs while consolidating all write/read/delete logic.

Proposed configuration separates immutable `FRONTEND_DIST_DIR`, mutable `UPLOADS_ROOT`, public `PUBLIC_ASSET_BASE_URL`, and packaged `PDF_FONT_PATH`/`PDF_LOGO_PATH`. Do not make database-wide image URL changes if the existing canonical URLs can continue to resolve. Validate references before deduplicating identical images. Never let a release recopy stale upload snapshots over the live upload disk.

### 3. Payment state, tickets and background execution

The real frontend checkout calls `/api/transactions/checkout`. Its backend constructs `test: '0'` and Paysera URLs directly. **`USE_PAYSERA_MOCK=true` does not make this flow safe for staging.** The separate `/api/payments` router is a legacy/demo implementation with different environment names, default mock behavior, localhost URLs, a callback acknowledgement without business processing, and caller-supplied mock callback destinations. Disable its externally reachable mock/payment functionality in production after confirming no supported caller depends on it.

Required review/fixes before launch:

- Explicit payment mode defaulting to disabled in staging; no production credentials there. Begin with offline fixtures and intercepted transport only. Any later provider sandbox interaction needs separate approval.
- Checkout currently decrements seats before saving its transaction (`transactions.js:89-112`) without a single atomic transaction. Make reservation creation/compensation reliable and idempotent.
- Two cleanup implementations exist: `server.js:138-183` expires PENDING transactions older than 20 minutes every 10 minutes and immediately at startup; `transactions.js:459-489` fails PENDING transactions older than 15 minutes every 5 minutes. Select one approved expiration policy and one job owner. Use atomic conditional transitions/leases and retries so restarts, callback races and overlapping deployments cannot release seats twice.
- The callback validates signatures/decryption and success amount, but does not explicitly compare callback project, currency and test mode to the stored order. Implement the complete verified protocol and reject malformed/tampered data. The existing custom AES branch requires provider-format evidence; do not assume it is correct or remove it without checking the configured Paysera project.
- Only SUCCESS is treated as terminal/idempotent. Repeated non-success callbacks can release seats again; late success after expiry can issue tickets after seats have been released; all non-`1` statuses are currently treated as FAILED. Define safe pending/intermediate/failure/late-success behavior based on the actual Classic integration, not a Modern API migration.
- Keep callback processing transactional, fast and retryable; acknowledge exactly `OK` only after the relevant durable state is safe. Paysera documents server-to-server GET/POST callbacks and multiple status values; the browser return is not proof of payment. [Paysera Classic callback processing](https://developers.paysera.com/guides/checkout-classic/getting-started/making-your-first-payment/processing-callback).
- Checkout persists `isTest: true` even while requesting a real payment; correct reporting metadata without relabeling historical production records automatically.
- Paid orders create individual ticket IDs `${orderId}-${index}` with a unique schema constraint. Preserve identifiers, holder names and check-in history. Ticket validation currently uses read-then-save, so use an atomic VALID-to-USED transition to prevent concurrent double admission.
- `sendTicketEmail()` is called without awaiting durable delivery and catches errors internally (`transactions.js:258`, `sendTicket.js:162`). A successful callback retry returns early, so a failed email has no demonstrated automatic retry path. Store a unique email-outbox item in the same transaction as payment success/tickets; a leased worker sends with retries and durable delivery state. Do not regenerate ticket identities during a resend.
- An SMTP acknowledgement lost during a crash can still cause a duplicate email on retry; preserve identical attachments and provide an auditable resend policy. Do not promise exactly-once SMTP delivery.

**Proposed initial job ownership:** one coordinator inside the single persistent Node service handles cleanup and the Mongo-backed email outbox with DB leases and startup recovery. This is sufficient for the selected single-instance topology if tests and monitoring pass. If extracted later into a worker/cron, disable the web-process copy first. Render cron jobs cannot mount the upload disk, so do not move file-dependent work into cron accidentally. [Render cron jobs](https://render.com/docs/cronjobs).

### 4. Sessions, admin and realtime

- Retain Mongo session storage and explicit stable secrets through a host-only migration; primary admin authentication is JWT stored in `localStorage`/sent as Bearer, not just the session cookie. Preserve user IDs/password hashes; test both JWT and session behavior.
- `createInitialAdmins()` runs at every startup and can create users or update names (`server.js:176`, `createAdmins.js:46-57`). Replace automatic production seeding with an explicit, separately authorized bootstrap command; retain display-name behavior needed by reporting.
- Review proxy trust for the actual Cloudflare/Render chain. A hardcoded hop count is not automatically correct for direct-origin and proxied paths. Test `Secure` cookies, spoofed forwarded headers and per-client limiting.
- Move login limiting before the auth router; it is currently mounted after a router that handles `/login` (`server.js:105-106`).
- Authenticate Socket.IO connections and restrict private broadcasts to an admin room. Present code accepts connections without authentication and broadcasts inquiry/message data using global `io.emit`; CORS is not an authorization mechanism. This is a verified static exposure path, not a claim that production records were fetched.
- Reconnect and reload unread counts/reports after deploys; do not rely on in-memory socket state surviving a restart. One instance avoids sticky-session complexity; scaling later needs a compatible adapter and polling/affinity design.

### 5. Baseline behavior needing explicit staging coverage

The general partnerships router has a POST `/requests` handler returning HTTP 501 (`routes/partnerships.js:242-245`), mounted before the dedicated requests router (`server.js:112-113`). Static Express routing indicates public partnership submissions are intercepted before the implemented handler. Fix routing order/remove the stub after approval and test submission plus admin notifications. This issue exists in both the backup and local code.

The success page currently trusts `sessionStorage` and announces payment/email success without consulting durable status. Review pending/delayed-callback behavior. Existing TTL schema definitions delete tickets at their computed expiry (event date plus 24 hours) and transactions at their computed expiry (checkout sets event date plus 30 days); comments are inconsistent with some calculations. Record the actual production indexes and retention intent. Migration must neither silently extend nor shorten retention.

### Environment and integration inventory — names only

Existing names below are verified from source or archived Passenger configuration. No values are included.

| Existing variable(s) | Purpose / requirement |
| --- | --- |
| `NODE_ENV`, `PORT` | Production cookies/static routing; platform-assigned listening port. |
| `MONGO_URI` | Database and session connection; production and staging must be separate credentials/databases, preferably separate projects/clusters. |
| `FRONTEND_URL` | Required startup origin, CORS origin, asset URLs and active checkout accept/cancel/callback host. Currently conflates frontend and callback origin. |
| `SESSION_SECRET` | Stable session signing; required even though most admin flows use JWT. |
| `JWT_SECRET` | Admin/CAPTCHA token signing; remove unsafe fallback behavior and fail closed for missing secrets. |
| `RECAPTCHA_SECRET`, alias `RECAPTCHA_SECRET_KEY` | Public forms; production archive config uses the first name. Public site key is hardcoded in frontend; stage needs isolated key/allowed domains or an offline stub. |
| `PAYSERA_PROJECT_ID` | Active checkout project. |
| `PAYSERA_PROJECT_PASSWORD`, fallback `PAYSERA_PASSWORD` | Active transaction signing/decryption. Archived config supplies the first name. |
| `PAYSERA_SIGN_PASSWORD`, `USE_PAYSERA_MOCK`, `PAYSERA_ACCEPT_URL`, `PAYSERA_CANCEL_URL`, `PAYSERA_CALLBACK_URL` | Separate legacy payment router only. They do not control active transaction checkout URLs/test mode. |
| `SMTP_USER`, `SMTP_PASS` | Currently optional due to hardcoded fallbacks; remove literals and require approved provider credentials. No such keys were present in the inspected Passenger block. |
| `INITIAL_ADMIN_USERNAMES`, `INITIAL_ADMIN_PASSWORDS`, `INITIAL_ADMIN_FULLNAMES` | Startup bootstrap; usernames/full names are also used for dashboard author listings. Avoid retaining bootstrap passwords in normal service configuration. |

Additional **proposed** configuration (not implemented or currently recognized by the application): `APP_ENV`, `FRONTEND_DIST_DIR`, `UPLOADS_ROOT`, `PUBLIC_ASSET_BASE_URL`, `PDF_FONT_PATH`, `PDF_LOGO_PATH`, `PAYMENTS_MODE`, `PAYMENT_CALLBACK_BASE_URL`, `BACKGROUND_JOBS_ENABLED`, `EMAIL_MODE`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_REQUIRE_TLS`, `EMAIL_FROM`, `EMAIL_REPLY_TO`, and optional `VITE_API_BASE_URL`/`VITE_SOCKET_URL` for split hosting. An API-based email implementation would use a server-only provider API key instead of SMTP credentials. Runtime startup must validate combinations; never put secrets into `VITE_*` variables.

Integrations to retain/review: Atlas, Paysera Classic, SMTP replacement, reCAPTCHA, Cloudflare, Google Workspace, Iubenda consent scripts, Google analytics/tag scripts, Meta pixel, Google Translate, Google Fonts, map links and externally linked media. Public analytics/consent/site IDs are configuration, not secret keys. Isolate or disable production analytics/trackers in staging; validate CSP/consent behavior before tightening headers.

### Independent transactional email

**Recommended candidate: Brevo**, subject to ownership, deliverability, quota, data-handling and budget approval. Existing Brevo DNS verification/reporting suggests a prior setup; it does not prove account access, verified sender, active transactional sending or adequate quota.

The smallest transport change is Nodemailer using `smtp-relay.brevo.com` with provider SMTP credentials. Brevo uses a separate SMTP key, not its API key. Validate provider-supported TLS settings and connectivity from the selected paid service before approval to switch. An HTTPS API transport is an alternative if SMTP connectivity or delivery telemetry warrants it. [Brevo SMTP instructions](https://help.brevo.com/hc/en-us/articles/7924908994450-Send-transactional-emails-using-Brevo-SMTP), [transactional API](https://developers.brevo.com/docs/send-a-transactional-email).

Current code hardcodes `mail.eventszvision.bg:587`, includes credential fallback literals, and disables TLS certificate verification. Replace the hostname/configuration, remove fallbacks, require valid TLS certificates and externalize sender identity. Set `EMAIL_FROM` to an approved authenticated sender; do not use an SMTP login identifier as the From address. Reply-to should be an existing Workspace mailbox/alias verified by the owner. Rotate the embedded SMTP credential as part of the approved email transition; do not rotate unrelated secrets blindly during cutover.

Proposed order:

1. Confirm provider ownership, billing, sending status, attachment limits, expected peak tickets/day and sender identity.
2. Confirm Workspace mailbox/alias ownership for replies, without opening mailbox contents during this assessment.
3. Prepare provider verification/DKIM records separately from website DNS; apply only in a later approved production change. Brevo's shared-domain authentication does not inherently require replacing MX or adding an SPF include; use the account's exact instructions. [Brevo domain authentication](https://help.brevo.com/hc/en-us/articles/12163873383186-Authenticate-your-domain-with-Brevo-Brevo-code-DKIM-DMARC).
4. Review all actual outbound senders and prepare one merged SPF record. Authorize Google Workspace if it sends mail; keep required senders during overlap, respect SPF lookup limits, and remove obsolete SuperHosting authorization only after retirement. Changing apex A changes the meaning of SPF `a`. Do not replace SPF with a Google-only example while another sender remains. [Google SPF guidance](https://knowledge.workspace.google.com/admin/security/set-up-spf).
5. Keep the existing single DMARC policy during initial transition; verify aligned DKIM/SPF and monitoring before separately approving stricter enforcement. Obtain actual DKIM selectors from the provider/Workspace consoles; missing guessed selectors is not proof of missing DKIM.
6. Use an offline mail sink/captured MIME files with synthetic recipients in staging. No emails were sent here. Any later controlled external delivery, bounce or Workspace send/receive test requires approval.
7. Prepare the rollback origin to use the independent transport as well. Do not let website DNS rollback restore dependency on hosting SMTP.

The existing `mail` CNAME follows the website. Before changing the apex, identify every SMTP/IMAP/client or other service still using `mail.eventszvision.bg`. If a legacy mail endpoint must remain briefly, use a provider-confirmed DNS-only destination with valid TLS in an approved separate step; do not blindly pin an IP. Retire it only after all consumers have migrated. Mail-related DNS should not be proxied as ordinary web traffic. [Cloudflare email troubleshooting](https://developers.cloudflare.com/dns/troubleshooting/email-issues/).

Render's free services are unsuitable for this production app; they have sleep/persistence restrictions and block common SMTP ports. Paid-service connectivity still needs verification, and port 25 is blocked platform-wide. [Render free-service limitations](https://render.com/docs/free).

## E. Critical risks and dependencies

| Priority | Finding / dependency | Required evidence to clear |
| --- | --- | --- |
| Blocker | No MongoDB dump identified in the backup; `mysql.sql` has no tables/inserts. Atlas ownership, tier and backups unverified. | Owner access plus a recent restorable database backup and documented restore drill. |
| Blocker | Existing startup can write admins, create/index collections, store sessions and run two cleanup timers. | Safe startup/job controls and staging credentials that cannot access production; no production-connected preview. |
| Blocker | Frontend hardcodes production Axios origin; active payment flow hardcodes real mode. | Network-isolated staging with no production DB/payment/email credentials and explicit fail-closed modes. |
| Blocker | Dependency manifest/lock/runtime drift and missing PDF font. | Clean reproducible install/build, packaged assets and offline PDF/QR tests on pinned supported Node. |
| Blocker | Inconsistent upload paths and multiple historical upload trees. | Complete reference/file manifest, hash-verified copy, persistent storage and restart/restore tests. |
| Blocker | Payment reservations, expiry and callbacks can race or repeat; email has no durable retry. | State-machine/idempotency tests, one job owner, durable outbox and late-payment policy. |
| Blocker | Private Socket.IO broadcasts lack authentication; login limiter order is ineffective for handled logins. | Negative authorization/rate-limit tests and corrected middleware/room behavior. |
| Blocker | SMTP tied to hosting; `mail` follows apex A; hardcoded fallback credential/TLS bypass. | Independent sender, verified TLS, offline transport tests and later approved deliverability tests. |
| Gate | Partnership POST is shadowed by a 501 stub. | Staging inquiry/partnership/admin notification success. |
| Gate | Actual traffic, PDF memory demand, disk growth, uptime needs and budget are unknown. | Approved capacity/cost/downtime target and load-test results. |
| Gate | Full DNS zone, proxy/WAF/cache rules, certificate constraints and account ownership unverified. | Zone export/account review and exact cutover/rollback record sheet. |
| Gate | TTL indexes may delete old records during a restore, independently of app timers. | Retention/index inventory and a restore procedure that preserves the intended validation dataset. |
| Gate | Disk-backed releases cause interruption; old clients/callbacks can hit the old origin after cutover. | Maintenance plan, callback forwarding/drain design, one writer and tested rollback. |

### MongoDB access and backup checks still required

1. Identify Atlas organization/project, actual production cluster and database name, region, tier, MongoDB version, billing owner, MFA and at least one recovery-capable owner. Do not infer ownership from a usable connection string.
2. Verify backup-management permissions separately from application database credentials. Atlas requires Project Backup Manager or Project Owner for backup management/restoration. Determine the latest successful backup, schedule, retention, PITR availability and intended recovery point. Atlas Free clusters do not have managed backups; Flex has daily snapshots; capabilities depend on tier. [Atlas backup documentation](https://www.mongodb.com/docs/atlas/backup-restore-cluster/).
3. Inventory collection counts, indexes/options, unique constraints, TTL settings and document references using approved read-only access. Include users/admins, posts, events, messages, requests, partners/categories, tickets, transactions and sessions; verify actual collection names. Confirm replica-set transaction support.
4. Create or obtain a consistent database backup using an approved tier-supported method, with encryption, checksum, owner, retention and restoration instructions. A plain live dump without consistency planning is insufficient for payment/inventory relationships. Application startup and Atlas TTL deletions count as concurrent activity.
5. Restore into an isolated disposable environment. For a logical restore, stage without restoring TTL indexes until counts/relationships and expiration effects have been assessed, keeping the untouched original backup and original index manifest. Disable application auto-indexing during that validation. Recreate approved indexes and use future-dated synthetic fixtures for staging. Do not turn off production TTL or restore over production.
6. Validate counts, sampled IDs/references, unique constraints, ticket check-in status and inventory totals. Record results and restore duration. A successful archive download is not a successful database restore.
7. Provision least-privilege staging-only credentials later; production app credentials stay server-side and are granted only when approved. Allow only the selected host's outbound ranges/approved dedicated egress and administrator networks; avoid `0.0.0.0/0`. Render exposes service outbound ranges that must be obtained from the selected service, not guessed. [Render outbound IPs](https://render.com/docs/outbound-ip-addresses).
8. Retain the same production Atlas database during the first hosting migration. Moving it is a separate project requiring a data synchronization and write-fencing plan. Preserve secrets during cutover or explicitly plan forced logouts/key rotation; never place connection values in this report or Git.

## F. Staging, testing, migration, DNS cutover and rollback

### Phase 0 — decisions and access (no changes authorized by this report)

1. Approve the architecture, allowed downtime, cost ceiling, email provider and scope of safety fixes.
2. Confirm owner access to Atlas, Cloudflare, domain registrar, target host, Git repository, Paysera, Workspace and email provider. Record renewal/expiry dates and keep SuperHosting active through the rollback period. Confirm domain registration renewal is independent of cancelling web hosting.
3. Save a full Cloudflare zone export and separate configuration inventory: proxy status, TTLs, SSL mode, CAA, redirects, cache/WAF/rate rules, Workers/routes, DNSSEC and mail records. The DNS zone inside the cPanel backup is not authoritative Cloudflare configuration.
4. Establish a restore-tested database backup, protected application backup, full uploads manifest and secure secret handoff. Agree on retention and access for the archive, which also contains private account material.

Exit: ownership/backup evidence and local implementation approval. No service creation, DNS edit, external email test or payment interaction is implied.

### Phase 1 — local implementation after approval

1. Recheck working status and preserve the Header edit. Implement only the reviewed migration/safety changes in a suitable approved checkout, with no commits/pushes unless later authorized.
2. Reconcile dependencies, output paths and packaged assets. Produce clean frontend/backend artifacts in isolation; exclude ZIPs and all secret/configuration/log artifacts from public output.
3. Add fail-closed staging modes, safe startup, job coordination, payment state transitions, private sockets, durable email delivery, consistent upload paths and health/shutdown behavior.
4. Add focused tests for financial invariants, duplicate/late callbacks, reservation rollback, cleanup concurrency, outbox retries, authorization and persistent upload paths. These are meaningful regression tests, not snapshots of implementation details.
5. Review the full diff and configuration inventory before approving staging provisioning.

### Phase 2 — isolated staging after provisioning approval

1. Create a staging service/disk and isolated database under user-controlled accounts. Disable automatic production deployment connections and uncontrolled preview environments.
2. Use synthetic data by default; use a sanitized restored copy only with explicit data-handling approval. Credentials and network policy must prevent staging from accessing the production Atlas project.
3. Configure `NODE_ENV=production` for realistic HTTPS/cookie/static behavior with a separate application-environment/mode flag. Stage payment mode is disabled/offline fixtures, email mode is sink, and jobs can run only against the isolated database. Never use the existing mock flag as a safety boundary.
4. Use a provider staging hostname first. Staging subdomains/verification records require later DNS approval. Restrict access, add `noindex`, disable production analytics, use separate secrets/reCAPTCHA settings, and never allow wildcard production CORS for arbitrary previews.
5. Copy synthetic uploads and the required immutable assets/font. Verify filesystem permissions and persistence after a real restart/redeploy. Test backups through a protected export path; do not assume a build job can read the disk.
6. If a provider sandbox is later needed, approve its exact project/test mode, callbacks, isolated database and allowed test actions separately. No real payments or paid API calls are part of the assessment or default staging plan.

### Phase 3 — acceptance matrix

| Area | Required staging evidence |
| --- | --- |
| Website/SEO | All public and `/en` routes, direct refresh/deep links, Bulgarian/slugs, Header fix, sitemap/robots/icons, legacy asset paths, legal pages, mobile layout and external consent/translation behavior. Unknown APIs/media return appropriate errors, never SPA HTML. |
| Admin/auth | Login/CAPTCHA, `/me`, logout/expiry, invalid/missing credentials, role checks, pre-router rate limiting, correct cookies under HTTPS and actual proxy chain; anonymous requests cannot read/change private data. |
| Content | Create/edit/delete posts, categories, partners, events; upload/replace/delete image consistency and safe validation; all writes only to staging. |
| Inquiries | General and partnership submission, validation/reCAPTCHA stubs, admin read/archive/delete, unread counts and reconnect recovery. |
| Sessions | Mongo-backed sessions survive restart where intended; TTL behavior is understood; no cross-environment session/token acceptance. |
| Socket.IO | Polling and WebSocket upgrade on the chosen public path; authenticated admin room; anonymous/disallowed clients receive no private broadcasts; reconnect after release/restart. |
| Checkout | Server-calculated amount/currency, limited/unlimited seats as supported, sold-out response, simultaneous purchases, duplicate submission, DB failure after reservation and compensation; no real provider call. |
| Callbacks | Valid offline fixtures; malformed input; bad signature/project/currency/amount/test flag; duplicate success/failure; non-final statuses; out-of-order/late success; unknown order; concurrent cleanup; exact acknowledgement and retry behavior. |
| Tickets/PDF | One stable unique ID per purchased ticket, correct buyer/guest names, Bulgarian glyphs, packaged font/logo, dates/timezone, amounts and QR decoding; multiple tickets and attachment size/memory bounds. Generate to memory/test sink only. |
| Admission | Authorized scanner, invalid/used/cancelled/expired tickets, simultaneous scans of the same ticket, manual toggle and reports; previously issued IDs still resolve in representative fixtures. |
| Email/outbox | MIME capture with synthetic recipients, sender/reply-to, attachments, retries, transport outage, restart before/after acknowledgement, duplicate-safe attachment identity and auditable resend. No external delivery without approval. |
| Jobs/retention | One cleanup policy/owner, restart recovery, lease contention/expiry, DB outage, late payment, outbox recovery and TTL behavior on representative data. |
| Storage/restore | File hashes/URLs before and after restart/redeploy, disk persistence/space alerts, upload backup export and restoration, alternate historical paths, forbidden public artifacts. |
| Capacity/operations | Concurrent PDF/email/report/upload load, memory/event-loop/DB pool/disk/transfer measurements, readiness, SIGTERM, outage alerts and restore timing. Redacted structured logs only. |
| Split-host option | If selected, test API/media rewrites before SPA fallback, direct backend socket origin, preflights, credentials and cookie restrictions on actual domains. |

No public production form submissions, authenticated writes, payment callbacks or synthetic orders may be used as a convenient smoke test. Production post-cutover business tests require separate authorization and explicit test boundaries.

### Phase 4 — production preflight after separate approval

1. Release the reviewed artifact with production writes/jobs/email/payment disabled behind a protected validation route or safe origin policy. Assigning production credentials can itself permit session/index writes; only do so under the approved transition procedure. Do not import/start the old app as a read-only connectivity probe.
2. Apply approved Atlas egress/user settings and verify connectivity using truly read-only tooling first; do not widen access permanently for convenience.
3. Prepare independent email DNS/sender authentication and controlled delivery checks under their own approval. Verify that any legacy `mail` users have a migration path before website DNS changes.
4. Take a fresh consistent database backup and upload export. Include all writable trees, reference manifests and runtime configuration names; preserve secrets in the host's protected settings, not in the public release.
5. Copy uploads initially while the old site serves traffic, then plan a final frozen-write synchronization including changes and deletions. Never run an unreviewed destructive sync against a computed destination.
6. Rehearse exact custom-domain and certificate issuance with the chosen platform. A valid `onrender.com`/staging certificate does not prove the apex certificate is ready. Use supported domain prevalidation where available; otherwise obtain an explicitly approved maintenance/proxy/certificate-issuance procedure before the cutover. Lack of a safe TLS procedure is a no-go gate, not permission to expose invalid HTTPS.
7. Configure cache exclusions for `/api/*`, `/socket.io/*`, admin, checkout/return and authenticated responses. Never cache callbacks or session-bearing responses. Use immutable caching only for versioned assets; define suitable behavior for mutable images.
8. Prepare the old origin for a single-writer transition: stop old cleanup/email workers and bootstrap behavior; pause old write endpoints or forward them to the new active origin without local processing. Legacy callbacks need lossless forwarding/queueing, not a login page, redirect or challenge. Use an explicit backend origin to avoid DNS recursion.
9. Inventory in-flight Paysera orders, including potentially delayed bank payments. A 15/20-minute wait is not proof all callbacks are finished. Agree on callback forwarding duration and reconciliation ownership.
10. Test the rollback candidate with current schema, independent email, safe jobs and paths. An unmodified historical SuperHosting binary is not automatically a safe rollback target after new payment/outbox behavior exists.

### Exact DNS change sheet to fill in before approval

| Name/type | Current evidence | Proposed approved value/action | Rollback record |
| --- | --- | --- | --- |
| `@` website record | A `185.80.2.212` | Target returned by the selected service dashboard. With Render/Cloudflare, normally flattened apex CNAME to the specific service hostname; use exact provider instructions. | Exported original A plus exact TTL/proxy status. |
| `www` | CNAME to apex | Can remain pointed to apex if canonicalization and platform domain registration are verified; otherwise use the provider's confirmed target. | Exact exported original record/settings. |
| `api` / `staging` | Not inventoried | Only required if the chosen topology needs them; do not create on assumption. | Remove/restore only newly approved records. |
| `mail` | CNAME to apex | No automatic change. Resolve consumer migration/provider-confirmed independent target before apex cutover. | Mail plan is separate from website rollback. |
| MX | Priority 1 `smtp.google.com` | **Preserve.** | No website rollback action. |
| TXT/DKIM/DMARC | Partial public inventory only | Preserve verification records; apply only separately approved sender authentication changes. | Record a separate email rollback plan; do not blindly undo functioning email configuration. |
| NS/DNSSEC | Cloudflare NS verified; full DNSSEC state unknown | **Preserve nameservers and registrar delegation.** | No website rollback action. |
| AAAA/CAA/proxy rules | Full-zone state unknown | Audit applicable website AAAA/CAA and proxy/TLS requirements. Do not delete unrelated records. | Export exact affected settings. |

Render's Cloudflare guide describes service-specific CNAME targets, DNS-only certificate verification, and later proxy configuration. Review current instructions at execution time; do not paste example IPs or targets into production. Once certificates are valid, prefer strict origin TLS if proxying. Do not toggle zone-wide TLS mode blindly. [Render Cloudflare DNS guide](https://render.com/docs/configure-cloudflare-dns), [custom domains](https://render.com/docs/custom-domains).

### Phase 5 — controlled cutover (explicit approval required)

1. Assign an operator and rollback decision-maker; confirm no active event/check-in conflict. Proposed objectives are zero lost acknowledged writes and recovery within 30 minutes, subject to rehearsal/owner agreement. Decide a fallback if the observed recovery time exceeds that objective.
2. Lower only relevant DNS TTLs in advance where supported, and wait at least the previous TTL. Cloudflare proxied records have different effective TTL behavior; record the actual mode. Keep old hosting and credentials valid.
3. Enter the approved short write-maintenance window. Pause checkout/admin uploads/form writes or forward to one active origin; keep legitimate callbacks durably accepted/forwarded. Capture in-flight order state and freeze competing background writers.
4. Perform final upload synchronization with a reviewed manifest including changed and deleted paths. Verify counts/hashes and reference coverage. The production Atlas database remains the same; no dump/restore into production occurs for this host-only migration.
5. Confirm new release, disk, backups, secrets, readiness, certificate procedure and callback handling. Enable new production business writes and exactly one job owner under the approved sequencing; old-origin requests must now forward or be safely paused, never independently process the same writes.
6. Apply only the approved website record changes from the completed sheet. Preserve Google MX, Cloudflare NS and unrelated records. Verify DNS through authoritative and independent resolvers and complete certificate verification immediately using the rehearsed process.
7. Validate HTTPS/canonical redirects, static pages/deep links and public read-only API results, image delivery, socket handshake, health and redacted logs. Do not execute test payments/emails or create production data unless separately approved.
8. Reopen user-facing writes once checks pass. Monitor error rate, callback acknowledgement latency/retries, paid orders versus ticket/outbox state, oldest unsent email, reservation discrepancies, inquiry failures, disk space, memory and Mongo connectivity.
9. Keep the old origin's forwarding/read-only path running through DNS propagation and the agreed payment-callback overlap. Cached DNS and direct-origin clients can reach it after the record changes.

### Phase 6 — rollback preserving new writes

Rollback triggers include unavailable/invalid HTTPS, persistent critical API/login failures, lost uploads, payment verification/state errors, unbounded email backlog, inventory discrepancies, database errors or inability to maintain a single writer. Example thresholds to approve after staging: critical route failure for five minutes, sustained API 5xx above 1% for five minutes, any confirmed payment/inventory integrity defect, or paid-ticket delivery outside the agreed service window.

1. Prefer reverting to the last tested compatible release on the new host while retaining the same Atlas and upload disk. Disk-backed restarts can cause a short interruption; communicate the maintenance window.
2. If returning traffic to SuperHosting, first pause/forward all writes and fence jobs on both origins. Continue to accept/queue legitimate callbacks once, using the approved bridge. Record orders/emails/uploads created since cutover.
3. Synchronize **new and changed uploads plus deletions** from the new persistent disk to the approved rollback storage root. Verify the manifest before enabling old-origin writes. DNS-only rollback would otherwise strand newly uploaded images.
4. Keep the same current Atlas database and backward-compatible schema. **Do not restore the pre-cutover database snapshot as routine rollback:** that would remove new orders, tickets, inquiries and check-ins. Database recovery is a separate incident procedure requiring a write freeze, reconciliation and explicit approval.
5. Start the tested rollback-compatible release using independent SMTP, correct image roots and safe bootstrap/job settings. Grant exactly one job/writer owner; verify callback routing and outbox handling before reopening writes.
6. Restore only the saved website DNS records/proxy settings, and only if origin TLS is valid. Keep the new origin forwarding or read-only while caches expire. Do not undo functioning Workspace MX or unrelated email DNS.
7. Verify reads, authentication, images and callback/outbox continuity, then reopen writes. Reconcile in-flight/delayed payments against provider evidence using approved tooling; never replay emails/payments blindly.
8. Preserve incident logs, release IDs, manifests and backups. Rotate/revoke credentials only with a compatibility plan; do not break delayed callbacks by rotating the payment key mid-recovery.

### Phase 7 — observation and retirement

Proposed minimum overlap is seven days, extended for unresolved callbacks, low traffic that has not exercised features, operational uncertainty, or an upcoming event. Require a successful upload/database restore drill and a reviewed record of natural production operations (not unauthorized synthetic transactions). Continue monitoring email authentication and delivery through the transition.

Retire SuperHosting only after acceptance, owner sign-off, complete retained uploads/configuration/backups, no remaining SMTP/IMAP/web/cron dependencies, a delayed-callback strategy, and confirmed independent domain renewal. Disable old processes before revoking their credentials. Remove obsolete SuperHosting SPF entries/records in a separate approved email cleanup; preserve Google and provider verification records still in use.

## G. Decisions and approvals required

These are decision questions for the owner; this assessment grants none of the actions below.

1. **Architecture:** approve the recommended single paid Render Node service with upload disk, or choose Vercel frontend + Render backend? Is a brief disk-backed deployment interruption acceptable, or is stateless Node/object storage required?
2. **Budget and region:** what monthly ceiling covers production, staging, backups, transfer and email? May an EU region near the actual Atlas cluster be selected after latency/data-location checks?
3. **Local implementation scope:** approve the listed dependency/path/routing/staging controls and financial/realtime/email safety fixes, preserving the Header change? These include pre-existing defects rather than only hosting substitutions.
4. **Accounts and backup work:** who owns Atlas, Cloudflare, registrar, Paysera, Workspace and the target host? Approve the required read-only account inspection and, separately, creation of an encrypted DB backup and isolated restore environment. Do not paste secrets into chat or this document.
5. **Email:** use an existing owner-controlled Brevo account if suitable, or choose another transactional provider? Confirm sender/reply-to addresses, expected volume and legacy `mail.eventszvision.bg` consumers. Approve credential rotation and sender DNS changes separately.
6. **Staging boundaries:** approve later service provisioning and use of synthetic data; if a sanitized production clone is needed, approve its handling and retention. External delivery, Workspace send/receive tests, or Paysera sandbox calls require a specific later approval; real payments/paid API calls remain excluded.
7. **Business policy:** confirm reservation expiry, intermediate/late-payment handling, ticket/transaction retention, retry/resend policy, admission behavior and service targets before changing those semantics.
8. **Production transition:** select a low-risk maintenance window, accountable operator, exact DNS/TLS change sheet, callback forwarding strategy, rollback criteria and hosting overlap. Production configuration/DNS changes and retirement each need explicit later approval.

**Stop point:** assessment only. No code changes, provisioning, deployments, production writes, emails, payments, commits, pushes or DNS changes are authorized or performed by this document.
