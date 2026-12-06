const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const path = require('node:path');
const { createRequire } = require('node:module');

module.exports = async function verifyPaysera(context) {
  const { db, origin, payseraPassword, check } = context;
  const { ObjectId } = createRequire(path.join(context.root, 'server/package.json'))('mongodb');
  const sourceEvent = await db.collection('events').findOne({ slug: 'local-verification-event' });
  async function makeOrder(options = {}) {
    const orderId = new ObjectId().toString();
    const eventId = new ObjectId();
    const quantity = options.quantity || 1;
    await db.collection('events').insertOne({ ...sourceEvent, _id: eventId,
      title: 'LOCAL CALLBACK FIXTURE', slug: `local-callback-${orderId}`, isActive: false, seats: 10 - quantity });
    await db.collection('transactions').insertOne({
      orderId, eventId, eventTitle: 'LOCAL CALLBACK FIXTURE', buyerName: 'Local Callback Fixture',
      buyerEmail: 'callback@example.invalid', quantity, totalAmountCents: 1000, currency: 'EUR',
      status: 'PENDING', isTest: options.isTest || false,
      guests: quantity > 1 ? [{ firstName: 'Original', lastName: 'Guest' }] : [],
      createdAt: options.old ? new Date(Date.now() - 60 * 60 * 1000) : new Date(),
    });
    return orderId;
  }
  async function state(orderId) {
    const transaction = await db.collection('transactions').findOne({ orderId });
    const event = await db.collection('events').findOne({ _id: transaction.eventId });
    const tickets = await db.collection('tickets').find({ transactionId: transaction._id }).toArray();
    return { transaction, event, tickets };
  }
  function parameters(orderId, changes = {}) {
    return new URLSearchParams({ projectid: '0', orderid: orderId, status: '1',
      amount: '1000', currency: 'EUR', test: '0', ...changes });
  }
  async function callback(orderId, changes = {}, options = {}) {
    const params = options.params || parameters(orderId, changes);
    let data, ss1;
    if (options.encrypted) {
      const key = Buffer.alloc(32); Buffer.from(payseraPassword).copy(key);
      const iv = crypto.randomBytes(12);
      const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
      const encrypted = Buffer.concat([iv, cipher.update(params.toString()), cipher.final(), cipher.getAuthTag()]);
      if (options.tamper) encrypted[encrypted.length - 1] ^= 1;
      data = encrypted.toString('base64url');
    } else {
      data = Buffer.from(params.toString()).toString('base64url');
      ss1 = crypto.createHash('md5').update(data + payseraPassword).digest('hex');
      if (options.tamper) ss1 = '0'.repeat(32);
    }
    const body = new URLSearchParams({ data });
    if (ss1) body.set('ss1', ss1);
    const response = await fetch(origin + '/api/transactions/callback' + (options.get ? '?' + body : ''), {
      method: options.get ? 'GET' : 'POST',
      ...(options.get ? {} : { headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body }),
      signal: AbortSignal.timeout(25000),
    });
    const text = await response.text();
    if (options.expected !== undefined) assert.equal(response.status, options.expected, text);
    if (response.status === 200) assert.equal(text, 'OK');
    return response;
  }

  await check('Paysera rejects project, currency, amount and live/test mismatches without mutations', async () => {
    for (const changes of [{ currency: 'USD' }, { projectid: '999999' }, { test: '1' },
      { amount: '1' }, { amount: '1000junk' }, { test: '2' }, { status: '9' }]) {
      const orderId = await makeOrder();
      const before = await state(orderId);
      await callback(orderId, changes, { expected: 400 });
      assert.deepEqual(await state(orderId), before);
    }
    const legacy = await makeOrder({ isTest: true });
    await callback(legacy, {}, { expected: 400 });
    assert.equal((await state(legacy)).transaction.status, 'PENDING');
  });
  await check('Paysera rejects missing, duplicate, malformed and forged callback fields', async () => {
    const orderId = await makeOrder();
    const before = await state(orderId);
    for (const name of ['projectid', 'orderid', 'amount', 'currency', 'test', 'status']) {
      const missing = parameters(orderId); missing.delete(name);
      await callback(orderId, {}, { params: missing, expected: 400 });
      const duplicate = parameters(orderId); duplicate.append(name, duplicate.get(name));
      await callback(orderId, {}, { params: duplicate, expected: 400 });
    }
    await callback(orderId, {}, { tamper: true, expected: 400 });
    const duplicateEnvelope = await fetch(origin + '/api/transactions/callback?data=a&data=b&ss1=x');
    assert.equal(duplicateEnvelope.status, 400);
    await callback(new ObjectId().toString(), {}, { expected: 404 });
    assert.deepEqual(await state(orderId), before);
  });
  await check('Repeated unpaid/pending/beneficiary callbacks do not fail orders or return seats', async () => {
    const orderId = await makeOrder();
    const before = await state(orderId);
    for (const status of ['0', '2', '4', '2', '0']) {
      await callback(orderId, { status }, { expected: 200 });
      assert.deepEqual(await state(orderId), before);
    }
    await callback(orderId, {}, { get: true, expected: 200 });
    const paid = await state(orderId);
    assert.equal(paid.transaction.status, 'SUCCESS');
    assert.equal(paid.tickets.length, 1);
    await callback(orderId, { status: '2' }, { expected: 200 });
    assert.deepEqual(await state(orderId), paid);
  });
  await check('Concurrent success callbacks commit the original ticket set exactly once', async () => {
    const orderId = await makeOrder({ quantity: 3 });
    await Promise.all(Array.from({ length: 8 }, () => callback(orderId, {}, { expected: 200 })));
    await callback(orderId, { status: '3' }, { expected: 200 });
    const result = await state(orderId);
    assert.equal(result.transaction.status, 'SUCCESS');
    assert.equal(result.tickets.length, 3);
    assert.equal(new Set(result.tickets.map(ticket => ticket.ticketId)).size, 3);
    assert.equal(result.tickets.find(ticket => ticket.ticketId.endsWith('-1')).holderName, 'Original Guest');
    assert.equal(result.event.seats, 7);
    const before = await state(orderId);
    await callback(orderId, { amount: '1' }, { expected: 400 });
    await callback(orderId, { currency: 'USD' }, { expected: 400 });
    assert.deepEqual(await state(orderId), before);
    const additional = await makeOrder();
    await callback(additional, { status: '3' }, { expected: 200 });
    await callback(additional, {}, { expected: 200 });
    assert.equal((await state(additional)).tickets.length, 1);
    assert.equal(context.mailAttempts(), 0);
  });
  await check('Original authenticated AES-GCM callbacks remain supported and reject tampering', async () => {
    const orderId = await makeOrder();
    const before = await state(orderId);
    await callback(orderId, {}, { encrypted: true, tamper: true, expected: 400 });
    assert.deepEqual(await state(orderId), before);
    await callback(orderId, { projectid: '999999' }, { encrypted: true, expected: 400 });
    await callback(orderId, {}, { encrypted: true, expected: 200 });
    await callback(orderId, {}, { encrypted: true, expected: 200 });
    assert.equal((await state(orderId)).tickets.length, 1);
  });
  await check('Paysera paid-amount/currency fields are validated as an indivisible pair', async () => {
    const orderId = await makeOrder();
    await callback(orderId, { payamount: '1000' }, { expected: 400 });
    await callback(orderId, { payamount: '1000', paycurrency: 'USD' }, { expected: 400 });
    await callback(orderId, { payamount: '1000', paycurrency: 'EUR' }, { expected: 200 });
    assert.equal((await state(orderId)).tickets.length, 1);
  });
  await check('Both expiry jobs claim a reservation once; late payment reacquires it once', async () => {
    const cutoff = new Date(Date.now() - 30 * 60 * 1000);
    const orderId = await makeOrder({ quantity: 2, old: true });
    await Promise.all([context.expireReservations(cutoff, 'FAILED'), context.expireReservations(cutoff, 'EXPIRED')]);
    const expired = await state(orderId);
    assert.ok(['FAILED', 'EXPIRED'].includes(expired.transaction.status));
    assert.equal(expired.event.seats, 10);
    assert.equal(expired.transaction.guests.length, 1);
    await Promise.all(Array.from({ length: 4 }, () => callback(orderId, {}, { expected: 200 })));
    assert.equal((await state(orderId)).event.seats, 8);
    assert.equal((await state(orderId)).tickets.length, 2);
    await context.expireReservations(cutoff, 'EXPIRED');
    assert.equal((await state(orderId)).event.seats, 8);
  });
  await check('A callback racing expiry cannot double-release seats or duplicate tickets', async () => {
    const cutoff = new Date(Date.now() - 30 * 60 * 1000);
    for (let iteration = 0; iteration < 3; iteration++) {
      const orderId = await makeOrder({ old: true });
      await Promise.all([callback(orderId, {}, { expected: 200 }), context.expireReservations(cutoff, 'EXPIRED')]);
      const result = await state(orderId);
      assert.equal(result.transaction.status, 'SUCCESS');
      assert.equal(result.event.seats, 9);
      assert.equal(result.tickets.length, 1);
    }
  });
  await check('A late payment without capacity fails closed and remains retryable', async () => {
    const orderId = await makeOrder({ old: true });
    await context.expireReservations(new Date(Date.now() - 30 * 60 * 1000), 'EXPIRED');
    const expired = await state(orderId);
    await db.collection('events').updateOne({ _id: expired.event._id }, { $set: { seats: 0 } });
    const before = await state(orderId);
    await callback(orderId, {}, { expected: 409 });
    await callback(orderId, {}, { expected: 409 });
    assert.deepEqual(await state(orderId), before);
    await db.collection('events').updateOne({ _id: expired.event._id }, { $set: { seats: 1 } });
    await callback(orderId, {}, { expected: 200 });
    assert.equal((await state(orderId)).event.seats, 0);
    assert.equal((await state(orderId)).tickets.length, 1);
  });
  await check('Explicit test mode must match both the configured mode and stored order', async () => {
    await context.restartBackend({ PAYSERA_TEST_MODE: '1' });
    try {
      const checkoutResponse = await fetch(origin + '/api/transactions/checkout', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ eventId: String(sourceEvent._id), buyerName: 'Local Test Mode',
          buyerEmail: 'test-mode@example.invalid', quantity: 1, guests: [] }),
      });
      assert.equal(checkoutResponse.status, 200);
      const checkout = await checkoutResponse.json();
      await new Promise(resolve => setImmediate(resolve));
      const link = new URL(context.lastPayseraLink());
      const requestFields = new URLSearchParams(Buffer.from(link.searchParams.get('data'), 'base64url').toString('utf8'));
      assert.equal(requestFields.get('test'), '1');
      assert.equal((await db.collection('transactions').findOne({ orderId: checkout.orderId })).isTest, true);
      await callback(checkout.orderId, { test: '1' }, { expected: 200 });
      const orderId = await makeOrder({ isTest: true });
      await callback(orderId, {}, { expected: 400 });
      await callback(orderId, { test: '1' }, { expected: 200 });
      await callback(orderId, { test: '1' }, { expected: 200 });
      assert.equal((await state(orderId)).tickets.length, 1);
      const live = await makeOrder();
      await callback(live, { test: '1' }, { expected: 400 });
    } finally { await context.restartBackend({ PAYSERA_TEST_MODE: '0' }); }
    assert.equal(context.mailAttempts(), 0);
  });
};
