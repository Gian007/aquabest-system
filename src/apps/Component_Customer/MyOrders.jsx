import { useState } from 'react';
import { FiArrowLeft, FiArrowRight, FiCheckCircle, FiClock, FiShoppingBag, FiTruck, FiRefreshCcw } from 'react-icons/fi';
import { bottleOptions, calculateLineTotal, formatCustomerMoney, getPaymentMethodLabel, isDelivery } from './orderData.js';
import { formatShortTimestamp, resolveProduct } from '../../data/managerDemo.js';
import { PaymentMethodIcon } from '../../components/PaymentMethodIcons.jsx';

function summary(items = []) {
  return items
    .map(({ sizeId, quantity }) => {
      const b = bottleOptions.find((v) => v.id === sizeId) || resolveProduct(sizeId);
      return `${quantity} × ${b?.name || b?.label || sizeId}`;
    })
    .join(' · ');
}

function orderAmountOf(order) {
  if (Number.isFinite(Number(order?.totalAmount)) && Number(order.totalAmount) > 0) return Number(order.totalAmount);
  return (order.items || []).reduce(
    (sum, item) => sum + calculateLineTotal(item.sizeId, item.quantity, order.ownership || 'own', order.arrangement || 'refill'),
    0
  );
}

const PROGRESS_STAGES = ['Pending Confirmation', 'Confirmed', 'Preparing', 'Out for Delivery', 'Delivered'];
const stageIndexOf = (order) => {
  if (Number.isFinite(order.currentStep)) return order.currentStep;
  const idx = PROGRESS_STAGES.indexOf(order.status);
  return idx >= 0 ? idx : order.status === 'Completed' ? 4 : 0;
};

export default function MyOrders({ orders = [], onBack, onNewOrder, onReorder }) {
  const [tab, setTab] = useState('ongoing');
  const [expanded, setExpanded] = useState(null);
  const ongoing = orders.filter((o) => !['Completed', 'Cancelled'].includes(o.status));
  const history = orders.filter((o) => ['Completed', 'Cancelled'].includes(o.status));
  const showing = tab === 'ongoing' ? ongoing : history;

  return (
    <section className="order-screen" aria-labelledby="my-orders-title">
      <div className="order-page-heading">
        <h1 id="my-orders-title">My Orders</h1>
        <p>Track active deliveries and reorder previous AquaBest refills.</p>
      </div>
      <div className="order-tabs" role="tablist" aria-label="Order category">
        <button type="button" role="tab" aria-selected={tab === 'ongoing'} onClick={() => setTab('ongoing')}>
          Ongoing ({ongoing.length})
        </button>
        <button type="button" role="tab" aria-selected={tab === 'history'} onClick={() => setTab('history')}>
          Order History ({history.length})
        </button>
      </div>

      {showing.map((order) => {
        const amount = orderAmountOf(order);
        const payMethod = getPaymentMethodLabel(order.paymentMethod || 'Cash', isDelivery(order.service || 'delivery'));
        const curStep = stageIndexOf(order);
        return (
          <article className="order-panel saved-order-card" key={order.id}>
            <div className="saved-order-head">
              <strong>
                Order #{order.id}
                {order.gallonLabel && <span className="gallon-tag">{order.gallonLabel}</span>}
              </strong>
              <span className={'order-status ' + (order.status === 'Completed' || order.status === 'Delivered' ? 'completed' : '')}>
                {order.status}
              </span>
            </div>
            <p>{summary(order.items)}</p>
            <div className="saved-order-amount-row">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <PaymentMethodIcon method={order.paymentMethod || 'Cash'} size={18} />
                {payMethod}
              </span>
              <strong className="tabular-money">{formatCustomerMoney(amount)}</strong>
            </div>
            <div className="saved-order-meta">
              <FiClock /> {formatShortTimestamp(order.createdAt)} <span>· {order.paymentStatus}</span>
            </div>
            {tab === 'ongoing' && (
              <>
                <button
                  type="button"
                  className="btn order-primary"
                  onClick={() => setExpanded(expanded === order.id ? null : order.id)}
                >
                  <FiTruck /> {expanded === order.id ? 'Hide Progress' : 'Track Progress'} <FiArrowRight />
                </button>
                {expanded === order.id && (
                  <div className="progress-detail" aria-label={'Tracking for ' + order.id}>
                    {PROGRESS_STAGES.map((stage, i) => (
                      <div className={'progress-point ' + (curStep >= i ? 'complete' : '')} key={stage}>
                        {curStep >= i ? <FiCheckCircle /> : <FiClock />}
                        <span>{stage}</span>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
            {tab === 'history' && (
              <button className="btn order-secondary" type="button" onClick={() => onReorder(order)}>
                <FiRefreshCcw /> Order Again
              </button>
            )}
          </article>
        );
      })}

      {!showing.length && (
        <div className="order-panel empty-orders">
          <FiShoppingBag size={30} />
          <h2>No orders here yet</h2>
        </div>
      )}
      <button type="button" className="btn order-primary" onClick={onNewOrder}>
        New Water Order <FiArrowRight />
      </button>
      <button type="button" className="btn order-text-back" onClick={onBack}>
        <FiArrowLeft /> Back to Home
      </button>
    </section>
  );
}
