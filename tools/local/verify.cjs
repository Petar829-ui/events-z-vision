const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { createRequire } = require('node:module');

module.exports = async function verify(context) {
  const { origin, db, password, jwtSecret, root, runDir } = context;
  const serverRequire = createRequire(path.join(root, 'server/package.json'));
  const { ObjectId } = serverRequire('mongodb');
  const jwt = serverRequire('jsonwebtoken');
  let token;
  const checks = [];
  const known = [];
  const paymentBlockers = [];
  const appSource = fs.readFileSync(path.join(root, 'src/App.tsx'), 'utf8');
  const publicShell = appSource.split('const PublicShell')[1].split('</Routes>')[0];
  const publicPaths = [...publicShell.matchAll(/<Route path="([^"]+)"/g)]
    .map(match => match[1]).filter(route => route !== '*')
    .map(route => '/' + route.replace(':id', '999999').replace(':slug', 'local-verification-event'));
  const directRoutes = [...new Set(['/', '/en', ...publicPaths, ...publicPaths.map(route => '/en' + route)])];
  async function check(name, fn) {
    await fn();
    checks.push(name);
    console.log(`PASS ${name}`);
  }
  async function request(route, options = {}, status = 200) {
    const headers = { ...(token ? { Authorization: `Bearer ${token}` } : {}), ...options.headers };
    const res = await fetch(origin + route, { ...options, headers, signal: AbortSignal.timeout(15000) });
    if (status !== null) assert.equal(res.status, status, `${options.method || 'GET'} ${route}: expected ${status}, got ${res.status}`);
    return res;
  }
  function json(body) {
    return { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) };
  }
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=', 'base64');
  const eventId = new ObjectId();
  const date = new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10);
  await db.collection('events').insertOne({
    _id: eventId, title: 'LOCAL VERIFICATION EVENT', long: '<p>Synthetic local fixture only.</p>',
    organizer: 'Local verification', date, time: '12:00', venue: 'Local test',
    category: 'Local verification', image: '/images/events/1760192084317-pexels-photo-3183197.jpeg',
    priceCents: 1000, currency: 'EUR', seats: 10, slug: 'local-verification-event',
    isActive: true, isArchived: false,
  });
  await db.collection('posts').insertOne({
    title: 'LOCAL VERIFICATION POST', slug: 'local-verification-post', numericId: 999999,
    content: '<p>Synthetic verification content.</p>', excerpt: 'Synthetic verification content.',
    author: 'Local verification', date: new Date(), category: 'Local',
    image: '/images/main/favicon.png', readTime: '1',
  });

  await check('Express serves frontend and deep links from the production entry point', async () => {
    for (const route of directRoutes) {
      const html = await (await request(route)).text();
      assert.match(html, /id="root"/);
      assert.match(html, /\/assets\/.*\.js/);
    }
    const response = await request('/api/nonexistent-local-route', {}, 404);
    assert.doesNotMatch(await response.text(), /id="root"/);
  });
  await check('Every supplied public asset is reachable; original sound is preserved', async () => {
    function walk(dir) {
      return fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry =>
        entry.isDirectory() ? walk(path.join(dir, entry.name)) : [path.join(dir, entry.name)]);
    }
    for (const file of walk(path.join(root, 'public'))) {
      const route = '/' + path.relative(path.join(root, 'public'), file).split(path.sep).map(encodeURIComponent).join('/');
      await request(route, { method: 'HEAD' });
    }
    for (const file of walk(path.join(root, 'server/public'))) {
      const route = '/' + path.relative(path.join(root, 'server/public'), file).split(path.sep).map(encodeURIComponent).join('/');
      assert.deepEqual(Buffer.from(await (await request(route)).arrayBuffer()), fs.readFileSync(file));
    }
    const actual = Buffer.from(await (await request('/notification.wav')).arrayBuffer());
    assert.equal(crypto.createHash('sha256').update(actual).digest('hex'),
      crypto.createHash('sha256').update(fs.readFileSync(path.join(root, 'notification.wav'))).digest('hex'));
  });
  await check('Admin authentication, CAPTCHA and protected APIs work against disposable data', async () => {
    await request('/api/transactions', {}, 401);
    const captcha = await (await request('/api/auth/captcha')).json();
    const decoded = jwt.verify(captcha.token, jwtSecret);
    const login = await (await request('/api/auth/login', json({
      username: 'local-verification-admin', password, captchaInput: decoded.text, captchaToken: captcha.token,
    }))).json();
    assert.ok(login.token);
    token = login.token;
    const me = await (await request('/api/auth/me')).json();
    assert.equal(me.user.isAdmin, true);
    for (const route of ['/api/dashboard', '/api/dashboard/authors', '/api/events?all=true', '/api/messages',
      '/api/partnerships/requests', '/api/transactions', '/api/transactions/analytics/global',
      '/api/events/active-all/report', '/api/events/local-verification-event/report', '/api/about-members']) {
      await request(route);
    }
  });
  await check('Public content APIs return synthetic local fixtures', async () => {
    assert.equal((await (await request('/api/events/local-verification-event')).json())._id, String(eventId));
    assert.equal((await (await request('/api/posts/999999')).json()).title, 'LOCAL VERIFICATION POST');
    await request('/api/partnerships/categories');
    await request('/api/partnerships/partners');
  });
  await check('Blog, partner and event uploads use isolated storage and are served back', async () => {
    const form = new FormData();
    form.append('image', new Blob([png], { type: 'image/png' }), 'local-blog.png');
    const blog = await (await request('/api/uploads/blog-image', { method: 'POST', body: form })).json();
    assert.ok(blog.imageUrl.startsWith(origin + '/images/blogs/'));
    assert.deepEqual(Buffer.from(await (await request(new URL(blog.imageUrl).pathname)).arrayBuffer()), png);
    const category = await (await request('/api/partnerships/categories', json({ title: 'LOCAL UPLOAD CATEGORY' }), 201)).json();
    const partnerForm = new FormData();
    partnerForm.append('name', 'LOCAL UPLOAD PARTNER');
    partnerForm.append('categoryId', category._id);
    partnerForm.append('logo', new Blob([png], { type: 'image/png' }), 'local-partner.png');
    const partner = await (await request('/api/partnerships/partners', { method: 'POST', body: partnerForm }, 201)).json();
    assert.deepEqual(Buffer.from(await (await request(partner.logo)).arrayBuffer()), png);
    const eventForm = new FormData();
    for (const [key, value] of Object.entries({
      title: 'LOCAL UPLOAD EVENT', long: '<p>Local only</p>', organizer: 'Local verification', date,
      category: 'Local', priceCents: '100', slug: 'local-upload-event', seats: '5', isActive: 'true', isArchived: 'false',
    })) eventForm.append(key, value);
    eventForm.append('image', new Blob([png], { type: 'image/png' }), 'local-event.png');
    const event = await (await request('/api/events', { method: 'POST', body: eventForm }, 201)).json();
    assert.deepEqual(Buffer.from(await (await request(event.image)).arrayBuffer()), png);
  });
  await check('Enquiries persist and Socket.IO delivers the existing notification (CAPTCHA mocked)', async () => {
    const { io } = require(path.join(root, 'node_modules/socket.io-client'));
    const socket = io(origin, { transports: ['websocket'], reconnection: false, auth: { token } });
    try {
      await new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error('Socket.IO connection timeout')), 10000);
        socket.once('connect', () => { clearTimeout(timer); resolve(); });
        socket.once('connect_error', error => { clearTimeout(timer); reject(error); });
      });
      const notification = new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error('Notification timeout')), 10000);
        socket.once('newMessage', message => { clearTimeout(timer); resolve(message); });
      });
      await request('/api/messages', json({
        name: 'Local Verification', email: 'local@example.invalid', subject: 'Local verification',
        message: 'Synthetic local message only.', captchaToken: 'local-sandbox-token',
      }), 201);
      assert.equal((await notification).subject, 'Local verification');
      assert.equal(await db.collection('messages').countDocuments(), 1);
    } finally { socket.disconnect(); }
  });
  await check('Original ticket validation and repeat-scan rejection work', async () => {
    const orderId = new ObjectId().toString();
    const txId = new ObjectId();
    await db.collection('transactions').insertOne({
      _id: txId, orderId, eventId, eventTitle: 'LOCAL VERIFICATION EVENT', buyerName: 'Local Guest',
      buyerEmail: 'local@example.invalid', quantity: 1, totalAmountCents: 1000, currency: 'EUR',
      status: 'SUCCESS', isTest: true, guests: [], createdAt: new Date(),
    });
    await db.collection('tickets').insertOne({
      ticketId: `${orderId}-0`, transactionId: txId, eventId, eventTitle: 'LOCAL VERIFICATION EVENT',
      buyerName: 'Local Guest', buyerEmail: 'local@example.invalid', holderName: 'Local Guest', status: 'VALID',
      expiresAt: new Date(Date.now() + 15 * 86400000), createdAt: new Date(),
    });
    const first = await (await request('/api/transactions/validate', json({ orderId: `${orderId}-0` }))).json();
    assert.equal(first.success, true);
    await request('/api/transactions/validate', json({ orderId: `${orderId}-0` }), 400);
  });
  await check('Checkout constructs an order locally; sandbox prevents a Paysera redirect', async () => {
    const checkout = await (await request('/api/transactions/checkout', json({
      eventId: String(eventId), buyerName: 'Local Guest', buyerEmail: 'local@example.invalid', quantity: 2, guests: [],
    }))).json();
    assert.equal(checkout.redirectUrl, origin + '/__local__/payment-not-sent');
    await new Promise(resolve => setImmediate(resolve));
    const signedLink = new URL(context.lastPayseraLink());
    const data = signedLink.searchParams.get('data');
    const expectedSign = crypto.createHash('md5').update(data + context.payseraPassword).digest('hex');
    assert.equal(signedLink.searchParams.get('sign'), expectedSign);
    const parameters = new URLSearchParams(Buffer.from(data, 'base64url').toString('utf8'));
    assert.equal(parameters.get('amount'), '2000');
    assert.equal(parameters.get('currency'), 'EUR');
    assert.equal(parameters.get('test'), '0');
    assert.equal((await db.collection('transactions').findOne({ orderId: checkout.orderId })).isTest, false);
    assert.equal(parameters.get('callbackurl'), origin + '/api/transactions/callback');
    assert.equal((await db.collection('events').findOne({ _id: eventId })).seats, 8);
    await request('/__local__/payment-not-sent');
    await request('/api/transactions/callback?data=bG9jYWw&ss1=invalid', {}, 400);
    assert.equal(context.mailAttempts(), 0);
  });
  await check('Anonymous, invalid and non-admin Socket.IO access is rejected', async () => {
    const { io } = require(path.join(root, 'node_modules/socket.io-client'));
    for (const auth of [{}, { token: 'invalid' }, { token: jwt.sign({
      id: new ObjectId().toString(), username: 'local-non-admin', isAdmin: false,
    }, jwtSecret, { expiresIn: '1h' }) }]) {
      const socket = io(origin, { transports: ['websocket'], reconnection: false, auth });
      try {
        await new Promise((resolve, reject) => {
          const timer = setTimeout(() => reject(new Error('Socket rejection timeout')), 5000);
          socket.once('connect_error', () => { clearTimeout(timer); resolve(); });
          socket.once('connect', () => { clearTimeout(timer); reject(new Error('Unauthorized socket accepted')); });
        });
      } finally { socket.disconnect(); }
    }
  });
  await check('Login rate limit and cross-origin rejection are effective', async () => {
    let limited = false;
    for (let i = 0; i < 12; i++) {
      const response = await request('/api/auth/login', json({}), null);
      if (response.status === 429) { limited = true; break; }
      assert.equal(response.status, 400);
    }
    assert.ok(limited);
    const response = await request('/api/events', { headers: { Origin: 'https://untrusted.invalid' } }, null);
    assert.equal(response.headers.get('access-control-allow-origin'), null);
    assert.notEqual(response.status, 200);
  });
  await require('./paysera-tests.cjs')({ ...context, check });
  await check('Database records, admin access and uploaded bytes persist across backend restart', async () => {
    const records = {};
    for (const name of ['users', 'events', 'posts', 'partners', 'messages', 'tickets', 'transactions']) {
      records[name] = await db.collection(name).countDocuments();
    }
    const partner = await db.collection('partners').findOne({ name: 'LOCAL UPLOAD PARTNER' });
    await context.restartBackend();
    for (const [name, count] of Object.entries(records)) assert.equal(await db.collection(name).countDocuments(), count);
    await request('/api/auth/me');
    assert.deepEqual(Buffer.from(await (await request(partner.logo)).arrayBuffer()), png);
  });
  await check('Existing partnership submission persists through its intended handler', async () => {
    await request('/api/partnerships/requests', json({
      companyName: 'Local Verification', email: 'local@example.invalid', phone: '+359888000000',
      serviceType: 'Local', description: 'Local fixture', captchaToken: 'local-sandbox-token',
    }), 201);
    assert.equal(await db.collection('requests').countDocuments(), 1);
  });
  await request('/images/payments/paysera.svg', {}, 404);
  known.push('Original Paysera footer logo and optional PDF PNG logo are missing. The original Roboto font was recovered from the hosting backup.');
  known.push('Callbacks used generated local signatures only. Real Paysera processing and ticket delivery remain unverified.');

  await check('React renders content and authenticated admin in an isolated headless browser', async () => {
    const { chromium } = require('playwright-core');
    const browser = await chromium.launch({ channel: 'chrome', headless: true });
    try {
      const browserContext = await browser.newContext({ viewport: { width: 1365, height: 900 } });
      await browserContext.route('**/*', route => {
        const url = new URL(route.request().url());
        return url.origin === origin ? route.continue() : route.abort();
      });
      const page = await browserContext.newPage();
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.goto(origin + '/blog', { waitUntil: 'networkidle' });
      await page.getByText('LOCAL VERIFICATION POST', { exact: true }).first().waitFor();
      await page.screenshot({ path: path.join(runDir, 'blog.png') });
      await page.evaluate(value => localStorage.setItem('adminToken', value), token);
      await page.goto(origin + '/ezv-admin-access-b9f8d2ec-1a4e-4f7f-a0c9-3d6b71c8f0a0/', { waitUntil: 'networkidle' });
      assert.ok((await page.locator('#root').innerText()).length > 100);
      assert.ok(!page.url().endsWith('/login'));
      assert.deepEqual(errors, []);
      for (const viewport of [{ width: 1365, height: 900 }, { width: 390, height: 844 }]) {
        await page.setViewportSize(viewport);
        const renderedRoutes = viewport.width > 1000
          ? [...new Set(['/', '/en', ...publicPaths])]
          : ['/', '/blog', '/z-experience/avtorski', '/partniorstva', '/zapitvane', '/kontakti', '/en'];
        for (const route of renderedRoutes) {
          await page.goto(origin + route, { waitUntil: 'networkidle' });
          assert.ok((await page.locator('#root').innerText()).length > 40, `Empty page: ${route}`);
        }
        await page.goto(origin, { waitUntil: 'networkidle' });
        await page.screenshot({ path: path.join(runDir, `home-${viewport.width}.png`) });
      }
      assert.deepEqual(errors, []);
      await browserContext.close();
    } finally { await browser.close(); }
  });
  fs.writeFileSync(path.join(runDir, 'verification.json'), JSON.stringify({
    node: process.version, checks, directRoutes, paymentBlockers,
    productionReady: false,
    knownLimitations: known, realPayments: 0, emailSendAttempts: context.mailAttempts(),
    database: 'Disposable loopback MongoDB replica set; synthetic records only',
  }, null, 2));
  for (const note of known) console.log(`KNOWN ${note}`);
  for (const blocker of paymentBlockers) console.log(`PAYMENT LAUNCH BLOCKER: ${blocker}`);
};
