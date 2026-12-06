# EventsZVision restoration

This branch imports the verified EventsZVision application snapshot without importing the previous developer repository's Git ancestry. The original owner-repository files are preserved under `legacy/previous-site/`; that directory is excluded from the active frontend build.

## Frontend
Use Node 24 (verified locally: 24.22.3), the existing root lockfile, and `npm run build`. Cloudflare Pages publishes **dist only**. Never publish the repository root or server directory. See [Pages configuration](deploy/cloudflare-pages.md).

The Oracle backend, restored Atlas database, tunnel and HTTPS origin are already running. A frontend build must not start the backend, initialize a database, send email or make payment calls.

## Verification
`node --test tools/local/not-found.test.cjs tools/local/prepublic-security.test.cjs tools/local/pages-proxy.test.mjs tools/local/migration-build.test.cjs`

Historical source snapshots under `legacy/` are retained for review; do not activate legacy routes automatically. Deployment, main-branch merge, primary-remote changes and main/www DNS cutover require owner approval.
