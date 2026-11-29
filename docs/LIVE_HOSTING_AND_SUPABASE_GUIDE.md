# AquaBest Live Hosting, Public Tunnel & Supabase BaaS Migration Guide

This guide covers two stages of AquaBest's lifecycle:
1. **Proposal Defense & Live Mobile Demo:** Forwarding your local laptop (`Vite + Express/SQLite`) to a public HTTPS URL so panelists and phones can test live cross-role sync over mobile data in seconds.
2. **Production Deployment (Supabase BaaS):** Switching the data adapter from the temporary local SQLite server to **Supabase (PostgreSQL + Auth + Storage + RLS)** with zero React UI rewrites.

---

## Part 1 — Forwarding Your Local System to the Public Internet (Proposal Defense)

Both servers are pre-configured for LAN and public tunnel access:
- **Express / SQLite backend (`server/index.js`):** listens on `0.0.0.0:8787` with CORS enabled in `server/app.js`.
- **Vite dev server (`vite.config.js`):** configured with `server: { host: true, allowedHosts: true }` and proxies `/api/*` → `http://127.0.0.1:8787`.

Because Vite proxies `/api` directly to Express, forwarding **port `5173` alone** exposes BOTH the frontend UI and the live SQLite API over a single HTTPS link!

### Step 1: Start Backend & Frontend (API Mode)
Open two terminals (or run in background):

```bash
# Terminal 1 — SQLite backend (port 8787)
npm run dev:backend

# Terminal 2 — Vite frontend in live SQLite API mode (port 5173)
npm run dev:api
```

### Step 2: Expose Port `5173` to the Public Internet

#### Option A — Cloudflare Quick Tunnel (Recommended · Free · No Account Needed)
```bash
npm run tunnel
```
*(Runs `npx cloudflared tunnel --url http://localhost:5173`)*

Cloudflare prints a live HTTPS link such as:
```text
https://random-words-here.trycloudflare.com
```
Open that link on **any phone over 4G/5G mobile data**:
- Customer Portal: `https://<tunnel-url>/`
- Business Portal: `https://<tunnel-url>/?view=business`

#### Option B — ngrok
```bash
ngrok http 5173
```

#### Option C — VS Code Built-In Port Forwarding (Zero Extra Install)
1. Open the **Ports** panel in VS Code (`Ctrl + ~` → **Ports** tab).
2. Click **Forward a Port** → enter `5173`.
3. Right-click port `5173` → **Port Visibility → Public**.
4. Share the generated `https://*.devtunnels.ms` URL.

#### Option D — Same Wi-Fi / Hotspot (Local LAN)
Connect the phone and laptop to the same Wi-Fi/hotspot and open:
```text
http://<YOUR-LAPTOP-LAN-IP>:5173/
```

---

## Part 2 — Migrating from Local SQLite to Supabase BaaS (Production)

AquaBest isolates all persistence behind a single shared contract (`src/services/managementDataAdapter.js`). Switching from the temporary local SQLite backend to Supabase requires **zero changes to React pages or reporting formulas**.

