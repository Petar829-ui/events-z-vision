// Builds a reviewable directory only. Never uploads, changes DNS or starts the application.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { spawnSync } = require('node:child_process');
const { createRequire } = require('node:module');
const root = path.resolve(__dirname, '..');
const outputParent = path.join(root, '.restoration-local', 'releases');
const release = path.join(outputParent, new Date().toISOString().replace(/[:.]/g, '-'));
const app = path.join(release, 'app');
const serverRequire = createRequire(path.join(root, 'server/package.json'));

function safeSource(file) {
  const name = path.basename(file);
  return name !== 'node_modules' && name !== '.git' && name !== '.restoration-local' &&
    (!name.startsWith('.env') || name.endsWith('.example')) &&
    !/\.(?:zip|tar|gz|pem|key|log)$/i.test(name) && name !== 'PAYSERA_DEBUG.txt';
}
function inventory(dir) {
  const result = [];
  for (const item of fs.readdirSync(dir, { withFileTypes: true })) {
    const file = path.join(dir, item.name);
    if (item.isDirectory()) result.push(...inventory(file));
    else {
      const data = fs.readFileSync(file);
      result.push({ path: path.relative(app, file).split(path.sep).join('/'), bytes: data.length,
        sha256: crypto.createHash('sha256').update(data).digest('hex') });
    }
  }
  return result;
}
(async () => {
  if (Number(process.versions.node.split('.')[0]) !== 24) throw new Error('Use Node 24 LTS');
  if (path.relative(outputParent, release).startsWith('..') || fs.existsSync(release)) throw new Error('Unsafe or existing release destination');
  fs.mkdirSync(app, { recursive: true });
  for (const name of ['src', 'public', 'server', 'deploy', 'index.html', 'package.json', 'package-lock.json',
    'vite.config.ts', 'tailwind.config.js', 'postcss.config.js', 'tsconfig.json', 'tsconfig.app.json', 'tsconfig.node.json', '.nvmrc']) {
    fs.cpSync(path.join(root, name), path.join(app, name), { recursive: true, filter: safeSource });
  }
  const result = spawnSync(process.execPath, [serverRequire.resolve('typescript/bin/tsc'),
    '-p', path.join(root, 'server/tsconfig.json'), '--outDir', path.join(app, 'server')], { cwd: root, stdio: 'inherit' });
  if (result.status !== 0) throw new Error('Backend build failed; incomplete release retained for inspection');
  const { build } = await import('vite');
  await build({ root, define: { 'import.meta.env.VITE_API_BASE_URL': JSON.stringify('/api') },
    build: { outDir: path.join(app, 'frontend'), emptyOutDir: false }, logLevel: 'warn' });
  const files = inventory(app);
  fs.writeFileSync(path.join(release, 'manifest.json'), JSON.stringify({
    createdAt: new Date().toISOString(), node: process.version, files,
    note: 'Local build only. Requires Linux dependency installation, authorized configuration and data before launch.',
  }, null, 2));
  console.log(`Prepared local release: ${release}`);
  console.log(`Files: ${files.length}; bytes: ${files.reduce((sum, file) => sum + file.bytes, 0)}`);
  console.log('Existing dist/, archives, original data and cloud resources were not modified.');
})().catch(error => { console.error(error.message); process.exitCode = 1; });
