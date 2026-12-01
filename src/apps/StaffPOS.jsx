import { useEffect, useState } from 'react';
import { FiCheckCircle, FiCloudOff, FiMinus, FiPlus, FiSave } from 'react-icons/fi';
import { BOTTLE_OWNERSHIP_CHOICES, bottleOptions, getUnitPrice } from './Component_Customer/orderData.js';
import { formatMoney } from '../data/managerDemo.js';
import PaymentMethodSelector from '../components/PaymentMethodSelector.jsx';
import { isDigitalPaymentMethod } from '../services/paymentConfigService.js';

const Field = ({ label, children }) => (
  <div className="mgmt-field">
    <label>{label}</label>
    {children}
  </div>
);
const Section = ({ title }) => (
  <div className="mgmt-section-title">
    <h2>{title}</h2>
  </div>
);

function QuantityEditor({ value, onSet, label }) {
  const [draft, setDraft] = useState(String(value ?? 0));
  useEffect(() => {
    setDraft(String(value ?? 0));
  }, [value]);
  const edit = (raw) => {
    if (!/^[0-9]{0,2}$/.test(raw)) return;
    setDraft(raw);
    if (raw !== '') onSet(Math.min(99, Number(raw)));
  };
  const finish = () => {
    const number = draft === '' ? 0 : Math.min(99, Number(draft));
    setDraft(String(number));
    onSet(number);
  };
  return (
    <input
      className="staffapp-qty-edit"
      type="text"
      inputMode="numeric"
      pattern="[0-9]*"
      maxLength={2}
      aria-label={'Quantity for ' + label}
      value={draft}
      onFocus={(e) => e.target.select()}
      onChange={(e) => edit(e.target.value)}
      onBlur={finish}
    />
  );
}

export const initialStaffSale = () => ({
  source: 'Walk-in',
  customer: '',
  gallonLabel: '',
  ownership: 'own',
  service: 'Walk-in',
  phone: '',
  address: '',
  deliveryFee: 0,
  quantities: {
    purified_round5: 0,
    purified_slim5: 0,
    alkaline5: 0,
    ayala_commercial5: 0
  },
  paymentMethod: 'Cash',
  paymentStatus: 'Paid',
  reference: '',
  notes: ''
});

