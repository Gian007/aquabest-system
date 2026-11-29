import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_PATH = path.resolve(__dirname, '../src/data/demo/aquabest-demo-2026.json');

function createRng(seed) {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

const rng = createRng(20261129);
const pick = arr => arr[Math.floor(rng() * arr.length)];

// Verified AquaBest Milan Residenze (Fairview, Quezon City) catalog
const PRODUCTS = [
  { id: 'purified_round5', name: 'Purified 5-Gallon Refill (Round)', label: 'Purified 5 Gal', shape: 'Round Container', refillPrice: 45, purchasePrice: 180, refillCost: 12, purchaseCost: 95 },
  { id: 'purified_slim5', name: 'Purified 5-Gallon Refill (Slim)', label: 'Purified 5 Gal', shape: 'Slim Container', refillPrice: 45, purchasePrice: 180, refillCost: 12, purchaseCost: 95 },
  { id: 'alkaline5', name: 'Alkaline 5-Gallon Refill', label: 'Alkaline 5 Gal', shape: 'Slim / Round Container', refillPrice: 65, purchasePrice: 200, refillCost: 18, purchaseCost: 105 },
  { id: 'ayala_commercial5', name: 'Ayala Commercial 5-Gallon Refill', label: 'Ayala Commercial 5 Gal', shape: 'Commercial Container', refillPrice: 45, purchasePrice: 180, refillCost: 12, purchaseCost: 95 }
];

const EMPLOYEES = [
  { id: 'emp-owner', name: 'Super Admin', fullName: 'Elena Morales', role: 'Super Admin', contact: '+63 917-000-0101', active: true, pos: true },
  { id: 'emp-manager', name: 'Manager', fullName: 'Marco Villanueva', role: 'Manager', contact: '+63 917-000-0102', active: true, pos: true },
  { id: 'emp-staffa', name: 'Staff A', fullName: 'Carlo Mendoza', role: 'Staff / Operations', contact: '+63 917-000-0103', active: true, pos: true },
  { id: 'emp-staffb', name: 'Staff B', fullName: 'Rina Bautista', role: 'Staff / Operations', contact: '+63 917-000-0104', active: true, pos: true }
];

const CUSTOMERS = [
  { id: 'CUST-001', name: 'Liza Navarro', gallonLabel: 'T9-111', type: 'Condo', contact: '09170001001', address: 'Tower 9 Unit 111, Trees Residences, Fairview, QC' },
  { id: 'CUST-002', name: 'Dante Pascual', gallonLabel: 'T4-508', type: 'Condo', contact: '09170001002', address: 'Tower 4 Unit 508, Trees Residences, Fairview, QC' },
  { id: 'CUST-003', name: 'Ayala Fairview — BDO Branch', gallonLabel: 'Ayala — BDO', type: 'Commercial', contact: '09170001003', address: 'G/F Ayala Fairview Terraces, Quirino Hwy, QC' },
  { id: 'CUST-004', name: 'Grace Soriano', gallonLabel: 'Blk 4 Lot 12 Milan', type: 'Subdivision', contact: '09170001004', address: 'Blk 4 Lot 12, Milan Residenze, Fairview, QC' },
  { id: 'CUST-005', name: 'Ayala Fairview — Mercury Drug', gallonLabel: 'Ayala — Mercury Drug', type: 'Commercial', contact: '09170001005', address: 'LGF Ayala Fairview Terraces, Fairview, QC' },
  { id: 'CUST-006', name: 'Arnel Ocampo', gallonLabel: 'T2-304', type: 'Condo', contact: '09170001006', address: 'Tower 2 Unit 304, Trees Residences, Fairview, QC' },
  { id: 'CUST-007', name: 'Teresita Aquino', gallonLabel: 'Blk 8 Lot 3 Regalado', type: 'Subdivision', contact: '09170001007', address: 'Blk 8 Lot 3, Regalado St, North Fairview, QC' },
  { id: 'CUST-008', name: 'Ayala Fairview — Mabini Clinic', gallonLabel: 'Ayala — Mabini Clinic', type: 'Commercial', contact: '09170001008', address: '2F Ayala Fairview Terraces, Fairview, QC' },
  { id: 'CUST-009', name: 'Ramon Delgado', gallonLabel: 'T7-215', type: 'Condo', contact: '09170001009', address: 'Tower 7 Unit 215, Trees Residences, Fairview, QC' },
  { id: 'CUST-010', name: 'Celine Mercado', gallonLabel: 'Blk 2 Lot 9 Milan', type: 'Subdivision', contact: '09170001010', address: 'Blk 2 Lot 9, Milan Residenze, Fairview, QC' },
  { id: 'CUST-011', name: 'BrightSteps Tutorial Fairview', gallonLabel: 'BrightSteps Center', type: 'Commercial', contact: '09170001011', address: 'Unit 102, Regalado Hive, Fairview, QC' },
  { id: 'CUST-012', name: 'Nestor Salazar', gallonLabel: 'T11-602', type: 'Condo', contact: '09170001012', address: 'Tower 11 Unit 602, Trees Residences, Fairview, QC' },
  { id: 'CUST-013', name: 'Clarissa Lim-Tan', gallonLabel: 'Blk 5 Lot 18 Lagro', type: 'Subdivision', contact: '09170001013', address: 'Blk 5 Lot 18, Greater Lagro, Quezon City' },
  { id: 'CUST-014', name: 'MetroFit Studio Fairview', gallonLabel: 'MetroFit Studio', type: 'Commercial', contact: '09170001014', address: '3F Commonwealth Plaza, Fairview, QC' },
  { id: 'CUST-015', name: 'Walk-in Customer', gallonLabel: 'Walk-in Counter', type: 'Walk-in', contact: 'N/A', address: 'Milan Residenze Station Counter' }
];

const pad2 = n => String(n).padStart(2, '0');
const makeIsoManila = (dateStr, hour, minute) => `${dateStr}T${pad2(hour)}:${pad2(minute)}:00+08:00`;

// Solve 45*a + 65*b = targetAmount exactly (works for every multiple of 5 >= 90 except 95, 100, 105, 115, 120, 125, 140, 145, 150, 160, 165, 170, 185, 190, 205, 210, 230, 250)
function canDecompose(n) {
  if (n < 45 || n % 5 !== 0) return false;
  for (let b = 0; b <= Math.floor(n / 65); b++) {
    if ((n - b * 65) % 45 === 0) return true;
  }
  return false;
}

function buildItemsForAmount(targetAmount, isPurchase = false, isAyala = false) {
  if (isPurchase) {
    if (targetAmount === 180) {
      return [{ sizeId: isAyala ? 'ayala_commercial5' : 'purified_round5', quantity: 1, unitPrice: 180, lineTotal: 180 }];
    }
    if (targetAmount === 200) {
      return [{ sizeId: 'alkaline5', quantity: 1, unitPrice: 200, lineTotal: 200 }];
    }
    if (targetAmount === 360) {
      return [{ sizeId: isAyala ? 'ayala_commercial5' : 'purified_slim5', quantity: 2, unitPrice: 180, lineTotal: 360 }];
    }
  }

  for (let b = 0; b <= Math.floor(targetAmount / 65); b++) {
    const rest = targetAmount - b * 65;
    if (rest >= 0 && rest % 45 === 0) {
      const a = rest / 45;
      const items = [];
      if (a > 0) {
        if (isAyala) {
          items.push({ sizeId: 'ayala_commercial5', quantity: a, unitPrice: 45, lineTotal: a * 45 });
        } else if (a >= 3 && rng() > 0.5) {
          const rQty = Math.ceil(a / 2);
          const sQty = a - rQty;
          items.push({ sizeId: 'purified_round5', quantity: rQty, unitPrice: 45, lineTotal: rQty * 45 });
          items.push({ sizeId: 'purified_slim5', quantity: sQty, unitPrice: 45, lineTotal: sQty * 45 });
        } else {
          items.push({ sizeId: rng() > 0.45 ? 'purified_round5' : 'purified_slim5', quantity: a, unitPrice: 45, lineTotal: a * 45 });
        }
      }
      if (b > 0) {
        items.push({ sizeId: 'alkaline5', quantity: b, unitPrice: 65, lineTotal: b * 65 });
      }
      return items;
    }
  }
  throw new Error(`Cannot decompose ₱${targetAmount} with ₱45/₱65 AquaBest rates`);
}

const VALID_AMOUNTS = [45, 65, 90, 110, 130, 135, 155, 175, 180, 195, 200, 220, 225, 245, 265, 270, 290, 315, 360, 405, 450];
function partitionAmount(total, approxCount, allowPurchases = false) {
  const amounts = [];
  let remaining = total;
  let count = 0;

  while (remaining > 0) {
    const slotsLeft = Math.max(1, approxCount - count);
    if (slotsLeft === 1 && remaining <= 450 && canDecompose(remaining)) {
      amounts.push({ amount: remaining, isPurchase: false });
      remaining = 0;
      break;
    }

    const avg = remaining / slotsLeft;
    if (allowPurchases && count % 16 === 4 && remaining >= 680) {
      const pAmt = rng() > 0.45 ? 180 : 200;
      const left = remaining - pAmt;
      if (left >= 480 || canDecompose(left)) {
        amounts.push({ amount: pAmt, isPurchase: true });
        remaining = left;
        count++;
        continue;
      }
    }

    const candidates = VALID_AMOUNTS.filter(v => {
      const left = remaining - v;
      if (left < 0) return false;
      return left === 0 || left >= 480 || canDecompose(left);
    });

    if (!candidates.length) {
      if (canDecompose(remaining)) {
        amounts.push({ amount: remaining, isPurchase: false });
        remaining = 0;
        break;
      }
      throw new Error(`Unable to partition remaining ₱${remaining} from total ₱${total}`);
    }

    candidates.sort((x, y) => Math.abs(x - avg) - Math.abs(y - avg));
    const chosen = pick(candidates.slice(0, Math.min(4, candidates.length)));
    amounts.push({ amount: chosen, isPurchase: false });
    remaining -= chosen;
    count++;
  }
  return amounts;
}

const orders = [];
const orderItems = [];
const payments = [];
const containerMovements = [];
const trips = [];
const deliveryStops = [];

let orderSeq = 2001;
let paySeq = 1001;
let cmovSeq = 1001;

const MONTHS = [
  { key: '2026-09', days: 30, paidTarget: 28950, unpaidTarget: 2900, paidCount: 138, unpaidCount: 14, cancelledCount: 3, sourceWeights: ['Walk-in', 'Walk-in', 'Messenger', 'Phone', 'Online'], borrowTargetOrders: 10 },
  { key: '2026-10', days: 31, paidTarget: 39900, unpaidTarget: 2700, paidCount: 182, unpaidCount: 12, cancelledCount: 3, sourceWeights: ['Walk-in', 'Messenger', 'Messenger', 'Phone', 'Online', 'Online'], borrowTargetOrders: 12 },
  { key: '2026-11', days: 27, paidTarget: 44650, unpaidTarget: 4250, paidCount: 198, unpaidCount: 18, cancelledCount: 2, sourceWeights: ['Walk-in', 'Messenger', 'Messenger', 'Phone', 'Online', 'Online', 'Walk-in'], borrowTargetOrders: 14 }
];

const HOURS_POOL = [7, 8, 8, 9, 9, 9, 10, 10, 11, 11, 12, 13, 14, 14, 15, 15, 16, 16, 17, 17, 18];
const NOV27_HOURS = [7, 8, 8, 9, 9, 10, 10, 11, 11, 12];
const borrowedRecordPool = [];

function createCompletedOrder({ dateStr, monthKey, amount, isPurchase, paymentStatus, sourceOverride, hourOverride, borrowThis = false, missingTimestamp = false }) {
  const id = `AB-${orderSeq++}`;
  const source = sourceOverride || pick(['Walk-in', 'Messenger', 'Phone', 'Online']);
  const customer = source === 'Walk-in' && rng() > 0.55 ? CUSTOMERS[14] : pick(CUSTOMERS.slice(0, 14));
  const isAyala = customer.gallonLabel.startsWith('Ayala');

  let service;
  let status;
  let assigned;
  if (source === 'Walk-in') {
    // Common-sense Walk-in: instant counter completion, never Pickup Queue
    service = 'Walk-in';
    status = 'Completed';
    assigned = pick(['Staff A', 'Staff B', 'Manager']);
  } else {
    service = pick(['Delivery', 'Delivery', 'Collect & Return (Same Bottles)', 'Drop-off for Later Pickup']);
    status = service === 'Drop-off for Later Pickup' ? 'Completed' : 'Delivered';
    assigned = pick(['Staff A', 'Staff B']);
  }

  const items = buildItemsForAmount(amount, isPurchase, isAyala);
  const ownership = isPurchase ? 'sold' : borrowThis ? 'lent' : 'own';
  const arrangement = isPurchase ? 'purchase' : borrowThis ? 'returnable' : 'refill';

  const isNov27 = dateStr === '2026-11-27';
  const hour = hourOverride !== undefined ? hourOverride : pick(isNov27 ? NOV27_HOURS : HOURS_POOL);
  const minute = isNov27 && hour === 12 ? Math.floor(rng() * 35) : Math.floor(rng() * 55);
  const createdAt = missingTimestamp ? null : makeIsoManila(dateStr, hour, minute);
  const compMinute = Math.min(59, minute + 10);
  const completedAt = missingTimestamp ? null : makeIsoManila(dateStr, hour, compMinute);

  let paymentMethod = 'Cash';
  let reference = '';
  if (paymentStatus === 'Paid') {
    if (source === 'Walk-in') {
      paymentMethod = rng() > 0.25 ? 'Cash' : 'GCash';
    } else {
      const r = rng();
      paymentMethod = r > 0.5 ? 'GCash' : r > 0.15 ? 'Cash' : 'Bank Transfer';
    }
    if (paymentMethod !== 'Cash') {
      reference = `DEMO-${paymentMethod === 'GCash' ? 'GC' : 'BT'}-${monthKey.replace('-', '')}-${orderSeq}`;
    }
  } else {
    paymentMethod = rng() > 0.45 ? 'Cash' : 'GCash';
  }

  const order = {
    id,
    orderNumber: id,
    customerId: customer.id,
    customer: customer.name,
    gallonLabel: customer.gallonLabel,
    source,
    service,
    status,
    paymentStatus,
    paymentMethod,
    method: paymentMethod,
    reference,
    amount,
    deliveryFee: 0,
    totalCents: amount * 100,
    ownership,
    arrangement,
    assigned,
    date: dateStr,
    business_date: dateStr,
    created_at: createdAt,
    createdAt,
    updated_at: completedAt || `${dateStr}T18:00:00+08:00`,
    completed_at: completedAt,
    notes: isPurchase
      ? 'Store-Owned Sold — new gallon + water'
      : borrowThis
        ? 'Store-Owned Lent container issued'
        : missingTimestamp
          ? 'Historical station order (timestamp not recorded)'
          : 'Milan Residenze station order',
    is_demo: true,
    items: items.map(it => ({
      sizeId: it.sizeId,
      quantity: it.quantity,
      unit_price_cents: it.unitPrice * 100,
      line_total_cents: it.lineTotal * 100,
      ownership,
      arrangement
    }))
  };

  orders.push(order);

  items.forEach((it, idx) => {
    orderItems.push({
      id: `ITM-${id}-${idx + 1}`,
      order_id: id,
      product_id: it.sizeId,
      quantity: it.quantity,
      unit_price_cents: it.unitPrice * 100,
      line_total_cents: it.lineTotal * 100,
      ownership,
      arrangement
    });

    if (isPurchase) {
      containerMovements.push({
        id: `CMOV-${cmovSeq++}`,
        customer_id: customer.id,
        customer_name: customer.name,
        order_id: id,
        product_id: it.sizeId,
        quantity: it.quantity,
        movement_type: 'sold',
        related_movement_id: null,
        date: dateStr,
        recorded_at: completedAt || makeIsoManila(dateStr, 10, 0)
      });
    } else if (borrowThis) {
      const movId = `CMOV-${cmovSeq++}`;
      const mov = {
        id: movId,
        customer_id: customer.id,
        customer_name: customer.name,
        order_id: id,
        product_id: it.sizeId,
        quantity: it.quantity,
        movement_type: 'borrowed',
        related_movement_id: null,
        date: dateStr,
        recorded_at: completedAt || makeIsoManila(dateStr, 10, 0)
      };
      containerMovements.push(mov);
      borrowedRecordPool.push(mov);
    }
  });

  if (paymentStatus === 'Paid') {
    payments.push({
      id: `PAY-${paySeq++}`,
      order_id: id,
      customer_id: customer.id,
      customer_name: customer.name,
      method: paymentMethod,
      amount,
      amount_cents: amount * 100,
      status: 'paid',
      reference: reference || null,
      date: dateStr,
      recorded_at: completedAt || makeIsoManila(dateStr, 10, 15),
      verified_at: completedAt || makeIsoManila(dateStr, 10, 20)
    });
  }

  return order;
}

for (const m of MONTHS) {
  const paidParts = partitionAmount(m.paidTarget, m.paidCount, true);
  const unpaidParts = partitionAmount(m.unpaidTarget, m.unpaidCount, false);
  const nov27Reserve = m.key === '2026-11' ? 12 : 0;

  paidParts.forEach((part, idx) => {
    let dayNum;
    let sourceOverride;
    let hourOverride;
    if (m.key === '2026-11' && idx < nov27Reserve) {
      dayNum = 27;
      const presetSources = ['Walk-in', 'Messenger', 'Phone', 'Online'];
      sourceOverride = presetSources[idx % 4];
      hourOverride = [7, 8, 8, 9, 9, 10, 10, 10, 11, 11, 12, 12][idx];
    } else {
      dayNum = ((idx * 7) % m.days) + 1;
      sourceOverride = m.sourceWeights[idx % m.sourceWeights.length];
    }
    const dateStr = `${m.key}-${pad2(dayNum)}`;
    const borrowThis = !part.isPurchase && idx > 0 && idx % Math.max(8, Math.floor(paidParts.length / m.borrowTargetOrders)) === 0 && dayNum <= 24;
    const missingTimestamp = m.key === '2026-09' && dayNum === 2 && idx < 4;
    createCompletedOrder({
      dateStr,
      monthKey: m.key,
      amount: part.amount,
      isPurchase: part.isPurchase,
      paymentStatus: 'Paid',
      sourceOverride,
      hourOverride,
      borrowThis,
      missingTimestamp
    });
  });

  unpaidParts.forEach((part, idx) => {
    const dayNum = m.key === '2026-11' && idx < 2
      ? 27
      : Math.min(m.days, Math.max(1, Math.round(((idx + 1) / (unpaidParts.length + 1)) * m.days)));
    const dateStr = `${m.key}-${pad2(dayNum)}`;
    createCompletedOrder({
      dateStr,
      monthKey: m.key,
      amount: part.amount,
      isPurchase: false,
      paymentStatus: 'Unpaid',
      sourceOverride: pick(['Messenger', 'Phone', 'Online']),
      hourOverride: dayNum === 27 && m.key === '2026-11' ? (idx === 0 ? 9 : 11) : undefined
    });
  });

  for (let c = 0; c < m.cancelledCount; c++) {
    const dayNum = Math.min(m.days, 5 + c * 9);
    const dateStr = `${m.key}-${pad2(dayNum)}`;
    const id = `AB-${orderSeq++}`;
    const cust = pick(CUSTOMERS.slice(0, 14));
    const amt = c % 2 === 0 ? 135 : 180;
    const items = buildItemsForAmount(amt, false);
    orders.push({
      id,
      orderNumber: id,
      customerId: cust.id,
      customer: cust.name,
      gallonLabel: cust.gallonLabel,
      source: pick(['Messenger', 'Online', 'Phone']),
      service: 'Delivery',
      status: 'Cancelled',
      paymentStatus: 'Unpaid',
      paymentMethod: '',
      method: '',
      reference: '',
      amount: amt,
      deliveryFee: 0,
      totalCents: amt * 100,
      ownership: 'own',
      arrangement: 'refill',
      assigned: 'Unassigned',
      date: dateStr,
      business_date: dateStr,
      created_at: makeIsoManila(dateStr, 10 + c, 15),
      createdAt: makeIsoManila(dateStr, 10 + c, 15),
      updated_at: makeIsoManila(dateStr, 11 + c, 0),
      completed_at: null,
      notes: 'Cancelled prior to dispatch',
      is_demo: true,
      items: items.map(it => ({
        sizeId: it.sizeId,
        quantity: it.quantity,
        unit_price_cents: it.unitPrice * 100,
        line_total_cents: it.lineTotal * 100,
        ownership: 'own',
        arrangement: 'refill'
      }))
    });
  }
}

// Active operational orders on 2026-11-27 (Milan Residenze / Trees Residences / Ayala Fairview)
const activeOperationalOrders = [
  { id: 'AB-2991', customer: CUSTOMERS[2], source: 'Online', service: 'Delivery', status: 'Pending Confirmation', paymentStatus: 'Pending Verification', paymentMethod: 'GCash', reference: 'DEMO-GC-PEND-01', amount: 225, assigned: 'Unassigned', hour: 11, minute: 40, notes: 'Ayala commercial order awaiting GCash check' },
  { id: 'AB-2992', customer: CUSTOMERS[0], source: 'Messenger', service: 'Delivery', status: 'Preparing', paymentStatus: 'Unpaid', paymentMethod: 'Cash', reference: '', amount: 180, assigned: 'Staff A', hour: 11, minute: 50, notes: 'Trees Residences Tower 9 Unit 111 refill' },
  { id: 'AB-2993', customer: CUSTOMERS[4], source: 'Phone', service: 'Delivery', status: 'Preparing', paymentStatus: 'Unpaid', paymentMethod: 'Cash', reference: '', amount: 270, assigned: 'Staff B', hour: 12, minute: 5, notes: 'Ayala Mercury Drug commercial refill' },
  { id: 'AB-2994', customer: CUSTOMERS[10], source: 'Online', service: 'Delivery', status: 'Ready', paymentStatus: 'Pending Verification', paymentMethod: 'GCash', reference: 'DEMO-GC-PEND-02', amount: 195, assigned: 'Staff A', hour: 12, minute: 15, notes: 'Alkaline 3x ready for dispatch' },
  { id: 'AB-2995', customer: CUSTOMERS[13], source: 'Messenger', service: 'Delivery', status: 'Out for Delivery', paymentStatus: 'Unpaid', paymentMethod: 'Cash', reference: '', amount: 225, assigned: 'Staff A', hour: 12, minute: 20, notes: 'En route on active trip TRIP-2026-1127-A' },
  { id: 'AB-2996', customer: CUSTOMERS[7], source: 'Phone', service: 'Collect & Return (Same Bottles)', status: 'Out for Delivery', paymentStatus: 'Unpaid', paymentMethod: 'Cash', reference: '', amount: 135, assigned: 'Staff B', hour: 12, minute: 28, notes: 'Collect & return same bottles — Ayala Mabini Clinic' }
];

for (const ao of activeOperationalOrders) {
  const items = buildItemsForAmount(ao.amount, false, ao.customer.gallonLabel.startsWith('Ayala'));
  const ts = makeIsoManila('2026-11-27', ao.hour, ao.minute);
  orders.push({
    id: ao.id,
    orderNumber: ao.id,
    customerId: ao.customer.id,
    customer: ao.customer.name,
    gallonLabel: ao.customer.gallonLabel,
    source: ao.source,
    service: ao.service,
    status: ao.status,
    paymentStatus: ao.paymentStatus,
    paymentMethod: ao.paymentMethod,
    method: ao.paymentMethod,
    reference: ao.reference,
    amount: ao.amount,
    deliveryFee: 0,
    totalCents: ao.amount * 100,
    ownership: 'own',
    arrangement: 'refill',
    assigned: ao.assigned,
    date: '2026-11-27',
    business_date: '2026-11-27',
    created_at: ts,
    createdAt: ts,
    updated_at: ts,
    completed_at: null,
    notes: ao.notes,
    is_demo: true,
    items: items.map(it => ({
      sizeId: it.sizeId,
      quantity: it.quantity,
      unit_price_cents: it.unitPrice * 100,
      line_total_cents: it.lineTotal * 100,
      ownership: 'own',
      arrangement: 'refill'
    }))
  });
}

borrowedRecordPool.forEach((bMov, idx) => {
  if (idx % 5 !== 4) {
    const retDate = bMov.date <= '2026-11-20'
      ? `${bMov.date.slice(0, 8)}${pad2(Math.min(27, Number(bMov.date.slice(8)) + 3))}`
      : '2026-11-27';
    containerMovements.push({
      id: `CMOV-${cmovSeq++}`,
      customer_id: bMov.customer_id,
      customer_name: bMov.customer_name,
      order_id: bMov.order_id,
      product_id: bMov.product_id,
      quantity: bMov.quantity,
      movement_type: 'returned',
      related_movement_id: bMov.id,
      date: retDate,
      recorded_at: makeIsoManila(retDate, 15, 30)
    });
  }
});

// Exact Monthly Expenses (Sep 35,200 | Oct 37,450 | Nov 40,300)
const expenses = [
  { id: 'EXP-202609-01', date: '2026-09-02', category: 'Rent', description: 'Milan Residenze station monthly lease (Sep)', amount: 9500, paymentStatus: 'Paid', paymentMethod: 'Bank Transfer', reference: 'DEMO-BT-0901', active: true },
  { id: 'EXP-202609-02', date: '2026-09-05', category: 'Electricity', description: 'RO purification & alkaline ionizer electric bill', amount: 6400, paymentStatus: 'Paid', paymentMethod: 'GCash', reference: 'DEMO-GC-0905', active: true },
  { id: 'EXP-202609-03', date: '2026-09-08', category: 'Water treatment supplies', description: 'Sediment filters, carbon media, & sanitizing seals', amount: 3150, paymentStatus: 'Paid', paymentMethod: 'Cash', reference: '', active: true },
  { id: 'EXP-202609-04', date: '2026-09-12', category: 'Maintenance', description: 'Emergency RO membrane flush & UV lamp replacement', amount: 2850, paymentStatus: 'Paid', paymentMethod: 'Cash', reference: '', active: true },
  { id: 'EXP-202609-05', date: '2026-09-15', category: 'Wages', description: 'Operations staff mid-month payroll', amount: 5200, paymentStatus: 'Paid', paymentMethod: 'Cash', reference: '', active: true },
  { id: 'EXP-202609-06', date: '2026-09-19', category: 'Fuel', description: 'Fairview delivery tricycle & multicab fuel', amount: 2150, paymentStatus: 'Paid', paymentMethod: 'Cash', reference: '', active: true },
  { id: 'EXP-202609-07', date: '2026-09-24', category: 'Equipment', description: 'Replacement dispenser valves & pressure gauge', amount: 1150, paymentStatus: 'Unpaid', paymentMethod: '', reference: 'INV-SEP-409', active: true },
  { id: 'EXP-202609-08', date: '2026-09-28', category: 'Wages', description: 'Operations staff end-month payroll', amount: 4800, paymentStatus: 'Paid', paymentMethod: 'Cash', reference: '', active: true },
  { id: 'EXP-202609-VOID', date: '2026-09-14', category: 'Other', description: 'Duplicate filter receipt (voided)', amount: 1200, paymentStatus: 'Paid', paymentMethod: 'Cash', reference: 'VOID-0914', active: false },

  { id: 'EXP-202610-01', date: '2026-10-02', category: 'Rent', description: 'Milan Residenze station monthly lease (Oct)', amount: 9500, paymentStatus: 'Paid', paymentMethod: 'Bank Transfer', reference: 'DEMO-BT-1002', active: true },
  { id: 'EXP-202610-02', date: '2026-10-06', category: 'Electricity', description: 'Purification system electric bill (Oct)', amount: 6850, paymentStatus: 'Paid', paymentMethod: 'GCash', reference: 'DEMO-GC-1006', active: true },
  { id: 'EXP-202610-03', date: '2026-10-10', category: 'Water treatment supplies', description: 'Caps, heat-shrink seals, & alkaline cartridges', amount: 3400, paymentStatus: 'Paid', paymentMethod: 'Cash', reference: '', active: true },
  { id: 'EXP-202610-04', date: '2026-10-15', category: 'Wages', description: 'Operations staff mid-month payroll', amount: 5800, paymentStatus: 'Paid', paymentMethod: 'Cash', reference: '', active: true },
  { id: 'EXP-202610-05', date: '2026-10-18', category: 'Delivery and transportation', description: 'Delivery vehicle tire service & crate straps', amount: 1450, paymentStatus: 'Paid', paymentMethod: 'Cash', reference: '', active: true },
  { id: 'EXP-202610-06', date: '2026-10-22', category: 'Fuel', description: 'Trees Residences & Ayala route fuel (Oct)', amount: 2950, paymentStatus: 'Paid', paymentMethod: 'Cash', reference: '', active: true },
  { id: 'EXP-202610-07', date: '2026-10-26', category: 'Maintenance', description: 'Scheduled tank sanitization & pump service', amount: 1700, paymentStatus: 'Unpaid', paymentMethod: '', reference: 'INV-OCT-118', active: true },
  { id: 'EXP-202610-08', date: '2026-10-30', category: 'Wages', description: 'Operations staff end-month payroll', amount: 5800, paymentStatus: 'Paid', paymentMethod: 'Cash', reference: '', active: true },
  { id: 'EXP-202610-VOID', date: '2026-10-19', category: 'Supplies', description: 'Cancelled label print order (voided)', amount: 950, paymentStatus: 'Unpaid', paymentMethod: '', reference: 'VOID-1019', active: false },

  { id: 'EXP-202611-01', date: '2026-11-02', category: 'Rent', description: 'Milan Residenze station monthly lease (Nov)', amount: 9500, paymentStatus: 'Paid', paymentMethod: 'Bank Transfer', reference: 'DEMO-BT-1102', active: true },
  { id: 'EXP-202611-02', date: '2026-11-05', category: 'Electricity', description: 'High-output purification electric bill (Nov)', amount: 7450, paymentStatus: 'Paid', paymentMethod: 'GCash', reference: 'DEMO-GC-1105', active: true },
  { id: 'EXP-202611-03', date: '2026-11-09', category: 'Water treatment supplies', description: 'Bulk caps, seals, & multi-stage filter pack', amount: 4200, paymentStatus: 'Paid', paymentMethod: 'Cash', reference: '', active: true },
  { id: 'EXP-202611-04', date: '2026-11-14', category: 'Fuel', description: 'Fairview & Lagro delivery route fuel (Nov)', amount: 3650, paymentStatus: 'Paid', paymentMethod: 'Cash', reference: '', active: true },
  { id: 'EXP-202611-05', date: '2026-11-15', category: 'Wages', description: 'Operations staff mid-month payroll + incentives', amount: 6400, paymentStatus: 'Paid', paymentMethod: 'Cash', reference: '', active: true },
  { id: 'EXP-202611-06', date: '2026-11-20', category: 'Delivery and transportation', description: 'Multicab oil change & route maintenance', amount: 1900, paymentStatus: 'Paid', paymentMethod: 'Cash', reference: '', active: true },
  { id: 'EXP-202611-07', date: '2026-11-24', category: 'Other', description: 'Quezon City DOH microbiological water lab test', amount: 1100, paymentStatus: 'Unpaid', paymentMethod: '', reference: 'LAB-NOV-24', active: true },
  { id: 'EXP-202611-08', date: '2026-11-27', category: 'Wages', description: 'Operations staff end-month payroll', amount: 6100, paymentStatus: 'Paid', paymentMethod: 'Cash', reference: '', active: true },
  { id: 'EXP-202611-VOID', date: '2026-11-18', category: 'Equipment', description: 'Returned faulty dispenser faucet batch (voided)', amount: 1100, paymentStatus: 'Unpaid', paymentMethod: '', reference: 'VOID-1118', active: false }
];

// Inventory reconciliation for all 4 real products
const openingStock = {
  purified_round5: { id: 'purified_round5', label: 'Purified 5 Gal · Round Container', opening: 84, minimum: 15 },
  purified_slim5: { id: 'purified_slim5', label: 'Purified 5 Gal · Slim Container', opening: 40, minimum: 12 },
  alkaline5: { id: 'alkaline5', label: 'Alkaline 5 Gal · Container', opening: 28, minimum: 20 },
  ayala_commercial5: { id: 'ayala_commercial5', label: 'Ayala Commercial 5 Gal · Container', opening: 46, minimum: 15 }
};

const inventoryMovements = [
  { id: 'MOV-001', productId: 'purified_round5', type: 'IN', quantity: 24, reason: 'Supplier restock — new 5G round containers', orderId: null, automatic: false, date: '2026-09-10', time: '2026-09-10T09:00:00+08:00' },
  { id: 'MOV-002', productId: 'purified_slim5', type: 'IN', quantity: 18, reason: 'Supplier restock — new 5G slim containers', orderId: null, automatic: false, date: '2026-10-04', time: '2026-10-04T09:30:00+08:00' },
  { id: 'MOV-003', productId: 'alkaline5', type: 'OUT', quantity: 4, reason: 'Damaged spout inspection write-off', orderId: null, automatic: false, date: '2026-10-18', time: '2026-10-18T16:15:00+08:00' },
  { id: 'MOV-004', productId: 'ayala_commercial5', type: 'IN', quantity: 16, reason: 'Ayala commercial container reserve restock', orderId: null, automatic: false, date: '2026-11-06', time: '2026-11-06T08:45:00+08:00' }
];

let movSeq = 5;
for (const cm of containerMovements) {
  if (cm.movement_type === 'sold' || cm.movement_type === 'borrowed') {
    inventoryMovements.push({
      id: `MOV-${String(movSeq++).padStart(3, '0')}`,
      productId: cm.product_id,
      type: 'OUT',
      quantity: cm.quantity,
      reason: cm.movement_type === 'borrowed' ? 'Store-owned lent container issued' : 'Store-owned container sold',
      orderId: cm.order_id,
      automatic: true,
      date: cm.date,
      time: cm.recorded_at
    });
  } else if (cm.movement_type === 'returned') {
    inventoryMovements.push({
      id: `MOV-${String(movSeq++).padStart(3, '0')}`,
      productId: cm.product_id,
      type: 'IN',
      quantity: cm.quantity,
      reason: 'Store-owned lent container returned',
      orderId: cm.order_id,
      automatic: false,
      date: cm.date,
      time: cm.recorded_at
    });
  }
}

const currentQty = Object.fromEntries(Object.keys(openingStock).map(k => [k, openingStock[k].opening]));
for (const m of inventoryMovements) {
  currentQty[m.productId] += m.type === 'IN' ? m.quantity : -m.quantity;
}
if (currentQty.alkaline5 < 14) {
  const add = 14 - currentQty.alkaline5;
  inventoryMovements.push({ id: `MOV-${String(movSeq++).padStart(3, '0')}`, productId: 'alkaline5', type: 'IN', quantity: add, reason: 'Scheduled alkaline container replenishment', orderId: null, automatic: false, date: '2026-11-22', time: '2026-11-22T09:10:00+08:00' });
  currentQty.alkaline5 += add;
} else if (currentQty.alkaline5 >= 20) {
  const adj = currentQty.alkaline5 - 16;
  inventoryMovements.push({ id: `MOV-${String(movSeq++).padStart(3, '0')}`, productId: 'alkaline5', type: 'OUT', quantity: adj, reason: 'Commercial demo dispenser allocation', orderId: null, automatic: false, date: '2026-11-23', time: '2026-11-23T14:20:00+08:00' });
  currentQty.alkaline5 -= adj;
}
for (const [k, minSafe] of [['purified_round5', 60], ['purified_slim5', 32], ['ayala_commercial5', 36]]) {
  if (currentQty[k] < minSafe) {
    const add = minSafe - currentQty[k];
    inventoryMovements.push({ id: `MOV-${String(movSeq++).padStart(3, '0')}`, productId: k, type: 'IN', quantity: add, reason: 'Scheduled station container replenishment', orderId: null, automatic: false, date: '2026-11-20', time: '2026-11-20T09:15:00+08:00' });
    currentQty[k] += add;
  }
}

const inventory = Object.values(openingStock).map(item => ({
  id: item.id,
  label: item.label,
  openingQuantity: item.opening,
  quantity: currentQty[item.id],
  minimum: item.minimum
}));

const lentAssets = [
  { id: 'DISP-AYALA-01', assetType: 'Water Dispenser', model: 'Hot & Cold Floor Dispenser', customer: 'Ayala Fairview — BDO Branch', gallonLabel: 'Ayala — BDO', quantity: 2, status: 'With Customer', updatedAt: '2026-11-27', notes: 'Lent commercial dispensers at Ayala Fairview Terraces' },
  { id: 'DISP-AYALA-02', assetType: 'Water Dispenser', model: 'Hot & Cold Countertop Dispenser', customer: 'Ayala Fairview — Mercury Drug', gallonLabel: 'Ayala — Mercury Drug', quantity: 1, status: 'With Customer', updatedAt: '2026-11-26', notes: 'Active commercial account unit' },
  { id: 'DISP-STATION-03', assetType: 'Water Dispenser', model: 'Hot & Cold Floor Dispenser', customer: 'Station Bay', gallonLabel: 'Milan Residenze Station', quantity: 2, status: 'Available', updatedAt: '2026-11-25', notes: 'Sanitized and ready for Ayala lending' },
  { id: 'GAL-LENT-01', assetType: 'Store-Owned Gallon', model: '5-Gallon Round (Lent)', customer: 'Liza Navarro', gallonLabel: 'T9-111', quantity: 4, status: 'With Customer', updatedAt: '2026-11-27', notes: 'Trees Residences repeat condo customer' },
  { id: 'GAL-LENT-02', assetType: 'Store-Owned Gallon', model: '5-Gallon Commercial (Lent)', customer: 'Ayala Fairview — Mabini Clinic', gallonLabel: 'Ayala — Mabini Clinic', quantity: 6, status: 'For Refill', updatedAt: '2026-11-27', notes: 'Returned empties queued for wash & refill' }
];

const supplies = [
  { id: 'sup-caps', name: 'Tamper-Evident Bottle Caps (pack of 100)', quantity: 14, minimum: 10 },
  { id: 'sup-seals', name: 'Heat-Shrink Neck Seals (pack of 200)', quantity: 6, minimum: 8 },
  { id: 'sup-filter', name: '5-Micron Sediment Filter Cartridges', quantity: 9, minimum: 5 }
];

trips.push(
  { id: 'TRIP-2026-1127-A', orderId: 'AB-2995', customer: 'MetroFit Studio Fairview', gallonLabel: 'MetroFit Studio', address: '3F Commonwealth Plaza, Fairview, QC', items: '5 × Purified 5 Gal', status: 'Out for Delivery', paymentStatus: 'Unpaid', amount: 225, driver: 'Staff A', expectedBottles: 5, bottlesLoaded: 5, emptiesCollected: 5, collectedCash: 0, remittance: 'Not collected', paymentMethod: 'Cash', reference: '', date: '2026-11-27', notes: 'Commercial delivery in progress' },
  { id: 'TRIP-2026-1127-B', orderId: 'AB-2996', customer: 'Ayala Fairview — Mabini Clinic', gallonLabel: 'Ayala — Mabini Clinic', address: '2F Ayala Fairview Terraces, QC', items: '3 × Ayala Commercial 5 Gal', status: 'Out for Delivery', paymentStatus: 'Unpaid', amount: 135, driver: 'Staff B', expectedBottles: 3, bottlesLoaded: 3, emptiesCollected: 3, collectedCash: 0, remittance: 'Not collected', paymentMethod: 'Cash', reference: '', date: '2026-11-27', notes: 'Collect & return same bottles' },
  { id: 'TRIP-2026-1126-A', orderId: 'AB-2601', customer: 'Ayala Fairview — Mercury Drug', gallonLabel: 'Ayala — Mercury Drug', address: 'LGF Ayala Fairview Terraces, QC', items: '8 × Ayala Commercial 5 Gal', status: 'Delivered', paymentStatus: 'Collected', amount: 360, driver: 'Staff A', expectedBottles: 8, bottlesLoaded: 8, emptiesCollected: 8, collectedCash: 360, remittance: 'Awaiting Remittance', paymentMethod: 'Cash', reference: '', date: '2026-11-26', notes: 'COD cash collected — awaiting handover' },
  { id: 'TRIP-2026-1125-FAIL', orderId: 'AB-2590', customer: 'Ramon Delgado', gallonLabel: 'T7-215', address: 'Tower 7 Unit 215, Trees Residences, QC', items: '3 × Purified 5 Gal', status: 'Failed Delivery', paymentStatus: 'Unpaid', amount: 135, driver: 'Staff A', expectedBottles: 3, bottlesLoaded: 3, emptiesCollected: 0, collectedCash: 0, remittance: 'Not collected', paymentMethod: 'Cash', reference: '', failureReason: 'Unit occupant unavailable at lobby — rescheduled', date: '2026-11-25', notes: 'Returned full containers to Milan Residenze station' }
);

trips.forEach((t, idx) => {
  deliveryStops.push({
    id: `STOP-${String(idx + 1).padStart(3, '0')}`,
    trip_id: t.id,
    order_id: t.orderId,
    customer_name: t.customer,
    gallon_label: t.gallonLabel,
    address: t.address,
    delivery_status: t.status,
    empties_collected: t.emptiesCollected,
    actual_cash_received_cents: t.collectedCash * 100,
    issue_reason: t.failureReason || null
  });
});

orders.sort((a, b) => (b.created_at || `${b.date}T00:00:00+08:00`).localeCompare(a.created_at || `${a.date}T00:00:00+08:00`) || b.id.localeCompare(a.id));
inventoryMovements.sort((a, b) => b.time.localeCompare(a.time));

const notifications = [
  { id: 'NOTIF-01', severity: 'critical', title: 'Low stock: Alkaline 5-Gallon Container', message: `Only ${currentQty.alkaline5} containers on hand (minimum threshold: 20).`, date: '2026-11-27', read: false },
  { id: 'NOTIF-02', severity: 'warning', title: '2 GCash proofs pending verification', message: 'Check references DEMO-GC-PEND-01 and DEMO-GC-PEND-02 before marking Paid.', date: '2026-11-27', read: false },
  { id: 'NOTIF-03', severity: 'warning', title: 'Driver COD cash awaiting remittance (₱360)', message: 'Staff A collected ₱360 COD from Ayala Mercury Drug.', date: '2026-11-26', read: false }
];

const dataset = {
  metadata: {
    name: 'AquaBest Milan Residenze Three-Month Synthetic Dataset',
    version: '2026.11.29-v2',
    synthetic: true,
    disclaimer: 'Synthetic demonstration records aligned to AquaBest Milan Residenze, Fairview, Quezon City pricing (₱45 Purified, ₱65 Alkaline, ₱45 Ayala Commercial).',
    timezone: 'Asia/Manila',
    coverage: { start: '2026-09-01', end: '2026-11-27' },
    scenarios: {
      '2026-09': { label: 'Loss-Making Month', targetCompletedSales: 31850, targetVerifiedCollected: 28950, targetUnpaidCompleted: 2900, targetExpenses: 35200, targetOperatingResult: -3350 },
      '2026-10': { label: 'Recovery & Stable Operations', targetCompletedSales: 42600, targetVerifiedCollected: 39900, targetUnpaidCompleted: 2700, targetExpenses: 37450, targetOperatingResult: 5150 },
      '2026-11': { label: 'Strong Business Performance (Nov 1–27)', targetCompletedSales: 48900, targetVerifiedCollected: 44650, targetUnpaidCompleted: 4250, targetExpenses: 40300, targetOperatingResult: 8600 }
    }
  },
  demo_as_of: '2026-11-27',
  business: {
    name: 'AquaBest Water Refilling Station — Milan Residenze',
    branch: 'Milan Residenze, Fairview, Quezon City',
    currency: 'PHP',
    timezone: 'Asia/Manila'
  },
  operational_settings: {
    deliveryFee: '0',
    distantSubdivisionFee: '20',
    lowStock: '15',
    hours: '7:00 AM – 7:00 PM (Mon–Sun · Milan Residenze, Fairview, QC)'
  },
  employees: EMPLOYEES,
  customers: CUSTOMERS,
  products: PRODUCTS,
  orders,
  order_items: orderItems,
  payments,
  expenses,
  inventory,
  lent_assets: lentAssets,
  supplies,
  inventory_movements: inventoryMovements,
  container_movements: containerMovements,
  trips,
  delivery_stops: deliveryStops,
  notifications
};

fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
fs.writeFileSync(OUT_PATH, JSON.stringify(dataset, null, 2));

for (const mk of ['2026-09', '2026-10', '2026-11']) {
  const mOrders = orders.filter(o => o.date.startsWith(mk) && ['Completed', 'Delivered'].includes(o.status));
  const compSales = mOrders.reduce((s, o) => s + o.amount, 0);
  const paid = mOrders.filter(o => o.paymentStatus === 'Paid').reduce((s, o) => s + o.amount, 0);
  const unpaid = mOrders.filter(o => o.paymentStatus === 'Unpaid').reduce((s, o) => s + o.amount, 0);
  const exp = expenses.filter(e => e.date.startsWith(mk) && e.active !== false).reduce((s, e) => s + e.amount, 0);
  console.log(`${mk}: completedSales=₱${compSales} | paid=₱${paid} | unpaid=₱${unpaid} | expenses=₱${exp} | opResult=₱${compSales - exp} | count=${mOrders.length}`);
}
console.log('Inventory ending:', inventory.map(i => `${i.id}=${i.quantity}(min ${i.minimum})`).join(', '));
console.log(`Wrote ${OUT_PATH} (${orders.length} orders, ${lentAssets.length} lent assets)`);
