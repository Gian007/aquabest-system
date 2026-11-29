import { supabase, supabaseConfigured } from './supabaseClient.js';

export const CUSTOMER_ACCOUNTS_STORAGE_KEY = 'aquabest-customer-accounts-v1';
export const CUSTOMER_SESSION_STORAGE_KEY = 'aquabest-customer-session-v1';

export const normalizeEmail = (value) => String(value ?? '').trim().toLowerCase();
export const isValidEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(normalizeEmail(value));

// Accepts 09XXXXXXXXX, +639XXXXXXXXX, or 639XXXXXXXXX (with spaces/dashes); stores normalized 09XXXXXXXXX.
export function normalizePhonePH(input) {
  const digits = String(input ?? '').replace(/[\s()-]/g, '');
  if (/^09\d{9}$/.test(digits)) return digits;
  if (/^\+639\d{9}$/.test(digits)) return '0' + digits.slice(3);
  if (/^639\d{9}$/.test(digits)) return '0' + digits.slice(2);
  return null;
}

export function validatePasswordStrength(password) {
  const raw = String(password ?? '');
  const errors = [];
  if (raw.length < 8) errors.push('At least 8 characters');
  if (!/[A-Za-z]/.test(raw)) errors.push('At least one letter');
  if (!/\d/.test(raw)) errors.push('At least one number');
  const hasUpper = /[A-Z]/.test(raw);
  const hasSymbol = /[^A-Za-z0-9]/.test(raw);
  const score = Math.min(4, (raw.length >= 8 ? 1 : 0) + (/[A-Za-z]/.test(raw) && /\d/.test(raw) ? 1 : 0) + (hasUpper ? 1 : 0) + (hasSymbol || raw.length >= 12 ? 1 : 0));
  const label = score >= 4 ? 'Strong' : score === 3 ? 'Good' : score === 2 ? 'Fair' : 'Weak';
  return { valid: errors.length === 0, errors, score, label };
}

function getStorage(customStorage) {
  if (customStorage !== undefined) return customStorage;
  return typeof window !== 'undefined' ? window.localStorage : null;
}

function simpleHash(email, password) {
  const input = `${normalizeEmail(email)}::aquabest-v1::${String(password)}`;
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `h1_${(hash >>> 0).toString(16)}`;
}

function generateSixDigitCode() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

const DEFAULT_LOCAL_ACCOUNTS = [
  {
    id: 'CUST-DEMO-001',
    fullName: 'Liza Navarro',
    email: 'liza.navarro@aquabest.demo',
    phone: '09170001001',
    gallonLabel: 'T9-111',
    address: {
      street: 'Tower 9 Unit 111, Trees Residences',
      barangay: 'Fairview',
      city: 'Quezon City',
      landmark: 'Near Milan Residenze Gate'
    },
    passwordHash: simpleHash('liza.navarro@aquabest.demo', 'AquaBest2026'),
    emailVerified: true,
    verifiedAt: '2026-11-01T08:00:00+08:00',
    verificationCode: null,
    createdAt: '2026-11-01T08:00:00+08:00'
  }
];

function toPublicProfile(account) {
  if (!account) return null;
  return {
    id: account.id,
    fullName: account.fullName,
    email: account.email,
    phone: account.phone,
    gallonLabel: account.gallonLabel || '',
    address: {
      street: account.address?.street || '',
      barangay: account.address?.barangay || 'Fairview',
      city: account.address?.city || 'Quezon City',
      landmark: account.address?.landmark || ''
    },
    emailVerified: Boolean(account.emailVerified),
    verifiedAt: account.verifiedAt || null
  };
}

