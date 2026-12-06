# Events Z Vision: zero-additional-cost migration assessment

Assessment date: **11 November 2026**, Europe/Bucharest. **Assessment only; implementation, provisioning, deployment and DNS changes are not approved.**

This document supersedes the paid-hosting recommendation in [the previous assessment](superhosting-migration-assessment.md). That document remains unchanged as the detailed application/backup audit. No paid Render, paid Vercel, paid VPS, paid database backup subscription, or other mandatory paid hosting plan is recommended here.

**Verdict:** the complete application can plausibly run with **$0 additional monthly hosting/service charges within free allowances**, with the smallest backend changes on an **Oracle Cloud Always Free VM**. It cannot be promised to have uninterrupted availability, guaranteed recovery time or unrestricted immediate ticket-email delivery at that price. Free VM capacity/reclamation, Atlas capacity/backup limitations, daily email limits and edge request quotas are material conditions, not footnotes.

**Recommended conditional architecture:** Cloudflare Pages Free for static React/Vite; a narrowly routed Pages Function/Worker Free proxy for existing dynamic URLs; one Oracle Always Free Node VM for Express, Socket.IO, PDF generation and coordinated jobs; persistent VM storage for uploads; the existing Atlas database **only if its actual tier and usage qualify for the free plan**; Brevo Free for transactional email. Keep Cloudflare DNS and Google Workspace.

If an eligible Oracle VM cannot be obtained, the owner rejects card-based identity verification/VM administration, or reclamation risk is unacceptable, there is **no verified equally small-change free substitute that preserves the same operating reliability**. The closest managed alternative is Pages + Render Free + external free upload storage + Brevo Free + a genuine scheduled-job trigger. It has weaker availability and payment-callback timing and is not an unconditional production recommendation.

## Evidence, assumptions and preserved state

- **Verified now:** current official pricing/limits cited below; local Git status; existing assessment contents; all 133 local public files are below the Pages individual-asset limit. Largest file: **25,362,211 bytes**, below **26,214,400 bytes (25 MiB)**. Do not confuse decimal MB with MiB.
- **Verified in the prior local/backup audit:** frontend/API paths, missing PDF font/dependencies, two cleanup timers, startup database writes, hardcoded production API/real payment mode, inconsistent upload roots, private Socket.IO broadcast issue, unreliable email retries, and archive/file inventories. These findings remain relevant; no new production functional tests were performed.
- **Unverified:** actual Atlas tier/data/index usage, traffic and bot volume, peak orders/emails per day, Oracle signup/capacity/home-region entitlement, provider account ownership/approval, full Cloudflare configuration and billing settings. No provider accounts were created or inspected.
- Initial tracked change remains `src/components/Header.tsx`, SHA-256 `16eb75c219479f510d7ff43bec895da269ae9ccabaef32475b469f8a40712b5d`. It must be preserved. Existing untracked documentation is preserved too.
- No application code, dependencies, production database, DNS, email, payments, deployments, commits or pushes were changed/executed. The only intended addition in this assessment is this document. No credentials are included.

## A. Recommended free-tier architecture

### A1. Preferred candidate, conditional on Oracle eligibility and accepted risk

```mermaid
flowchart LR
    U[Visitors and admin] --> P[Cloudflare Pages Free: static React]
    U --> W[Pages Function / Worker Free: dynamic paths only]
    Pay[Paysera signed callback] --> W
    W --> N[Oracle Always Free VM: Node / Express / Socket.IO]
    N --> A[Existing Atlas: verify Free eligibility]
    N --> D[Persistent VM upload directory]
    N --> E[Brevo Free: ticket email]
    N --> B[Encrypted backup exports + owner offline copy]
    G[Google Workspace incoming email] --- DNS[Existing Cloudflare DNS]
```

Route static pages, JS/CSS and immutable design images directly through Pages. Route only these path families to the backend, preserving methods, bodies, query strings, authentication and response headers:

- `/api` and `/api/*` — Express already mounts `/api`; never strip or duplicate that prefix.
- `/socket.io/*` — preserve polling and WebSocket upgrades end-to-end.
- `/images/blogs/*`, `/images/partners/*`, `/images/events/*` — preserve historical mutable-image URLs and future uploads.

A small fixed-origin proxy, with explicit invocation routing, preserves existing browser URLs and avoids changing every API/socket/image caller. It must not act as an arbitrary public proxy. Static requests must bypass Functions, including client-side navigation fallback. A `_redirects` rule alone is not assumed to provide this dynamic reverse proxy.

Use a backend-only origin such as `api.eventszvision.bg`, with valid origin HTTPS, obtained later under DNS approval. The proxy target must be that explicit backend origin, never the apex itself, to prevent recursion. Apply a backend origin-authentication control so bypassing the proxy cannot bypass rate limiting or authorization. Preserve user IP/proxy trust deliberately; CORS is not authentication. Socket.IO JWT authentication and admin rooms still need the safety fixes from the previous assessment.

Keep Node, Mongo drivers, PDFKit/QR and job coordination on the VM. This avoids a wholesale edge-runtime rewrite. Run one supervised Node process and one explicitly owned cleanup/outbox coordinator. Use a dedicated writable upload directory outside the release folder; immutable release assets and PDF font/logo stay packaged with the release. A retained file is not a backup merely because it survives a process restart.

