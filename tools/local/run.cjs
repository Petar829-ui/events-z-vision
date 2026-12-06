const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const net = require('node:net');
const { fork, spawnSync } = require('node:child_process');
const { createRequire } = require('node:module');
const { MongoMemoryReplSet } = require('mongodb-memory-server-core');

const root = path.resolve(__dirname, '../..');
const serverRequire = createRequire(path.join(root, 'server/package.json'));
const { MongoClient } = serverRequire('mongodb');
const verify = process.argv.includes('--verify');
const work = path.join(root, '.restoration-local');
const runDir = path.join(work, 'runs', new Date().toISOString().replace(/[:.]/g, '-'));
const password = crypto.randomBytes(24).toString('base64url');
let database, child, client;
let stopping = false;
let mailAttempts = 0;
let lastPayseraLink;
let reservationConnection;

async function stop() {
  if (stopping) return;
  stopping = true;
  if (child && child.exitCode === null && child.signalCode === null) {
    const exited = new Promise(resolve => child.once('exit', resolve));
    child.kill();
    await exited;
  }
  await client?.close();
  if (reservationConnection) await (await reservationConnection).disconnect();
  await database?.stop();
}
process.on('SIGINT', () => stop().then(() => process.exit(0)));
process.on('SIGTERM', () => stop().then(() => process.exit(0)));

async function freePort() {
  const probe = net.createServer();
  await new Promise((resolve, reject) => {
    probe.once('error', reject);
    probe.listen(0, '127.0.0.1', resolve);
  });
  const port = probe.address().port;
  await new Promise(resolve => probe.close(resolve));
  return port;
}

