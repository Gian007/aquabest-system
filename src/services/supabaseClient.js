// Lightweight zero-dependency Supabase Auth & REST client.
// Works natively in browser, Capacitor WebView, and Node without requiring external SDK packages.

const env = typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env : {};
const url = String(env.VITE_SUPABASE_URL || '').replace(/\/+$/, '');
const anonKey = String(env.VITE_SUPABASE_ANON_KEY || '');
export const API_BASE_URL = String(env.VITE_API_BASE_URL || '').trim().replace(/\/+$/, '');

export const supabaseConfigured = Boolean(url && anonKey);

const SESSION_KEY = 'aquabest-supabase-auth-session-v1';

function readStoredSession() {
  if (typeof window === 'undefined' || !window.localStorage) return null;
  try {
    return JSON.parse(window.localStorage.getItem(SESSION_KEY) || 'null');
  } catch {
    return null;
  }
}

function writeStoredSession(session) {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    if (!session) window.localStorage.removeItem(SESSION_KEY);
    else window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {
    // Ignore quota errors
  }
}

async function authRequest(endpoint, body, accessToken = null) {
  const headers = {
    apikey: anonKey,
    'Content-Type': 'application/json'
  };
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`;
  const res = await fetch(`${url}/auth/v1/${endpoint}`, {
    method: 'POST',
    headers,
    body: JSON.stringify(body)
  });
  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    return {
      data: null,
      error: {
        status: res.status,
        message: payload.msg || payload.error_description || payload.error || `Auth request failed (${res.status})`
      }
    };
  }
  return { data: payload, error: null };
}

export const supabase = supabaseConfigured
  ? {
      auth: {
        async signUp({ email, password, options = {} }) {
          const { data, error } = await authRequest('signup', {
            email,
            password,
            data: options.data || {}
          });
          if (error) return { data: { user: null, session: null }, error };
          const user = data.user || data;
          const session = data.access_token ? { access_token: data.access_token, refresh_token: data.refresh_token, user } : null;
          if (session) writeStoredSession(session);
          return { data: { user, session }, error: null };
        },
        async signInWithPassword({ email, password }) {
          const { data, error } = await authRequest('token?grant_type=password', { email, password });
          if (error) return { data: { user: null, session: null }, error };
          const session = { access_token: data.access_token, refresh_token: data.refresh_token, user: data.user };
          writeStoredSession(session);
          return { data: { user: data.user, session }, error: null };
        },
        async verifyOtp({ email, token, type = 'signup' }) {
          const { data, error } = await authRequest('verify', { email, token, type });
          if (error) return { data: { user: null, session: null }, error };
          const session = data.access_token ? { access_token: data.access_token, refresh_token: data.refresh_token, user: data.user } : null;
          if (session) writeStoredSession(session);
          return { data: { user: data.user || data, session }, error: null };
        },
        async resend({ type = 'signup', email }) {
          const { error } = await authRequest('resend', { type, email });
          return { error };
        },
        async getSession() {
          return { data: { session: readStoredSession() }, error: null };
        },
        async signOut() {
          const session = readStoredSession();
          writeStoredSession(null);
          if (session?.access_token) {
            await authRequest('logout', {}, session.access_token).catch(() => {});
          }
          return { error: null };
        }
      }
    }
  : null;

export async function testSupabaseConnection() {
  if (!supabaseConfigured) {
    return {
      ok: false,
      message: 'Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY in .env (using local persistence mode).'
    };
  }
  try {
    const res = await fetch(`${url}/auth/v1/settings`, { headers: { apikey: anonKey } });
    if (!res.ok) {
      return { ok: false, message: `Supabase answered ${res.status}. Check that the URL and anon key are correct.` };
    }
    const settings = await res.json();
    return {
      ok: true,
      message: 'Connected to Supabase.',
      phoneLoginEnabled: Boolean(settings?.external?.phone),
      emailLoginEnabled: Boolean(settings?.external?.email)
    };
  } catch (err) {
    return { ok: false, message: 'Could not reach Supabase: ' + err.message };
  }
}
