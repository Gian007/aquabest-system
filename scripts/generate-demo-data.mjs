import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_JSON_PATH = path.resolve(__dirname, '../src/data/demo/aquabest-demo-2026.json');
const OUT_SQL_PATH = path.resolve(__dirname, '../backend/schema/supabase-aquabest-seed-1yr.sql');

function createRng(seed) {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

const rng = createRng(20261201);
const pick = (arr) => arr[Math.floor(rng() * arr.length)];
const pad2 = (n) => String(n).padStart(2, '0');
const makeIsoManila = (dateStr, hour, minute) => `${dateStr}T${pad2(hour)}:${pad2(minute)}:00+08:00`;

// Deterministic UUIDv4-formatted IDs for idempotent SQL seeding
function deterministicUuid(namespace, idx) {
  const nsHex = String(namespace).padStart(8, '0').slice(0, 8);
  const idxHex = Number(idx).toString(16).padStart(12, '0');
  return `${nsHex}-ab01-4000-8000-${idxHex}`;
}

// Verified AquaBest Milan Residenze (Fairview, Quezon City) catalog
const PRODUCTS = [
  { id: 'purified_round5', name: 'Purified 5-Gallon Refill (Round)', label: 'Purified 5 Gal', shape: 'Round Container', refillPrice: 45, purchasePrice: 180, refillCost: 12, purchaseCost: 95 },
  { id: 'purified_slim5', name: 'Purified 5-Gallon Refill (Slim)', label: 'Purified 5 Gal', shape: 'Slim Container', refillPrice: 45, purchasePrice: 180, refillCost: 12, purchaseCost: 95 },
  { id: 'alkaline5', name: 'Alkaline 5-Gallon Refill', label: 'Alkaline 5 Gal', shape: 'Slim / Round Container', refillPrice: 65, purchasePrice: 200, refillCost: 18, purchaseCost: 105 },
  { id: 'ayala_commercial5', name: 'Ayala Commercial 5-Gallon Refill', label: 'Ayala Commercial 5 Gal', shape: 'Commercial Container', refillPrice: 45, purchasePrice: 180, refillCost: 12, purchaseCost: 95 }
];

const EMPLOYEES = [
  { id: 'emp-owner', uuid: deterministicUuid('e0000001', 1), code: 'EMP-OWN-001', name: 'Super Admin', fullName: 'Elena Morales', email: 'owner@aquabest-fairview.ph', role: 'Super Admin', dbRole: 'owner', contact: '09170000101', active: true, pos: true },
  { id: 'emp-manager', uuid: deterministicUuid('e0000001', 2), code: 'EMP-MGR-001', name: 'Manager', fullName: 'Marco Villanueva', email: 'manager@aquabest-fairview.ph', role: 'Manager', dbRole: 'manager', contact: '09170000102', active: true, pos: true },
  { id: 'emp-staffa', uuid: deterministicUuid('e0000001', 3), code: 'EMP-STF-001', name: 'Staff A', fullName: 'Carlo Mendoza', email: 'staffa@aquabest-fairview.ph', role: 'Staff / Operations', dbRole: 'staff', contact: '09170000103', active: true, pos: true },
  { id: 'emp-staffb', uuid: deterministicUuid('e0000001', 4), code: 'EMP-STF-002', name: 'Staff B', fullName: 'Rina Bautista', email: 'staffb@aquabest-fairview.ph', role: 'Staff / Operations', dbRole: 'staff', contact: '09170000104', active: true, pos: true }
];

// 72 distinct realistic customers (Milan Residenze, Trees Residences, Ayala Fairview Terraces, North Fairview, Greater Lagro)
const FIRST_NAMES = [
  'Liza', 'Dante', 'Grace', 'Arnel', 'Teresita', 'Ramon', 'Celine', 'Nestor', 'Clarissa', 'Paolo',
  'Maricel', 'Jerome', 'Bianca', 'Kenneth', 'Rowena', 'Dennis', 'Sheryl', 'Gilbert', 'Patricia', 'Alvin',
  'Kristine', 'Ronald', 'Jocelyn', 'Miguel', 'Stephanie', 'Ferdinand', 'Angelica', 'Erwin', 'Vanessa', 'Noel',
  'Lorraine', 'Francis', 'Danica', 'Victor', 'Melinda', 'Joel', 'Camille', 'Hector', 'Abigail', 'Jeffrey',
  'Katrina', 'Renato', 'Mae', 'Allan', 'Rosario', 'Bryan', 'Nadine', 'Leo', 'Hannah', 'Eduardo',
  'Trisha', 'Reynaldo', 'Giselle', 'Marvin', 'Charlene', 'Arturo'
];

const LAST_NAMES = [
  'Navarro', 'Pascual', 'Soriano', 'Ocampo', 'Aquino', 'Delgado', 'Mercado', 'Salazar', 'Lim-Tan', 'Reyes',
  'Santos', 'Garcia', 'Mendoza', 'Bautista', 'Villanueva', 'Castillo', 'Torres', 'Flores', 'Rivera', 'Gomez',
  'Cruz', 'Morales', 'Ramos', 'Alvarez', 'Perez', 'Diaz', 'Romero', 'Suarez', 'Valdez', 'Aguilar',
  'Pineda', 'Serrano', 'Cabrera', 'Domingo', 'Ferrer', 'Galang', 'Hernandez', 'Ignacio', 'Jimenez', 'Lacson',
  'Manalo', 'Nolasco', 'Ortega', 'Padilla', 'Quintos', 'Rosales', 'Santiago', 'Tolentino', 'Uy', 'Velasco',
  'Yap', 'Zamora', 'De Leon', 'Espiritu', 'Francisco', 'Guevarra'
];

const COMMERCIAL_ACCOUNTS = [
  { name: 'Ayala Fairview — BDO Branch', gallonLabel: 'Ayala — BDO', street: 'G/F Ayala Fairview Terraces, Quirino Hwy', barangay: 'Fairview', landmark: 'Main Entrance' },
  { name: 'Ayala Fairview — Mercury Drug', gallonLabel: 'Ayala — Mercury Drug', street: 'LGF Ayala Fairview Terraces', barangay: 'Fairview', landmark: 'Near Supermarket' },
  { name: 'Ayala Fairview — Mabini Clinic', gallonLabel: 'Ayala — Mabini Clinic', street: '2F Ayala Fairview Terraces', barangay: 'Fairview', landmark: 'Wellness Wing' },
  { name: 'Ayala Fairview — BPI Express', gallonLabel: 'Ayala — BPI', street: 'G/F Ayala Fairview Terraces', barangay: 'Fairview', landmark: 'North Wing' },
  { name: 'Ayala Fairview — Chowking', gallonLabel: 'Ayala — Chowking', street: 'LGF Food Court, Ayala Fairview Terraces', barangay: 'Fairview', landmark: 'Central Atrium' },
  { name: 'Ayala Fairview — Dental Care', gallonLabel: 'Ayala — Dental Care', street: '3F Ayala Fairview Terraces', barangay: 'Fairview', landmark: 'Cinema Level' },
  { name: 'Ayala Fairview — Optical Hub', gallonLabel: 'Ayala — Optical Hub', street: '2F Ayala Fairview Terraces', barangay: 'Fairview', landmark: 'South Escalator' },
  { name: 'Ayala Fairview — Bakehouse Cafe', gallonLabel: 'Ayala — Bakehouse', street: 'G/F Garden Wing, Ayala Fairview Terraces', barangay: 'Fairview', landmark: 'Al Fresco Courtyard' },
  { name: 'BrightSteps Tutorial Fairview', gallonLabel: 'BrightSteps Center', street: 'Unit 102, Regalado Hive', barangay: 'Fairview', landmark: 'Near FEU-NRMF' },
  { name: 'MetroFit Studio Fairview', gallonLabel: 'MetroFit Studio', street: '3F Commonwealth Plaza', barangay: 'North Fairview', landmark: 'Beside Pearl Drive' },
  { name: 'Fairview Vet & Pet Clinic', gallonLabel: 'Fairview Vet', street: '48 Regalado Ave', barangay: 'North Fairview', landmark: 'Across Dahlia St' },
  { name: 'St. Jude Diagnostic Center', gallonLabel: 'St. Jude Lab', street: '112 Belfast Ave', barangay: 'Fairview', landmark: 'Near SM Fairview Annex' },
  { name: 'PrimeCut Barbershop Milan', gallonLabel: 'PrimeCut Milan', street: 'G/F Milan Residenze Commercial Strip', barangay: 'Fairview', landmark: 'Gate 1' },
  { name: 'Kape & Tinapay Fairview', gallonLabel: 'Kape & Tinapay', street: 'Unit 5, Trees Commercial Strip', barangay: 'Fairview', landmark: 'Trees Main Gate' },
  { name: 'NorthGate Pharmacy QC', gallonLabel: 'NorthGate Pharma', street: '22 Ascension Rd', barangay: 'Greater Lagro', landmark: 'Lagro Market Corner' },
  { name: 'Regalado Smile Studio', gallonLabel: 'Regalado Smile', street: '2F Dahlia Commercial Bldg', barangay: 'West Fairview', landmark: 'Near Dahlia Crossing' }
];

const CUSTOMERS = [];

// 16 Commercial customers
COMMERCIAL_ACCOUNTS.forEach((acc, i) => {
  const num = i + 1;
  const slug = acc.gallonLabel.toLowerCase().replace(/[^a-z0-9]+/g, '.').replace(/^\.+|\.+$/g, '');
  CUSTOMERS.push({
    id: `CUST-${String(num).padStart(3, '0')}`,
    uuid: deterministicUuid('c0000001', num),
    name: acc.name,
    gallonLabel: acc.gallonLabel,
    type: 'Commercial',
    dbType: 'commercial',
    contact: `0917${String(1000000 + num * 137).slice(-7)}`,
    email: `${slug}@aquabest-client.ph`,
    street: acc.street,
    barangay: acc.barangay,
    city: 'Quezon City',
    landmark: acc.landmark,
    address: `${acc.street}, ${acc.barangay}, Quezon City`
  });
});

// 56 Residential customers (Trees Residences condos + Milan Residenze + North Fairview + Greater Lagro)
for (let i = 0; i < 56; i++) {
  const num = COMMERCIAL_ACCOUNTS.length + i + 1;
  const fullName = `${FIRST_NAMES[i]} ${LAST_NAMES[i]}`;
  const emailSlug = `${FIRST_NAMES[i]}.${LAST_NAMES[i]}`.toLowerCase().replace(/[^a-z0-9]+/g, '.');
  let gallonLabel;
  let street;
  let barangay;
  let landmark;
  let type;

  if (i === 0) {
    gallonLabel = 'T9-111';
    street = 'Tower 9 Unit 111, Trees Residences';
    barangay = 'Fairview';
    landmark = 'Near Milan Residenze Gate';
    type = 'Condo';
  } else if (i < 28) {
    const tower = (i % 12) + 1;
    const floor = (i % 7) + 1;
    const unit = pad2(((i * 3) % 24) + 1);
    gallonLabel = `T${tower}-${floor}${unit}`;
    street = `Tower ${tower} Unit ${floor}${unit}, Trees Residences`;
    barangay = 'Fairview';
    landmark = `Trees Lobby Tower ${tower}`;
    type = 'Condo';
  } else if (i < 44) {
    const blk = ((i - 28) % 8) + 1;
    const lot = ((i * 5) % 18) + 1;
    gallonLabel = `Blk ${blk} Lot ${lot} Milan`;
    street = `Blk ${blk} Lot ${lot}, Milan Residenze`;
    barangay = 'Fairview';
    landmark = `Milan Phase ${blk <= 4 ? 1 : 2}`;
    type = 'Subdivision';
  } else {
    const blk = ((i - 44) % 10) + 1;
    const lot = ((i * 7) % 20) + 1;
    const area = i % 2 === 0 ? 'North Fairview' : 'Greater Lagro';
    gallonLabel = `Blk ${blk} Lot ${lot} ${area === 'North Fairview' ? 'Regalado' : 'Lagro'}`;
    street = `Blk ${blk} Lot ${lot}, ${area === 'North Fairview' ? 'Regalado St' : 'Ascension Ave'}`;
    barangay = area;
    landmark = area === 'North Fairview' ? 'Near Regalado Crossing' : 'Near Lagro Gate';
    type = 'Subdivision';
  }

  CUSTOMERS.push({
    id: `CUST-${String(num).padStart(3, '0')}`,
    uuid: deterministicUuid('c0000001', num),
    name: fullName,
    gallonLabel,
    type,
    dbType: 'residential',
    contact: `0917${String(2000000 + num * 211).slice(-7)}`,
    email: i === 0 ? 'liza.navarro@aquabest.demo' : `${emailSlug}@example.ph`,
    street,
    barangay,
    city: 'Quezon City',
    landmark,
    address: `${street}, ${barangay}, Quezon City`
  });
}

// Dedicated Walk-in Counter customer entry (73rd entry; 72 named customer accounts!)
const WALKIN_CUSTOMER = {
  id: 'CUST-WALKIN',
  uuid: deterministicUuid('c0000001', 999),
  name: 'Walk-in Customer',
  gallonLabel: 'Walk-in Counter',
  type: 'Walk-in',
  dbType: 'walk_in',
  contact: '09170000000',
  email: 'walkin@aquabest-fairview.ph',
  street: 'Milan Residenze Station Counter',
  barangay: 'Fairview',
  city: 'Quezon City',
  landmark: 'AquaBest Main Counter',
  address: 'Milan Residenze Station Counter, Fairview, Quezon City'
};

// Build exact 366-day range: 2025-12-01 through 2026-12-01 (full previous 1 year up to today!)
const START_DATE = '2025-12-01';
const END_DATE = '2026-12-01';

function buildDateRange(startStr, endStr) {
  const dates = [];
  const [sy, sm, sd] = startStr.split('-').map(Number);
  const [ey, em, ed] = endStr.split('-').map(Number);
  const cur = new Date(Date.UTC(sy, sm - 1, sd));
  const end = new Date(Date.UTC(ey, em - 1, ed));
  while (cur <= end) {
    dates.push(`${cur.getUTCFullYear()}-${pad2(cur.getUTCMonth() + 1)}-${pad2(cur.getUTCDate())}`);
    cur.setUTCDate(cur.getUTCDate() + 1);
  }
  return dates;
}

const ALL_DATES = buildDateRange(START_DATE, END_DATE);

// Strictly 4 AquaBest payment methods (NO standalone QR!)
const PAYMENT_METHODS = ['Cash', 'GCash', 'BPI', 'BDO'];
const METHOD_KEY = { Cash: 'cash', GCash: 'gcash', BPI: 'bpi', BDO: 'bdo' };
const REF_PREFIX = { GCash: 'GC', BPI: 'BPI', BDO: 'BDO' };

const HOURS_POOL = [7, 8, 8, 9, 9, 9, 10, 10, 11, 11, 12, 13, 14, 14, 15, 15, 16, 16, 17, 17, 18];
const TODAY_HOURS = [7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 13, 14, 15, 16];

const orders = [];
const orderItems = [];
const payments = [];
const containerMovements = [];
const borrowedRecordPool = [];
const trips = [];
const deliveryStops = [];

let orderSeq = 10001;
let paySeq = 10001;
let cmovSeq = 10001;

function pickPaymentMethod(source, isPaid, dayIdx, slotIdx) {
  // Guarantee rich utilization of all 4 payment methods across all months and days
  if (source === 'Walk-in') {
    const r = (dayIdx * 7 + slotIdx * 3 + Math.floor(rng() * 100)) % 100;
    if (r < 54) return 'Cash';
    if (r < 76) return 'GCash';
    if (r < 88) return 'BPI';
    return 'BDO';
  }
  const r = (dayIdx * 11 + slotIdx * 5 + Math.floor(rng() * 100)) % 100;
  if (!isPaid) {
    if (r < 48) return 'Cash';
    if (r < 70) return 'GCash';
    if (r < 85) return 'BPI';
    return 'BDO';
  }
  if (r < 34) return 'Cash';
  if (r < 64) return 'GCash';
  if (r < 82) return 'BPI';
  return 'BDO';
}

function buildOrderItems(customer, ownership) {
  const isAyala = customer.gallonLabel.startsWith('Ayala');
  const isCommercial = customer.type === 'Commercial';
  const isSold = ownership === 'sold';

  if (isSold) {
    const prodId = isAyala
      ? 'ayala_commercial5'
      : rng() > 0.65
        ? 'alkaline5'
        : rng() > 0.45
          ? 'purified_round5'
          : 'purified_slim5';
    const qty = rng() > 0.72 ? 2 : 1;
    const unitPrice = prodId === 'alkaline5' ? 200 : 180;
    return [{ sizeId: prodId, quantity: qty, unitPrice, lineTotal: qty * unitPrice }];
  }

  const items = [];
  if (isAyala) {
    const qty = 2 + Math.floor(rng() * 7); // 2..8 commercial gallons
    items.push({ sizeId: 'ayala_commercial5', quantity: qty, unitPrice: 45, lineTotal: qty * 45 });
    if (rng() > 0.75) {
      const alkQty = 1 + Math.floor(rng() * 2);
      items.push({ sizeId: 'alkaline5', quantity: alkQty, unitPrice: 65, lineTotal: alkQty * 65 });
    }
    return items;
  }

  const primaryQty = isCommercial ? 3 + Math.floor(rng() * 5) : 1 + Math.floor(rng() * 4);
  const r = rng();
  if (r < 0.38) {
    items.push({ sizeId: 'purified_round5', quantity: primaryQty, unitPrice: 45, lineTotal: primaryQty * 45 });
  } else if (r < 0.68) {
    items.push({ sizeId: 'purified_slim5', quantity: primaryQty, unitPrice: 45, lineTotal: primaryQty * 45 });
  } else if (r < 0.88) {
    const alkQty = Math.max(1, Math.min(4, primaryQty));
    items.push({ sizeId: 'alkaline5', quantity: alkQty, unitPrice: 65, lineTotal: alkQty * 65 });
  } else {
    items.push({ sizeId: 'purified_round5', quantity: Math.max(1, primaryQty - 1), unitPrice: 45, lineTotal: Math.max(1, primaryQty - 1) * 45 });
    items.push({ sizeId: 'alkaline5', quantity: 1 + Math.floor(rng() * 2), unitPrice: 65, lineTotal: (1 + Math.floor(rng() * 2)) * 65 });
    items[1].lineTotal = items[1].quantity * 65;
  }
  return items;
}

// Generate orders for EVERY SINGLE DAY from 2025-12-01 to 2026-12-01 (366 days!)
const SOURCES = ['Walk-in', 'Online', 'Messenger', 'Phone'];

ALL_DATES.forEach((dateStr, dayIdx) => {
  const isToday = dateStr === END_DATE;
  const monthKey = dateStr.slice(0, 7);
  const dayOfWeek = new Date(`${dateStr}T00:00:00Z`).getUTCDay();
  const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

  // Seasonal growth + weekend uptick; today (2026-12-01) has 14 completed orders across all 4 sources & 4 payment methods
  const growthFactor = dayIdx / ALL_DATES.length; // 0 -> 1 over the year
  const ordersTodayCount = isToday
    ? 14
    : Math.max(3, Math.round(3.5 + growthFactor * 1.8 + (isWeekend ? 1.2 : 0) + (rng() - 0.5) * 1.6));

  for (let slot = 0; slot < ordersTodayCount; slot++) {
    const id = `AB-${orderSeq++}`;
    const source = isToday
      ? SOURCES[slot % 4]
      : SOURCES[(dayIdx + slot + (rng() > 0.65 ? 1 : 0)) % 4];

    // Spread evenly across all 72 named customers so every single customer has multi-order history
    const customer =
      source === 'Walk-in' && rng() > 0.55
        ? WALKIN_CUSTOMER
        : CUSTOMERS[(dayIdx * 3 + slot * 7 + Math.floor(rng() * 5)) % CUSTOMERS.length];

    let service;
    let status;
    let assigned;
    if (source === 'Walk-in') {
      service = 'Walk-in';
      status = 'Completed';
      assigned = pick(['Staff A', 'Staff B', 'Manager', 'Station Counter']);
    } else {
      const sRoll = rng();
      service =
        sRoll < 0.58
          ? 'Delivery'
          : sRoll < 0.82
            ? 'Collect & Return (Same Bottles)'
            : 'Drop-off for Later Pickup';
      status = service === 'Drop-off for Later Pickup' ? 'Completed' : 'Delivered';
      assigned = pick(['Staff A', 'Staff B']);
    }

    // Ownership mix: ~84% own refill, ~10% store-owned lent, ~6% store-owned sold
    const ownRoll = rng();
    const ownership = ownRoll < 0.055 ? 'sold' : ownRoll < 0.145 && customer.id !== WALKIN_CUSTOMER.id ? 'lent' : 'own';
    const arrangement = ownership === 'sold' ? 'purchase' : ownership === 'lent' ? 'returnable' : 'refill';

    const items = buildOrderItems(customer, ownership);
    const subtotal = items.reduce((sum, it) => sum + it.lineTotal, 0);
    const deliveryFee =
      service !== 'Walk-in' && service !== 'Drop-off for Later Pickup' && customer.barangay !== 'Fairview' && rng() > 0.5
        ? 20
        : 0;
    const amount = subtotal + deliveryFee;

    const hour = isToday ? TODAY_HOURS[slot % TODAY_HOURS.length] : pick(HOURS_POOL);
    const minute = (dayIdx * 13 + slot * 17) % 55;
    const createdAt = makeIsoManila(dateStr, hour, minute);
    const completedAt = makeIsoManila(dateStr, hour, Math.min(59, minute + 12));

    // ~91% Paid, ~6% Unpaid (more frequent in recent 30 days as live receivables), ~3% Pending Verification for digital recent orders
    const recentBoost = dayIdx >= ALL_DATES.length - 21;
    const payRoll = rng();
    let paymentStatus = 'Paid';
    if (source !== 'Walk-in') {
      if (recentBoost && payRoll < 0.14) paymentStatus = 'Unpaid';
      else if (!recentBoost && payRoll < 0.04) paymentStatus = 'Unpaid';
    }

    const paymentMethod = isToday
      ? PAYMENT_METHODS[slot % 4]
      : pickPaymentMethod(source, paymentStatus === 'Paid', dayIdx, slot);
    const methodKey = METHOD_KEY[paymentMethod];

    let reference = '';
    if (paymentMethod !== 'Cash') {
      reference = `${REF_PREFIX[paymentMethod]}-${monthKey.replace('-', '')}-${orderSeq}`;
    }

    const order = {
      id,
      orderNumber: id,
      customerId: customer.id,
      customerUuid: customer.uuid,
      customer: customer.name,
      gallonLabel: customer.gallonLabel,
      source,
      service,
      status,
      paymentStatus,
      paymentMethod,
      paymentMethodKey: methodKey,
      method: paymentMethod,
      reference,
      amount,
      deliveryFee,
      totalCents: amount * 100,
      ownership,
      arrangement,
      assigned,
      date: dateStr,
      business_date: dateStr,
      created_at: createdAt,
      createdAt,
      updated_at: completedAt,
      completed_at: completedAt,
      notes:
        ownership === 'sold'
          ? 'Store-Owned Sold — new gallon + water'
          : ownership === 'lent'
            ? 'Store-Owned Lent container issued'
            : `${customer.street}, ${customer.barangay}`,
      is_demo: true,
      items: items.map((it) => ({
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

      if (ownership === 'sold') {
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
          recorded_at: completedAt
        });
      } else if (ownership === 'lent') {
        const mov = {
          id: `CMOV-${cmovSeq++}`,
          customer_id: customer.id,
          customer_name: customer.name,
          order_id: id,
          product_id: it.sizeId,
          quantity: it.quantity,
          movement_type: 'borrowed',
          related_movement_id: null,
          date: dateStr,
          recorded_at: completedAt
        };
        containerMovements.push(mov);
        borrowedRecordPool.push(mov);
      }
    });

    payments.push({
      id: `PAY-${paySeq++}`,
      order_id: id,
      customer_id: customer.id,
      customer_name: customer.name,
      method: paymentMethod,
      methodKey,
      amount,
      amount_cents: amount * 100,
      status: paymentStatus,
      reference: reference || '',
      date: dateStr,
      recorded_at: completedAt,
      verified_at: paymentStatus === 'Paid' ? completedAt : null
    });
  }

  // Occasional cancelled order (~1-2 per month) for realistic register reporting
  if (dayIdx % 23 === 7) {
    const id = `AB-${orderSeq++}`;
    const cust = CUSTOMERS[(dayIdx * 5) % CUSTOMERS.length];
    const items = [{ sizeId: 'purified_round5', quantity: 3, unitPrice: 45, lineTotal: 135 }];
    const ts = makeIsoManila(dateStr, 11, 20);
    orders.push({
      id,
      orderNumber: id,
      customerId: cust.id,
      customerUuid: cust.uuid,
      customer: cust.name,
      gallonLabel: cust.gallonLabel,
      source: pick(['Messenger', 'Online', 'Phone']),
      service: 'Delivery',
      status: 'Cancelled',
      paymentStatus: 'Unpaid',
      paymentMethod: 'Cash',
      paymentMethodKey: 'cash',
      method: 'Cash',
      reference: '',
      amount: 135,
      deliveryFee: 0,
      totalCents: 13500,
      ownership: 'own',
      arrangement: 'refill',
      assigned: 'Unassigned',
      date: dateStr,
      business_date: dateStr,
      created_at: ts,
      createdAt: ts,
      updated_at: makeIsoManila(dateStr, 12, 0),
      completed_at: null,
      notes: 'Customer rescheduled prior to dispatch',
      is_demo: true,
      items: items.map((it) => ({
        sizeId: it.sizeId,
        quantity: it.quantity,
        unit_price_cents: it.unitPrice * 100,
        line_total_cents: it.lineTotal * 100,
        ownership: 'own',
        arrangement: 'refill'
      }))
    });
    orderItems.push({
      id: `ITM-${id}-1`,
      order_id: id,
      product_id: 'purified_round5',
      quantity: 3,
      unit_price_cents: 4500,
      line_total_cents: 13500,
      ownership: 'own',
      arrangement: 'refill'
    });
  }
});

// Active live operational orders on TODAY (2026-12-01) covering every queue stage & all 4 payment methods
const activeOperationalOrders = [
  { id: 'AB-LIVE-01', customer: CUSTOMERS[0], source: 'Online', service: 'Delivery', status: 'Pending Confirmation', paymentStatus: 'Pending Verification', paymentMethod: 'GCash', reference: 'GC-202612-LIVE01', items: [{ sizeId: 'ayala_commercial5', quantity: 5, unitPrice: 45, lineTotal: 225 }], assigned: 'Unassigned', hour: 16, minute: 10, notes: 'Ayala BDO commercial order awaiting GCash verification' },
  { id: 'AB-LIVE-02', customer: CUSTOMERS[3], source: 'Online', service: 'Delivery', status: 'Pending Confirmation', paymentStatus: 'Pending Verification', paymentMethod: 'BPI', reference: 'BPI-202612-LIVE02', items: [{ sizeId: 'ayala_commercial5', quantity: 4, unitPrice: 45, lineTotal: 180 }], assigned: 'Unassigned', hour: 16, minute: 20, notes: 'Ayala BPI branch refill — verify BPI transfer reference' },
  { id: 'AB-LIVE-03', customer: CUSTOMERS[16], source: 'Messenger', service: 'Collect & Return (Same Bottles)', status: 'Confirmed', paymentStatus: 'Unpaid', paymentMethod: 'Cash', reference: '', items: [{ sizeId: 'purified_round5', quantity: 3, unitPrice: 45, lineTotal: 135 }], assigned: 'Unassigned', hour: 16, minute: 30, notes: 'Tower 9 Unit 111 Trees Residences — collect same labeled gallons' },
  { id: 'AB-LIVE-04', customer: CUSTOMERS[1], source: 'Phone', service: 'Delivery', status: 'Preparing', paymentStatus: 'Pending Verification', paymentMethod: 'BDO', reference: 'BDO-202612-LIVE04', items: [{ sizeId: 'ayala_commercial5', quantity: 6, unitPrice: 45, lineTotal: 270 }], assigned: 'Staff A', hour: 16, minute: 40, notes: 'Ayala Mercury Drug afternoon refill — BDO ref submitted' },
  { id: 'AB-LIVE-05', customer: CUSTOMERS[19], source: 'Online', service: 'Delivery', status: 'Preparing', paymentStatus: 'Unpaid', paymentMethod: 'Cash', reference: '', items: [{ sizeId: 'alkaline5', quantity: 3, unitPrice: 65, lineTotal: 195 }], assigned: 'Staff B', hour: 16, minute: 50, notes: 'Alkaline 3x in refill station' },
  { id: 'AB-LIVE-06', customer: CUSTOMERS[8], source: 'Online', service: 'Delivery', status: 'Ready', paymentStatus: 'Paid', paymentMethod: 'GCash', reference: 'GC-202612-LIVE06', items: [{ sizeId: 'purified_slim5', quantity: 4, unitPrice: 45, lineTotal: 180 }], assigned: 'Staff A', hour: 17, minute: 5, notes: 'BrightSteps Center — paid via GCash, ready for dispatch' },
  { id: 'AB-LIVE-07', customer: CUSTOMERS[9], source: 'Messenger', service: 'Delivery', status: 'Out for Delivery', paymentStatus: 'Unpaid', paymentMethod: 'Cash', reference: '', items: [{ sizeId: 'purified_round5', quantity: 5, unitPrice: 45, lineTotal: 225 }], assigned: 'Staff A', hour: 17, minute: 15, notes: 'En route on active trip TRIP-2026-1201-A' },
  { id: 'AB-LIVE-08', customer: CUSTOMERS[2], source: 'Phone', service: 'Collect & Return (Same Bottles)', status: 'Out for Delivery', paymentStatus: 'Unpaid', paymentMethod: 'Cash', reference: '', items: [{ sizeId: 'ayala_commercial5', quantity: 4, unitPrice: 45, lineTotal: 180 }], assigned: 'Staff B', hour: 17, minute: 25, notes: 'En route on active trip TRIP-2026-1201-B' }
];

for (const ao of activeOperationalOrders) {
  const ts = makeIsoManila(END_DATE, ao.hour, ao.minute);
  const amount = ao.items.reduce((s, it) => s + it.lineTotal, 0);
  const methodKey = METHOD_KEY[ao.paymentMethod];
  orders.push({
    id: ao.id,
    orderNumber: ao.id,
    customerId: ao.customer.id,
    customerUuid: ao.customer.uuid,
    customer: ao.customer.name,
    gallonLabel: ao.customer.gallonLabel,
    source: ao.source,
    service: ao.service,
    status: ao.status,
    paymentStatus: ao.paymentStatus,
    paymentMethod: ao.paymentMethod,
    paymentMethodKey: methodKey,
    method: ao.paymentMethod,
    reference: ao.reference,
    amount,
    deliveryFee: 0,
    totalCents: amount * 100,
    ownership: 'own',
    arrangement: 'refill',
    assigned: ao.assigned,
    date: END_DATE,
    business_date: END_DATE,
    created_at: ts,
    createdAt: ts,
    updated_at: ts,
    completed_at: null,
    notes: ao.notes,
    is_demo: true,
    items: ao.items.map((it) => ({
      sizeId: it.sizeId,
      quantity: it.quantity,
      unit_price_cents: it.unitPrice * 100,
      line_total_cents: it.lineTotal * 100,
      ownership: 'own',
      arrangement: 'refill'
    }))
  });
  ao.items.forEach((it, idx) => {
    orderItems.push({
      id: `ITM-${ao.id}-${idx + 1}`,
      order_id: ao.id,
      product_id: it.sizeId,
      quantity: it.quantity,
      unit_price_cents: it.unitPrice * 100,
      line_total_cents: it.lineTotal * 100,
      ownership: 'own',
      arrangement: 'refill'
    });
  });
  payments.push({
    id: `PAY-${paySeq++}`,
    order_id: ao.id,
    customer_id: ao.customer.id,
    customer_name: ao.customer.name,
    method: ao.paymentMethod,
    methodKey,
    amount,
    amount_cents: amount * 100,
    status: ao.paymentStatus,
    reference: ao.reference || '',
    date: END_DATE,
    recorded_at: ts,
    verified_at: ao.paymentStatus === 'Paid' ? ts : null
  });
}

// Reconcile borrowed container returns (~85% returned within 3-10 days, ~15% still actively lent out)
borrowedRecordPool.forEach((bMov, idx) => {
  if (idx % 7 !== 6 && bMov.date < '2026-11-24') {
    const [y, m, d] = bMov.date.split('-').map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d + 4 + (idx % 5)));
    const retDate = `${dt.getUTCFullYear()}-${pad2(dt.getUTCMonth() + 1)}-${pad2(dt.getUTCDate())}`;
    const safeRetDate = retDate > END_DATE ? END_DATE : retDate;
    containerMovements.push({
      id: `CMOV-${cmovSeq++}`,
      customer_id: bMov.customer_id,
      customer_name: bMov.customer_name,
      order_id: bMov.order_id,
      product_id: bMov.product_id,
      quantity: bMov.quantity,
      movement_type: 'returned',
      related_movement_id: bMov.id,
      date: safeRetDate,
      recorded_at: makeIsoManila(safeRetDate, 15, 30)
    });
  }
});

