// Loaded only by tools/local/run.cjs, never by the normal production entry point.
const { createRequire } = require('node:module');
const path = require('node:path');
const fs = require('node:fs');
const net = require('node:net');
const Module = require('node:module');
const serverRequire = createRequire(path.resolve(__dirname, '../../server/package.json'));

if (process.env.EVENTSZ_LOCAL_SANDBOX !== '1' ||
    !/^mongodb:\/\/127\.0\.0\.1:\d+\/eventsz_local_/.test(process.env.MONGO_URI || '') ||
    !/^http:\/\/127\.0\.0\.1:\d+$/.test(process.env.FRONTEND_URL || '')) {
  throw new Error('Local verification requires a disposable loopback database and HTTP origin.');
}

// Do not load an operator's .env or permit connections to any non-local service.
serverRequire('dotenv').config = () => ({ parsed: {} });
const originalConnect = net.Socket.prototype.connect;
net.Socket.prototype.connect = function (...args) {
  const value = Array.isArray(args[0]) ? args[0][0] : args[0];
  const host = typeof value === 'object'
    ? (value.host || value.hostname || 'localhost')
    : (typeof args[1] === 'string' ? args[1] : 'localhost');
  if (!['127.0.0.1', '::1', 'localhost'].includes(host)) {
    throw new Error('Local sandbox blocked an external connection.');
  }
  return originalConnect.apply(this, args);
};
const originalListen = net.Server.prototype.listen;
net.Server.prototype.listen = function (port, ...args) {
  const callback = args.find(arg => typeof arg === 'function');
  return originalListen.call(this, Number(port), '127.0.0.1', callback);
};

const nativeFetch = globalThis.fetch;
async function sandboxFetch(input, options) {
  const url = new URL(String(input));
  if (url.origin === 'https://www.google.com' && url.pathname === '/recaptcha/api/siteverify') {
    const success = url.searchParams.get('response') === 'local-sandbox-token';
    return new Response(JSON.stringify({ success, score: success ? 0.9 : 0 }), {
      headers: { 'Content-Type': 'application/json' },
    });
  }
  if (!['127.0.0.1', '[::1]', 'localhost'].includes(url.hostname)) {
    throw new Error('Local sandbox blocked an external fetch.');
  }
  return nativeFetch(input, options);
}
globalThis.fetch = sandboxFetch;

const nodemailer = serverRequire('nodemailer');
nodemailer.createTransport = () => ({
  sendMail: async () => {
    process.send?.({ type: 'mail-blocked' });
    throw new Error('SMTP is not available in the local sandbox.');
  },
});

// Keep payment diagnostics containing synthetic data outside application source.
const appendFileSync = fs.appendFileSync;
fs.appendFileSync = function (file, ...args) {
  if (path.basename(String(file)) === 'PAYSERA_DEBUG.txt') {
    file = path.join(process.env.EVENTSZ_LOCAL_RUN_DIR, 'paysera-debug.txt');
  }
  return appendFileSync.call(this, file, ...args);
};

const originalLoad = Module._load;
Module._load = function (request, parent, isMain) {
  if (request === 'node-fetch') return { __esModule: true, default: sandboxFetch };
  const value = originalLoad.call(this, request, parent, isMain);
  if (request !== 'express') return value;
  const sandboxExpress = (...args) => {
    const app = value(...args);
    app.use((req, res, next) => {
      // Browser subresources cannot contact production, tracking, CAPTCHA, or SMTP services.
      res.setHeader('Content-Security-Policy', "default-src 'self' data: blob:; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; connect-src 'self' ws://127.0.0.1:*; form-action 'self'");
      const json = res.json.bind(res);
      res.json = body => {
        if (req.originalUrl.split('?')[0] === '/api/transactions/checkout' && body?.redirectUrl) {
          process.send?.({ type: 'local-paysera-link', url: body.redirectUrl });
          body = { ...body, redirectUrl: `${process.env.FRONTEND_URL}/__local__/payment-not-sent` };
        }
        return json(body);
      };
      next();
    });
    app.get('/__local__/payment-not-sent', (_req, res) => {
      res.type('text').send('LOCAL SANDBOX: No Paysera request or payment was sent. Ticket delivery is not simulated.');
    });
    return app;
  };
  Object.assign(sandboxExpress, value);
  return sandboxExpress;
};
