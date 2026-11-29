import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { openDatabase } from '../db/connection.js';
import { runMigrations } from '../db/migrate.js';
import { seedDemoData } from '../db/seed.js';
import { createApp } from '../app.js';

async function startTestServer(db) {
  const app = createApp(db);
  return new Promise(resolve => {
    const server = app.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${port}` });
    });
  });
}

test('migrations and demo seed are idempotent and populate 5 realistic AquaBest Fairview orders', () => {
  const db = openDatabase(':memory:');
  const first = runMigrations(db);
  assert.equal(first.length, 1);
  const second = runMigrations(db);
  assert.equal(second.length, 0);

  seedDemoData(db);
  seedDemoData(db);
  const orders = db.prepare('SELECT * FROM orders ORDER BY id ASC').all();
  assert.equal(orders.length, 5);
  assert.deepEqual(orders.map(o => o.id), ['AB-5001', 'AB-5002', 'AB-5003', 'AB-5004', 'AB-5005']);
  assert.deepEqual(orders.map(o => Math.round(o.total_cents / 100)), [130, 180, 135, 90, 900]);
  assert.equal(orders[3].status, 'Completed');
  assert.equal(orders[3].payment_status, 'Paid');
  assert.equal(orders[4].status, 'Ready');
  assert.equal(orders[4].payment_status, 'Paid');
  db.close();
});

test('SQLite persists orders across database close and reopen', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'aquabest-test-'));
  const dbFile = path.join(tmpDir, 'test.sqlite');

  let db = openDatabase(dbFile);
  seedDemoData(db);
  let { server, baseUrl } = await startTestServer(db);

  const createRes = await fetch(`${baseUrl}/api/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      customer: 'Persist Test',
      gallonLabel: 'T9-111',
      source: 'Walk-in',
      service: 'Walk-in',
      paymentStatus: 'Paid',
      paymentMethod: 'Cash',
      ownership: 'own',
      items: [{ sizeId: 'purified_round5', quantity: 2 }]
    })
  });
  assert.equal(createRes.status, 201);
  const created = await createRes.json();
  assert.ok(created.order.created_at);
  assert.equal(created.order.amount, 90);
  assert.equal(created.order.status, 'Completed');
  assert.equal(created.order.gallonLabel, 'T9-111');

  // Verify lent assets CRUD persists across close/reopen
  const assetRes = await fetch(`${baseUrl}/api/lent-assets`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      assetType: 'Water Dispenser',
      model: 'Hot & Cold Floor Dispenser',
      customer: 'Ayala Fairview — BPI',
      gallonLabel: 'Ayala — BPI',
      quantity: 1,
      status: 'With Customer'
    })
  });
  assert.equal(assetRes.status, 201);
  const createdAsset = await assetRes.json();
  const patchAsset = await fetch(`${baseUrl}/api/lent-assets/${createdAsset.asset.id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status: 'Returned' })
  });
  assert.equal(patchAsset.status, 200);
  assert.equal((await patchAsset.json()).asset.status, 'Returned');

  await new Promise(r => server.close(r));
  db.close();

  // Reopen same file
  db = openDatabase(dbFile);
  ({ server, baseUrl } = await startTestServer(db));
  const listRes = await fetch(`${baseUrl}/api/orders/${created.order.id}`);
  assert.equal(listRes.status, 200);
  const fetched = await listRes.json();
  assert.equal(fetched.order.customer, 'Persist Test');

  await new Promise(r => server.close(r));
  db.close();
  fs.rmSync(tmpDir, { recursive: true, force: true });
});

test('rejects invalid payloads, prevents duplicates, and handles payments, expenses, refills, and containers', async () => {
  const db = openDatabase(':memory:');
  seedDemoData(db);
  const { server, baseUrl } = await startTestServer(db);

  try {
    // Invalid payload
    const badRes = await fetch(`${baseUrl}/api/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ source: 'InvalidSource', service: 'Walk-in', items: [] })
    });
    assert.equal(badRes.status, 400);

    // Duplicate ID prevention
    const dupRes = await fetch(`${baseUrl}/api/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: 'AB-5001', source: 'Walk-in', service: 'Walk-in', items: [{ sizeId: 'purified_round5', quantity: 1 }] })
    });
    assert.equal(dupRes.status, 409);

    // Payment proof stays pending_verification until explicitly verified
    const payRes = await fetch(`${baseUrl}/api/payments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderId: 'AB-5002', method: 'GCash', amount: 180, reference: 'REF-123' })
    });
    assert.equal(payRes.status, 201);
    const payBody = await payRes.json();
    assert.equal(payBody.payment.status, 'pending_verification');

    const verifyRes = await fetch(`${baseUrl}/api/payments/${payBody.payment.id}/verification`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ decision: 'paid' })
    });
    assert.equal(verifyRes.status, 200);
    assert.equal((await verifyRes.json()).payment.status, 'paid');

    // Expense create & void
    const expRes = await fetch(`${baseUrl}/api/expenses`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ category: 'Fuel', description: 'Gasoline', amount: 150, date: '2026-10-31', paymentStatus: 'Paid', paymentMethod: 'Cash' })
    });
    assert.equal(expRes.status, 201);
    const expId = (await expRes.json()).expense.id;

    const voidRes = await fetch(`${baseUrl}/api/expenses/${expId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ active: false })
    });
    assert.equal(voidRes.status, 200);
    assert.equal((await voidRes.json()).expense.active, false);

    // Container issue & return calculation (accounts for seeded 4 borrowed on AB-5002)
    await fetch(`${baseUrl}/api/container-movements`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ customerName: 'Maria', productId: 'purified_round5', quantity: 4, movementType: 'borrowed' })
    });
    await fetch(`${baseUrl}/api/container-movements`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ customerName: 'Maria', productId: 'purified_round5', quantity: 1, movementType: 'returned' })
    });
    const contReport = await (await fetch(`${baseUrl}/api/reports/container-activity`)).json();
    assert.equal(contReport.issuedOrBorrowed, 8);
    assert.equal(contReport.returned, 1);
    assert.equal(contReport.outstandingBorrowed, 7);

    // Refill & inventory movement
    const refRes = await fetch(`${baseUrl}/api/refills`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderId: 'AB-5002', productId: 'ayala_commercial5', completedQuantity: 4, assignedEmployee: 'Staff A' })
    });
    assert.equal(refRes.status, 201);

    // Safe import skips duplicates and preserves historical null created_at
    const impRes = await (await fetch(`${baseUrl}/api/import/demo`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        orders: [
          { id: 'AB-5001', date: '2026-10-31', amount: 999 },
          { id: 'AB-HIST-01', date: '2026-10-15', amount: 90 }
        ],
        expenses: []
      })
    })).json();
    assert.equal(impRes.skippedOrders, 1);
    assert.equal(impRes.importedOrders, 1);
    const histOrder = db.prepare('SELECT created_at FROM orders WHERE id = ?').get('AB-HIST-01');
    assert.equal(histOrder.created_at, null);
  } finally {
    await new Promise(r => server.close(r));
    db.close();
  }
});
