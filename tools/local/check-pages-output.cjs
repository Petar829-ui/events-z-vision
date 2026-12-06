const fs = require('node:fs');
const path = require('node:path');

const forbiddenPath = /(?:^|\/)(?:server|deploy|tools|legacy|node_modules|\.git|\.wrangler|backups|credentials)(?:\/|$)|(?:^|\/)\.env(?:\.|$)|\.(?:dpapi|pem|key|p12|pfx|bson(?:\.gz)?|archive|dump|zip|tar(?:\.gz)?|tsbuildinfo)$/i;
const credentialPattern = /mongodb(?:\+srv)?:\/\/[^\s"'\/]+:[^\s"'@]+@|-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----|\b(?:gh[pousr]_[A-Za-z0-9_]{25,}|github_pat_[A-Za-z0-9_]{30,})/;
function validateEntries(entries, reference) {
  if (!entries['index.html'] || !entries['_worker.js'] || !entries['_routes.json']) throw Error('Required Pages files missing');
  if (entries['404.html']) throw Error('Top-level 404 would disable existing SPA fallback');
  const names = Object.keys(entries);
  if (names.length > 20000) throw Error('Pages Free file limit exceeded');
  for (const name of names) {
    if (forbiddenPath.test(name)) throw Error('Forbidden deployment path: ' + name);
    if (entries[name].length > 25 * 1024 * 1024) throw Error('Pages per-file limit exceeded: ' + name);
    if (/\.(?:js|json|html|txt|css|svg)$/i.test(name) && credentialPattern.test(entries[name].toString('utf8'))) throw Error('Credential pattern in deployment output: ' + name);
  }
  for (const name of ['_worker.js', '_routes.json']) if (!entries[name].equals(reference[name])) throw Error('Packaged proxy differs: ' + name);
  return { files: names.length, maxBytes: Math.max(...names.map(name => entries[name].length)) };
}
function validateRuntimeConfiguration(config) {
  const allowed = ['name', 'pages_build_output_dir', 'compatibility_date', 'vars'];
  if (Object.keys(config).some(key => !allowed.includes(key))) throw Error('Unreviewed Pages configuration or resource binding');
  if (config.name !== 'events-z-vision' || config.pages_build_output_dir !== './dist') throw Error('Pages project/output mismatch');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(config.compatibility_date || '')) throw Error('Missing runtime compatibility date');
  if (Object.keys(config.vars || {}).length !== 1 || config.vars.API_ORIGIN !== 'https://origin.eventszvision.bg') throw Error('Required Pages runtime API_ORIGIN binding missing or changed');
}
function verifyDirectory(root = path.resolve(__dirname, '../..')) {
  validateRuntimeConfiguration(JSON.parse(fs.readFileSync(path.join(root, 'wrangler.json'), 'utf8')));
  const dist = path.join(root, 'dist');
  const entries = {};
  function walk(dir) {
    for (const item of fs.readdirSync(dir, { withFileTypes: true })) {
      const file = path.join(dir, item.name);
      if (item.isSymbolicLink()) throw Error('Symlink in deployment output');
      if (item.isDirectory()) walk(file);
      else entries[path.relative(dist, file).split(path.sep).join('/')] = fs.readFileSync(file);
    }
  }
  walk(dist);
  return validateEntries(entries, Object.fromEntries(['_worker.js', '_routes.json'].map(name => [name, fs.readFileSync(path.join(root, 'public', name))])));
}
module.exports = { validateEntries, verifyDirectory, validateRuntimeConfiguration };
if (require.main === module) {
  try { console.log('Pages output gate PASS: ' + JSON.stringify(verifyDirectory())); }
  catch (error) { console.error(error.message); process.exitCode = 1; }
}
