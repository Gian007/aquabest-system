import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { openDatabase } from './connection.js';
import { runMigrations } from './migrate.js';

function manilaDateToday() {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Manila',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(new Date());
  const get = (type) => parts.find((p) => p.type === type)?.value || '00';
  return `${get('year')}-${get('month')}-${get('day')}`;
}

export function seedDemoData(db) {
  runMigrations(db);
  const now = new Date().toISOString();
  const today = manilaDateToday();
  const ts = (hour, minute) => `${today}T${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:00+08:00`;

  db.exec('BEGIN');
  try {
    // 1. Verified Milan Residenze, Fairview, QC product catalog
    const insertProduct = db.prepare(`
      INSERT OR IGNORE INTO products (id, name, container_type, size_label, price_cents, purchase_price_cents, cost_cents, active)
      VALUES (?, ?, ?, ?, ?, ?, ?, 1)
    `);
    insertProduct.run('purified_round5', 'Purified 5-Gallon Refill (Round)', 'Round Container', 'Purified 5 Gal', 4500, 18000, 1200);
    insertProduct.run('purified_slim5', 'Purified 5-Gallon Refill (Slim)', 'Slim Container', 'Purified 5 Gal', 4500, 18000, 1200);
    insertProduct.run('alkaline5', 'Alkaline 5-Gallon Refill', 'Slim / Round Container', 'Alkaline 5 Gal', 6500, 20000, 1800);
    insertProduct.run('ayala_commercial5', 'Ayala Commercial 5-Gallon Refill', 'Commercial Container', 'Ayala Commercial 5 Gal', 4500, 18000, 1200);
    // Legacy aliases preserved for backward compatibility
    insertProduct.run('round5', 'Purified 5-Gallon Refill (Round)', 'Round Container', 'Purified 5 Gal', 4500, 18000, 1200);
    insertProduct.run('slim5', 'Purified 5-Gallon Refill (Slim)', 'Slim Container', 'Purified 5 Gal', 4500, 18000, 1200);
    insertProduct.run('slim25', 'Alkaline 5-Gallon Refill', 'Slim / Round Container', 'Alkaline 5 Gal', 6500, 20000, 1800);

    // 2. Station bottle inventory
    const insertInv = db.prepare(`
      INSERT OR IGNORE INTO inventory_items (product_id, available_full_qty, available_empty_qty, minimum_threshold, updated_at)
      VALUES (?, ?, ?, ?, ?)
    `);
    insertInv.run('purified_round5', 78, 12, 15, now);
    insertInv.run('purified_slim5', 36, 8, 12, now);
    insertInv.run('alkaline5', 16, 4, 20, now);
    insertInv.run('ayala_commercial5', 42, 10, 15, now);
    insertInv.run('round5', 78, 12, 15, now);
    insertInv.run('slim5', 36, 8, 12, now);
    insertInv.run('slim25', 16, 4, 20, now);

    // 3. Three-role station roster
    const insertEmp = db.prepare(`
      INSERT OR IGNORE INTO employees (id, name, role, active, is_demo, created_at, updated_at)
      VALUES (?, ?, ?, 1, 1, ?, ?)
    `);
    insertEmp.run('emp-admin', 'Super Admin', 'super_admin', ts(7, 0), now);
    insertEmp.run('emp-manager', 'Manager', 'manager', ts(7, 0), now);
    insertEmp.run('emp-staff-a', 'Staff A', 'staff', ts(7, 0), now);
    insertEmp.run('emp-staff-b', 'Staff B', 'staff', ts(7, 0), now);

    // 4. Verified customers
    const insertCust = db.prepare(`
      INSERT OR IGNORE INTO customers (id, name, email, email_verified, contact_number, address, gallon_label, is_demo, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?, ?)
    `);
    insertCust.run('CUST-DEMO-001', 'Liza Navarro', 'liza.navarro@aquabest.demo', 1, '09170001001', 'Tower 9 Unit 111, Trees Residences, Fairview, QC', 'T9-111', ts(7, 30), now);
    insertCust.run('CUST-AYALA-BDO', 'Ayala Fairview — BDO Branch', 'bdo.fairview@ayala.demo', 1, '09170001003', 'G/F Ayala Fairview Terraces, Quirino Hwy, QC', 'Ayala — BDO', ts(7, 30), now);
    insertCust.run('CUST-MILAN-003', 'Grace Soriano', 'grace.soriano@milan.demo', 1, '09170001004', 'Blk 4 Lot 12, Milan Residenze, Fairview, QC', 'Blk 4 Lot 12, Milan Residenze', ts(7, 30), now);
    insertCust.run('CUST-AYALA-CHOW', 'Ayala Fairview — Chowking', 'chowking.fairview@ayala.demo', 1, '09170001008', 'LGF Ayala Fairview Terraces, Fairview, QC', 'Ayala — Chowking', ts(7, 30), now);

    // 5. Lent Gallons & Ayala Commercial Water Dispensers
    const insertAsset = db.prepare(`
      INSERT OR IGNORE INTO lent_assets (id, asset_type, model, customer_name, gallon_label, quantity, status, notes, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insertAsset.run('DISP-AYALA-01', 'Water Dispenser', 'Hot & Cold Floor Dispenser', 'Ayala Fairview — BDO Branch', 'Ayala — BDO', 2, 'With Customer', 'Lent commercial dispensers — Ayala Fairview Terraces', now);
    insertAsset.run('GAL-AYALA-BDO', 'Store-Owned Gallon', '5-Gallon Commercial (Lent)', 'Ayala Fairview — BDO Branch', 'Ayala — BDO', 4, 'With Customer', 'Issued with Batch 1 order AB-5002', now);
    insertAsset.run('DISP-AYALA-02', 'Water Dispenser', 'Hot & Cold Countertop Dispenser', 'Ayala Fairview — Chowking', 'Ayala — Chowking', 1, 'With Customer', 'Active commercial pantry dispenser', now);
    insertAsset.run('DISP-STATION-03', 'Water Dispenser', 'Hot & Cold Floor Dispenser', 'Station Bay', 'Milan Residenze Station', 2, 'Available', 'Sanitized & ready for Ayala lending', now);
    insertAsset.run('GAL-LENT-01', 'Store-Owned Gallon', '5-Gallon Round (Lent)', 'Liza Navarro', 'T9-111', 2, 'With Customer', 'Repeat Trees Residences condo unit', now);

    // 6. Five realistic AquaBest Fairview customer orders covering every real workflow
    const sampleOrders = [
      {
        id: 'AB-5001',
        customer_id: 'CUST-DEMO-001',
        customer: 'Liza Navarro',
        gallon_label: 'T9-111',
        source: 'Online',
        service: 'Delivery',
        status: 'Pending Confirmation',
        payment_status: 'Pending Verification',
        payment_method: 'GCash',
        reference: 'GC-2026-99101',
        assigned: 'Unassigned',
        total_cents: 13000,
        sizeId: 'alkaline5',
        qty: 2,
        unit_cents: 6500,
        ownership: 'own',
        arrangement: 'refill',
        notes: 'Tower 9 Unit 111, Trees Residences, Fairview, QC | Batch 1 (9:00–11:00 AM) | GCash Ref: GC-2026-99101',
        created_at: ts(8, 15),
        completed_at: null,
        paymentRecordStatus: 'pending_verification'
      },
      {
        id: 'AB-5002',
        customer_id: 'CUST-AYALA-BDO',
        customer: 'Ayala Fairview — BDO Branch',
        gallon_label: 'Ayala — BDO',
        source: 'Messenger',
        service: 'Delivery',
        status: 'Preparing',
        payment_status: 'Unpaid',
        payment_method: 'Cash',
        reference: '',
        assigned: 'Staff A',
        total_cents: 18000,
        sizeId: 'ayala_commercial5',
        qty: 4,
        unit_cents: 4500,
        ownership: 'lent',
        arrangement: 'returnable',
        notes: 'G/F Ayala Fairview Terraces | Store-Owned Lent Gallons + Lent Dispenser | Batch 1 (9:00–11:00 AM) | COD',
        created_at: ts(8, 40),
        completed_at: null,
        paymentRecordStatus: null
      },
      {
        id: 'AB-5003',
        customer_id: 'CUST-MILAN-003',
        customer: 'Grace Soriano',
        gallon_label: 'Blk 4 Lot 12, Milan Residenze',
        source: 'Phone',
        service: 'Collect & Return (Same Bottles)',
        status: 'Confirmed',
        payment_status: 'Unpaid',
        payment_method: 'Cash',
        reference: '',
        assigned: 'Unassigned',
        total_cents: 13500,
        sizeId: 'purified_round5',
        qty: 3,
        unit_cents: 4500,
        ownership: 'own',
        arrangement: 'refill',
        notes: 'Blk 4 Lot 12, Milan Residenze, Fairview, QC | Collection Stage — Collect exact customer-owned bottles | Batch 2 (1:00–4:00 PM)',
        created_at: ts(9, 25),
        completed_at: null,
        paymentRecordStatus: null
      },
      {
        id: 'AB-5004',
        customer_id: null,
        customer: 'Walk-in Customer',
        gallon_label: 'Walk-in Counter',
        source: 'Walk-in',
        service: 'Walk-in',
        status: 'Completed',
        payment_status: 'Paid',
        payment_method: 'Cash',
        reference: '',
        assigned: 'Station Counter',
        total_cents: 9000,
        sizeId: 'purified_slim5',
        qty: 2,
        unit_cents: 4500,
        ownership: 'own',
        arrangement: 'refill',
        notes: 'Milan Residenze Basement Station Counter — Instant Walk-in Cash Sale',
        created_at: ts(10, 5),
        completed_at: ts(10, 5),
        paymentRecordStatus: 'paid'
      },
      {
        id: 'AB-5005',
        customer_id: 'CUST-AYALA-CHOW',
        customer: 'Ayala Fairview — Chowking',
        gallon_label: 'Ayala — Chowking',
        source: 'Messenger',
        service: 'Delivery',
        status: 'Ready',
        payment_status: 'Paid',
        payment_method: 'Bank Transfer',
        reference: 'BPI-2026-77420',
        assigned: 'Staff B',
        total_cents: 90000,
        sizeId: 'ayala_commercial5',
        qty: 20,
        unit_cents: 4500,
        ownership: 'own',
        arrangement: 'refill',
        notes: 'LGF Ayala Fairview Terraces | Commercial Bulk Order (20 × 5G) | Batch 2 (1:00–4:00 PM) | Bank Ref: BPI-2026-77420',
        created_at: ts(10, 45),
        completed_at: null,
        paymentRecordStatus: 'paid'
      }
    ];

    const insertOrder = db.prepare(`
      INSERT OR IGNORE INTO orders (
        id, order_number, customer_id, customer_name, gallon_label, source, service, status, payment_status,
        payment_method, subtotal_cents, delivery_fee_cents, discount_cents, total_cents,
        notes, assigned_employee, business_date, created_at, updated_at, completed_at, is_demo
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0, ?, ?, ?, ?, ?, ?, ?, 1)
    `);
    const insertItem = db.prepare(`
      INSERT OR IGNORE INTO order_items (
        id, order_id, product_id, quantity, unit_price_cents, line_total_cents, ownership, arrangement
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const insertPayment = db.prepare(`
      INSERT OR IGNORE INTO payments (
        id, order_id, method, amount_cents, status, reference, recorded_at, verified_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const o of sampleOrders) {
      insertOrder.run(
        o.id, o.id, o.customer_id, o.customer, o.gallon_label, o.source, o.service, o.status, o.payment_status,
        o.payment_method, o.total_cents, o.total_cents, o.notes, o.assigned, today, o.created_at, now, o.completed_at
      );
      insertItem.run(`item-${o.id}`, o.id, o.sizeId, o.qty, o.unit_cents, o.total_cents, o.ownership, o.arrangement);
      if (o.paymentRecordStatus) {
        insertPayment.run(
          `PAY-${o.id}`,
          o.id,
          o.payment_method,
          o.total_cents,
          o.paymentRecordStatus,
          o.reference || null,
          o.created_at,
          o.paymentRecordStatus === 'paid' ? o.created_at : null
        );
      }
    }

    // Container movement for Order #2 (4 lent gallons issued to Ayala BDO)
    db.prepare(`
      INSERT OR IGNORE INTO container_movements (id, customer_id, customer_name, order_id, product_id, quantity, movement_type, related_movement_id, recorded_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, NULL, ?)
    `).run('CMOV-SEED-5002', 'CUST-AYALA-BDO', 'Ayala Fairview — BDO Branch', 'AB-5002', 'ayala_commercial5', 4, 'borrowed', ts(8, 40));

    // Delivery trip ready for Batch 2 Chowking bulk order
    db.prepare(`
      INSERT OR IGNORE INTO delivery_trips (id, assigned_employee, trip_status, started_at, completed_at, remittance_status)
      VALUES (?, ?, ?, ?, NULL, ?)
    `).run('TRIP-BATCH2-01', 'Staff B', 'Ready for Dispatch', ts(11, 0), 'Not required');

    db.prepare(`
      INSERT OR IGNORE INTO delivery_stops (id, trip_id, order_id, delivery_status, actual_cash_received_cents, completed_at, issue_reason)
      VALUES (?, ?, ?, ?, 0, NULL, NULL)
    `).run('STOP-5005', 'TRIP-BATCH2-01', 'AB-5005', 'Ready for Dispatch');

    // Realistic today station expenses so Owner Net Profit card shows real live figures
    const insertExpense = db.prepare(`
      INSERT OR IGNORE INTO expenses (id, category, description, amount_cents, payment_status, payment_method, reference, business_date, active, created_at, updated_at, is_demo)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, 1)
    `);
    insertExpense.run('EXP-SEED-01', 'Fuel', 'Fairview delivery tricycle fuel (Batch 1–2)', 25000, 'Paid', 'Cash', '', today, ts(7, 45), now);
    insertExpense.run('EXP-SEED-02', 'Water treatment supplies', 'Tamper-evident caps & heat-shrink seals', 18000, 'Paid', 'Cash', 'OR-2026-1129', today, ts(8, 5), now);

    db.exec('COMMIT');
    return { seeded: true, ordersSeeded: sampleOrders.length, businessDate: today };
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const db = openDatabase();
  const result = seedDemoData(db);
  console.log(`Seeded ${result.ordersSeeded} AquaBest Fairview sample orders for ${result.businessDate}.`);
  db.close();
}