### Step 1: Create Your Supabase Project & Run the Schema
1. Go to [https://supabase.com](https://supabase.com) and create a new project in the **Southeast Asia (Singapore)** region for lowest latency in the Philippines.
2. Open **SQL Editor → New Query**.
3. Copy and run the full schema from `backend/schema/aquabest-postgres-v1.sql`.
4. Seed the verified Milan Residenze product catalog into `products` & `inventory`:
   ```sql
   insert into products (id, code, name, description, category, refill_price_cents, purchase_price_cents, unit_cost_cents)
   values
     (gen_random_uuid(), 'purified_round5', 'Purified 5-Gallon Refill (Round)', 'Multi-stage purified 5G round gallon', 'refill', 4500, 18000, 1200),
     (gen_random_uuid(), 'purified_slim5', 'Purified 5-Gallon Refill (Slim)', 'Multi-stage purified 5G slim gallon', 'refill', 4500, 18000, 1200),
     (gen_random_uuid(), 'alkaline5', 'Alkaline 5-Gallon Refill', 'Mineral-enriched alkaline 5G gallon', 'refill', 6500, 20000, 1800),
     (gen_random_uuid(), 'ayala_commercial5', 'Ayala Commercial 5-Gallon Refill', 'Fixed commercial rate for Ayala accounts', 'commercial', 4500, 18000, 1200)
   on conflict (code) do nothing;
   ```

### Step 2: Configure Environment Variables (`.env`)
Create `.env.production` (never commit `.env*` with secrets; only the public `anon` key belongs in frontend env files):

```env
VITE_DATA_MODE=supabase
VITE_SUPABASE_URL=https://<your-project-ref>.supabase.co
VITE_SUPABASE_ANON_KEY=<your-public-anon-key>
```

> **Security Rule:** Never place the Supabase `service_role` key in any frontend or Capacitor file. Security is enforced via Row-Level Security (RLS) in PostgreSQL.

### Step 3: Enable Supabase Auth & Proof-of-Delivery Storage
1. **Authentication → Providers → Email:**
   - Enable **Email** provider.
   - Enable **Confirm email** (enforces mandatory email verification before customers can place orders — matches `src/services/customerAuth.js`).
   - Under **URL Configuration**, add your production web domain and Capacitor redirect URI (`com.aquabest.fairview://auth`).
   - Customize **Email Templates → Confirm signup** to include the 6-digit OTP token (`{{ .Token }}`) and/or confirmation link (`{{ .ConfirmationURL }}`).
2. **Storage → Buckets:**
   - Create a private bucket named **`delivery-proofs`**.
   - Replace IndexedDB persistence in `src/apps/staffProofStorage.js` with `supabase.storage.from('delivery-proofs').upload(`${orderId}/${Date.now()}.jpg`, file)` and generate signed URLs (`createSignedUrl`) for Manager Order Verification.

### Step 4: Implement `src/services/supabaseDataAdapter.js`
Create `src/services/supabaseDataAdapter.js` matching the exact method contract exported by `src/services/managementDataAdapter.js`:

```js
// Exact adapter interface consumed by ManagementWeb, OwnerOperations, StaffOperations, and CustomerWeb:
export function createSupabaseDataAdapter(supabase) {
  return {
    mode: 'supabase',
    isDemo: false,

    async loadWorkspace() {
      const [orders, expenses, inventory, lentAssets, trips, movements] = await Promise.all([
        supabase.from('orders').select('*, order_items(*), payments(reference, status, method)').order('created_at', { ascending: false }),
        supabase.from('expenses').select('*').order('expense_date', { ascending: false }),
        supabase.from('inventory').select('*, products(code, name)'),
        supabase.from('lent_assets').select('*').order('updated_at', { ascending: false }),
        supabase.from('delivery_trips').select('*, trip_stops(*)').order('created_at', { ascending: false }),
        supabase.from('stock_movements').select('*').order('created_at', { ascending: false }).limit(100)
      ]);
      // Map snake_case rows to the UI camelCase workspace shape used by managementDataAdapter.js
      return { mode: 'supabase', backendStatus: 'online', orders: orders.data || [], expenses: expenses.data || [], stock: inventory.data || [], lentAssets: lentAssets.data || [], trips: trips.data || [], stockLog: movements.data || [] };
    },

    async createOrder(payload) { /* insert into orders + order_items (+ stock_movements/lent_assets if lent/sold) */ },
    async updateOrder(id, patch) { /* update orders set status/payment_status/assigned_employee_id where id = id */ },
    async completeRefill(payload) { /* update order status -> 'ready' + insert audit_logs */ },
    async recordInventoryMovement(payload) { /* update inventory.on_hand + insert stock_movements */ },
    async createExpense(payload) { /* insert into expenses */ },
    async updateExpense(id, patch) { /* update expenses (including void active=false) */ },
    async createLentAsset(payload) { /* insert into lent_assets */ },
    async updateLentAsset(id, patch) { /* update lent_assets status/notes */ }
  };
}
```

Then register `if (activeMode === 'supabase') return createSupabaseDataAdapter(supabase);` inside `createManagementDataAdapter()` in `src/services/managementDataAdapter.js`.

### Step 5: Row-Level Security (RLS) Policies (`customer`, `staff`, `manager`, `owner`)
Run the following SQL in Supabase SQL Editor to enforce role-based access at the database level:

```sql
-- Helper function to read the authenticated employee's role from employees table
create or replace function public.current_employee_role()
returns text
language sql
stable
security definer
as $$
  select primary_role from public.employees
  where auth_user_id = auth.uid() and active = true
  limit 1;
$$;

-- Enable RLS across core operational tables
alter table customers enable row level security;
alter table customer_addresses enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;
alter table payments enable row level security;
alter table lent_assets enable row level security;
alter table inventory enable row level security;
alter table stock_movements enable row level security;
alter table expenses enable row level security;
alter table audit_logs enable row level security;

-- CUSTOMERS: read/update own profile; employees read all
create policy "customers_self_or_team" on customers
  for select using (auth_user_id = auth.uid() or current_employee_role() in ('staff', 'manager', 'owner'));

create policy "customers_self_update" on customers
  for update using (auth_user_id = auth.uid());

-- ORDERS: verified customers create & read own orders; staff/manager/owner manage operational orders
create policy "orders_read_role" on orders
  for select using (
    current_employee_role() in ('staff', 'manager', 'owner')
    or exists (select 1 from customers c where c.id = orders.customer_id and c.auth_user_id = auth.uid())
  );

create policy "orders_insert_verified_customer_or_team" on orders
  for insert with check (
    current_employee_role() in ('staff', 'manager', 'owner')
    or (
      (auth.jwt() ->> 'email_confirmed_at') is not null
      and exists (select 1 from customers c where c.id = orders.customer_id and c.auth_user_id = auth.uid())
    )
  );

create policy "orders_update_team_only" on orders
  for update using (current_employee_role() in ('staff', 'manager', 'owner'));

-- LENT ASSETS & INVENTORY: staff/manager/owner view; manager/owner adjust
create policy "lent_assets_team_read" on lent_assets
  for select using (current_employee_role() in ('staff', 'manager', 'owner'));

create policy "lent_assets_manager_owner_write" on lent_assets
  for all using (current_employee_role() in ('manager', 'owner'));

-- EXPENSES & AUDIT LOGS: manager/owner only
create policy "expenses_manager_owner" on expenses
  for all using (current_employee_role() in ('manager', 'owner'));

create policy "audit_owner_read" on audit_logs
  for select using (current_employee_role() = 'owner');
```
