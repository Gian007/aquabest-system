// Frontend REST API client for the local SQLite/Express backend.
// Supports configurable VITE_API_BASE_URL (for Capacitor APK/iOS connecting to LAN or public tunnel)
// with seamless fallback to relative '/api' (proxied by Vite dev server to http://127.0.0.1:8787).

const env = typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env : {};
const ENV_API_BASE = String(env.VITE_API_BASE_URL || '').trim().replace(/\/+$/, '');

export function getApiBaseUrl() {
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      const override = String(window.localStorage.getItem('aquabest-api-base-url') || '').trim().replace(/\/+$/, '');
      if (override) return override;
    } catch {
      // Ignore storage access errors
    }
  }
  return ENV_API_BASE;
}

export function resolveApiUrl(path) {
  const base = getApiBaseUrl();
  if (!base) return path;
  return `${base}${path.startsWith('/') ? path : `/${path}`}`;
}

async function request(path, options = {}) {
  let res;
  const targetUrl = resolveApiUrl(path);
  try {
    res = await fetch(targetUrl, {
      headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
      ...options
    });
  } catch {
    throw new Error(
      `Backend API is unreachable at ${targetUrl}. Start it with npm run dev:backend or check VITE_API_BASE_URL.`
    );
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export const apiClient = {
  getBaseUrl: getApiBaseUrl,
  health: () => request('/api/health'),
  getOrders: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/api/orders${qs ? `?${qs}` : ''}`);
  },
  createOrder: payload => request('/api/orders', { method: 'POST', body: JSON.stringify(payload) }),
  updateOrder: (id, patch) => request(`/api/orders/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify(patch) }),

  getInventory: () => request('/api/inventory'),
  recordInventoryMovement: payload => request('/api/inventory/movements', { method: 'POST', body: JSON.stringify(payload) }),

  getExpenses: () => request('/api/expenses'),
  createExpense: payload => request('/api/expenses', { method: 'POST', body: JSON.stringify(payload) }),
  updateExpense: (id, patch) => request(`/api/expenses/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify(patch) }),

  completeRefill: payload => request('/api/refills', { method: 'POST', body: JSON.stringify(payload) }),
  getContainerMovements: () => request('/api/container-movements'),
  recordContainerMovement: payload => request('/api/container-movements', { method: 'POST', body: JSON.stringify(payload) }),
  getLentAssets: () => request('/api/lent-assets'),
  createLentAsset: payload => request('/api/lent-assets', { method: 'POST', body: JSON.stringify(payload) }),
  updateLentAsset: (id, patch) => request(`/api/lent-assets/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify(patch) }),

  getTrips: () => request('/api/trips'),
  importDemo: payload => request('/api/import/demo', { method: 'POST', body: JSON.stringify(payload) })
};
