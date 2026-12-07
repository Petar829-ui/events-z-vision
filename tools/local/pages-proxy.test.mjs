import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../../public/_worker.js';
const env = { API_ORIGIN: 'https://origin.eventszvision.bg', ASSETS: { fetch: () => new Response('static') } };
test('static routes retain Pages asset routing', async () => {
  for (const path of ['/', '/en/events', '/images/1.svg', '/notification.wav']) assert.equal(await (await worker.fetch(new Request('https://eventszvision.bg' + path), env)).text(), 'static');
});
test('dynamic requests preserve route/query/auth/cookies/method/body and disable response caching', async () => {
  const original = globalThis.fetch;
  try {
    for (const path of ['/api/events?all=true', '/socket.io/?EIO=4&transport=polling', '/images/blogs/a.jpg', '/images/events/a.png', '/images/partners/a.jpg']) {
      globalThis.fetch = async (request, options) => {
        assert.equal(new URL(request.url).origin, env.API_ORIGIN);assert.equal(new URL(request.url).pathname + new URL(request.url).search, path);
        assert.equal(request.headers.get('Authorization'), 'Bearer fixture');assert.equal(request.headers.get('Cookie'), 'session=fixture');assert.equal(request.headers.get('Origin'), 'https://eventszvision.bg');
        assert.equal(request.method, 'POST');assert.equal(await request.text(), 'fixture body');assert.equal(request.cache, 'no-store');assert.equal(options.cf.cacheEverything, false);
        return new Response('fixture response', { headers: { 'Cache-Control': 'public,max-age=999', 'Set-Cookie': 'session=next; Secure; HttpOnly; SameSite=Lax' } });
      };
      const response = await worker.fetch(new Request('https://eventszvision.bg' + path, { method: 'POST', body: 'fixture body', headers: { Authorization: 'Bearer fixture', Cookie: 'session=fixture', Origin: 'https://eventszvision.bg' } }), env);
      assert.equal(response.headers.get('Cache-Control'), 'no-store');assert.equal(response.headers.get('Cloudflare-CDN-Cache-Control'), 'no-store');assert.match(response.headers.get('Set-Cookie'), /HttpOnly/);
    }
  } finally { globalThis.fetch = original; }
});
test('WebSocket handshake retains Upgrade and original 101 response identity', async () => {
  const original = globalThis.fetch, upgrade = { status: 101, webSocket: {} };
  try { globalThis.fetch = async request => { assert.equal(request.headers.get('Upgrade'), 'websocket');return upgrade; };
    assert.equal(await worker.fetch(new Request('https://eventszvision.bg/socket.io/?transport=websocket', { headers: { Upgrade: 'websocket' } }), env), upgrade);
  } finally { globalThis.fetch = original; }
});
test('missing, insecure or recursive backend configuration fails closed', async () => {
  for (const API_ORIGIN of ['', 'http://origin.eventszvision.bg', 'https://eventszvision.bg', 'https://user:password@origin.eventszvision.bg']) assert.equal((await worker.fetch(new Request('https://eventszvision.bg/api/events'), { ...env, API_ORIGIN })).status, 503);
});


test('no-store does not use a conflicting Cloudflare cache TTL override', async () => {
  const original = globalThis.fetch;
  try {
    globalThis.fetch = async (request, options) => {
      // Actual Pages logs: CacheTtl: 0 is incompatible with cache: no-store.
      if (request.cache === 'no-store' && options?.cf?.cacheTtl !== undefined) throw new TypeError('Conflicting Cloudflare cache policy');
      assert.equal(request.cache, 'no-store');
      assert.equal(request.headers.get('Cache-Control'), 'no-store');
      assert.equal(options?.cf?.cacheEverything, false);
      return new Response('[]', { headers: { 'Content-Type': 'application/json' } });
    };
    for (const path of ['/api/events', '/api/events?archive=true', '/api/posts', '/api/partnerships/partners', '/images/events/fixture.jpg', '/api/auth/me']) {
      const response = await worker.fetch(new Request('https://events-z-vision.pages.dev' + path), env);
      assert.equal(response.status, 200);
      assert.equal(response.headers.get('Cache-Control'), 'no-store');
      assert.equal(response.headers.get('CDN-Cache-Control'), 'no-store');
      assert.equal(response.headers.get('Cloudflare-CDN-Cache-Control'), 'no-store');
    }
  } finally { globalThis.fetch = original; }
});
