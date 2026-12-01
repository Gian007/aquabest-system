import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DEMO_PRICES, DEMO_PURCHASE_PRICES, getCatalogUnitPrice } from '../src/data/managerDemo.js';
import {
  ALLOWED_PAYMENT_METHOD_IDS,
  DIGITAL_PAYMENT_METHOD_IDS,
  FIXED_PAYMENT_METHODS,
  isDigitalPaymentMethod,
  normalizePaymentMethodKey
} from '../src/services/paymentConfigService.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SRC_DIR = path.resolve(__dirname, '../src');

function collectFiles(dir, acc = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) collectFiles(full, acc);
    else if (entry.name.endsWith('.js') || entry.name.endsWith('.jsx')) acc.push(full);
  }
  return acc;
}

test('no FiDollarSign or USD dollar icon remains anywhere in src/', () => {
  const files = collectFiles(SRC_DIR);
  const offenders = [];
  for (const file of files) {
    const text = fs.readFileSync(file, 'utf8');
    if (/\bFiDollarSign\b|\bFaDollarSign\b|\bBsCurrencyDollar\b|\bMdAttachMoney\b/.test(text)) {
      offenders.push(path.relative(SRC_DIR, file));
    }
  }
  assert.deepEqual(offenders, [], `Found forbidden dollar sign icon(s) in: ${offenders.join(', ')}`);
});

test('Customer UI order pricing matches verified AquaBest Milan Residenze prices (₱45 Purified, ₱65 Alkaline, ₱45 Ayala Commercial)', () => {
  const orderDataSrc = fs.readFileSync(
    path.resolve(SRC_DIR, 'apps/Component_Customer/orderData.js'),
    'utf8'
  );
  // Single source of truth with Staff/Manager POS
  assert.match(orderDataSrc, /DEMO_PRICES/);
  assert.equal(DEMO_PRICES.purified_round5, 45);
  assert.equal(DEMO_PRICES.purified_slim5, 45);
  assert.equal(DEMO_PRICES.alkaline5, 65);
  assert.equal(DEMO_PRICES.ayala_commercial5, 45);

  // Store-owned new bottle + water rates
  assert.equal(DEMO_PURCHASE_PRICES.purified_round5, 180);
  assert.equal(DEMO_PURCHASE_PRICES.alkaline5, 200);
  assert.equal(getCatalogUnitPrice('purified_round5', 'sold'), 180);
  assert.equal(getCatalogUnitPrice('alkaline5', 'sold'), 200);
  assert.equal(getCatalogUnitPrice('purified_round5', 'lent'), 45);
  assert.equal(getCatalogUnitPrice('alkaline5', 'own'), 65);

  // Fixed 4-method AquaBest payment system (strictly Cash, GCash, BPI, BDO — no standalone QR)
  assert.match(orderDataSrc, /Cash on Delivery \(COD\)/);
  assert.match(orderDataSrc, /id:\s*'GCash'/);
  assert.match(orderDataSrc, /id:\s*'BPI'/);
  assert.match(orderDataSrc, /id:\s*'BDO'/);
  assert.doesNotMatch(orderDataSrc, /id:\s*'QR'/);
  assert.doesNotMatch(orderDataSrc, /Bank Transfer|Credit \/ Debit Card/);
});

test('payment config & icon system enforce strictly 4 methods (cash, gcash, bpi, bdo) and safely normalize legacy qr', () => {
  assert.deepEqual([...ALLOWED_PAYMENT_METHOD_IDS], ['cash', 'gcash', 'bpi', 'bdo']);
  assert.deepEqual(FIXED_PAYMENT_METHODS.map((m) => m.id), ['cash', 'gcash', 'bpi', 'bdo']);
  assert.deepEqual(DIGITAL_PAYMENT_METHOD_IDS, ['gcash', 'bpi', 'bdo']);

  // Legacy standalone 'qr' / 'QR Payment' values normalize safely to GCash without crashing
  assert.equal(normalizePaymentMethodKey('qr'), 'gcash');
  assert.equal(normalizePaymentMethodKey('QR'), 'gcash');
  assert.equal(normalizePaymentMethodKey('QR Payment'), 'gcash');
  assert.equal(normalizePaymentMethodKey('BPI QR'), 'bpi');
  assert.equal(normalizePaymentMethodKey('BDO QR'), 'bdo');
  assert.equal(isDigitalPaymentMethod('QR'), true);
  assert.equal(isDigitalPaymentMethod('Cash'), false);

  const iconsSrc = fs.readFileSync(
    path.resolve(SRC_DIR, 'components/PaymentMethodIcons.jsx'),
    'utf8'
  );
  assert.doesNotMatch(iconsSrc, /\bQrPaymentIcon\b/);
});