// 13 Calendar Months of Realistic Operating Expenses (2025-12 through 2026-12) using ALL 4 payment methods
const EXPENSE_MONTHS = [
  '2025-12', '2026-01', '2026-02', '2026-03', '2026-04', '2026-05',
  '2026-06', '2026-07', '2026-08', '2026-09', '2026-10', '2026-11', '2026-12'
];

const expenses = [];
EXPENSE_MONTHS.forEach((mk, mIdx) => {
  const ym = mk.replace('-', '');
  const isPartialCurrent = mk === '2026-12';
  const rentMethod = mIdx % 2 === 0 ? 'BPI' : 'BDO';
  const rentRef = `${rentMethod}-RENT-${ym}`;

  expenses.push({
    id: `EXP-${ym}-01`,
    date: `${mk}-01`,
    category: 'Rent',
    description: `Milan Residenze station monthly lease (${mk})`,
    amount: 9500,
    paymentStatus: 'Paid',
    paymentMethod: rentMethod,
    paymentMethodKey: METHOD_KEY[rentMethod],
    reference: rentRef,
    receiptReference: rentRef,
    vendor: 'Milan Residenze Property Mgmt',
    active: true
  });

  if (isPartialCurrent) {
    expenses.push({
      id: `EXP-${ym}-02`,
      date: END_DATE,
      category: 'Fuel',
      description: 'Fairview & Ayala route delivery fuel refill (Dec 1)',
      amount: 850,
      paymentStatus: 'Paid',
      paymentMethod: 'Cash',
      paymentMethodKey: 'cash',
      reference: 'OR-20261201-FUEL',
      receiptReference: 'OR-20261201-FUEL',
      vendor: 'Petron Regalado Fairview',
      active: true
    });
    return;
  }

  const elecAmt = 6200 + (mIdx % 5) * 350;
  expenses.push(
    {
      id: `EXP-${ym}-02`,
      date: `${mk}-05`,
      category: 'Electricity',
      description: `RO purification & alkaline ionizer electric bill (${mk})`,
      amount: elecAmt,
      paymentStatus: 'Paid',
      paymentMethod: 'GCash',
      paymentMethodKey: 'gcash',
      reference: `GC-MERALCO-${ym}`,
      receiptReference: `GC-MERALCO-${ym}`,
      vendor: 'Meralco QC',
      active: true
    },
    {
      id: `EXP-${ym}-03`,
      date: `${mk}-09`,
      category: 'Water treatment supplies',
      description: 'Caps, heat-shrink neck seals, sediment & carbon filters',
      amount: 3100 + (mIdx % 4) * 300,
      paymentStatus: 'Paid',
      paymentMethod: mIdx % 2 === 0 ? 'BDO' : 'BPI',
      paymentMethodKey: mIdx % 2 === 0 ? 'bdo' : 'bpi',
      reference: `${mIdx % 2 === 0 ? 'BDO' : 'BPI'}-SUP-${ym}`,
      receiptReference: `${mIdx % 2 === 0 ? 'BDO' : 'BPI'}-SUP-${ym}`,
      vendor: 'AquaPure Filter Supply QC',
      active: true
    },
    {
      id: `EXP-${ym}-04`,
      date: `${mk}-15`,
      category: 'Wages',
      description: `Operations staff mid-month payroll (${mk})`,
      amount: 5500 + Math.min(900, mIdx * 75),
      paymentStatus: 'Paid',
      paymentMethod: 'Cash',
      paymentMethodKey: 'cash',
      reference: '',
      receiptReference: '',
      vendor: 'Station Payroll',
      active: true
    },
    {
      id: `EXP-${ym}-05`,
      date: `${mk}-19`,
      category: 'Fuel',
      description: `Fairview, Trees & Ayala delivery route fuel (${mk})`,
      amount: 2450 + (mIdx % 4) * 250,
      paymentStatus: 'Paid',
      paymentMethod: 'Cash',
      paymentMethodKey: 'cash',
      reference: '',
      receiptReference: '',
      vendor: 'Petron Regalado Fairview',
      active: true
    },
    {
      id: `EXP-${ym}-06`,
      date: `${mk}-24`,
      category: mIdx % 3 === 0 ? 'Maintenance' : mIdx % 3 === 1 ? 'Delivery and transportation' : 'Other',
      description:
        mIdx % 3 === 0
          ? 'RO membrane flush, UV lamp & tank sanitization'
          : mIdx % 3 === 1
            ? 'Delivery multicab service & crate straps'
            : 'Quezon City DOH microbiological water lab test',
      amount: 1400 + (mIdx % 3) * 450,
      paymentStatus: mIdx >= 10 ? 'Unpaid' : 'Paid',
      paymentMethod: mIdx >= 10 ? 'Cash' : 'GCash',
      paymentMethodKey: mIdx >= 10 ? 'cash' : 'gcash',
      reference: `INV-${ym}-24`,
      receiptReference: `INV-${ym}-24`,
      vendor: 'Fairview Technical Services',
      active: true
    },
    {
      id: `EXP-${ym}-07`,
      date: `${mk}-28`,
      category: 'Wages',
      description: `Operations staff end-month payroll (${mk})`,
      amount: 5500 + Math.min(900, mIdx * 75),
      paymentStatus: 'Paid',
      paymentMethod: mIdx % 3 === 0 ? 'BDO' : 'Cash',
      paymentMethodKey: mIdx % 3 === 0 ? 'bdo' : 'cash',
      reference: mIdx % 3 === 0 ? `BDO-PAY-${ym}` : '',
      receiptReference: mIdx % 3 === 0 ? `BDO-PAY-${ym}` : '',
      vendor: 'Station Payroll',
      active: true
    }
  );

  // Add one voided record per quarter for audit realism
  if (mIdx % 3 === 0) {
    expenses.push({
      id: `EXP-${ym}-VOID`,
      date: `${mk}-14`,
      category: 'Supplies',
      description: `Duplicate supplier receipt (voided ${mk})`,
      amount: 950,
      paymentStatus: 'Paid',
      paymentMethod: 'Cash',
      paymentMethodKey: 'cash',
      reference: `VOID-${ym}`,
      receiptReference: `VOID-${ym}`,
      vendor: 'AquaPure Filter Supply QC',
      active: false
    });
  }
});