async function main() {
  if (Number(process.versions.node.split('.')[0]) !== 24) {
    throw new Error('Use Node.js 24 LTS; this local configuration is verified on Node 24.');
  }
  fs.mkdirSync(runDir, { recursive: true });
  // All output is isolated; preserve the existing dist/ and compiled server files.
  const compiled = path.join(runDir, 'server');
  const build = spawnSync(process.execPath, [
    serverRequire.resolve('typescript/bin/tsc'), '-p', path.join(root, 'server/tsconfig.json'),
    '--outDir', compiled,
  ], { cwd: root, stdio: 'inherit' });
  if (build.status !== 0) throw new Error('Backend build failed.');
  fs.copyFileSync(path.join(root, 'server/package.json'), path.join(compiled, 'package.json'));
  if (fs.existsSync(path.join(root, 'server/fonts'))) {
    fs.cpSync(path.join(root, 'server/fonts'), path.join(compiled, 'fonts'), { recursive: true });
  }
  if (fs.existsSync(path.join(root, 'server/public'))) {
    fs.cpSync(path.join(root, 'server/public'), path.join(compiled, 'public'), { recursive: true });
  }
  fs.symlinkSync(path.join(root, 'server/node_modules'), path.join(compiled, 'node_modules'), 'junction');
  // These existing imports live in the root package; keep the production manifests intact.
  for (const dependency of ['pdfkit', 'qrcode']) {
    try {
      createRequire(path.join(compiled, 'package.json')).resolve(dependency);
    } catch {
      throw new Error(`Restore root dependencies first: ${dependency} is required by ticket generation.`);
    }
  }

  const { build: viteBuild } = await import('vite');
  await viteBuild({
    root,
    define: { 'import.meta.env.VITE_API_BASE_URL': JSON.stringify('/api') },
    build: { outDir: path.join(work, 'dist'), emptyOutDir: true },
    logLevel: 'warn',
  });
  process.env.MONGOMS_DOWNLOAD_DIR = path.join(work, 'mongodb-binaries');
  process.env.MONGOMS_MD5_CHECK = 'true';
  // No inherited database URI or credentials are used; this creates a brand-new local replica set.
  database = await MongoMemoryReplSet.create({
    binary: { version: '8.0.17', downloadDir: process.env.MONGOMS_DOWNLOAD_DIR },
    replSet: { count: 1, storageEngine: 'wiredTiger', ip: '127.0.0.1' },
  });
  const port = await freePort();
  const origin = `http://127.0.0.1:${port}`;
  const mongoUri = database.getUri(`eventsz_local_${crypto.randomBytes(6).toString('hex')}`);
  const env = {};
  for (const key of ['PATH', 'Path', 'SystemRoot', 'SystemDrive', 'WINDIR', 'TEMP', 'TMP', 'COMSPEC', 'ComSpec']) {
    if (process.env[key]) env[key] = process.env[key];
  }
  Object.assign(env, {
    NODE_ENV: 'production', PORT: String(port), FRONTEND_URL: origin, MONGO_URI: mongoUri,
    JWT_SECRET: crypto.randomBytes(32).toString('hex'),
    SESSION_SECRET: crypto.randomBytes(32).toString('hex'),
    PUBLIC_ROOT_PATH: path.join(root, 'public'),
    UPLOAD_ROOT_PATH: path.join(work, 'uploads'),
    FRONTEND_DIST_PATH: path.join(work, 'dist'),
    INITIAL_ADMIN_USERNAMES: 'local-verification-admin', INITIAL_ADMIN_PASSWORDS: password,
    INITIAL_ADMIN_FULLNAMES: 'LOCAL VERIFICATION ONLY', RECAPTCHA_SECRET: 'local-mock-only',
    EMAIL_SENDING_ENABLED: 'false',
    PAYSERA_TEST_MODE: '0',
    PAYSERA_PROJECT_ID: '0', PAYSERA_PROJECT_PASSWORD: crypto.randomBytes(32).toString('hex'),
    EVENTSZ_LOCAL_SANDBOX: '1', EVENTSZ_LOCAL_RUN_DIR: runDir,
  });
  async function startBackend() {
    const log = fs.openSync(path.join(runDir, 'server.log'), 'a');
    child = fork(path.join(compiled, 'server.js'), [], {
      cwd: runDir, env, execArgv: ['--require', path.join(__dirname, 'guard.cjs')],
      stdio: ['ignore', log, log, 'ipc'],
    });
    fs.closeSync(log);
    child.on('message', msg => {
      if (msg.type === 'mail-blocked') mailAttempts++;
      if (msg.type === 'local-paysera-link') lastPayseraLink = msg.url;
    });
    for (let attempt = 0; attempt < 150; attempt++) {
      if (child.exitCode !== null) throw new Error('Application exited; see the isolated server.log.');
      try { if ((await fetch(`${origin}/api/auth/captcha`)).ok) return; } catch {}
      await new Promise(resolve => setTimeout(resolve, 200));
    }
    throw new Error('Local server did not become ready; see the isolated server.log.');
  }
  await startBackend();
  client = await MongoClient.connect(mongoUri);
  const context = {
    origin, db: client.db(), password, jwtSecret: env.JWT_SECRET, root, runDir,
    mailAttempts: () => mailAttempts,
    lastPayseraLink: () => lastPayseraLink,
    payseraPassword: env.PAYSERA_PROJECT_PASSWORD,
    restartBackend: async (overrides = {}) => {
      for (const [name, value] of Object.entries(overrides)) {
        if (name !== 'PAYSERA_TEST_MODE') throw new Error('Unsupported local environment override');
        env[name] = value;
      }
      const exited = new Promise(resolve => child.once('exit', resolve));
      child.kill();
      await exited;
      await startBackend();
    },
    expireReservations: async (before, status) => {
      if (!reservationConnection) {
        const mongoose = serverRequire('mongoose');
        reservationConnection = mongoose.connect(mongoUri).then(() => mongoose);
      }
      await reservationConnection;
      const { expirePendingReservations } = require(path.join(compiled, 'payments/reservations.js'));
      return expirePendingReservations(before, status);
    },
  };
  fs.writeFileSync(path.join(work, 'access.json'), JSON.stringify({
    origin, username: env.INITIAL_ADMIN_USERNAMES, password,
    note: 'Generated local-only credentials. Database and credentials are replaced on each run.',
    serverLog: path.join(runDir, 'server.log'),
  }, null, 2));
  console.log(`Local sandbox ready: ${origin}`);
  console.log('Local-only login details: .restoration-local/access.json');
  console.log('Disposable MongoDB; reCAPTCHA verification mocked; SMTP and external connections blocked.');
  console.log('Paysera checkout links are redirected to a local notice; no real payments are sent.');
  if (verify) {
    await require('./verify.cjs')(context);
    await stop();
    console.log('LOCAL VERIFICATION PASSED; application and disposable MongoDB stopped.');
  } else {
    child.once('exit', () => { if (!stopping) stop().then(() => process.exit(1)); });
  }
}
main().catch(async error => {
  console.error(error.message);
  console.error(`Local diagnostic directory: ${runDir}`);
  await stop();
  process.exitCode = 1;
});
