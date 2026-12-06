const test = require('node:test');
const assert = require('node:assert/strict');
const { validateEntries, verifyDirectory } = require('./check-pages-output.cjs');
const reference = { '_worker.js': Buffer.from('export default {}'), '_routes.json': Buffer.from('{"version":1}') };
const fixture = () => ({ 'index.html': Buffer.from('<html></html>'), ...reference });
test('safe output preserves Pages entry point, proxy and Free limits', () => assert.equal(validateEntries(fixture(), reference).files, 3));
test('backend, legacy, credential and database files cannot enter output', () => {
  for (const name of ['server/server.js', 'legacy/old.html', '.env.production', 'backup.bson', 'access.dpapi', 'key.pem', 'backend.zip', 'node_modules/package.json']) assert.throws(() => validateEntries({ ...fixture(), [name]: Buffer.from('fixture') }, reference), /Forbidden/);
});
test('credential payloads fail without disclosing their values', () => {
  const value = 'mongodb+srv://' + 'fixture:fixture@invalid.example/test';
  assert.throws(() => validateEntries({ ...fixture(), 'assets/leak.js': Buffer.from(value) }, reference), error => /Credential pattern/.test(error.message) && !error.message.includes(value));
});
test('missing or altered proxy, oversized asset and top-level 404 fail closed', () => {
  const missing = fixture(); delete missing['_worker.js']; assert.throws(() => validateEntries(missing, reference), /missing/);
  assert.throws(() => validateEntries({ ...fixture(), '_worker.js': Buffer.from('changed') }, reference), /differs/);
  assert.throws(() => validateEntries({ ...fixture(), 'large.bin': Buffer.alloc(25 * 1024 * 1024 + 1) }, reference), /limit/);
  assert.throws(() => validateEntries({ ...fixture(), '404.html': Buffer.from('404') }, reference), /SPA/);
});
test('actual production output passes publication gate', () => assert.ok(verifyDirectory().files > 3));