// Inventory reconciliation across the full 1-year period
const openingStock = {
  purified_round5: { id: 'purified_round5', label: 'Purified 5 Gal · Round Container', opening: 90, minimum: 15 },
  purified_slim5: { id: 'purified_slim5', label: 'Purified 5 Gal · Slim Container', opening: 55, minimum: 12 },
  alkaline5: { id: 'alkaline5', label: 'Alkaline 5 Gal · Container', opening: 36, minimum: 20 },
  ayala_commercial5: { id: 'ayala_commercial5', label: 'Ayala Commercial 5 Gal · Container', opening: 60, minimum: 15 }
};

const inventoryMovements = [
  { id: 'MOV-0001', productId: 'purified_round5', type: 'IN', quantity: 40, reason: 'Quarterly supplier restock — 5G round containers', orderId: null, automatic: false, date: '2026-02-10', time: '2026-02-10T09:00:00+08:00' },
  { id: 'MOV-0002', productId: 'purified_slim5', type: 'IN', quantity: 30, reason: 'Quarterly supplier restock — 5G slim containers', orderId: null, automatic: false, date: '2026-05-08', time: '2026-05-08T09:30:00+08:00' },
  { id: 'MOV-0003', productId: 'alkaline5', type: 'IN', quantity: 24, reason: 'Alkaline 5G container restock', orderId: null, automatic: false, date: '2026-08-12', time: '2026-08-12T10:00:00+08:00' },
  { id: 'MOV-0004', productId: 'ayala_commercial5', type: 'IN', quantity: 36, reason: 'Ayala commercial container reserve restock', orderId: null, automatic: false, date: '2026-10-05', time: '2026-10-05T08:45:00+08:00' }
];

