import { getPaymentMethodMeta, normalizePaymentMethodKey } from '../services/paymentConfigService.js';

export function PesoCashCoinIcon({ size = 24, className = '', color = '#15803D' }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      className={className}
      aria-hidden="true"
      style={{ display: 'inline-block', flexShrink: 0, color }}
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

export function GcashIcon({ size = 24, className = '', color = '#007DFE', ...props }) {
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
      style={{ display: 'inline-block', flexShrink: 0, color }}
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

export function QrPaymentIcon({ size = 24, className = '', color = '#0284C7', ...props }) {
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
      style={{ display: 'inline-block', flexShrink: 0, color }}
      {...props}
    >
      <rect x="7" y="7" width="13" height="13" rx="2.5" strokeWidth="3" />
      <rect x="11.5" y="11.5" width="4" height="4" rx="0.8" fill="currentColor" stroke="none" />
      <rect x="28" y="7" width="13" height="13" rx="2.5" strokeWidth="3" />
      <rect x="32.5" y="11.5" width="4" height="4" rx="0.8" fill="currentColor" stroke="none" />
      <rect x="7" y="28" width="13" height="13" rx="2.5" strokeWidth="3" />
      <rect x="11.5" y="32.5" width="4" height="4" rx="0.8" fill="currentColor" stroke="none" />
      <path
        d="M28 28h5v5h-5zm8 0h5v5h-5zm-8 8h5v5h-5zm8 2h5v3h-5z"
        fill="currentColor"
        stroke="none"
      />
    </svg>
  );
}

export function BpiIcon({ size = 24, className = '', color = '#B11116', ...props }) {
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
      style={{ display: 'inline-block', flexShrink: 0, color }}
      {...props}
    >
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M38.5 5.5h-29a4 4 0 0 0-4 4v29a4 4 0 0 0 4 4h29a4 4 0 0 0 4-4v-29a4 4 0 0 0-4-4m-6 14.447v8.106"
      />
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M24 28.053v-8.106h2.634c1.52 0 2.735 1.216 2.735 2.736s-1.215 2.736-2.735 2.736H24M18.844 24c1.114 0 2.026.912 2.026 2.026s-.912 2.027-2.027 2.027H15.5v-8.106h3.343c1.115 0 2.027.912 2.027 2.026S19.958 24 18.843 24Zm-.001 0H15.5"
      />
    </svg>
  );
}

export function BdoIcon({ size = 24, className = '', color = '#0033A0', accentColor = '#FDB913', ...props }) {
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
      style={{ display: 'inline-block', flexShrink: 0, color }}
      {...props}
    >
      {/* Rounded-frame geometric path in BDO Navy Blue (#0033A0) */}
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M38.5 5.5h-29a4 4 0 0 0-4 4v29a4 4 0 0 0 4 4h29a4 4 0 0 0 4-4v-29a4 4 0 0 0-4-4"
      />
      {/* BDO gold accent bar (#FDB913) */}
      <rect x="10.5" y="10.5" width="27" height="4.2" rx="2.1" fill={accentColor} stroke="none" />
      {/* Geometric B-D-O monogram strokes */}
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M11.5 29.8v-8.6h3.1c1.25 0 2.15.85 2.15 2.05s-.9 2.05-2.15 2.05h-3.1m3.3 0c1.3 0 2.25.92 2.25 2.25s-.95 2.25-2.25 2.25h-3.3"
      />
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M20.6 29.8v-8.6h2.4c2.4 0 4.1 1.75 4.1 4.3s-1.7 4.3-4.1 4.3h-2.4Z"
      />
      <circle cx="33.8" cy="25.5" r="4.2" stroke="currentColor" strokeWidth="2.6" fill="none" />
    </svg>
  );
}

export function formatPaymentMethodLabel(method = 'Cash') {
  return getPaymentMethodMeta(method).label;
}

export function PaymentMethodIcon({ method = 'cash', size = 22, className = '', useBrandColor = true }) {
  const key = normalizePaymentMethodKey(method);
  const meta = getPaymentMethodMeta(key);
  const color = useBrandColor ? meta.brandColor : 'currentColor';

  if (key === 'gcash') return <GcashIcon size={size} className={className} color={color} />;
  if (key === 'qr') return <QrPaymentIcon size={size} className={className} color={color} />;
  if (key === 'bpi') return <BpiIcon size={size} className={className} color={color} />;
  if (key === 'bdo') return <BdoIcon size={size} className={className} color={color} accentColor="#FDB913" />;
  return <PesoCashCoinIcon size={size} className={className} color={color} />;
}
