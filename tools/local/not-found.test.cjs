const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');
const express = require('../../server/node_modules/express');
const source = fs.readFileSync(path.join(__dirname, '../../server/server.js'), 'utf8');
const section = source.slice(source.indexOf('// React Frontend Fallback'), source.indexOf('// Global Error Handler'));
assert.ok(section.includes('fileError.code === "ENOENT"'));
async function fixture(hasIndex, run) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'eventszvision-routing-'));
  if (hasIndex) fs.writeFileSync(path.join(dir, 'index.html'), '<main>Existing frontend fixture</main>');
  const app = express();
  app.get('/api/known', (req, res) => res.json({ ok: true }));
  app.get('/api/failure', (req, res, next) => next(new Error('fixture error')));
  vm.runInThisContext('(function(app, express_1, isProduction, paths_1) {' + section + '\n})')(app, { default: express }, true, { FRONTEND_DIST_PATH: dir });
  app.use((err, req, res, next) => res.status(500).json({ message: 'Server error' }));
  const server = app.listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  try { await run('http://127.0.0.1:' + server.address().port); }
  finally { await new Promise(resolve => server.close(resolve)); fs.rmSync(dir, { recursive: true }); }
}
test('separate frontend: missing routes and sensitive paths return ordinary 404', () => fixture(false, async base => {
  for (const route of ['/missing', '/', '/.env', '/.git/config', '/server/server.js', '/api/missing', '/images/missing.png']) {
    const response = await fetch(base + route);
    assert.equal(response.status, 404, route);
    assert.deepEqual(await response.json(), { message: 'Not found' });
  }
  assert.equal((await fetch(base + '/missing', { method: 'POST' })).status, 404);
}));
test('existing local SPA and API behavior are preserved', () => fixture(true, async base => {
  const spa = await fetch(base + '/events/some-slug');
  assert.equal(spa.status, 200);
  assert.match(await spa.text(), /Existing frontend fixture/);
  assert.deepEqual(await (await fetch(base + '/api/known')).json(), { ok: true });
  assert.equal((await fetch(base + '/api/missing')).status, 404);
  assert.equal((await fetch(base + '/images/missing.png')).status, 404);
}));
test('real backend failures remain 500', () => fixture(false, async base => {
  const response = await fetch(base + '/api/failure');
  assert.equal(response.status, 500);
  assert.deepEqual(await response.json(), { message: 'Server error' });
}));