let movSeq = 5;
for (const cm of containerMovements) {
  if (cm.movement_type === 'sold' || cm.movement_type === 'borrowed') {
    inventoryMovements.push({
      id: `MOV-${String(movSeq++).padStart(4, '0')}`,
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
      id: `MOV-${String(movSeq++).padStart(4, '0')}`,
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

const currentQty = Object.fromEntries(Object.keys(openingStock).map((k) => [k, openingStock[k].opening]));
for (const m of inventoryMovements) {
  currentQty[m.productId] += m.type === 'IN' ? m.quantity : -m.quantity;
}

// Replenish so purified/slim/ayala stay healthy and alkaline sits cleanly at low-stock alert (16 < min 20)
for (const [k, target] of [['purified_round5', 74], ['purified_slim5', 42], ['ayala_commercial5', 48]]) {
  if (currentQty[k] < target) {
    const add = target - currentQty[k];
    inventoryMovements.push({
      id: `MOV-${String(movSeq++).padStart(4, '0')}`,
      productId: k,
      type: 'IN',
      quantity: add,
      reason: 'Scheduled station container replenishment',
      orderId: null,
      automatic: false,
      date: '2026-11-25',
      time: '2026-11-25T09:15:00+08:00'
    });
    currentQty[k] += add;
  }
}
if (currentQty.alkaline5 < 16) {
  const add = 16 - currentQty.alkaline5;
  inventoryMovements.push({
    id: `MOV-${String(movSeq++).padStart(4, '0')}`,
    productId: 'alkaline5',
    type: 'IN',
    quantity: add,
    reason: 'Scheduled alkaline container replenishment',
    orderId: null,
    automatic: false,
    date: '2026-11-26',
    time: '2026-11-26T09:10:00+08:00'
  });
  currentQty.alkaline5 += add;
} else if (currentQty.alkaline5 >= 20) {
  const adj = currentQty.alkaline5 - 16;
  inventoryMovements.push({
    id: `MOV-${String(movSeq++).padStart(4, '0')}`,
    productId: 'alkaline5',
    type: 'OUT',
    quantity: adj,
    reason: 'Commercial dispenser reserve allocation',
    orderId: null,
    automatic: false,
    date: '2026-11-27',
    time: '2026-11-27T14:20:00+08:00'
  });
  currentQty.alkaline5 -= adj;
}

const inventory = Object.values(openingStock).map((item) => ({
  id: item.id,
  label: item.label,
  openingQuantity: item.opening,
  quantity: currentQty[item.id],
  minimum: item.minimum
}));

const lentAssets = [
  { id: 'DISP-AYALA-01', assetType: 'Water Dispenser', model: 'Hot & Cold Floor Dispenser', customerUuid: CUSTOMERS[0].uuid, customer: CUSTOMERS[0].name, gallonLabel: CUSTOMERS[0].gallonLabel, quantity: 2, status: 'With Customer', updatedAt: END_DATE, notes: 'Lent commercial dispensers at Ayala Fairview Terraces' },
  { id: 'DISP-AYALA-02', assetType: 'Water Dispenser', model: 'Hot & Cold Countertop Dispenser', customerUuid: CUSTOMERS[1].uuid, customer: CUSTOMERS[1].name, gallonLabel: CUSTOMERS[1].gallonLabel, quantity: 1, status: 'With Customer', updatedAt: '2026-11-30', notes: 'Active commercial account unit' },
  { id: 'DISP-AYALA-03', assetType: 'Water Dispenser', model: 'Hot & Cold Floor Dispenser', customerUuid: CUSTOMERS[3].uuid, customer: CUSTOMERS[3].name, gallonLabel: CUSTOMERS[3].gallonLabel, quantity: 2, status: 'With Customer', updatedAt: '2026-11-29', notes: 'Ayala BPI pantry units' },
  { id: 'DISP-STATION-04', assetType: 'Water Dispenser', model: 'Hot & Cold Floor Dispenser', customerUuid: null, customer: 'Station Bay', gallonLabel: 'Milan Residenze Station', quantity: 2, status: 'Available', updatedAt: '2026-11-28', notes: 'Sanitized and ready for commercial lending' },
  { id: 'GAL-LENT-01', assetType: 'Store-Owned Gallon', model: '5-Gallon Round (Lent)', customerUuid: CUSTOMERS[16].uuid, customer: CUSTOMERS[16].name, gallonLabel: CUSTOMERS[16].gallonLabel, quantity: 4, status: 'With Customer', updatedAt: END_DATE, notes: 'Trees Residences repeat condo customer' },
  { id: 'GAL-LENT-02', assetType: 'Store-Owned Gallon', model: '5-Gallon Commercial (Lent)', customerUuid: CUSTOMERS[2].uuid, customer: CUSTOMERS[2].name, gallonLabel: CUSTOMERS[2].gallonLabel, quantity: 6, status: 'For Refill', updatedAt: END_DATE, notes: 'Returned empties queued for wash & refill' },
  { id: 'GAL-LENT-03', assetType: 'Store-Owned Gallon', model: '5-Gallon Slim (Lent)', customerUuid: CUSTOMERS[8].uuid, customer: CUSTOMERS[8].name, gallonLabel: CUSTOMERS[8].gallonLabel, quantity: 5, status: 'With Customer', updatedAt: '2026-11-30', notes: 'BrightSteps Center weekly returnable batch' },
  { id: 'GAL-LENT-04', assetType: 'Store-Owned Gallon', model: '5-Gallon Commercial (Lent)', customerUuid: CUSTOMERS[4].uuid, customer: CUSTOMERS[4].name, gallonLabel: CUSTOMERS[4].gallonLabel, quantity: 8, status: 'With Customer', updatedAt: '2026-11-29', notes: 'Ayala Chowking kitchen reserve gallons' }
];

const supplies = [
  { id: 'sup-caps', name: 'Tamper-Evident Bottle Caps (pack of 100)', quantity: 14, minimum: 10 },
  { id: 'sup-seals', name: 'Heat-Shrink Neck Seals (pack of 200)', quantity: 6, minimum: 8 },
  { id: 'sup-filter', name: '5-Micron Sediment Filter Cartridges', quantity: 9, minimum: 5 }
];

trips.push(
  { id: 'TRIP-2026-1201-A', orderId: 'AB-LIVE-07', customer: CUSTOMERS[9].name, gallonLabel: CUSTOMERS[9].gallonLabel, address: CUSTOMERS[9].address, items: '5 × Purified 5 Gal', status: 'Out for Delivery', dbStatus: 'Out for Delivery', paymentStatus: 'Unpaid', amount: 225, driver: 'Staff A', expectedBottles: 5, bottlesLoaded: 5, emptiesCollected: 5, collectedCash: 0, remittance: 'Pending', paymentMethod: 'Cash', reference: '', date: END_DATE, notes: 'Commercial delivery in progress' },
  { id: 'TRIP-2026-1201-B', orderId: 'AB-LIVE-08', customer: CUSTOMERS[2].name, gallonLabel: CUSTOMERS[2].gallonLabel, address: CUSTOMERS[2].address, items: '4 × Ayala Commercial 5 Gal', status: 'Out for Delivery', dbStatus: 'Out for Delivery', paymentStatus: 'Unpaid', amount: 180, driver: 'Staff B', expectedBottles: 4, bottlesLoaded: 4, emptiesCollected: 4, collectedCash: 0, remittance: 'Pending', paymentMethod: 'Cash', reference: '', date: END_DATE, notes: 'Collect & return same bottles' },
  { id: 'TRIP-2026-1130-A', orderId: orders[10].id, customer: CUSTOMERS[1].name, gallonLabel: CUSTOMERS[1].gallonLabel, address: CUSTOMERS[1].address, items: '8 × Ayala Commercial 5 Gal', status: 'Delivered', dbStatus: 'Completed', paymentStatus: 'Collected', amount: 360, driver: 'Staff A', expectedBottles: 8, bottlesLoaded: 8, emptiesCollected: 8, collectedCash: 360, remittance: 'Awaiting Remittance', dbRemittance: 'Pending', paymentMethod: 'Cash', reference: '', date: '2026-11-30', notes: 'COD cash collected — awaiting handover' }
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
  { id: 'NOTIF-01', severity: 'critical', title: 'Low stock: Alkaline 5-Gallon Container', message: `Only ${currentQty.alkaline5} containers on hand (minimum threshold: 20).`, date: END_DATE, read: false },
  { id: 'NOTIF-02', severity: 'warning', title: '3 digital payments pending verification', message: 'Check submitted GCash, BPI, and BDO references before marking Paid.', date: END_DATE, read: false },
  { id: 'NOTIF-03', severity: 'warning', title: 'Driver COD cash awaiting remittance (₱360)', message: 'Staff A collected ₱360 COD from Ayala Mercury Drug.', date: '2026-11-30', read: false }
];

const dataset = {
  metadata: {
    name: 'AquaBest Milan Residenze 1-Year Synchronized Dataset',
    version: '2026.12.01-1yr-v3',
    synthetic: true,
    disclaimer: 'Synchronized 1-year station dataset (Dec 2025 – Dec 2026) aligned to AquaBest Milan Residenze pricing (₱45 Purified, ₱65 Alkaline, ₱45 Ayala Commercial) across 72 customers and all 4 payment methods (Cash, GCash, BPI, BDO).',
    timezone: 'Asia/Manila',
    coverage: { start: START_DATE, end: END_DATE, days: ALL_DATES.length },
    customerCount: CUSTOMERS.length
  },
  demo_as_of: END_DATE,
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
  employees: EMPLOYEES.map(({ uuid: _u, code: _c, dbRole: _r, ...rest }) => rest),
  customers: [...CUSTOMERS, WALKIN_CUSTOMER].map(({ uuid: _u, dbType: _dt, ...rest }) => rest),
  products: PRODUCTS,
  orders: orders.map(({ customerUuid: _cu, orderNumber: _on, business_date: _bd, createdAt: _ca, method: _m, is_demo: _d, ...rest }) => rest),
  expenses,
  inventory,
  lent_assets: lentAssets.map(({ customerUuid: _cu, ...rest }) => rest),
  supplies,
  inventory_movements: inventoryMovements,
  container_movements: containerMovements,
  trips: trips.map(({ dbStatus: _ds, dbRemittance: _dr, ...rest }) => rest),
  notifications
};

fs.mkdirSync(path.dirname(OUT_JSON_PATH), { recursive: true });
fs.writeFileSync(OUT_JSON_PATH, JSON.stringify(dataset));

// ============================================================================
// ALSO GENERATE MATCHING IDEMPOTENT SUPABASE 1-YEAR SQL SEED SCRIPT
// ============================================================================
const sqlStr = (v) => (v === null || v === undefined ? 'NULL' : `'${String(v).replace(/'/g, "''")}'`);
const sqlBool = (v) => (v ? 'TRUE' : 'FALSE');
const sqlNum = (v) => (v === null || v === undefined ? 'NULL' : Number(v));

function buildMultiInsert(table, cols, rows, conflictClause, chunkSize = 120) {
  const chunks = [];
  for (let i = 0; i < rows.length; i += chunkSize) {
    const slice = rows.slice(i, i + chunkSize);
    const valuesSql = slice.map((r) => `  (${r.join(', ')})`).join(',\n');
    chunks.push(`INSERT INTO ${table} (${cols.join(', ')})\nVALUES\n${valuesSql}\n${conflictClause};\n`);
  }
  return chunks.join('\n');
}

const sqlParts = [
  `-- ============================================================================`,
  `-- AquaBest 1-Year Synchronized Historical + Today Seed Script (Supabase SQL)`,
  `-- Coverage: ${START_DATE} to ${END_DATE} (${ALL_DATES.length} consecutive days)`,
  `-- Customers: ${CUSTOMERS.length} named accounts (+ Walk-in Counter)`,
  `-- Orders: ${orders.length} | Payments: ${payments.length} | Expenses: ${expenses.length}`,
  `-- Payment Methods: strictly 'cash', 'gcash', 'bpi', 'bdo' (NO standalone 'qr')`,
  `--`,
  `-- HOW TO RUN:`,
  `--   1. Run backend/schema/supabase-aquabest-setup.sql first.`,
  `--   2. Paste this entire file into Supabase SQL Editor and click "Run".`,
  `--   3. Safe to re-run (100% idempotent via ON CONFLICT DO NOTHING).`,
  `--   4. All seeded rows remain fully editable/updatable in the apps.`,
  `-- ============================================================================\n`,
  `BEGIN;\n`
];

// Employees
sqlParts.push(
  buildMultiInsert(
    'public.employees',
    ['id', 'employee_code', 'full_name', 'email', 'phone', 'role', 'status'],
    EMPLOYEES.map((e) => [sqlStr(e.uuid), sqlStr(e.code), sqlStr(e.fullName), sqlStr(e.email), sqlStr(e.contact), sqlStr(e.dbRole), sqlStr('active')]),
    'ON CONFLICT DO NOTHING'
  )
);

// Customers
const allCustomersSql = [...CUSTOMERS, WALKIN_CUSTOMER];
sqlParts.push(
  buildMultiInsert(
    'public.customers',
    ['id', 'full_name', 'phone', 'email', 'email_verified', 'gallon_label', 'customer_type', 'active'],
    allCustomersSql.map((c) => [
      sqlStr(c.uuid),
      sqlStr(c.name),
      sqlStr(c.contact),
      sqlStr(c.email),
      sqlBool(true),
      sqlStr(c.gallonLabel),
      sqlStr(c.dbType),
      sqlBool(true)
    ]),
    'ON CONFLICT DO NOTHING'
  )
);

// Customer Addresses
sqlParts.push(
  buildMultiInsert(
    'public.customer_addresses',
    ['id', 'customer_id', 'label', 'street', 'barangay', 'city', 'landmark', 'gallon_label', 'is_default'],
    CUSTOMERS.map((c, i) => [
      sqlStr(deterministicUuid('a0000001', i + 1)),
      sqlStr(c.uuid),
      sqlStr(c.type === 'Commercial' ? 'Office / Store' : 'Home'),
      sqlStr(c.street),
      sqlStr(c.barangay),
      sqlStr(c.city),
      sqlStr(c.landmark),
      sqlStr(c.gallonLabel),
      sqlBool(true)
    ]),
    'ON CONFLICT DO NOTHING'
  )
);

// Inventory reconciliation update
sqlParts.push(
  buildMultiInsert(
    'public.inventory',
    ['id', 'label', 'opening_quantity', 'quantity', 'minimum'],
    inventory.map((i) => [sqlStr(i.id), sqlStr(i.label), sqlNum(i.openingQuantity), sqlNum(i.quantity), sqlNum(i.minimum)]),
    'ON CONFLICT (id) DO UPDATE SET opening_quantity = EXCLUDED.opening_quantity, quantity = EXCLUDED.quantity, minimum = EXCLUDED.minimum, updated_at = NOW()'
  )
);

// Lent Assets
sqlParts.push(
  buildMultiInsert(
    'public.lent_assets',
    ['id', 'asset_type', 'model', 'customer_id', 'customer_name', 'gallon_label', 'quantity', 'status', 'notes'],
    lentAssets.map((a) => [
      sqlStr(a.id),
      sqlStr(a.assetType),
      sqlStr(a.model),
      sqlStr(a.customerUuid),
      sqlStr(a.customer),
      sqlStr(a.gallonLabel),
      sqlNum(a.quantity),
      sqlStr(a.status),
      sqlStr(a.notes)
    ]),
    'ON CONFLICT DO NOTHING'
  )
);

// Orders
sqlParts.push(
  buildMultiInsert(
    'public.orders',
    [
      'id', 'order_number', 'customer_id', 'customer_name', 'gallon_label', 'source', 'service',
      'ownership', 'arrangement', 'status', 'payment_method', 'payment_status', 'payment_reference',
      'subtotal_cents', 'delivery_fee_cents', 'total_cents', 'assigned_staff', 'notes',
      'business_date', 'created_at', 'updated_at', 'completed_at'
    ],
    orders.map((o) => [
      sqlStr(o.id),
      sqlStr(o.orderNumber),
      sqlStr(o.customerUuid),
      sqlStr(o.customer),
      sqlStr(o.gallonLabel),
      sqlStr(o.source),
      sqlStr(o.service),
      sqlStr(o.ownership),
      sqlStr(o.arrangement),
      sqlStr(o.status),
      sqlStr(o.paymentMethodKey),
      sqlStr(o.paymentStatus),
      sqlStr(o.reference),
      sqlNum(o.totalCents - o.deliveryFee * 100),
      sqlNum(o.deliveryFee * 100),
      sqlNum(o.totalCents),
      sqlStr(o.assigned),
      sqlStr(o.notes),
      sqlStr(o.date),
      sqlStr(o.created_at),
      sqlStr(o.updated_at),
      sqlStr(o.completed_at)
    ]),
    'ON CONFLICT DO NOTHING'
  )
);

// Order Items
sqlParts.push(
  buildMultiInsert(
    'public.order_items',
    ['id', 'order_id', 'product_id', 'quantity', 'unit_price_cents', 'line_total_cents', 'ownership', 'arrangement'],
    orderItems.map((it, i) => [
      sqlStr(deterministicUuid('10000001', i + 1)),
      sqlStr(it.order_id),
      sqlStr(it.product_id),
      sqlNum(it.quantity),
      sqlNum(it.unit_price_cents),
      sqlNum(it.line_total_cents),
      sqlStr(it.ownership),
      sqlStr(it.arrangement)
    ]),
    'ON CONFLICT DO NOTHING'
  )
);

// Payments
sqlParts.push(
  buildMultiInsert(
    'public.payments',
    ['id', 'order_id', 'payment_method', 'amount_cents', 'status', 'reference_number', 'verified_at', 'created_at'],
    payments.map((p, i) => [
      sqlStr(deterministicUuid('20000001', i + 1)),
      sqlStr(p.order_id),
      sqlStr(p.methodKey),
      sqlNum(p.amount_cents),
      sqlStr(p.status),
      sqlStr(p.reference),
      sqlStr(p.verified_at),
      sqlStr(p.recorded_at)
    ]),
    'ON CONFLICT DO NOTHING'
  )
);

// Inventory Movements
sqlParts.push(
  buildMultiInsert(
    'public.inventory_movements',
    ['id', 'product_id', 'movement_type', 'quantity', 'reason', 'order_id', 'automatic', 'business_date', 'created_at'],
    inventoryMovements.map((m) => [
      sqlStr(m.id),
      sqlStr(m.productId),
      sqlStr(m.type),
      sqlNum(m.quantity),
      sqlStr(m.reason),
      sqlStr(m.orderId),
      sqlBool(m.automatic),
      sqlStr(m.date),
      sqlStr(m.time)
    ]),
    'ON CONFLICT DO NOTHING'
  )
);

// Expenses
sqlParts.push(
  buildMultiInsert(
    'public.expenses',
    ['id', 'category', 'description', 'amount_cents', 'payment_method', 'payment_status', 'vendor', 'receipt_reference', 'active', 'business_date'],
    expenses.map((e) => [
      sqlStr(e.id),
      sqlStr(e.category),
      sqlStr(e.description),
      sqlNum(e.amount * 100),
      sqlStr(e.paymentMethodKey),
      sqlStr(e.paymentStatus),
      sqlStr(e.vendor || ''),
      sqlStr(e.receiptReference || ''),
      sqlBool(e.active !== false),
      sqlStr(e.date)
    ]),
    'ON CONFLICT DO NOTHING'
  )
);

// Delivery Trips
sqlParts.push(
  buildMultiInsert(
    'public.delivery_trips',
    ['id', 'assigned_staff_name', 'trip_status', 'expected_bottles', 'bottles_loaded', 'empties_collected', 'collected_cash_cents', 'remittance_status'],
    trips.map((t) => [
      sqlStr(t.id),
      sqlStr(t.driver),
      sqlStr(t.dbStatus || 'Active'),
      sqlNum(t.expectedBottles),
      sqlNum(t.bottlesLoaded),
      sqlNum(t.emptiesCollected),
      sqlNum(t.collectedCash * 100),
      sqlStr(t.dbRemittance || 'Pending')
    ]),
    'ON CONFLICT DO NOTHING'
  )
);

sqlParts.push(`COMMIT;\n`);
sqlParts.push(`-- Optional: Link your Supabase Auth Owner/Manager/Staff users to public.employees:`);
sqlParts.push(`-- UPDATE public.employees SET auth_user_id = '<YOUR-AUTH-USER-UUID>' WHERE email = 'owner@aquabest-fairview.ph';\n`);

fs.mkdirSync(path.dirname(OUT_SQL_PATH), { recursive: true });
fs.writeFileSync(OUT_SQL_PATH, sqlParts.join('\n'));

// Summary diagnostics
const uniqueDays = new Set(orders.map((o) => o.date));
const methodCounts = {};
for (const o of orders) {
  methodCounts[o.paymentMethod] = (methodCounts[o.paymentMethod] || 0) + 1;
}
console.log(`Generated 1-year dataset (${START_DATE} .. ${END_DATE})`);
console.log(`  Named Customers : ${CUSTOMERS.length} (+ Walk-in Counter)`);
console.log(`  Days Covered    : ${uniqueDays.size} / ${ALL_DATES.length}`);
console.log(`  Total Orders    : ${orders.length} (Today ${END_DATE}: ${orders.filter((o) => o.date === END_DATE).length})`);
console.log(`  Order Items     : ${orderItems.length}`);
console.log(`  Payments        : ${payments.length}`);
console.log(`  Payment Methods : ${JSON.stringify(methodCounts)}`);
console.log(`  Expenses        : ${expenses.length}`);
console.log(`  Inventory       : ${inventory.map((i) => `${i.id}=${i.quantity}(min ${i.minimum})`).join(', ')}`);
console.log(`  JSON Output     : ${OUT_JSON_PATH} (${(fs.statSync(OUT_JSON_PATH).size / 1024).toFixed(1)} KB)`);
console.log(`  SQL Output      : ${OUT_SQL_PATH} (${(fs.statSync(OUT_SQL_PATH).size / 1024).toFixed(1)} KB)`);
