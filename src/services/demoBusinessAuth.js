// Business portal session helper.
// Supports live Supabase Auth email/password login (resolving role from public.employees or user_metadata)
// and retains quick local demo accounts (admin/manager/staff) for offline previewing.

import { formatSupabaseError, supabase, supabaseConfigured } from './supabaseClient.js';

export const DEMO_BUSINESS_ACCOUNTS = Object.freeze([
  { username: 'admin', password: 'admin', role: 'owner', label: 'Super Admin' },
  { username: 'manager', password: 'manager', role: 'manager', label: 'Manager' },
  { username: 'staff', password: 'staff', role: 'staff', label: 'Operations Staff (Refill + Delivery)' }
]);

const SESSION_KEY = 'aquabest-business-demo-session-v1';
const ALLOWED_ROLES = new Set(['owner', 'manager', 'staff']);

function roleLabel(role) {
  if (role === 'owner') return 'Super Admin';
  if (role === 'manager') return 'Manager';
  return 'Operations Staff (Refill + Delivery)';
}

function saveSession(session) {
  try {
    if (!session) window.sessionStorage.removeItem(SESSION_KEY);
    else window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {
    // browser storage unavailable
  }
}

export function loginDemoBusiness(username, password) {
  const account = DEMO_BUSINESS_ACCOUNTS.find(
    (entry) => entry.username === username.trim().toLowerCase() && entry.password === password
  );
  if (!account) return null;
  const session = {
    role: account.role,
    username: account.username,
    label: account.label,
    authMode: 'demo'
  };
  saveSession(session);
  return session;
}

export async function loginBusinessAccount(identity, password) {
  const clean = String(identity || '').trim();
  const demoMatch = loginDemoBusiness(clean, password);
  if (demoMatch) return demoMatch;

  if (clean.includes('@') && supabaseConfigured && supabase) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: clean.toLowerCase(),
      password
    });
    if (error) {
      throw new Error(formatSupabaseError(error, 'business-auth'));
    }

    let resolvedRole = String(data.user?.user_metadata?.role || '').trim().toLowerCase();
    let displayName = String(data.user?.user_metadata?.full_name || '').trim();

    if (data.user?.id) {
      const { data: empRow } = await supabase
        .from('employees')
        .select('role, full_name, status')
        .eq('auth_user_id', data.user.id)
        .maybeSingle();
      if (empRow) {
        if (empRow.status && empRow.status !== 'active') {
          await supabase.auth.signOut().catch(() => {});
          throw new Error('This employee account is inactive or suspended. Contact the station owner.');
        }
        if (empRow.role) resolvedRole = String(empRow.role).trim().toLowerCase();
        if (empRow.full_name) displayName = empRow.full_name;
      }
    }

    if (!ALLOWED_ROLES.has(resolvedRole)) {
      await supabase.auth.signOut().catch(() => {});
      throw new Error('This account does not have an assigned AquaBest business role (staff, manager, or owner).');
    }

    const session = {
      role: resolvedRole,
      username: data.user.email || clean.toLowerCase(),
      label: displayName || roleLabel(resolvedRole),
      authMode: 'supabase',
      userId: data.user.id
    };
    saveSession(session);
    return session;
  }

  return null;
}

export function getDemoBusinessSession() {
  try {
    const value = JSON.parse(window.sessionStorage.getItem(SESSION_KEY) || 'null');
    if (!value || !ALLOWED_ROLES.has(value.role)) return null;
    if (value.authMode === 'supabase' && value.username) {
      return {
        username: value.username,
        role: value.role,
        label: value.label || roleLabel(value.role),
        authMode: 'supabase',
        userId: value.userId || null
      };
    }
    return DEMO_BUSINESS_ACCOUNTS.some((a) => a.username === value.username && a.role === value.role)
      ? { username: value.username, role: value.role, label: value.label, authMode: 'demo' }
      : null;
  } catch {
    return null;
  }
}

export function logoutDemoBusiness() {
  if (supabaseConfigured && supabase) {
    supabase.auth.signOut().catch(() => {});
  }
  saveSession(null);
}
