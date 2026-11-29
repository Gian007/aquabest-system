import { RiBankCardFill } from 'react-icons/ri';

export function PesoCashCoinIcon({ size = 24, className = '' }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      className={className}
      aria-hidden="true"
      style={{ display: 'inline-block', flexShrink: 0 }}
    >
      <rect
        x="2.2"
        y="4.8"
        width="16.8"
        height="11.2"
        rx="2.2"
        stroke="currentColor"
        strokeWidth="2"
      />
      <circle
        cx="10.6"
        cy="10.4"
        r="2.1"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <circle
        cx="18.6"
        cy="18.6"
        r="7.2"
        fill="currentColor"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <circle
        cx="18.6"
        cy="18.6"
        r="5.6"
        fill="var(--ab-card, var(--a-page, #f8fbff))"
      />
      <text
        x="18.6"
        y="18.9"
        textAnchor="middle"
        dominantBaseline="central"
        fill="currentColor"
        fontSize="8.2"
        fontWeight="800"
        fontFamily="Inter, system-ui, -apple-system, sans-serif"
        style={{ fontVariantNumeric: 'tabular-nums' }}
      >
        ₱
      </text>
    </svg>
  );
}

export function GcashIcon({ size = 24, className = '', ...props }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      className={className}
      aria-hidden="true"
      style={{ display: 'inline-block', flexShrink: 0 }}
      {...props}
    >
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M33.824 33.23a16.12 16.12 0 0 0-.01-18.475m-1.806-2.149a16.114 16.114 0 1 0 0 22.788"
      />
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M26.461 16.923A9.18 9.18 0 1 0 29.794 24h-8.066m17.648 13.109a22.9 22.9 0 0 0-.015-26.24"
      />
    </svg>
  );
}

export function CreditDebitCardIcon({ size = 22, className = '' }) {
  return (
    <RiBankCardFill
      size={size}
      className={className}
      aria-hidden="true"
      style={{ display: 'inline-block', flexShrink: 0 }}
    />
  );
}

export function formatPaymentMethodLabel(method = 'Cash') {
  const m = String(method || 'Cash').trim();
  if (/^bank\b|card/i.test(m)) return 'Credit / Debit Card';
  if (/^gcash/i.test(m)) return 'GCash';
  if (/^cash/i.test(m)) return 'Cash';
  return m;
}

export function PaymentMethodIcon({ method = 'Cash', size = 22, className = '' }) {
  const m = String(method || 'Cash').trim();
  if (/^gcash/i.test(m)) return <GcashIcon size={size} className={className} />;
  if (/^bank\b|card/i.test(m)) return <CreditDebitCardIcon size={Math.max(18, size - 2)} className={className} />;
  return <PesoCashCoinIcon size={size} className={className} />;
}
