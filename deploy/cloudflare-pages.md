# Cloudflare Pages: reviewed configuration, not deployed

Repository: Petar829-ui/events-z-vision. Production branch: main.
Root directory: repository root. Build command: npm run build. Output: dist.
Node: 24.22.3 via .nvmrc. Existing lockfile; no new dependencies.

## Safe connection order
1. Do not select Save and Deploy or Deploy without owner approval: the first Git integration build publishes a pages.dev site even without custom DNS.
2. Before connecting, inspect Workers & Pages for an existing project/integration for this repository. Do not create a duplicate. GitHub app access must be limited to this repository.
3. If an empty project can be created without deploying, set production automatic deployments OFF and preview branches to None before attaching or pushing branches. Otherwise stop on the configuration form before first deployment; an uncreated project does not deploy automatically.
4. The checked-in wrangler.json is the source of truth for runtime configuration: vars.API_ORIGIN=https://origin.eventszvision.bg applies to production. The dashboard initial environment section is labeled build time; its API_ORIGIN value may remain identical, but is not the runtime proof. Do not prefix it with VITE_. Frontend VITE_API_BASE_URL must be /api if explicitly configured.
5. Do not provide MONGO_URI, JWT/session/SMTP/Paysera secrets to Pages or its build environment. The frontend build does not use them.
6. No custom domains, apex/www DNS changes, analytics add-ons, KV, R2, D1 or paid services are required at this stage.
7. After explicit publication approval, validate the actual Pages runtime and then separately approve exact apex/www custom-domain cutover. Enable future automatic main deployments only with an approved deployment policy; otherwise keep them off. Preview deployments stay off until exact preview-origin CORS handling is reviewed.

## Proxy and output
Vite copies public/_worker.js and public/_routes.json to dist. The existing verified advanced-mode Worker forwards /api, /socket.io and mutable blogs/events/partners images to the HTTPS origin. It preserves request auth/cookies and WebSocket upgrade responses, and marks non-upgrade responses no-store. Only selected dynamic routes invoke Functions; static assets use Pages.
`npm run build` automatically runs the postbuild output gate. It rejects forbidden files, sensitive credential patterns, an absent/changed proxy, oversized assets and legacy/backend output. Publish dist only; never choose the repository root or public as the deployment output.
The 95 owner-repository-only files are preserved byte-for-byte under legacy/previous-site. They are outside src and public and are not activated in the restored application.

## Unverified launch gates
- Actual Cloudflare build/runtime and browser/WebSocket behavior remain to be tested after approved publication.
- Backend CORS permits https://eventszvision.bg only. Origin-bearing pages.dev requests will not work without a reviewed exact preview allowlist. Do not forge Origin or use wildcard CORS.
- Legitimate administrator password is unavailable; no password reset authorized.
- Public contact/enquiry CAPTCHA and production Paysera readiness remain separate checks. Never send email or make real payments. Ticket email delivery stays disabled.
- Existing Free-plan evidence does not guarantee future uptime. Free Pages: 500 builds/month, 20-minute timeout, 20,000 files, 25 MiB/file. Functions use the shared Workers Free 100,000 requests/day. Set quota failure to fail closed, never enable a paid upgrade.

Official references: https://developers.cloudflare.com/pages/configuration/git-integration/ ; https://developers.cloudflare.com/pages/functions/advanced-mode/ ; https://developers.cloudflare.com/pages/platform/limits/ ; https://developers.cloudflare.com/pages/functions/pricing/


## Final review checkpoint
The initial dashboard form was read directly: project events-z-vision, branch main, preset None, npm run build, dist, empty root, Node 24.22.3 and frontend API /api match. Save and Deploy has not been selected. A root wrangler.json now supplies the runtime binding through the documented Pages configuration mechanism (build system V2 or newer). No Wrangler dependency or CLI install is needed for the hosted Git build to consume this configuration.

Safe first-publication sequence: owner approves and merges PR #1; verify main contains the reviewed head including wrangler.json and the proxy; refresh/reselect the prepared form without losing settings if necessary; owner separately authorizes initial pages.dev publication. Only then select Save and Deploy. The resulting build must confirm wrangler.json/runtime vars were loaded. Actual runtime API checks remain mandatory after deployment; configuration/unit checks alone cannot prove an undeployed runtime. Automatic production/preview deployment settings must be reviewed immediately after project creation; leave off until explicitly approved.
