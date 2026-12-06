# EventsZVision production restoration — approval package

**Paysera update:** the owner approved the five callback fixes; they are now implemented
and regression-tested. See [the current Bulgarian report](paysera-fixes-bg.md) and
[original-data review](original-data-review.json). Original service settings were located
in the hosting backup; they need not be supplied again. Earlier findings below are
historical unless confirmed in the current report. No live deployment is authorized.

Prepared **1 December 2026** from the current worktree. This is the original application,
with narrow restoration/security/configuration changes. No cloud resource, live deployment,
DNS mutation, production-database connection, schema migration, email, real payment,
commit or push was performed. Historical assessments in `docs/` were reviewed; their
paid-hosting/email proposals are superseded by the current €0/no-email requirements.
No applicable `AGENTS.md` was found in the project or parent directories.

## Decision and approval gate

**Deployment preparation is complete locally; live sales are not ready.** Use one
Oracle Always Free VM for the existing Express application, Vite frontend and persistent
uploads, the existing suitable free MongoDB or Atlas Free, the existing Cloudflare DNS
zone, and Caddy HTTPS. All existing pages, APIs, admin, tickets, QR validation and Paysera
remain in source. No new ticketing or payment provider was introduced.

The operator must provide the original data and account access, accept free-tier risks,
and approve the unresolved email-dependent buyer flow before live payments. The five
callback repairs are already approved, implemented and regression-tested. A temporary purchase pause is an option for a separately approved
partial launch; it has not been implemented. Disabling email does not deliver tickets.

## Actual free-tier fit and alternatives

| Component | Current verified allowance/behavior | Cost and decision |
|---|---|---|
| Oracle A1 Always Free | 1,500 OCPU-hours / 9,000 GB-hours monthly, equivalent to 2 OCPUs / 12 GB; 200 GB combined boot/block storage, five volume backups, 10 TB outbound/month; home region | €0 only within eligible allocation. Account capacity has **not** been verified. |
| Oracle availability | Capacity errors can prevent provisioning; idle VMs may be reclaimed after seven days under documented utilization thresholds | No free uptime guarantee. Do not upgrade or use trial-funded resources. |
| Atlas Free | 0.5 GB including indexes, 500 connections, 100 operations/sec, 10 GB in and 10 GB out per rolling seven days; pauses after 30 days with zero connections | €0 if actual data and load fit. Original size/load unknown. Free backup availability is private preview; independent exports remain necessary. |
| Cloudflare Pages Free | 500 builds/month; 20,000 files; 25 MiB per asset; static requests free/unlimited | Frontend fits: largest supplied asset is 25,362,211 bytes. Not needed for the minimal deployment. |
| Cloudflare DNS / HTTPS | Existing domain already uses Cloudflare authoritative nameservers; Free Universal SSL is available for proxied traffic | €0 Free plan. Initially use DNS-only plus Caddy certificates to keep proxy trust simple. |
| Caddy / systemd | Existing open-source reverse proxy, automatic certificates and OS process management | €0 software fees. No extra hosted service. |
| Existing Google reCAPTCHA | Free allowance is limited; verify the owner's project and keep billing disabled for strict €0 | Existing public forms require valid keys/domain settings; live verification remains untested. |
| Domain / Paysera | Domain renewal and Paysera transaction charges | Separate from hosting; existing costs are not measured here. |

The selected infrastructure is **conditionally €0/month**, not a verified bill for an
account we cannot access. Do not enable paid plans, auto-scaling, paid backups, extra
volumes beyond the allowance, premium networking or trial-funded resources. Oracle
normally requires card/identity verification; do not upgrade the account. Budgets are
alerts, not a guarantee against billing on an upgraded account.

Cloudflare Pages can serve the build, but the current frontend uses same-origin API
requests, Socket.IO and mutable image URLs. Pages `_redirects` cannot proxy external
origins. Splitting would require a Worker/Function proxy or additional frontend routing
changes, with dynamic-request quotas and WebSocket/callback checks. This adds work and
services while the VM remains essential. It is not the selected architecture.

If A1 capacity is unavailable, an available Oracle Always Free E2 micro is a free
alternative for low traffic with Atlas, but its 1 GB RAM / fractional CPU requires
an on-host load test; build on another machine and install Linux-compatible dependencies.
Availability remains unverified. If neither eligible shape is available, this launch is
blocked: Render Free loses local files and sleeps, so it is not an equivalent reliable
substitute for the existing application. No guaranteed-uptime €0 substitute was established.

