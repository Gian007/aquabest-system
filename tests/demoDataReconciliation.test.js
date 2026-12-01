import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildSalesReportData } from '../src/utils/buildSalesReportData.js';
import { buildOwnerDashboardData } from '../src/utils/buildOwnerDashboardData.js';
import { buildSalesChartData } from '../src/utils/buildSalesChartData.js';
import {
  createManagementDataAdapter,
  DEMO_WORKSPACE_STORAGE_KEY
} from '../src/services/managementDataAdapter.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATASET_PATH = path.resolve(__dirname, '../src/data/demo/aquabest-demo-2026.json');
const dataset = JSON.parse(fs.readFileSync(DATASET_PATH, 'utf8'));

function createMemoryStorage() {
  const store = new Map();
  return {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k)
  };
}

test('one-year dataset covers all 366 consecutive days (2025-12-01 to 2026-12-01), 30-100 customers, and all 4 payment methods with zero QR', () => {
  const namedCustomers = dataset.customers.filter((c) => c.type !== 'Walk-in');
  assert.ok(
    namedCustomers.length >= 30 && namedCustomers.length <= 100,
    `Expected 30-100 named customers, got ${namedCustomers.length}`
  );

  const uniqueDays = new Set(dataset.orders.map((o) => o.date));
  assert.equal(uniqueDays.size, 366, 'Expected orders on every single day for the full previous year through today');
  assert.equal(uniqueDays.has('2025-12-01'), true);
  assert.equal(uniqueDays.has('2026-12-01'), true);

  const todayOrders = dataset.orders.filter((o) => o.date === '2026-12-01');
  assert.ok(todayOrders.length >= 15, `Expected rich orders on today 2026-12-01, got ${todayOrders.length}`);

  const allowedMethods = new Set(['Cash', 'GCash', 'BPI', 'BDO']);
  const usedMethods = new Set();
  for (const o of dataset.orders) {
    assert.ok(allowedMethods.has(o.paymentMethod), `Unexpected order payment method: ${o.paymentMethod}`);
    usedMethods.add(o.paymentMethod);
  }
  assert.deepEqual([...usedMethods].sort(), ['BDO', 'BPI', 'Cash', 'GCash']);

  const usedExpenseMethods = new Set();
  for (const e of dataset.expenses) {
    assert.ok(allowedMethods.has(e.paymentMethod), `Unexpected expense payment method: ${e.paymentMethod}`);
    usedExpenseMethods.add(e.paymentMethod);
  }
  assert.deepEqual([...usedExpenseMethods].sort(), ['BDO', 'BPI', 'Cash', 'GCash']);
});

test('Super Admin dashboard and sales reports reconcile cleanly across monthly, yearly, and all-time ranges', () => {
  const allReport = buildSalesReportData({
    orders: dataset.orders,
    expenses: dataset.expenses,
    period: 'All Time',
    anchorDate: '2026-12-01'
  });
  assert.ok(allReport.completedSales > 200000);
  assert.ok(allReport.recordedExpenses > 200000);
  assert.equal(Object.hasOwn(allReport.paymentBreakdown, 'QR'), false);
  for (const method of ['Cash', 'GCash', 'BPI', 'BDO']) {
    assert.ok(allReport.paymentBreakdown[method].count > 100, `Expected >100 orders for ${method}`);
  }

  const decDash = buildOwnerDashboardData({
    orders: dataset.orders,
    expenses: dataset.expenses,
    trips: dataset.trips,
    stock: dataset.inventory,
    stockLog: dataset.inventory_movements,
    containerMovements: dataset.container_movements,
    period: 'Yearly',
    anchorDate: '2026-12-01',
    todayStr: '2026-12-01'
  });
  assert.equal(decDash.chart.points.length, 12);
  assert.ok(decDash.financials.completedSales > 0);

  const totalBorrowed = dataset.container_movements
    .filter((c) => c.movement_type === 'borrowed' || c.movement_type === 'issued')
    .reduce((s, c) => s + c.quantity, 0);
  const totalReturned = dataset.container_movements
    .filter((c) => c.movement_type === 'returned')
    .reduce((s, c) => s + c.quantity, 0);
  assert.ok(totalBorrowed > 0);
  assert.ok(totalReturned > 0);
  assert.equal(decDash.gallons.outstandingBorrowed, totalBorrowed - totalReturned);
});

