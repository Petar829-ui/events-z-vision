const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const http = require('node:http');
const { createRequire } = require('node:module');
const root = path.resolve(__dirname, '../..');
const serverRequire = createRequire(path.join(root, 'server/package.json'));
const express = serverRequire('express');
const cors = serverRequire('cors');
const source = fs.readFileSync(path.join(root, 'server/server.js'), 'utf8');
const section = source.slice(source.indexOf('const frontendUrl ='), source.indexOf('const server ='));
const canonical = 'https://eventszvision.bg';
const pages = 'https://events-z-vision.pages.dev';
function configuration(extra = '') {
  return new Function('process', 'URL', section + '\nreturn { corsOptions, allowedOrigins };')({ env: { FRONTEND_URL: canonical, ADDITIONAL_FRONTEND_ORIGINS: extra } }, URL);
}
function permitted(config, origin) {
  let result;
  config.corsOptions.origin(origin, (error, allow) => { result = !error && allow; });
  return result;
}
test('canonical-only default is preserved; additional exact origin is explicitly opt-in', () => {
  const original = configuration();
  assert.equal(permitted(original, canonical), true);
  assert.equal(permitted(original, pages), false);
  assert.equal(permitted(original, undefined), true);
  const configured = configuration(' ' + pages + ', ' + pages + ' ');
  assert.deepEqual(configured.allowedOrigins, [canonical, pages]);
  for (const origin of [canonical, pages]) assert.equal(permitted(configured, origin), true);
  for (const origin of ['https://evil.example', pages + '.evil.example', 'https://preview.events-z-vision.pages.dev', pages + ':444', 'null']) assert.equal(permitted(configured, origin), false);
});
test('invalid, wildcard, insecure and non-origin configuration fails closed', () => {
  for (const origin of ['*', '*.pages.dev', 'http://events-z-vision.pages.dev', pages + '/', pages + '/path', 'https://user:password@events-z-vision.pages.dev', 'invalid']) assert.throws(() => configuration(origin), /exact HTTPS origins/);
});
test('real CORS preflight permits configured Pages origin without granting admin access', async () => {
  const app = express(); app.use(cors(configuration(pages).corsOptions));
  app.get('/api/private', (req, res) => res.status(401).json({ message: 'Authentication required' }));
  app.use((err, req, res, next) => res.status(500).json({ message: 'Server error' }));
  const server = app.listen(0, '127.0.0.1'); await new Promise(resolve => server.once('listening', resolve));
  const url = 'http://127.0.0.1:' + server.address().port;
  try {
    for (const origin of [canonical, pages]) {
      const preflight = await fetch(url + '/api/private', { method: 'OPTIONS', headers: { Origin: origin, 'Access-Control-Request-Method': 'GET', 'Access-Control-Request-Headers': 'authorization' } });
      assert.equal(preflight.status, 204); assert.equal(preflight.headers.get('Access-Control-Allow-Origin'), origin); assert.equal(preflight.headers.get('Access-Control-Allow-Credentials'), 'true');
      const response = await fetch(url + '/api/private', { headers: { Origin: origin } }); assert.equal(response.status, 401);
    }
    const denied = await fetch(url + '/api/private', { headers: { Origin: 'https://evil.example' } });
    assert.equal(denied.headers.get('Access-Control-Allow-Origin'), null);
  } finally { await new Promise(resolve => server.close(resolve)); }
});
test('actual Socket.IO origin gate and admin middleware agree on configured origins', { timeout: 10000 }, async () => {
  const cfg = configuration(pages); const server = http.createServer();
  const ioSection = source.slice(source.indexOf('const io ='), source.indexOf('(0, socketAuth_1.requireAdminSockets)'));
  const io = new Function('socket_io_1', 'server', 'corsOptions', 'allowedOrigins', ioSection + '\nreturn io;')(serverRequire('socket.io'), server, cfg.corsOptions, cfg.allowedOrigins);
  const fixtureSecret = 'local-socket-origin-regression-only'; const exports = {}; const module = { exports };
  const fixtureUser = { findById: id => ({ select: async () => id === 'fixture-admin' ? { isAdmin: true } : null }) };
  vm.runInNewContext(fs.readFileSync(path.join(root, 'server/middlewares/socketAuth.js'), 'utf8'), { module, exports, require: name => name === '../models/User' ? fixtureUser : serverRequire(name), process: { env: { JWT_SECRET: fixtureSecret } }, setTimeout, clearTimeout });
  module.exports.requireAdminSockets(io);
  server.listen(0, '127.0.0.1'); await new Promise(resolve => server.once('listening', resolve));
  const jwt = serverRequire('jsonwebtoken'); const client = require('socket.io-client').io;
  const token = jwt.sign({ id: 'fixture-admin', isAdmin: true }, fixtureSecret, { expiresIn: '2m' });
  async function connect(origin, providedToken) {
    return new Promise(resolve => {
      const socket = client('http://127.0.0.1:' + server.address().port, { transports: ['websocket'], reconnection: false, timeout: 1500, extraHeaders: { Origin: origin }, auth: providedToken ? { token: providedToken } : {} });
      socket.once('connect', () => { socket.disconnect(); resolve(true); });
      socket.once('connect_error', () => { socket.disconnect(); resolve(false); });
    });
  }
  try {
    assert.equal(await connect(pages, token), true);
    assert.equal(await connect(canonical, token), true);
    assert.equal(await connect(pages, undefined), false);
    assert.equal(await connect(pages, jwt.sign({ id: 'fixture-admin', isAdmin: false }, fixtureSecret, { expiresIn: '2m' })), false);
    assert.equal(await connect('https://evil.example', token), false);
  } finally { await new Promise(resolve => io.close(resolve)); }
});
