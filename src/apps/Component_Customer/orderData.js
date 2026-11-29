import bottle25 from '../../assets/WaterBottleSize/bottle_2.5.png';
import bottle5 from '../../assets/WaterBottleSize/bottle_5.png';
import bottle5Round from '../../assets/WaterBottleSize/bottle_5_round.png';
import {
  AQUABEST_PRODUCTS,
  DEMO_PRICES,
  DEMO_PURCHASE_PRICES,
  formatMoney,
  getCatalogUnitPrice
} from '../../data/managerDemo.js';

export const CUSTOMER_REFILL_PRICES = Object.freeze({ ...DEMO_PRICES });
export const CUSTOMER_PURCHASE_PRICES = Object.freeze({ ...DEMO_PURCHASE_PRICES });

const PRODUCT_IMAGES = {
  purified_round5: bottle5Round,
  purified_slim5: bottle5,
  alkaline5: bottle25,
  ayala_commercial5: bottle5Round,
  round5: bottle5Round,
  slim5: bottle5,
  slim25: bottle25
};

export const bottleOptions = AQUABEST_PRODUCTS.map((p) => ({
  id: p.id,
  name: p.label,
  shape: p.shape,
  description: p.description,
  category: p.category,
  image: PRODUCT_IMAGES[p.id] || bottle5Round,
  refillPrice: p.refillPrice,
  purchasePrice: p.purchasePrice
}));

export const BOTTLE_OWNERSHIP_CHOICES = Object.freeze([
  {
    id: 'own',
    label: 'Customer-Owned Gallon',
    shortLabel: 'Own Gallon (Refill)',
    detail: 'Refill your own clean 5-gallon container (₱45 Purified / ₱65 Alkaline).'
  },
  {
    id: 'lent',
    label: 'Store-Owned Lent / Borrowed',
    shortLabel: 'Borrow Store Gallon',
    detail: 'Borrow an AquaBest 5-gallon container (refill rate; tracked for return).'
  },
  {
    id: 'sold',
    label: 'Store-Owned New Bottle + Water',
    shortLabel: 'Buy New Gallon + Water',
    detail: 'Purchase a brand-new filled container (₱180 Purified / ₱200 Alkaline).'
  }
]);

export const serviceOptions = {
  own: [
    { id: 'pickup-return', name: 'Collect & Return (Same Bottles)', detail: 'Rider picks up your labeled empty gallons, refills them, and delivers them back.' },
    { id: 'dropoff-return', name: 'Drop-off & Delivery', detail: 'Drop off your empty gallons at Milan Residenze; AquaBest delivers once refilled.' },
    { id: 'dropoff-pickup', name: 'Drop-off for Later Pickup', detail: 'Leave your labeled gallons at the station and collect them later.' }
  ],
  lent: [
    { id: 'delivery', name: 'Delivery', detail: 'AquaBest delivers filled store-owned gallons (tracked as lent containers).' },
    { id: 'dropoff-pickup', name: 'Station Pickup', detail: 'Reserve filled store-owned gallons to collect at Milan Residenze.' }
  ],
  sold: [
    { id: 'delivery', name: 'Delivery', detail: 'AquaBest delivers brand-new filled containers directly to your door.' },
    { id: 'dropoff-pickup', name: 'Station Pickup', detail: 'Collect your brand-new filled containers at Milan Residenze.' }
  ],
  // Legacy compatibility alias
  store: [
    { id: 'delivery', name: 'Delivery', detail: 'AquaBest delivers the requested containers to you.' },
    { id: 'dropoff-pickup', name: 'Station Pickup', detail: 'Collect your containers at Milan Residenze.' }
  ]
};

export const CUSTOMER_PAYMENT_METHODS = Object.freeze([
  {
    id: 'Cash',
    labelDelivery: 'Cash on Delivery (COD)',
    labelPickup: 'Cash upon Pickup',
    detailDelivery: 'Pay in cash directly to the delivery rider when your order arrives.',
    detailPickup: 'Pay in cash at the station counter when collecting your containers.',
    requiresReference: false
  },
  {
    id: 'GCash',
    labelDelivery: 'GCash (Manual Transfer)',
    labelPickup: 'GCash (Manual Transfer)',
    detailDelivery: 'Send via GCash to the station number; verified manually by staff.',
    detailPickup: 'Send via GCash and show your reference at the counter.',
    requiresReference: true
  },
  {
    id: 'Bank Transfer',
    labelDelivery: 'Bank Transfer (Manual)',
    labelPickup: 'Bank Transfer (Manual)',
    detailDelivery: 'Transfer to the station bank account; verified manually by staff before marking paid.',
    detailPickup: 'Transfer to the station bank account and present reference at pickup.',
    requiresReference: true
  }
]);

export const getUnitPrice = (sizeId, ownership = 'own', arrangement = 'refill') =>
  getCatalogUnitPrice(sizeId, ownership, arrangement);

export const calculateLineTotal = (sizeId, quantity, ownership = 'own', arrangement = 'refill') => {
  const qty = Math.max(0, Number(quantity) || 0);
  return qty * getUnitPrice(sizeId, ownership, arrangement);
};

export const calculateOrderTotal = (quantities = {}, ownership = 'own', arrangement = 'refill', deliveryFee = 0) => {
  const itemsTotal = Object.entries(quantities).reduce(
    (sum, [sizeId, qty]) => sum + calculateLineTotal(sizeId, qty, ownership, arrangement),
    0
  );
  const fee = Math.max(0, Number(deliveryFee) || 0);
  return itemsTotal + (itemsTotal > 0 ? fee : 0);
};

export const getPaymentMethodLabel = (methodId = 'Cash', delivery = true) => {
  const found = CUSTOMER_PAYMENT_METHODS.find((m) => m.id === methodId) || CUSTOMER_PAYMENT_METHODS[0];
  return delivery ? found.labelDelivery : found.labelPickup;
};

export const formatCustomerMoney = formatMoney;
export const countBottles = (quantities = {}) => Object.values(quantities).reduce((sum, n) => sum + (Number(n) || 0), 0);
export const selectedBottles = (quantities = {}) => bottleOptions.filter((item) => (quantities[item.id] || 0) > 0);
export const isDelivery = (service) => service !== 'walkin' && service !== 'dropoff-pickup';