ARM compatibility evidence: the locked build toolchain includes Linux ARM64 esbuild and
Rollup packages; bcrypt ships Linux ARM64 glibc/musl ELF binaries (AArch64 machine 183).
Node 24 provides Linux ARM64 builds. These are compatibility checks, **not an executed
ARM/Linux smoke test**. Windows dependency directories are never copied to production.
Use Ubuntu 24.04 ARM64 on A1, install the locked dependencies there, then test.

Sources checked for this package:

- [Oracle Always Free limits](https://docs.oracle.com/en-us/iaas/Content/FreeTier/freetier_topic-Always_Free_Resources.htm)
- [Oracle account requirements and SLA limitations](https://www.oracle.com/cloud/free/faq/)
- [Atlas Free limits](https://www.mongodb.com/docs/atlas/reference/free-shared-limitations/)
- [Pages limits](https://developers.cloudflare.com/pages/platform/limits/)
- [Pages pricing](https://developers.cloudflare.com/pages/functions/pricing/)
- [Pages external-proxy limitation](https://developers.cloudflare.com/pages/configuration/redirects/)
- [Cloudflare Universal SSL](https://developers.cloudflare.com/ssl/edge-certificates/universal-ssl/)
- [Caddy reverse proxy](https://caddyserver.com/docs/caddyfile/directives/reverse_proxy)
- [Node distributions](https://nodejs.org/en/download)

## Local results and exact limits of verification

Run `npm run local:verify` from the repository root. It builds to the ignored local
directory, starts a new loopback MongoDB replica set, uses generated local credentials,
blocks external requests/SMTP and tests the actual application. Nothing is connected
to the original database. The suite now verifies:

- Every concrete public route and `/en` equivalent extracted from the router serves the SPA.
- All supplied public files, original audio, content APIs and isolated uploads are reachable.
- Actual admin login, protected APIs, rate limiting, CORS rejection and private Socket.IO.
- Both enquiry handlers persist synthetic records; notifications reach authenticated admins.
- Original QR ticket validation rejects a repeated scan.
- Checkout builds the original signed Paysera parameters using generated fake credentials.
- Synthetic signed callbacks create existing Ticket records, reject incorrect amounts,
  and avoid duplicate successful ticket creation. No real Paysera server is contacted.
- No outgoing-email transport is invoked, including after a synthetic successful callback.
- Database counts, admin authentication and uploaded bytes survive a backend restart.
- Homepage, blog, events, partners, enquiries, contacts and English shell render in desktop
  1365×900 and mobile 390×844 Chrome viewports without uncaught page errors.

Reports and screenshots are under `.restoration-local/runs/<run>/`. The report explicitly
sets `productionReady: false` while original data, live infrastructure and buyer-delivery
decisions remain missing. Physical camera scanning, real reCAPTCHA/translation/consent
services, actual TLS issuance, Linux reboot recovery and legitimate end-to-end payment
have not been verified. The local browser intentionally blocks external subresources.

The five previously confirmed callback blockers are now fixed and regression-tested:
project/currency/test-mode mismatches are rejected, pending notifications do not release
seats, and duplicate/concurrent callbacks do not create extra tickets or return seats.
Both original expiry jobs use the same atomic claim. A late successful callback must
reacquire available seats; unavailable capacity returns a retryable/manual-review error.
The original schemas, ticket IDs, QR validation and disabled email policy are retained.

See [the approved fixes and complete test evidence](paysera-fixes-bg.md). Remaining
items include legacy incorrectly stored `isTest` flags, existing separate checkout
seat/order writes, unlimited-seat checkout behavior, genuine provider verification,
and the unimplemented client-delivery proposal. Original retention/TTL behavior is
unchanged. No old database record is automatically rewritten.

Paysera must remain the only provider. Its callback stays public, signature-authenticated,
and returns exactly `OK` after accepted processing. The browser return page is not proof
of payment. The approved correction updates the original handler without replacing checkout. [Paysera callback requirements](https://developers.paysera.com/guides/checkout-classic/getting-started/making-your-first-payment/processing-callback).

## Changes prepared in this phase

- Existing admin JWT/CAPTCHA flow retained; hardcoded JWT fallback removed and JWT claims checked.
- Existing Socket.IO clients send the admin token; server validates the JWT and current
  database admin identity, rejects unapproved browser origins, and disconnects expired tokens.
- Login limiter placed before login; same-origin session cookies use Secure in production,
  HttpOnly and SameSite=Lax. JWT login storage and the existing admin UI remain unchanged.
- Backend binds loopback and exits on failed initial Mongo connection so systemd can retry.
- Existing partnership handler mounted before its retained legacy placeholder, fixing the 501.
- Original `server/public/images` remains available as a read-only fallback after shared
  uploads and primary public assets, preserving the otherwise detached legacy blog image.
- Email delivery implementation retained but off by default. The production preflight
  requires `EMAIL_SENDING_ENABLED=false`; no SMTP values are included. Hardcoded SMTP
  password fallback removed. Previously exposed credentials still require owner rotation.
- Caddy, systemd application/backup units, protected environment templates, a configuration
  validator, backup script and isolated release builder prepared. No file was installed on a host.

No database model, index, expiry date, record or schema was changed. Do not run original
seed scripts to replace a backup. Existing unrelated Header edits and historical docs
are preserved. The prior dist-recovery incident remains documented in the local guide;
this phase's release builder never clears `dist/` or an existing release directory.

## Data and access inventory

`inventory.json` records checksums/sizes and required variable names, without secrets.
There are **135 supplied media/audio files totaling 660,064,390 bytes** across `public/`
and `server/public/`. Public images comprise 92 main assets, 21 blogs, 17 partner logos,
one event image and two payment icons. Public audio and the separate server image account
for the remaining files. No supplied file exceeds Pages' asset limit.

The original Atlas connection and service settings were found in the local hosting
backup. They were not loaded or used. No original MongoDB dump was found. Live record
counts, data/index size, Atlas tier and traffic remain unverified. User, Post, Event, Partner,
Category, Message, Request, Transaction, Ticket and AboutMember models are present;
the legacy Admin model remains in source. Sessions use the same MongoDB deployment.
Local verification fixtures must never be treated as recovered real content.

The October 2026 hosting archive in Downloads exists and supplied the original ticket
font and recovered frontend build. Its completeness/currentness is unconfirmed. The
Paysera footer SVG and optional ticket PNG logo remain missing. Preserve all original
archives; none belongs in a public release.

A read-only DNS lookup on 1 December found apex IPv4 `185.80.2.212`, no apex AAAA answer,
and Cloudflare nameservers `devin.ns.cloudflare.com` / `nataly.ns.cloudflare.com`.
This verifies public delegation only, not account access, plan, proxy mode or website
health. No DNS record or nameserver was changed.

Needed from the owner, through a secure mechanism:

1. Owner access to the existing Atlas account to verify current records and obtain an
   export if needed. The connection settings already exist in the backup; do not create
   an empty replacement database or repeat a restore if the original cluster is intact.
2. Current uploads backup, confirmation whether the October archive is authoritative,
   and missing original logo files if available.
3. Oracle account eligibility/capacity/home region and approval for its free-tier limitations.
4. Existing Cloudflare zone/account control and registrar access only if required; DNS is
   already delegated to Cloudflare, so no nameserver move is assumed.
5. Confirm validity of the existing Paysera/reCAPTCHA configuration for a later approved
   integration check. The original values already exist in the local backup and do not
   need to be supplied again; never paste them into reports or command output.
6. The payment-state repairs are already approved and implemented. A separate decision
   is still needed for the existing email-dependent buyer experience. Fresh JWT/session secrets can be generated securely
   during authorized setup; they are not credentials that need inventing now.

## Build and configuration files

```powershell
npm ci --no-audit --no-fund
npm ci --prefix server --no-audit --no-fund
npm ci --prefix tools/local --no-audit --no-fund
npm run local:verify
npm run build:production
```

The last command prepares `.restoration-local/releases/<timestamp>/app/` and a SHA-256
manifest only. It copies application source/assets, compiles the existing backend and
builds the Vite frontend. Dependency directories, sandbox tooling, private environment
files, logs, keys and archives are excluded. Both original dependency trees are needed:
`pdfkit` and `qrcode` are declared at the repository root. No locked package version
was upgraded. Never run the legacy default build against a directory holding backups.

Prepared files:

| File | Purpose |
|---|---|
| `server.env.example` | Canonical same-origin deployment with durable paths; secret fields empty; email off |
| `check-config.cjs` | Checks required names/paths, separate secrets, HTTPS, loopback and email policy; no network calls |
| `Caddyfile` | Canonical HTTPS, www redirect, HTTP/WebSocket proxy to 127.0.0.1:5000 |
| `eventszvision.service` | Unprivileged app, restart on failure and boot, writable shared upload/log paths only |
| `backup.sh`, backup unit/timer | Daily database/media export after owner-configured access; no restore or retention deletion |
| `mongodump.yml.example`, `backup.env.example` | Protected backup configuration; URI kept out of process arguments |
| `paysera-logrotate.conf` | Bounded private diagnostic logs; app data/backups are not rotated/deleted |
| `inventory.json` | Local media/configuration inventory; original DB statistics explicitly unknown |

The validator has positive and negative local tests. Caddyfile adaptation is tested with
official Caddy 2.11.9, verified against its published SHA-512 checksum; no Caddy server
or certificate order was started. This Windows host has no configured Linux environment:
systemd, backup execution and an ARM boot test remain explicit on-host acceptance steps.

## Exact later deployment procedure — requires explicit approval

Do not execute the following live steps until the owner approves. Do not provision a
trial resource, upload a release, restore a database, enable a service or change DNS now.

1. **Clear launch blockers first.** Review the small payment patch and ticket-delivery
   decision. Validate the authoritative backup offline, measure documents plus indexes,
   and confirm Atlas Free fit. Preserve untouched backups before connecting any application.
2. **Provision only eligible resources.** In the approved Oracle home region choose A1
   within the free allowance, Ubuntu 24.04 ARM64 and an eligible 50 GB boot volume.
   Add no paid add-ons. Allow 80/443; restrict SSH to approved operator IPs. Do not expose
   5000 or 27017. Restrict Atlas network access to the VM's actual egress IP and use a
   least-privilege app user; avoid a global `0.0.0.0/0` database allowlist.
3. **Prepare the host.** Install Node 24 LTS from a verified official distribution, Caddy
   and compatible MongoDB Database Tools. Confirm `node --version`, architecture and
   binary checksums. Create an unprivileged `eventszvision` system user and directories:

   ```sh
   sudo useradd --system --home-dir /srv/eventszvision --shell /usr/sbin/nologin eventszvision
   sudo install -d -m 0755 /srv/eventszvision/releases /etc/eventszvision
   sudo install -d -o eventszvision -g eventszvision -m 0700 /srv/eventszvision/shared/uploads /srv/eventszvision/shared/logs
   sudo install -d -o root -g root -m 0700 /srv/eventszvision/shared/backups
   ```

   Check for an existing user/directory before each command; reuse appropriate existing
   resources instead of resetting permissions or ownership blindly.
4. **Stage a fresh release.** After upload approval, transfer only the reviewed `app/`
   directory to `/srv/eventszvision/releases/<release>/`. Verify the manifest. Run, as a
   non-root build operator inside that release:

   ```sh
   npm ci --no-audit --no-fund
   npm ci --prefix server --no-audit --no-fund
   npm run build --prefix server
   ```

   This installs Linux-compatible dependencies. The prepared frontend already exists;
   if rebuilding on the host use `npm run build -- --outDir frontend`, never legacy
   `dist/` archives. Do not install or run the sandbox tooling in production.
5. **Restore authorized data and uploads.** Follow the quarantine/TTL procedure below.
   Copy current uploads under shared `uploads/images/{blogs,partners,events}` with their
   original filenames; preserve existing files and take a backup before resolving a
   filename collision. No `--delete` synchronization. No new schemas or expiry policy.
6. **Configure, without displaying secrets.** Install a completed `server.env.example`
   as `/etc/eventszvision/server.env`, root-owned mode 0600. Set the existing database
   and service credentials plus fresh separate JWT/session secrets, `HOST=127.0.0.1`,
   canonical `FRONTEND_URL`, and `EMAIL_SENDING_ENABLED=false`. No SMTP credentials.
   Public images stay in `current/public`, generated frontend in `current/frontend`,
   uploads/logs in shared storage. Create the `current` symlink to the reviewed release
   only after checking its resolved target. Validate configuration through the service.
7. **Install configuration without starting public traffic.** Install the app unit to
   `/etc/systemd/system/eventszvision.service`, Caddyfile to `/etc/caddy/Caddyfile`, and
   logrotate config under `/etc/logrotate.d/`. Run:

   ```sh
   sudo systemd-analyze verify /etc/systemd/system/eventszvision.service
   sudo caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile
   sudo systemctl daemon-reload
   sudo systemctl start eventszvision
   ```

   Verify loopback-only binding and local readiness at `/api/auth/captcha`; check private
   logs without copying secrets into chat. Do not start Caddy certificate issuance until
   public challenge routing is intentionally ready. Use an owned staging hostname for
   full HTTPS testing before the final apex cutover.
8. **Run on-host acceptance.** Repeat application checks against a copied/restored staging
   database. Restart the backend and verify an uploaded file and stored record. Trigger a
   controlled non-zero app exit to check systemd recovery. Enable the app unit and perform
   a controlled reboot before public launch. Confirm Node/ARM operation, memory, bounded
   database load, protected sockets/admin APIs, and zero outgoing emails. No real payment
   without separate explicit approval; report any legitimate test result accurately.
9. **Backups before cutover.** Install protected MongoDB tool/backup configs and units,
   run one authorized backup, verify checksums and test an isolated restore. Copy a backup
   to an independent existing device, such as the owner's computer. Enable the daily
   timer only after this succeeds. Schedule export during a write-free window when
   consistency matters; Atlas Free cannot provide oplog-based point-in-time recovery.
10. **Approved DNS cutover.** Export the existing Cloudflare zone first. Record the actual
    VM IP, current apex/WWW/AAAA/proxy settings and rollback values. The observed apex
    TTL was 300 seconds; recheck it. Change the apex A to the approved VM IP and make
    www resolve consistently. Do not add a stale AAAA or change MX/TXT/verification records.
    Keep the existing Cloudflare nameservers. Initially use DNS-only, start/reload Caddy,
    verify certificate issuance, then public HTTPS, assets, APIs, WebSockets and callback
    reachability. If proxied mode is desired later, use Full (strict), configure trusted
    Cloudflare client-IP handling and test rate limiting/callback challenges separately.
11. **Enable and observe.** After acceptance, `sudo systemctl enable eventszvision` and
    ensure the Caddy service is enabled. Confirm timer status, off-host backup copy,
    free quotas and disk headroom. Retain the previous release/data/hosting until the
    owner accepts the migration. Don't retire an old backend while callbacks can still arrive.

## Backups, restoration and rollback

The backup script performs read-only MongoDB export and upload archiving. It writes
private files and checksums, marks completion only after success, never restores anything
and never deletes older backups. Keep an independent copy: the same VM/volume is not
an off-host backup. Monitor total backup disk use; do not silently consume paid storage.
No paid snapshot, S3/R2 subscription or email alert service is introduced.

`mongodump` includes documents and index metadata. Ticket/transaction TTL indexes can
delete historical records immediately after a naive restore, independently of Node.
Keep the original export immutable. First inspect collection counts, `_id` references,
existing indexes and `expiresAt` values in a **quarantined local restore with the TTL
monitor disabled**, or an approved equivalent. Do not recreate expiry indexes on Atlas
before the owner has approved retention handling. No automatic index drop, date rewrite,
schema migration, seed script, `--drop` restore or production overwrite is authorized.
If preservation requires an index/retention change, stop for separate approval.

Use matching Database Tools/server versions and a separate empty test database. A
restore drill is approved independently from deployment; restore to staging, compare
counts/IDs and uploaded hashes, then test the existing admin/ticket/report flows. The
backup export may be changing while TTL or other writers run; document that consistency
limit and the final cutover write-free window. [MongoDB backup tool reference](https://www.mongodb.com/docs/database-tools/mongodump/).

For application rollback, first record which orders/uploads arrived after cutover and
stop new writes briefly. Point `current` to the verified previous release and restart
the app with compatible configuration. **Keep the current database and shared uploads**;
do not overwrite new data with an older backup. If DNS rollback is required, restore
the saved records only after deciding which backend owns callbacks/new writes. A data
restore is a separate recovery decision, not an automatic side effect of code rollback.

## Estimated time after access and approval

Engineering estimate, not a provider SLA: **one to two working days** for Linux staging,
an approved data restore, backup drill and cutover when Oracle capacity is available and
data fits. Allow additional time for the buyer-flow decision and original data/provider access. DNS/certificate propagation can add hours. Missing data, unavailable free VM
capacity or Paysera project approval can block launch indefinitely; no honest live date
can be promised until those dependencies are cleared.