function readLocalAccounts(customStorage) {
  const storage = getStorage(customStorage);
  if (!storage || typeof storage.getItem !== 'function') return [...DEFAULT_LOCAL_ACCOUNTS];
  try {
    const raw = storage.getItem(CUSTOMER_ACCOUNTS_STORAGE_KEY);
    if (!raw) {
      storage.setItem(CUSTOMER_ACCOUNTS_STORAGE_KEY, JSON.stringify(DEFAULT_LOCAL_ACCOUNTS));
      return [...DEFAULT_LOCAL_ACCOUNTS];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length ? parsed : [...DEFAULT_LOCAL_ACCOUNTS];
  } catch {
    return [...DEFAULT_LOCAL_ACCOUNTS];
  }
}

function writeLocalAccounts(accounts, customStorage) {
  const storage = getStorage(customStorage);
  if (!storage || typeof storage.setItem !== 'function') return;
  try {
    storage.setItem(CUSTOMER_ACCOUNTS_STORAGE_KEY, JSON.stringify(accounts));
  } catch {
    // Ignore quota errors
  }
}

function writeLocalSession(profile, customStorage) {
  const storage = getStorage(customStorage);
  if (!storage || typeof storage.setItem !== 'function') return;
  try {
    if (!profile) storage.removeItem(CUSTOMER_SESSION_STORAGE_KEY);
    else storage.setItem(CUSTOMER_SESSION_STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore storage errors
  }
}

function readLocalSession(customStorage) {
  const storage = getStorage(customStorage);
  if (!storage || typeof storage.getItem !== 'function') return null;
  try {
    const raw = storage.getItem(CUSTOMER_SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.email) return null;
    // Reconcile latest verification state from accounts list
    const accounts = readLocalAccounts(customStorage);
    const live = accounts.find((a) => normalizeEmail(a.email) === normalizeEmail(parsed.email));
    return live ? toPublicProfile(live) : parsed;
  } catch {
    return null;
  }
}

function friendlyError(error) {
  const msg = (error?.message || '').toLowerCase();
  if (error?.status === 429 || msg.includes('rate limit') || msg.includes('seconds')) return 'Too many requests. Please wait a minute and try again.';
  if (msg.includes('invalid login') || msg.includes('invalid credentials')) return 'Incorrect email address or password.';
  if (msg.includes('already registered') || msg.includes('already exists')) return 'An account with this email already exists. Please sign in instead.';
  if (msg.includes('expired') || msg.includes('invalid') || msg.includes('token')) return 'That verification code is invalid or expired. Request a new one.';
  return error?.message || 'Something went wrong. Please try again.';
}

export async function signUpCustomer(
  { fullName, phone, email, password, confirmPassword, address, gallonLabel = '' },
  { storage, forceLocal = false } = {}
) {
  const cleanName = String(fullName ?? '').trim();
  const cleanEmail = normalizeEmail(email);
  const cleanPhone = normalizePhonePH(phone);
  const cleanStreet = String(address?.street ?? '').trim();
  const cleanBarangay = String(address?.barangay ?? '').trim();
  const cleanCity = String(address?.city ?? 'Quezon City').trim() || 'Quezon City';
  const cleanLandmark = String(address?.landmark ?? '').trim();
  const cleanLabel = String(gallonLabel ?? '').trim();

  if (cleanName.length < 2) throw new Error('Enter your full name.');
  if (!cleanPhone) throw new Error('Enter a valid Philippine mobile number (09XXXXXXXXX or +639XXXXXXXXX).');
  if (!isValidEmail(cleanEmail)) throw new Error('Enter a valid email address.');
  const strength = validatePasswordStrength(password);
  if (!strength.valid) throw new Error(`Password requirements: ${strength.errors.join(', ')}.`);
  if (password !== confirmPassword) throw new Error('Passwords do not match.');
  if (!cleanStreet || !cleanBarangay) throw new Error('Enter your default delivery street/unit and barangay.');

  if (supabaseConfigured && !forceLocal) {
    const { data, error } = await supabase.auth.signUp({
      email: cleanEmail,
      password,
      options: {
        data: {
          full_name: cleanName,
          phone: cleanPhone,
          gallon_label: cleanLabel,
          address: { street: cleanStreet, barangay: cleanBarangay, city: cleanCity, landmark: cleanLandmark }
        }
      }
    });
    if (error) throw new Error(friendlyError(error));
    const verified = Boolean(data.user?.email_confirmed_at);
    const profile = {
      id: data.user?.id || `cust-${Date.now()}`,
      fullName: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      gallonLabel: cleanLabel,
      address: { street: cleanStreet, barangay: cleanBarangay, city: cleanCity, landmark: cleanLandmark },
      emailVerified: verified,
      verifiedAt: data.user?.email_confirmed_at || null
    };
    writeLocalSession(profile, storage);
    return { customer: profile, requiresVerification: !verified, mode: 'supabase' };
  }

  const accounts = readLocalAccounts(storage);
  if (accounts.some((a) => normalizeEmail(a.email) === cleanEmail)) {
    throw new Error('An account with this email already exists. Please sign in instead.');
  }

  const code = generateSixDigitCode();
  const newAccount = {
    id: `CUST-${String(Date.now()).slice(-6)}`,
    fullName: cleanName,
    email: cleanEmail,
    phone: cleanPhone,
    gallonLabel: cleanLabel,
    address: { street: cleanStreet, barangay: cleanBarangay, city: cleanCity, landmark: cleanLandmark },
    passwordHash: simpleHash(cleanEmail, password),
    emailVerified: false,
    verifiedAt: null,
    verificationCode: code,
    verificationSentAt: new Date().toISOString(),
    createdAt: new Date().toISOString()
  };

  writeLocalAccounts([newAccount, ...accounts], storage);
  const profile = toPublicProfile(newAccount);
  writeLocalSession(profile, storage);
  return {
    customer: profile,
    requiresVerification: true,
    localVerificationCode: code,
    mode: 'local'
  };
}

export async function signInCustomer({ email, password }, { storage, forceLocal = false } = {}) {
  const cleanEmail = normalizeEmail(email);
  if (!isValidEmail(cleanEmail)) throw new Error('Enter a valid email address.');
  if (!password) throw new Error('Enter your password.');

  if (supabaseConfigured && !forceLocal) {
    const { data, error } = await supabase.auth.signInWithPassword({ email: cleanEmail, password });
    if (error) throw new Error(friendlyError(error));
    const meta = data.user?.user_metadata || {};
    const profile = {
      id: data.user.id,
      fullName: meta.full_name || cleanEmail.split('@')[0],
      email: data.user.email,
      phone: meta.phone || '',
      gallonLabel: meta.gallon_label || '',
      address: meta.address || { street: '', barangay: 'Fairview', city: 'Quezon City', landmark: '' },
      emailVerified: Boolean(data.user.email_confirmed_at),
      verifiedAt: data.user.email_confirmed_at || null
    };
    writeLocalSession(profile, storage);
    return { customer: profile, requiresVerification: !profile.emailVerified, mode: 'supabase' };
  }

  const accounts = readLocalAccounts(storage);
  const found = accounts.find((a) => normalizeEmail(a.email) === cleanEmail);
  if (!found || found.passwordHash !== simpleHash(cleanEmail, password)) {
    throw new Error('Incorrect email address or password.');
  }

  const profile = toPublicProfile(found);
  writeLocalSession(profile, storage);
  return {
    customer: profile,
    requiresVerification: !found.emailVerified,
    localVerificationCode: found.emailVerified ? null : found.verificationCode,
    mode: 'local'
  };
}

export async function verifyCustomerEmail({ email, code }, { storage, forceLocal = false } = {}) {
  const cleanEmail = normalizeEmail(email);
  const cleanCode = String(code ?? '').trim();
  if (!isValidEmail(cleanEmail)) throw new Error('Enter a valid email address.');
  if (!/^\d{6}$/.test(cleanCode)) throw new Error('Enter the 6-digit verification code sent to your email.');

  if (supabaseConfigured && !forceLocal) {
    const { data, error } = await supabase.auth.verifyOtp({ email: cleanEmail, token: cleanCode, type: 'signup' });
    if (error) throw new Error(friendlyError(error));
    const current = readLocalSession(storage);
    const verifiedProfile = {
      ...(current || { id: data.user?.id, email: cleanEmail, fullName: cleanEmail.split('@')[0], phone: '', address: { street: '', barangay: 'Fairview', city: 'Quezon City', landmark: '' } }),
      emailVerified: true,
      verifiedAt: new Date().toISOString()
    };
    writeLocalSession(verifiedProfile, storage);
    return { customer: verifiedProfile, mode: 'supabase' };
  }

  const accounts = readLocalAccounts(storage);
  const idx = accounts.findIndex((a) => normalizeEmail(a.email) === cleanEmail);
  if (idx < 0) throw new Error('Account not found. Please sign up first.');
  const target = accounts[idx];
  if (target.emailVerified) {
    const profile = toPublicProfile(target);
    writeLocalSession(profile, storage);
    return { customer: profile, mode: 'local' };
  }
  if (target.verificationCode !== cleanCode) {
    throw new Error('Verification code does not match. Check the code or tap Resend Verification Email.');
  }

  const updated = {
    ...target,
    emailVerified: true,
    verifiedAt: new Date().toISOString(),
    verificationCode: null
  };
  const nextAccounts = accounts.map((a, i) => (i === idx ? updated : a));
  writeLocalAccounts(nextAccounts, storage);
  const profile = toPublicProfile(updated);
  writeLocalSession(profile, storage);
  return { customer: profile, mode: 'local' };
}

export async function resendVerificationEmail(email, { storage, forceLocal = false } = {}) {
  const cleanEmail = normalizeEmail(email);
  if (!isValidEmail(cleanEmail)) throw new Error('Enter a valid email address.');

  if (supabaseConfigured && !forceLocal) {
    const { error } = await supabase.auth.resend({ type: 'signup', email: cleanEmail });
    if (error) throw new Error(friendlyError(error));
    return { sent: true, mode: 'supabase', sentAt: new Date().toISOString() };
  }

  const accounts = readLocalAccounts(storage);
  const idx = accounts.findIndex((a) => normalizeEmail(a.email) === cleanEmail);
  if (idx < 0) throw new Error('Account not found for that email address.');
  const nextCode = generateSixDigitCode();
  const nextAccounts = accounts.map((a, i) =>
    i === idx ? { ...a, verificationCode: nextCode, verificationSentAt: new Date().toISOString() } : a
  );
  writeLocalAccounts(nextAccounts, storage);
  return {
    sent: true,
    localVerificationCode: nextCode,
    mode: 'local',
    sentAt: new Date().toISOString()
  };
}

export function getCustomerSession({ storage } = {}) {
  return readLocalSession(storage);
}

export async function signOutCustomer({ storage } = {}) {
  if (supabaseConfigured) {
    try {
      await supabase.auth.signOut();
    } catch {
      // Ignore network failure during logout
    }
  }
  writeLocalSession(null, storage);
}

export function canCustomerPlaceOrder(customer) {
  return Boolean(customer && customer.email && customer.emailVerified === true);
}

export const DEMO_VERIFIED_CUSTOMER = Object.freeze({
  email: 'liza.navarro@aquabest.demo',
  password: 'AquaBest2026',
  fullName: 'Liza Navarro'
});