Cloudflare supports WebSocket handling/proxying, but the exact Pages Function + Socket.IO configuration is a staging gate. A direct backend socket URL is the fallback if the thin proxy cannot pass the necessary tests; then configure authenticated cross-origin sockets explicitly. [Cloudflare WebSockets](https://developers.cloudflare.com/workers/examples/websockets/).

### A2. Coverage of the required functionality

| Requirement | Preferred free candidate | Acceptance condition |
| --- | --- | --- |
| React/Vite, events/posts pages | Pages static build; Express serves JSON | Clean artifact, SPA deep links and live API data tested. |
| Admin and sessions | Existing JWT + Mongo session store | Stable production secrets, separate staging secrets; HTTPS/proxy/cookie and negative authorization tests. |
| MongoDB | Existing Atlas, compatible Mongoose/connect-mongo | Actual tier/storage/index/pool/transaction behavior verified; no assumption the current account is already free. |
| Paysera | Existing Node Classic integration through canonical callback URL | Signatures, project/currency/test mode, state transitions and idempotency repaired; backend reachable within provider timeout. |
| PDF/QR tickets | Node on VM, packaged font and logo | Cyrillic text/QR validity, guest names, memory bounds and stable ticket IDs verified offline. |
| Ticket email | Brevo Free plus durable Mongo outbox | Account/sender approved; sufficient daily capacity; retries and MIME size tests. |
| Uploads/event images | VM persistent disk and canonical media proxy | Unified write/read/delete root, complete copy, restart and restore tests. |
| Socket.IO | Existing Node server, authenticated admin rooms | Reconnect/reload after restart; anonymous clients receive no private data. |
| Scheduled cleanup | One supervised coordinator or systemd timer, DB lease and catch-up | One approved expiration policy; atomic transition prevents double seat release. |
| Workspace/DNS/HTTPS | Existing Workspace MX and Cloudflare zone; free web certificates | Preserve incoming mail and verification; separately migrate the website SMTP dependency. |

### A3. Closest managed fallback, with downgraded reliability

Use **Pages Free + Render Free Node + Supabase Storage Free + Brevo Free**. Keep Atlas. Add one Cloudflare Workers Free Cron Trigger to invoke a narrow authenticated job endpoint that processes real cleanup/outbox work, with a DB lease. A request trigger does not make the process continuously available; do not rely on timers while it sleeps or use uptime pings as an availability guarantee.

For uploads, use bounded memory/temporary files only as staging buffers and write final objects to external storage. Preserve keys/URLs and use server-only credentials. Supabase's project-pausing policy is a serious issue for storage-only use: static media delivery does not prove sufficient database activity. Cloudinary is another image-storage candidate with different file/credit limits, assessed below.

**This fallback cannot guarantee timely payment callback completion after idle periods.** A proxy waiting for a sleeping backend does not remove the cold start. Provider retries can help, but they do not prove timely payment/ticket fulfillment. This stack needs explicit owner acceptance of delayed availability and a tested recovery/reconciliation process.

An optional larger redesign can place a verified callback-ingress service and durable queue before the sleeping host. Cloudflare Queues Free currently includes **10,000 operations/day**, typically at least three per small delivered message plus retries, with **24-hour retention**. It is not 10,000 guaranteed payments/day or indefinite storage. A gateway must authenticate/size-limit input, durably record it before acknowledgement, and retain enough evidence to reconcile it. A 24-hour backend outage can otherwise lose an already-acknowledged callback when the message expires. Do not add this design casually or claim a queue makes the free stack fully reliable. [Queues pricing](https://developers.cloudflare.com/queues/platform/pricing/), [retention/limits](https://developers.cloudflare.com/queues/platform/limits/).

## B. Monthly cost breakdown and billing boundaries

The following is a **conditional additional monthly bill**, not a measured statement about the owner's existing subscriptions.

| Component | Preferred candidate | Additional monthly charge if conditions hold |
| --- | --- | --- |
| Frontend | Cloudflare Pages Free | **$0** |
| Dynamic URL proxy | Pages Functions / Workers Free, within request/CPU allowances | **$0** |
| Node backend/jobs | Oracle **Always Free** eligible VM, within account allowance, never upgraded | **$0** |
| Upload disk | Included Always Free storage, counting boot and data volumes together | **$0** |
| Database/sessions/outbox | Actual Atlas Free cluster with sufficient capacity | **$0** |
| Ticket email | Brevo Free, within daily sends and account approval | **$0** |
| DNS/web HTTPS | Existing Cloudflare Free-compatible zone, Pages certificates and free origin certificate mechanism | **$0** |
| Backups | Bounded encrypted exports to included storage plus existing owner hardware | **$0** in new subscription fees; operator effort required |
| **Total new monthly hosting/service charges** | All above conditions satisfied | **$0** |

The managed fallback also has a $0 base bill **only within its limits and without paid billing activation**; the price is possible suspension, delays and extra adaptation work. It does not inherit the preferred VM's persistence or job behavior.

**Existing domain registration/renewal, Google Workspace subscription and Paysera transaction fees remain existing expenses.** This proposal does not make those free. If current Atlas is paid, retaining it preserves its existing charge; do not label the whole stack free or downgrade/move its data without a separate backup, compatibility and migration approval. Labour, connectivity and existing local backup equipment are not included as new hosting charges.

### Billing/account controls

- Cloudflare's free developer offering is advertised without a card. Keep Pages/Workers on Free; do not activate paid Workers, R2, image transformations, paid logging, domain registration or other billed products. Free quota exhaustion can stop dynamic service instead of producing extra capacity. [Cloudflare plans](https://www.cloudflare.com/plans/).
- Oracle requires phone/card identity verification for most signups and may place temporary authorization holds. Its documentation says the card is not charged unless the account is upgraded. Use only Always Free resources; trial credits and a temporary $0 estimate do not prove a resource stays free. **Never upgrade to Pay As You Go as a workaround.** [Oracle account terms](https://docs.oracle.com/en-us/iaas/Content/FreeTier/freetier.htm), [verification FAQ](https://www.oracle.com/cloud/free/faq/).
- Do not attach billing to Render merely to bypass a free limit. Its FAQ confirms free services can incur bandwidth/build charges when a payment method is present; without one, relevant services/builds are stopped at limits. Signup eligibility or an anti-abuse card request remains account-specific: stop if the actual flow requires an unapproved financial commitment. [Render billing FAQ](https://render.com/docs/faq).
- Brevo advertises a continuing free transactional offering without a card; verify the actual account is on Free and transactional sending is approved. Do not select paid SMTP/marketing trials, add-ons, SMS, dedicated IPs or automatic upgrades. [Brevo plan documentation](https://help.brevo.com/hc/en-us/articles/208589409-About-Brevo-s-pricing-plans).
- No signup or checkout flow was performed. Actual account entitlements and balance screens are a required later gate. Budget alerts are notifications, not a hard spending cap. Under a strict $0 constraint, restrict/stop excess work rather than authorize overages.

## C. Verified free-tier limits and risks

### Cloudflare Pages, dynamic proxy and HTTPS

Pages Free currently allows **500 builds/month**, one build at a time, **20-minute build timeout**, **20,000 files/site**, **25 MiB per asset**, and **100 custom domains/project**. Static requests that do not invoke Functions are free and unlimited. [Pages limits](https://developers.cloudflare.com/pages/platform/limits/), [static-request pricing](https://developers.cloudflare.com/pages/functions/pricing/).

The project's roughly 660 MB image collection fits the individual-file rule; no local public asset exceeded it in this assessment. The existing `dist/site-build.zip.zip` is about 504 MB and must be excluded. The HTML/JS/CSS, sitemap, favicon, robots file and notification audio need deliberate artifact preparation. Pages is immutable deployment storage, not a runtime filesystem for admin uploads. No automatic live-image update follows a database write.

Workers Free has **100,000 requests/day per account**, **10 ms CPU per HTTP request and Cron invocation**, **128 MB memory**, and **five Cron Triggers/account**. Network waiting does not count as CPU; it still affects callback elapsed time. A thin proxy is plausible within this budget; PDF generation and bcrypt are not presumed to fit. If the request quota is exhausted, dynamic requests fail. Scope invocation routes carefully, cache public media where appropriate, never cache callbacks/auth/admin responses, and measure actual traffic including bots. [Workers limits](https://developers.cloudflare.com/workers/platform/limits/).

Custom domains and certificate issuance need Pages registration and a CAA/validation review. Free Universal SSL supplies edge HTTPS; the backend origin also needs valid HTTPS and proper validation. Preserve Google MX and Cloudflare nameservers. No certificate or DNS setup was changed here. [Pages custom domains](https://developers.cloudflare.com/pages/configuration/custom-domains/), [Universal SSL](https://developers.cloudflare.com/ssl/edge-certificates/universal-ssl/).

### Oracle Always Free — strongest existing-Node fit, not guaranteed availability

Current published A1 allowance is **1,500 OCPU-hours and 9,000 GB-hours/month**, equivalent to **2 OCPUs/12 GB total**; older 4-OCPU/24-GB guides are not the current limit. Included storage is **200 GB combined boot/block**, up to **five volume backups**; object storage is **20 GB combined with 50,000 requests/month** in an Always-Free-only account. Home-region capacity can be unavailable. Oracle may reclaim idle VMs using a seven-day CPU/network/memory utilization policy; a small low-traffic website can qualify. [Current Always Free resources](https://docs.oracle.com/en-us/iaas/Content/FreeTier/freetier_topic-Always_Free_Resources.htm).

This is a real VM, not an HTTP-idle sleeping service: Node, WebSockets, persistent files and scheduled tasks can operate normally while the VM is available. Recovery after reclamation or capacity shortage is not guaranteed. There is no Free Tier SLA or ordinary Oracle Support entitlement. Do not manufacture load, multiply accounts or recommend a paid upgrade to avoid these restrictions. [Oracle Free Tier FAQ](https://www.oracle.com/cloud/free/faq/).

Public internet egress includes 10 TB/month; verify the actual network/IP/resource estimate before approval. Avoid unnecessary load balancers, managed databases, premium OS images or trial-only services. [Oracle network pricing](https://www.oracle.com/cloud/networking/virtual-cloud-network/pricing/).

**Proposed initial shape, not provisioned:** one eligible A1 VM at 1 OCPU/6 GB RAM and a 50 GB boot volume, with uploads in a protected dedicated directory. This leaves allowance headroom, but ARM compatibility of the pinned runtime/native dependencies must be tested. Do not assume capacity exists. The owner must accept Linux patching, firewalling, process supervision, disk/log management, backup monitoring and an outage response role. If no competent operator is available, this is not the safest operational choice despite the $0 bill.

### Render Free — usable Node, weaker callback and job reliability

The Free web-service compute allocation is **0.1 CPU and 512 MB RAM**. Concurrent multi-ticket PDF generation and reports need measured memory/CPU limits; a successful idle startup is insufficient evidence. [Render compute specifications](https://render.com/docs/compute-plans).

Free web services sleep after **15 minutes without inbound traffic**; waking takes about **one minute**. Their filesystem is ephemeral and no persistent disk is available. There are **750 shared running instance-hours/workspace/month**; exhaustion suspends free services. Arbitrary restarts and suspension for unusually high service-initiated external traffic are possible. Common SMTP ports **25/465/587** are blocked; use HTTPS email instead. [Render Free limitations](https://render.com/docs/free).

The current Hobby workspace includes **5 GB monthly outbound bandwidth**, **500 build minutes**, and **two custom domains**, rather than the old 100 GB bandwidth allowance. With no payment method, bandwidth exhaustion suspends service and build-minute exhaustion stops new builds. All services share workspace allowances, including staging. [Current workspace limits](https://render.com/docs/new-workspace-plans), [outbound bandwidth](https://render.com/docs/outbound-bandwidth), [build pipeline](https://render.com/docs/build-pipeline).

Native Node/Express, HTTPS/custom domains and WebSockets exist, but callbacks arriving after sleep can exceed Paysera's documented recommended **30-second response window**. Do not interpret the loading response as payment acknowledgement or mark an order paid because the customer returned to a success page. [Paysera callback requirements](https://developers.paysera.com/guides/checkout-classic/getting-started/making-your-first-payment/processing-callback).

A sleeping process cannot run cleanup or retry email on schedule. Persistent Atlas state plus idempotent startup catch-up and a genuine external job trigger are necessary adaptations; none guarantees availability during a suspension. Render itself describes Free as unsuitable for production. This is a best-effort fallback, not the selected reliable-payment host.

### Koyeb Free — not selected under the strict cost requirement

One free instance includes **512 MB RAM, 0.1 vCPU, 2 GB ephemeral SSD**, Frankfurt or Washington availability, no worker-service mode or persistent volume, and mandatory scale-to-zero after **one hour** idle. Koyeb says not to use it for production. [Koyeb free-instance limits](https://www.koyeb.com/docs/reference/instances).

More importantly, its pricing FAQ describes mandatory card verification, a **$29 authorization hold**, and a prorated charge for the selected signup plan (the documented example/default is Pro). An existing genuinely free account may differ, but **do not sign up on a charged plan and then downgrade** under this brief. The published scale-to-zero cold-start estimates are not a payment-webhook latency guarantee. [Koyeb billing FAQ](https://www.koyeb.com/docs/faqs/pricing), [sleep behavior](https://www.koyeb.com/docs/run-and-scale/scale-to-zero).

### Cloudflare Workers as the entire backend — possible port, substantial change

Current Workers has Node compatibility and HTTP server APIs; it is inaccurate to say Express is categorically impossible. That does not make this application a drop-in port: native dependencies, PDF/QR/font handling, filesystem writes, Mongo connection lifecycle, Socket.IO runtime state, timers and the Free CPU budget need proof or replacement. A normal OS process and persistent local disk are absent. [Node compatibility](https://developers.cloudflare.com/workers/runtime-apis/nodejs/), [Node HTTP support](https://developers.cloudflare.com/workers/runtime-apis/nodejs/http/).

A Workers-native backend could use request handlers, durable storage, explicit scheduled work and polling, but it is a larger redesign and not the smallest-change recommendation. Do not claim Mongoose is impossible on every current edge runtime or promise it works here without a tested port. Do not substitute an old MongoDB HTTP Data API tutorial for verified current connectivity.

### MongoDB Atlas Free compatibility

The published Free limits include **0.5 GB data plus indexes**, **500 connections**, **100 operations/second**, **10 GB inbound and 10 GB outbound per rolling seven days**, and idle pause after **30 days with zero connections**. Only limited monitoring and storage/performance options exist. [Atlas Free limits](https://www.mongodb.com/docs/atlas/reference/free-shared-limitations/). A free cluster can be created without card information. [MongoDB free-tier tutorial](https://www.mongodb.com/resources/products/platform/mongodb-atlas-tutorial).

Node Mongoose/JWT/session architecture is compatible in principle; actual production tier, index size, transaction behavior and load remain unverified. Keep small bounded application/session pools and one process initially. Preserve IDs, hashes, tickets, transactions, sessions and existing intended TTL behavior. Never store the 660 MB image library, PDF attachments or unlimited raw callback/log archives inside the free database. Outbox/receipt/index growth also consumes its allowance.

**There is no verified zero-cost managed backup entitlement.** Newer documentation describes an optional **paid private-preview M0 backup subscription**; do not enable it for this plan. Use protected, consistent logical exports with restore drills and owner-controlled copies instead. [Free-cluster backup subscription](https://www.mongodb.com/docs/atlas/backup/cloud-backup/free-cluster-backup/).

Atlas Free does not support `mongodump --oplog` or `mongorestore --oplogReplay`; a simple live dump is not a guaranteed point-in-time backup. Obtain a consistent write-fenced export or another explicitly validated consistent method, accounting for automatic TTL deletion, then test restoration away from production. Do not connect a staging app with production credentials or silently downgrade a paid cluster.

### Free upload-storage choices

| Choice | Verified free allowance / limitation | Decision |
| --- | --- | --- |
| Preferred VM disk | Persistent filesystem within the Oracle allowance above | Smallest Multer/path changes. Must export backups off the VM and rehearse recovery. |
| Supabase Storage Free | **1 GB storage**, **5 GB egress + 5 GB cached egress**, **50 MB/file**, two active free projects; native custom domain not included | Fits current mutable uploads and existing 20 MB upload limit. Use default storage hostname through the media proxy; do not buy custom-domain add-on. |
| Cloudinary Free | **25 shared monthly credits**, no card; credit consumption combines storage, delivery and transformations; Free maximum image size **10 MB** | Good image-only alternative, but not an unchanged 20 MB upload contract and not 25 GB for every resource independently. |
| Cloudflare R2 | Standard storage free allowance **10 GB-month**, **1M Class A/10M Class B operations**, free egress | Requires a subscription checkout and bills excess usage. Not selected for a strict no-unexpected-charge architecture; an enforceable $0 billing cutoff was not verified. |

Sources: [Supabase plan/limits](https://supabase.com/pricing), [Cloudinary Free](https://cloudinary.com/pricing), [Cloudinary resource/file limits](https://cloudinary.com/pricing/compare-plans), [credit accounting](https://cloudinary.com/documentation/billing_and_plans), [R2 pricing](https://developers.cloudflare.com/r2/pricing/), [R2 subscription checkout](https://developers.cloudflare.com/r2/get-started/).

Supabase can pause projects for low **database** activity over seven days even where media is being delivered; exceeding Free quotas can cause restrictions. A storage-only deployment is not automatically exempt. No paid plan or artificial database traffic is proposed to avoid this. [Supabase pausing](https://supabase.com/docs/guides/platform/free-project-pausing), [quota consequences](https://supabase.com/docs/guides/platform/billing-faq). Cloudinary warns and can eventually disable an account exceeding allocation. Neither is an unlimited permanent CDN guarantee.

Use Pages for static design assets; only mutable blogs/partners/events need runtime storage. The prior inventory has approximately **2.2 MB** in those three production upload folders, plus alternate historical filenames that must be retained. Moving the entire 660 MB collection into a small free image-store allowance wastes capacity and bandwidth. Retain exact originals/keys; do not silently downsample images to fit a free service. New uploads must enforce size/type and capacity headroom before acknowledging success.

### Free transactional email

**Preferred: Brevo Free**, with approved sending and authenticated domain. It has no time limit, **300 sends/day**, no carry-over, and required Brevo branding. When the daily allowance is exceeded it holds up to 1,000 additional transactional messages in a retry queue; beyond that, messages are not delivered. This is a daily peak constraint, not a pool of 9,000 instantly available monthly sends. [Brevo Free limits](https://help.brevo.com/hc/en-us/articles/208580669-FAQs-What-are-the-limits-of-the-Free-plan).

Use its HTTPS transactional API for portable operation, especially on Render Free. On the preferred VM, a verified TLS SMTP transport could retain more Nodemailer code, but HTTPS avoids hosting SMTP-port dependency. Brevo documents a **20 MB total transactional message limit** for API attachments; enforce a lower tested bound allowing for encoding and content. Keep multiple ticket PDFs in one order email where supported; count retries/resends/other sends against the shared allowance. [Brevo attachments](https://help.brevo.com/hc/en-us/articles/4402811730962-Add-an-attachment-to-a-transactional-email).

Do not acknowledge durable email delivery merely because PDF generation was attempted. Keep a unique Mongo outbox entry, retry with bounded backoff, store status and expose an authorized manual recovery path. If order peaks exceed available sends, immediate email delivery cannot be preserved at $0 with this provider. Delaying until tomorrow or replacing email with download links changes the service promise and requires owner approval. Marketing must not exhaust the ticket-delivery budget.

**Alternative: Resend Free** currently lists **3,000 emails/month, 100/day, three verified domains**, and no card for Free signup. Its smaller daily peak is less attractive here. Pricing says pay-as-you-go overages are for paid subscriptions, while its terms reserve changes/conversion of Free accounts: review the actual account terms before selecting it for a hard-zero-cost commitment. No paid trial or overage enrollment is proposed. [Resend pricing](https://resend.com/pricing), [free signup](https://resend.com/blog/email-automation-for-openclaw-using-resend), [terms](https://resend.com/legal/terms-of-service).

Existing Workspace incoming mail remains on Google. Preserve MX; authenticate the transactional sender using the provider's actual DNS instructions; merge a single SPF record for actual senders and preserve DKIM/DMARC/verification. Brevo DNS already present in the prior audit is not proof of account access. At the prior DNS audit, `mail.eventszvision.bg` followed the website apex; reverify it, eliminate application SMTP use of that hostname before DNS cutover and identify any remaining human mail-client dependencies. Do not replace Google MX to use a transactional sender. [Google MX](https://knowledge.workspace.google.com/admin/domains/set-up-mx-records-for-google-workspace), [SPF](https://knowledge.workspace.google.com/admin/security/set-up-spf), [Brevo domain authentication](https://help.brevo.com/hc/en-us/articles/12163873383186-Authenticate-your-domain-with-Brevo-Brevo-code-DKIM-DMARC).

## D. Required code changes — smallest safe scope

All items below are proposed, not implemented. The zero-cost requirement changes hosting selection, not the need to protect payment and customer data.

| Area / files | Preferred VM changes | Additional managed-fallback changes |
| --- | --- | --- |
| `src/axiosConfig.ts` and environment handling | Replace hardcoded production base with same-origin `/api` default; explicit isolated staging configuration. Retain relative public-form calls through the proxy. | Same. |
| Pages artifact/configuration | Add narrowly scoped dynamic proxy/routing and headers; keep `/socket.io/` and mutable media out of SPA fallback. Exclude ZIPs/secret configs/debug logs. | Backend origin points to Render; proxy still cannot erase cold starts. |
| `server/server.ts`, start/lifecycle | Runtime port/host, no cPanel assumptions; readiness/shutdown; production bootstrap disabled; explicit app/staging/job modes and fixed proxy trust. | Do not rely on background timers while asleep; explicit protected job runner and startup catch-up. |
| Upload middleware and events/uploads/partnership routes | One configured upload root outside release; same root for create/read/replace/delete; preserve canonical keys/URLs. | Storage adapter to Supabase or approved Cloudinary; bounded temporary processing, no persistent local writes. |
| Package/lock/TS build | Declare backend PDFKit/QRCode and types; reconcile production dependency evidence, isolated build output, supported pinned Node/ARM test. Recover the required Cyrillic font and correct logo path. | Same, with tighter measured RAM and request-time bounds. |
| `routes/transactions.ts` | Atomic reservation/order creation; validate complete callback identity/amount/currency/mode; idempotent state transitions; late-payment policy; stable ticket IDs. Explicit disabled/test/real mode. | Extra callback delay/retry/reconciliation tests and optional separately scoped durable ingress redesign. |
| `server.ts` and transaction cleanup | Replace two competing timers with one policy, DB-conditional lease/transition and catch-up. | Free Cron calls real protected cleanup/outbox work; never a public unauthenticated job endpoint. |
| `routes/sendTicket.ts` and payment completion | Remove embedded SMTP fallback/TLS bypass; unique durable outbox and safe email adapter; bounded retries, message-size/quota accounting and unchanged PDFs. | HTTPS email transport required on blocked-port host; retries persist despite sleep. |
| Authentication/realtime | Put login limiter before auth router; authenticate socket connections and use private admin rooms; preserve JWT and Mongo session behavior. | Prefer authenticated polling while admin is open if reliable socket operation cannot be demonstrated. |
| Partnership form | Fix the general-router 501 stub shadowing the implemented request route. | Same. |
| Success page | Display payment/outbox state from an authorized order-status endpoint; browser return/sessionStorage alone is not payment/delivery proof. | Explicit pending/delayed-fulfillment UI rather than a false success claim. |

Keep public prices/currency/IDs, previous paid ticket QR values, buyer/guest names, admin identities/password hashes and intended retention. Check-in must use an atomic VALID-to-USED update. Never use `USE_PAYSERA_MOCK` as the only staging control: the active transactions route currently constructs real-payment parameters independently.

Proposed configuration names only: `APP_ENV`, `FRONTEND_URL`, backend-origin configuration for the edge proxy, `UPLOADS_ROOT`, `PDF_FONT_PATH`, `PDF_LOGO_PATH`, `PAYMENTS_MODE`, `BACKGROUND_JOBS_ENABLED`, `EMAIL_MODE`, `EMAIL_FROM`, `EMAIL_REPLY_TO`, a server-only email API key or approved SMTP settings, and existing `MONGO_URI`, `JWT_SECRET`, `SESSION_SECRET`, Paysera/reCAPTCHA variables. The fallback also needs server-only storage credentials and a protected scheduler credential. No secret belongs in `VITE_*`, source, public assets, logs or this document.

If API/socket traffic is moved directly to `api.eventszvision.bg` instead of proxied, update every relevant Axios/fetch/socket caller, all media origins and callback-base configuration, then test CORS, authorization, cookies and preview isolation. That is a valid alternative, not a change already made.

## E. Migration, rollback and launch gates

### Before any migration

1. Confirm the owner accepts **best-effort free operation**, Oracle identity verification, Linux operational work and possible reclamation. If not, stop the preferred candidate rather than quietly switch to a paid plan.
2. Read-only account review: actual Atlas tier/capacity/ownership, Cloudflare zone and billing, email ownership/sender/quota, Paysera configuration, Oracle eligibility/region. Establish peak orders/day, normal/dynamic request volume, largest email and upload growth. No connection string alone proves ownership or backups.
3. Obtain an encrypted, consistent Atlas backup and complete uploads/reference manifest under separate approval. Restore into an isolated test environment, accounting for TTL indexes so validation data is not immediately deleted. Do not restore into production or run application startup against its database as a connectivity test.
4. Verify current hosting expiry and the already-paid overlap window. Keeping SuperHosting available temporarily is rollback protection, not the final architecture. **No renewal or new paid overlap is assumed.** If it expires before acceptance, the safe schedule must change; a guaranteed old-origin rollback would then be unavailable.

### Staging and acceptance

Use local/offline staging first with synthetic data, a separate database, disabled payment transport and a mail sink. Later free service provisioning needs separate approval and a confirmed $0 resource estimate. Stage keys/credentials must not grant production access; startup admins, jobs, automatic indexes and sessions can all write.

Required evidence:

- Public/admin/deep-link routes, SEO/icon/audio assets, forms, partner requests, posts/events and image CRUD.
- Positive and negative JWT/session/CAPTCHA authorization; socket authentication or polling; correct proxy/cookie/rate behavior.
- Offline payment fixtures for tampering, wrong amount/currency/project/mode, duplicates, intermediate states, failure, late success, concurrent cleanup and lost/retried requests. Financial invariants must hold without contacting real Paysera.
- PDF/QR generation with Bulgarian text and packaged font/logo, multi-ticket names and memory/attachment limits; MIME capture only.
- Outbox recovery after process restart, transport errors, daily-cap exhaustion, duplicate delivery ambiguity and delayed fulfillment.
- Upload restart/redeploy persistence, full backup restore, disk growth/permissions and deletion correctness. For external storage, pause/quota failure behavior and exact key preservation.
- Edge proxy HTTP bodies/headers/cookies, Socket.IO polling/upgrade/reconnect and bypass denial. Confirm static delivery bypasses Functions and dynamic CPU/request use stays below limits.
- Backend outage/recovery and already-acknowledged-write preservation. For Render fallback, deliberately test cold start and quota-related unavailability; do not use a warm-only test as evidence.

External email/sandbox/production business tests are not authorized by this assessment. Any later test must have explicit boundaries; no real payments, real emails or paid calls by default.

### Controlled cutover — later explicit approval only

1. Export authoritative Cloudflare records **and** proxy/cache/WAF/Worker/SSL settings. Prepare exact website/API records from the chosen accounts; never use placeholder IPs. Preserve NS, MX and unrelated TXT/DKIM/DMARC.
2. Establish independent transactional sender authentication and eliminate `mail`/hosting SMTP dependencies before apex changes. Review remaining mail-client/legacy mailbox consumers. Controlled sender delivery verification needs separate approval.
3. Prepare Pages custom domains, backend HTTPS and the fixed-origin proxy; rehearse certificate validation before cutover. Do not treat a valid provider subdomain certificate as proof the apex/API certificates are ready.
4. Prepare current DB backup, initial upload copy and tested previous release. Freeze or safely forward old-origin write paths for final synchronization. Keep legitimate Paysera callbacks durable and handled once; stale-DNS clients must not create a second writer.
5. Final-sync uploads including modifications/deletions, verify hashes/reference coverage, and enable exactly one approved job/outbox owner. Keep the **same current Atlas database** for a host-only migration.
6. Change only approved website/API DNS/routing. With Pages, apex/`www` target the registered Pages project; API targets the actual free VM. Register domains in the product first. DNS itself cannot route `/api` paths; that requires the configured Function/Worker. No record value is authorized by this report.
7. Verify TLS, canonical redirects, public reads/images, proxy/socket behavior, health and redacted logs. Monitor real callback/outbox/inquiry activity without generating unapproved production writes.
8. Preserve old-origin forwarding/read-only behavior through cached DNS and delayed payment callbacks while the already-paid hosting remains available. Do not assume waiting 20 minutes drains every bank payment.

### Rollback without deleting new data

First preference: restore the last tested compatible application release on the free VM and roll back the Pages release independently, retaining the current Atlas and upload directory. Keep release packages and rebuild instructions outside the VM as well.

If rolling DNS back to still-active SuperHosting, pause/fence new writes and jobs first, synchronize **new uploads plus deletions** into the tested compatible rollback storage, and prepare the old-origin release to use independent email and the same safe job/payment behavior. Then restore only the saved website DNS/routing settings. Keep one writer/callback processor and account for cached clients reaching either origin.

**Do not restore the pre-cutover database snapshot as normal rollback.** That would delete new orders, tickets, messages and check-ins. Keep current data and reconcile in-flight payments/outbox entries. Database recovery is a separate approved incident action.

If the free VM is reclaimed and no replacement capacity exists, this design has no guaranteed recovery time. Keep owner-accessible encrypted backups and a documented maintenance/status page; a static maintenance page preserves communication, not checkout functionality. Do not automatically provision a paid recovery host. If neither the free backend nor the still-active old origin is available, full dynamic service must wait for a permitted free recovery path.

Retire SuperHosting only after acceptance, saved configuration/uploads/database backups, migrated SMTP/legacy dependencies, independent domain renewal and a delayed-callback strategy. Retaining its backup archive is not a remaining runtime dependency. The final runtime must not proxy requests to or use SMTP/files from SuperHosting.

## F. Exact implementation sequence after approval

These are ordered future work items, not commands executed in this assessment. Each checkpoint must pass before the next stage that depends on it.

| Step | Concrete work | Checkpoint / stop condition |
| --- | --- | --- |
| 1 | Recheck Git status and Header hash; preserve existing docs/source/ignored work; use an approved suitable checkout. | Any unexpected concurrent change is understood before edits. No reset/clean/commit/push. |
| 2 | Agree on Oracle candidate versus best-effort managed fallback, operator, card-hold acceptance and peak-volume limits. | No architecture selected by quietly authorizing paid signup or overages. |
| 3 | Read-only Atlas owner/tier/index/capacity review and secure backup/access planning. | If actual data/index size or required throughput cannot fit Free, the fully free claim fails; no data deletion/downgrade. |
| 4 | Implement dependency reconciliation, isolated TS output, font/logo packaging and archive exclusion rules locally. | Clean reproducible Node install/build in isolation; no reliance on parent `node_modules`; original app files remain reviewable. |
| 5 | Add environment validation, safe startup/bootstrapping, storage-root configuration, API-base configuration and shutdown/health behavior. | A staging process cannot reach production DB/payment/email even if a developer opens a preview. |
| 6 | Implement reservation/callback/check-in idempotency, one cleanup coordinator, private sockets and rate-limit/router corrections. | Focused offline concurrency and authorization tests pass. |
| 7 | Implement email adapter/outbox, quota/error handling and payment/delivery status reporting; capture synthetic MIME/PDFs only. | Stable ticket identities, valid QR/Cyrillic, bounded message size, retry recovery and no real sends. |
| 8 | Prepare Pages routing/proxy with fixed backend origin and origin authentication; invoke only dynamic paths. | Correct API/media errors and WebSocket upgrade; no arbitrary proxy or SPA-on-API errors. |
| 9 | Produce an artifact manifest; preserve sitemap/robots/favicon/audio and legacy assets; separate static design images from mutable uploads. | Every public artifact fits Pages; ZIPs, private configs, keys and debug logs absent. |
| 10 | Present local diff, test evidence and exact free-resource estimates for provisioning approval. | **Stop before creating any service/account/resource.** |
| 11 | Only after approval: obtain an Always Free-eligible VM in the home region; verify every resource/region/shape/volume/IP estimate and account remains unupgraded. | No capacity or nonzero/unverified ongoing resource cost means stop, not paid fallback. |
| 12 | Configure non-root Node service, firewall/SSH controls, HTTPS reverse proxy, restart policy, one job owner, log rotation and upload permissions; keep keys outside releases. | Ready checks, socket/PDF/native dependency tests, restart recovery and free-quota accounting pass. OS maintenance owner assigned. |
| 13 | Set up isolated free staging and owner-controlled backup exports within allowances; rehearse restoration away from production. | Restorable data/files and an independent offline copy exist; no automatic paid backup feature. |
| 14 | Register Pages/backend test hostnames and review sender setup, certificate/DNS sheet, rollback and migration window. | DNS/sender changes require later explicit approval; no test email/payment implied. |
| 15 | Execute the acceptance/cutover/rollback procedure in section E only after production approval. | No unresolved backup, single-writer, certificate, callback, email-capacity or billing gate. |
| 16 | Monitor daily request/send limits, database/index size, outbox age, disk usage, backup results and VM reclamation notices. Disable/restrict new work safely before a limit is exhausted. | No silent overage purchases, fabricated keepalive load or ignored failed backups. |

For the **managed fallback**, replace step 11 with an explicitly free Render service (no paid resource/billing activation) and a confirmed Free upload store; implement the storage adapter, narrow scheduler endpoint and a Free Cron Trigger before acceptance. A storage-only Supabase project must have a documented pause/recovery policy. Optional queued callback ingress is a separate larger workstream, not a feature provided by merely selecting Render Free.

### Decisions required before implementation

1. Accept the conditional Oracle Always Free candidate, including verification holds, VM maintenance and reclamation risk, or choose the explicitly less reliable managed fallback?
2. Is delayed ticket email at free daily limits acceptable? What is the actual peak order/day and maximum delivery delay? Brevo branding is part of its free terms.
3. Is Atlas actually Free, and do current data/index/pool/traffic measurements fit with safe headroom? Who can approve the backup/restore work?
4. Who owns operations, off-VM backups and recovery when free capacity is unavailable? When does the already-paid SuperHosting term end?
5. Approve local code preparation only first; keep provisioning, domain/email DNS changes, external tests and cutover as separate later approvals.

**Stop point:** assessment delivered. No production changes, application edits, account creation, paid resources, deployments, DNS edits, MongoDB writes, real emails/payments, commits or pushes were performed. A free bill is feasible under conditions; guaranteed always-on payment processing, fixed recovery time and uncapped immediate email are not established at $0.
