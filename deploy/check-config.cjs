const fs = require('node:fs');
const path = require('node:path');

const errors = [];
const env = process.env;
const required = name => {
  if (!env[name]?.trim()) errors.push(`${name} is required`);
};
for (const name of ['FRONTEND_URL', 'MONGO_URI', 'JWT_SECRET', 'SESSION_SECRET',
  'PUBLIC_ROOT_PATH', 'UPLOAD_ROOT_PATH', 'FRONTEND_DIST_PATH', 'PAYSERA_LOG_DIR']) required(name);
if (Number(process.versions.node.split('.')[0]) !== 24) errors.push('Node 24 LTS is required');
if (env.NODE_ENV !== 'production') errors.push('NODE_ENV must be production');
if (env.HOST !== '127.0.0.1') errors.push('HOST must be loopback behind Caddy');
if (env.PORT !== '5000') errors.push('PORT must match the supplied Caddy upstream');
if (env.EMAIL_SENDING_ENABLED !== 'false') errors.push('EMAIL_SENDING_ENABLED must be false');
for (const name of ['JWT_SECRET', 'SESSION_SECRET']) {
  if ((env[name] || '').length < 32 || /CHANGE_ME|REPLACE|<|>/i.test(env[name] || '')) {
    errors.push(`${name} must contain at least 32 characters of real secret material`);
  }
}
if (env.JWT_SECRET && env.JWT_SECRET === env.SESSION_SECRET) errors.push('JWT and session secrets must be different');
try {
  const url = new URL(env.FRONTEND_URL);
  if (url.protocol !== 'https:' || env.FRONTEND_URL !== url.origin || url.username || url.password || url.search || url.hash || url.pathname !== '/') {
    errors.push('FRONTEND_URL must be a canonical HTTPS origin');
  }
} catch { errors.push('FRONTEND_URL must be a valid HTTPS origin'); }
if (!/^mongodb(?:\+srv)?:\/\//.test(env.MONGO_URI || '')) errors.push('MONGO_URI must be a MongoDB URI');
if (Object.keys(env).some(name => /^SMTP_/.test(name) && env[name])) errors.push('Remove SMTP credentials from the restoration service environment');
for (const name of ['PUBLIC_ROOT_PATH', 'UPLOAD_ROOT_PATH', 'FRONTEND_DIST_PATH', 'PAYSERA_LOG_DIR']) {
  if (!env[name] || !path.isAbsolute(env[name])) { errors.push(`${name} must be absolute`); continue; }
  try { if (!fs.statSync(env[name]).isDirectory()) errors.push(`${name} must be a directory`); }
  catch { errors.push(`${name} directory is missing`); }
}
try {
  fs.accessSync(path.join(env.FRONTEND_DIST_PATH || '', 'index.html'), fs.constants.R_OK);
  fs.accessSync(env.UPLOAD_ROOT_PATH || '', fs.constants.W_OK);
  fs.accessSync(env.PAYSERA_LOG_DIR || '', fs.constants.W_OK);
} catch { errors.push('Check frontend read access and persistent upload/log write access'); }
if (process.argv.includes('--payments')) {
  if (!['0', '1'].includes(env.PAYSERA_TEST_MODE || '0')) errors.push('PAYSERA_TEST_MODE must be 0 or 1');
  required('PAYSERA_PROJECT_ID');
  if (!/^\d+$/.test(env.PAYSERA_PROJECT_ID || '') || Number(env.PAYSERA_PROJECT_ID) <= 0) {
    errors.push('A real PAYSERA_PROJECT_ID is required');
  }
  if (!(env.PAYSERA_PROJECT_PASSWORD || env.PAYSERA_PASSWORD)) errors.push('The existing Paysera project password is required');
}
if (errors.length) {
  for (const error of [...new Set(errors)]) console.error(`CONFIG: ${error}`);
  process.exitCode = 1;
} else console.log('Production configuration structure passed; no database or external service was contacted.');