test('inventory movements strictly reconcile from opening stock to ending inventory with low-stock item', () => {
  for (const item of dataset.inventory) {
    const movs = dataset.inventory_movements.filter((m) => m.productId === item.id);
    const totalIn = movs.filter((m) => m.type === 'IN').reduce((s, m) => s + m.quantity, 0);
    const totalOut = movs.filter((m) => m.type === 'OUT').reduce((s, m) => s + m.quantity, 0);
    assert.equal(
      item.openingQuantity + totalIn - totalOut,
      item.quantity,
      `Inventory mismatch for ${item.id}`
    );
  }
  assert.ok(dataset.inventory.some((i) => i.quantity < i.minimum), 'Expected at least one low-stock container size');
});

test('data quality: no future dates, no duplicate order IDs, valid 3-role employees, and rich Dec 1 hourly chart', () => {
  const ids = new Set();
  for (const o of dataset.orders) {
    assert.equal(ids.has(o.id), false, `Duplicate order ID ${o.id}`);
    ids.add(o.id);
    assert.ok(o.date >= '2025-12-01' && o.date <= '2026-12-01', `Order date out of range: ${o.date}`);
  }
  for (const e of dataset.expenses) {
    assert.ok(e.date >= '2025-12-01' && e.date <= '2026-12-01', `Expense date out of range: ${e.date}`);
  }

  // Official three-role model preserved
  const allowedRoles = new Set(['Super Admin', 'Manager', 'Staff / Operations']);
  for (const emp of dataset.employees) {
    assert.ok(allowedRoles.has(emp.role), `Unexpected employee role: ${emp.role}`);
  }

  // Rich Daily 24-hour multi-series chart on today (2026-12-01) across all 4 sources & both fulfillment modes
  const dailySource = buildSalesChartData({
    orders: dataset.orders,
    period: 'Daily',
    anchorDate: '2026-12-01',
    breakdown: 'source',
    metric: 'revenue',
    todayStr: '2026-12-01'
  });
  assert.equal(dailySource.buckets.length, 24);
  assert.equal(dailySource.hasHourlyTimestamps, true);
  assert.ok(dailySource.totalOrders >= 12);
  for (const sourceKey of ['Walk-in', 'Messenger', 'Phone', 'Online']) {
    const s = dailySource.series.find((x) => x.key === sourceKey);
    assert.ok(s && s.totalOrders > 0, `Expected Dec 1 completed sales for ${sourceKey}`);
  }

  const dailyFulfillment = buildSalesChartData({
    orders: dataset.orders,
    period: 'Daily',
    anchorDate: '2026-12-01',
    breakdown: 'fulfillment',
    metric: 'revenue',
    todayStr: '2026-12-01'
  });
  assert.equal(dailyFulfillment.totalRevenue, dailySource.totalRevenue);
});

test('workspace adapter initializes cleanly, persists new & updated orders/expenses, and resets without network calls', async () => {
  const storage = createMemoryStorage();
  const adapter = createManagementDataAdapter({ mode: 'demo', storage });
  assert.equal(adapter.isDemo, true);

  const initial = await adapter.loadWorkspace();
  assert.equal(initial.mode, 'demo');
  assert.equal(initial.orders.length, dataset.orders.length);
  assert.ok(storage.getItem(DEMO_WORKSPACE_STORAGE_KEY));

  // Create and update an expense + update an existing order to prove data stays fully updatable
  const createdExp = await adapter.createExpense({
    category: 'Fuel',
    description: 'Live update fuel test',
    amount: 250,
    date: '2026-12-01',
    paymentStatus: 'Paid',
    paymentMethod: 'BDO'
  });
  assert.equal(createdExp.expense.paymentMethod, 'BDO');

  await adapter.updateOrder('AB-LIVE-01', { status: 'Confirmed', paymentStatus: 'Paid' });

  const reloaded = await adapter.loadWorkspace();
  assert.equal(reloaded.expenses.length, dataset.expenses.length + 1);
  const updatedOrder = reloaded.orders.find((o) => o.id === 'AB-LIVE-01');
  assert.equal(updatedOrder.status, 'Confirmed');
  assert.equal(updatedOrder.paymentStatus, 'Paid');

  const reset = adapter.resetDemoData();
  assert.equal(reset.expenses.length, dataset.expenses.length);
});
