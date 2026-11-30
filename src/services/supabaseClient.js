// Official Supabase BaaS client for AquaBest (React 19 + Vite 8 + Capacitor Mobile).
// Automatically activates when VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are configured in .env;
// returns null cleanly when unconfigured so the app falls back to local Demo mode without crashing.

import { createClient } from '@supabase/supabase-js';

const env = typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env : {};
export const supabaseUrl = String(env.VITE_SUPABASE_URL || '').trim().replace(/\/+$/, '');
const supabaseAnonKey = String(env.VITE_SUPABASE_ANON_KEY || '').trim();

export const supabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase = supabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        storageKey: 'aquabest-supabase-auth-session-v1'
      }
    })
  : null;

export async function checkSupabaseReachable(timeoutMs = 4500) {
  if (!supabaseConfigured) return false;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return false;
  if (typeof fetch !== 'function') return false;
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
  try {
    const res = await fetch(`${supabaseUrl}/auth/v1/settings`, {
      headers: { apikey: supabaseAnonKey },
      signal: controller?.signal
    });
    return res.ok;
  } catch {
    return false;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export async function testSupabaseConnection() {
  if (!supabaseConfigured) {
    return {
      ok: false,
      message: 'Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY in .env (running in local Demo mode).'
    };
  }
  try {
    const res = await fetch(`${supabaseUrl}/auth/v1/settings`, {
      headers: { apikey: supabaseAnonKey }
    });
    if (!res.ok) {
      return {
        ok: false,
        message: `Supabase answered ${res.status}. Verify VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.`
      };
    }
    const settings = await res.json().catch(() => ({}));
    return {
      ok: true,
      message: 'Connected to Supabase BaaS.',
      phoneLoginEnabled: Boolean(settings?.external?.phone),
      emailLoginEnabled: Boolean(settings?.external?.email)
    };
  } catch (err) {
    return {
      ok: false,
      message: `Could not reach Supabase: ${err?.message || 'network error'}`
    };
  }
}