export default function StaffPOS({ sale, onChange, onSave, onClear, saving = false, online = true }) {
  const isWalkIn = sale.source === 'Walk-in';
  const isDigital = isDigitalPaymentMethod(sale.paymentMethod);

  const handleSourceChange = (nextSource) => {
    onChange((prev) => ({
      ...prev,
      source: nextSource,
      service: nextSource === 'Walk-in' ? 'Walk-in' : (prev.service === 'Walk-in' ? 'Delivery' : prev.service),
      paymentStatus: isDigitalPaymentMethod(prev.paymentMethod)
        ? 'Pending Verification'
        : nextSource === 'Walk-in'
          ? 'Paid'
          : 'Unpaid',
      deliveryFee: nextSource === 'Walk-in' ? 0 : prev.deliveryFee
    }));
  };

  const handlePaymentMethodChange = (methodLabel) => {
    const digital = isDigitalPaymentMethod(methodLabel);
    onChange((prev) => ({
      ...prev,
      paymentMethod: methodLabel,
      // Strict Payment Status Rule: Digital methods NEVER auto-mark Paid
      paymentStatus: digital ? 'Pending Verification' : (prev.source === 'Walk-in' ? 'Paid' : 'Unpaid'),
      reference: digital ? prev.reference : ''
    }));
  };

  const change = (key, value) => onChange((prev) => ({ ...prev, [key]: value }));
  const quantity = (id, delta) =>
    onChange((prev) => ({
      ...prev,
      quantities: { ...prev.quantities, [id]: Math.max(0, Math.min(99, (prev.quantities[id] || 0) + delta)) }
    }));
  const setQuantity = (id, value) =>
    onChange((prev) => ({
      ...prev,
      quantities: { ...prev.quantities, [id]: Math.max(0, Math.min(99, Number(value) || 0)) }
    }));

  const arrangement = sale.ownership === 'sold' ? 'purchase' : sale.ownership === 'lent' ? 'returnable' : 'refill';
  const qty = Object.values(sale.quantities).reduce((a, b) => a + (Number(b) || 0), 0);
  const itemsSubtotal = bottleOptions.reduce(
    (sum, p) => sum + (Number(sale.quantities[p.id]) || 0) * getUnitPrice(p.id, sale.ownership, arrangement),
    0
  );
  const deliveryFee = isWalkIn ? 0 : Math.max(0, Number(sale.deliveryFee) || 0);
  const total = itemsSubtotal + (qty > 0 ? deliveryFee : 0);

  return (
    <div className="staffapp-pos">
      <div className="mgmt-card">
        <Section title="1. Transaction &amp; Customer" />
        <div className="mgmt-formgrid">
          <Field label="Order Source">
            <select aria-label="Order Source" value={sale.source} onChange={(e) => handleSourceChange(e.target.value)}>
              {['Walk-in', 'Messenger', 'Phone'].map((x) => (
                <option key={x} value={x}>{x}</option>
              ))}
            </select>
          </Field>
          <Field label="Customer Name">
            <input
              aria-label="Customer Name"
              value={sale.customer}
              onChange={(e) => change('customer', e.target.value)}
              placeholder={isWalkIn ? 'Optional for walk-in counter' : 'Customer / commercial contact name'}
            />
          </Field>
          <Field label="Gallon Label / Unit Tag">
            <input
              aria-label="Gallon Label"
              value={sale.gallonLabel || ''}
              onChange={(e) => change('gallonLabel', e.target.value)}
              placeholder="e.g. T9-111, Blk 4 Lot 12 Milan, Ayala — BDO"
            />
          </Field>
          <Field label="Bottle Ownership">
            <select aria-label="Bottle Ownership" value={sale.ownership} onChange={(e) => change('ownership', e.target.value)}>
              {BOTTLE_OWNERSHIP_CHOICES.map((opt) => (
                <option key={opt.id} value={opt.id}>{opt.label}</option>
              ))}
            </select>
          </Field>

          {!isWalkIn && (
            <Field label="Fulfillment Workflow">
              <select aria-label="Fulfillment Workflow" value={sale.service} onChange={(e) => change('service', e.target.value)}>
                <option value="Delivery">Delivery</option>
                <option value="Collect & Return (Same Bottles)">Collect &amp; Return (Same Bottles)</option>
                <option value="Drop-off for Later Pickup">Drop-off for Later Pickup</option>
              </select>
            </Field>
          )}
        </div>

        {isWalkIn ? (
          <div className="walkin-instant-pill" role="status">
            <FiCheckCircle aria-hidden="true" />
            <span>
              <strong>Instant Counter Sale:</strong> Walk-in orders complete immediately at the counter — no pickup or refill queue needed, and sales update live.
            </span>
          </div>
        ) : (
          <div className="mgmt-formgrid" style={{ marginTop: 10 }}>
            <Field label={sale.service === 'Collect & Return (Same Bottles)' ? 'Customer Phone (required)' : 'Customer Phone'}>
              <input value={sale.phone || ''} onChange={(e) => change('phone', e.target.value)} placeholder="09XXXXXXXXX" />
            </Field>
            {sale.service !== 'Drop-off for Later Pickup' && (
              <Field label={sale.service === 'Collect & Return (Same Bottles)' ? 'Delivery / Collection Address (required)' : 'Delivery Address'}>
                <input value={sale.address || ''} onChange={(e) => change('address', e.target.value)} placeholder="Milan Residenze / Trees Residences / Ayala address" />
              </Field>
            )}
            {sale.service !== 'Drop-off for Later Pickup' && (
              <Field label="Optional Delivery Fee (₱ · Distant Subdivision)">
                <input
                  type="number"
                  min="0"
                  step="5"
                  inputMode="numeric"
                  value={sale.deliveryFee ?? 0}
                  onChange={(e) => change('deliveryFee', Math.max(0, Number(e.target.value) || 0))}
                  placeholder="0 (Free nearby)"
                />
              </Field>
            )}
          </div>
        )}
      </div>

      <div className="mgmt-card" style={{ marginTop: 12 }}>
        <Section title="2. Select Water &amp; Quantities" />
        <p className="mgmt-sub">
          {sale.ownership === 'sold'
            ? 'Store-Owned Sold rates applied (₱180 Purified / ₱200 Alkaline — includes new bottle + water).'
            : sale.ownership === 'lent'
              ? 'Store-Owned Lent rates applied (refill price; container logged as With Customer).'
              : 'Customer-Owned Refill rates applied (₱45 Purified / ₱65 Alkaline / ₱45 Ayala Commercial).'}
        </p>
        {bottleOptions.map((p) => {
          const unitPrice = getUnitPrice(p.id, sale.ownership, arrangement);
          return (
            <div className="mgmt-product" key={p.id}>
              <img src={p.image} alt={`${p.name} ${p.shape}`} />
              <div className="mgmt-product-info">
                <strong>{p.name}</strong>
                <small>{p.shape} · <span className="tnum">{formatMoney(unitPrice)}</span></small>
              </div>
              <div className="mgmt-qty">
                <button type="button" onClick={() => quantity(p.id, -1)} disabled={!sale.quantities[p.id]} aria-label={'Remove ' + p.name}>
                  <FiMinus />
                </button>
                <QuantityEditor value={sale.quantities[p.id] || 0} label={p.name} onSet={(value) => setQuantity(p.id, value)} />
                <button type="button" onClick={() => quantity(p.id, 1)} aria-label={'Add ' + p.name}>
                  <FiPlus />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mgmt-card" style={{ marginTop: 12 }}>
        <Section title="3. Payment" />
        <Field label="Payment Method (4 Fixed AquaBest Methods)">
          <PaymentMethodSelector
            value={sale.paymentMethod}
            mode="pos"
            amount={total}
            reference={sale.reference}
            onReferenceChange={(ref) => change('reference', ref)}
            onChange={handlePaymentMethodChange}
            disabled={saving}
          />
        </Field>
        <div className="mgmt-formgrid" style={{ marginTop: 10 }}>
          <Field label="Payment Status">
            {isDigital ? (
              <input
                aria-label="Payment Status"
                value="Pending Verification"
                readOnly
                disabled
              />
            ) : (
              <select aria-label="Payment Status" value={sale.paymentStatus} onChange={(e) => change('paymentStatus', e.target.value)}>
                <option value="Paid">Paid</option>
                <option value="Unpaid">Unpaid</option>
              </select>
            )}
          </Field>
          <Field label="Internal Note">
            <input placeholder="Special request or delivery note" value={sale.notes} onChange={(e) => change('notes', e.target.value)} />
          </Field>
        </div>
      </div>

      <div className="mgmt-summary" style={{ marginTop: 12 }}>
        <strong>Transaction Summary</strong>
        {bottleOptions
          .filter((p) => (sale.quantities[p.id] || 0) > 0)
          .map((p) => {
            const unitPrice = getUnitPrice(p.id, sale.ownership, arrangement);
            return (
              <div key={p.id}>
                <span>{p.name} · {p.shape} × {sale.quantities[p.id]}</span>
                <b className="tnum">{formatMoney(sale.quantities[p.id] * unitPrice)}</b>
              </div>
            );
          })}
        {deliveryFee > 0 && qty > 0 && (
          <div>
            <span>Delivery Fee (Distant Subdivision)</span>
            <b className="tnum">{formatMoney(deliveryFee)}</b>
          </div>
        )}
        <div className="total">
          <span>Total Amount</span>
          <strong className="tnum">{formatMoney(total)}</strong>
        </div>
      </div>

      <div className="staffapp-pos-actions">
        <button type="button" className="mgmt-btn secondary" onClick={onClear} disabled={saving}>Clear</button>
        <button type="button" className="staffapp-pos-submit" disabled={!qty || saving || !online} onClick={onSave}>
          {!online ? (
            <><FiCloudOff aria-hidden="true" /> Offline (POS Disabled)</>
          ) : (
            <><FiSave aria-hidden="true" /> {saving ? 'Saving…' : isWalkIn ? 'Complete Walk-in Sale' : 'Submit to Queue'}</>
          )}
        </button>
      </div>
    </div>
  );
}
