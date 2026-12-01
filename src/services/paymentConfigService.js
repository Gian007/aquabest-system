// Fixed 4-Method AquaBest Payment System & Admin Payment Settings Service
// Strict allowed methods: 'cash', 'gcash', 'bpi', 'bdo'
// (QR payments are handled through GCash, BPI, and BDO QR codes.)
// Persists in Supabase (payment_configs + payment-qrs Storage + payment_config_audit_logs)
// with seamless localStorage fallback in Demo mode. Never hardcodes real account numbers or QR URLs.

import { formatSupabaseError, supabase, supabaseConfigured } from './supabaseClient.js';

export const PAYMENT_CONFIG_STORAGE_KEY = 'aquabest-payment-configs-v1';
export const PAYMENT_CONFIG_AUDIT_KEY = 'aquabest-payment-config-audit-v1';
export const MAX_QR_FILE_BYTES = 5 * 1024 * 1024; // 5 MB
export const ALLOWED_QR_MIME_TYPES = ['image/png', 'image/jpeg', 'image/webp'];

export const ALLOWED_PAYMENT_METHOD_IDS = Object.freeze(['cash', 'gcash', 'bpi', 'bdo']);

export const FIXED_PAYMENT_METHODS = [
  {
    id: 'cash',
    label: 'Cash',
    labelDelivery: 'Cash on Delivery (COD)',
    labelPickup: 'Cash at Station',
    descriptionDelivery: 'Pay directly in cash to the rider upon delivery handover.',
    descriptionPickup: 'Pay directly in cash at the AquaBest counter.',
    requiresQr: false,
    requiresAccount: false,
    brandColor: '#15803D',
    brandBg: 'rgba(21, 128, 61, 0.10)',
    brandBorder: 'rgba(21, 128, 61, 0.35)'
  },
  {
    id: 'gcash',
    label: 'GCash',
    labelDelivery: 'GCash',
    labelPickup: 'GCash',
    descriptionDelivery: 'Scan station GCash QR or transfer; verified by station staff.',
    descriptionPickup: 'Scan station GCash QR at counter; verified by station staff.',
    requiresQr: true,
    requiresAccount: true,
    accountNumberLabel: 'GCash Mobile Number',
    accountNumberPlaceholder: 'e.g. 09XX XXX XXXX',
    brandColor: '#007DFE',
    brandBg: 'rgba(0, 125, 254, 0.10)',
    brandBorder: 'rgba(0, 125, 254, 0.35)'
  },
  {
    id: 'bpi',
    label: 'BPI',
    labelDelivery: 'BPI',
    labelPickup: 'BPI',
    descriptionDelivery: 'Transfer via BPI QR or account; verified by station staff.',
    descriptionPickup: 'Transfer via BPI QR or account; verified by station staff.',
    requiresQr: true,
    requiresAccount: true,
    accountNumberLabel: 'BPI Account Number',
    accountNumberPlaceholder: 'Enter BPI account number',
    brandColor: '#B11116',
    brandBg: 'rgba(177, 17, 22, 0.10)',
    brandBorder: 'rgba(177, 17, 22, 0.35)'
  },
  {
    id: 'bdo',
    label: 'BDO',
    labelDelivery: 'BDO',
    labelPickup: 'BDO',
    descriptionDelivery: 'Transfer via BDO QR or account; verified by station staff.',
    descriptionPickup: 'Transfer via BDO QR or account; verified by station staff.',
    requiresQr: true,
    requiresAccount: true,
    accountNumberLabel: 'BDO Account Number',
    accountNumberPlaceholder: 'Enter BDO account number',
    brandColor: '#0033A0',
    accentColor: '#FDB913',
    brandBg: 'rgba(0, 51, 160, 0.10)',
    brandBorder: 'rgba(0, 51, 160, 0.35)'
  }
];

export const DIGITAL_PAYMENT_METHOD_IDS = ['gcash', 'bpi', 'bdo'];

function isSupabaseLiveMode() {
  const env = typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env : {};
  const envMode = String(env.VITE_DATA_MODE || '').trim().toLowerCase();
  if (envMode === 'demo') return false;
  if (String(env.MODE || '').trim().toLowerCase() === 'demo') return false;
  return supabaseConfigured && Boolean(supabase);
}

export function normalizePaymentMethodKey(method = 'cash') {
  const raw = String(method || '').trim().toLowerCase();
  if (!raw || raw === 'cash' || raw.includes('cod')) return 'cash';
  if (raw === 'bpi' || raw.includes('bpi')) return 'bpi';
  if (raw === 'bdo' || raw.includes('bdo')) return 'bdo';
  if (raw === 'gcash' || raw.includes('gcash')) return 'gcash';
  // Legacy standalone 'qr' / 'QR Payment' / 'QR Ph' records safely normalize to GCash
  if (raw === 'qr' || raw.includes('qr')) return 'gcash';
  // Legacy bank transfer / card demo records normalize to BPI
  if (raw.includes('bank') || raw.includes('card')) return 'bpi';
  return 'cash';
}

export function getPaymentMethodMeta(method = 'cash') {
  const key = normalizePaymentMethodKey(method);
  return FIXED_PAYMENT_METHODS.find((m) => m.id === key) || FIXED_PAYMENT_METHODS[0];
}

export function isDigitalPaymentMethod(method) {
  return DIGITAL_PAYMENT_METHOD_IDS.includes(normalizePaymentMethodKey(method));
}

export function createDefaultPaymentConfigs() {
  const map = {};
  for (const m of FIXED_PAYMENT_METHODS) {
    map[m.id] = {
      methodId: m.id,
      displayName: m.label,
      enabled: true,
      accountName: '',
      accountNumber: '',
      instructions:
        m.id === 'cash'
          ? 'Pay directly in cash upon checkout or delivery handover.'
          : `Transfer via ${m.label} QR or account and share your reference number for station verification.`,
      qrImagePath: '',
      qrImageUrl: '',
      updatedByName: 'Not configured',
      updatedAt: null
    };
  }
  return map;
}

function readLocalConfigs() {
  const defaults = createDefaultPaymentConfigs();
  if (typeof window === 'undefined' || !window.localStorage) return defaults;
  try {
    const raw = window.localStorage.getItem(PAYMENT_CONFIG_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);
    const merged = { ...defaults };
    for (const m of FIXED_PAYMENT_METHODS) {
      if (parsed && parsed[m.id]) {
        merged[m.id] = { ...defaults[m.id], ...parsed[m.id], methodId: m.id, displayName: m.label };
      }
    }
    return merged;
  } catch {
    return defaults;
  }
}

function writeLocalConfigs(configs) {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    const sanitized = {};
    for (const m of FIXED_PAYMENT_METHODS) {
      if (configs?.[m.id]) sanitized[m.id] = configs[m.id];
    }
    window.localStorage.setItem(PAYMENT_CONFIG_STORAGE_KEY, JSON.stringify(sanitized));
  } catch {
    // Ignore storage quota errors
  }
}

function readLocalAuditLogs() {
  if (typeof window === 'undefined' || !window.localStorage) return [];
  try {
    const raw = window.localStorage.getItem(PAYMENT_CONFIG_AUDIT_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function appendLocalAuditLog(entry) {
  const next = [entry, ...readLocalAuditLogs()].slice(0, 100);
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem(PAYMENT_CONFIG_AUDIT_KEY, JSON.stringify(next));
    } catch {
      // Ignore quota errors
    }
  }
  return next;
}

export function validateQrImageFile(file) {
  if (!file) return { valid: false, error: 'Select an image file first.' };
  const type = String(file.type || '').toLowerCase();
  if (!ALLOWED_QR_MIME_TYPES.includes(type)) {
    return { valid: false, error: 'Unsupported format. Please upload a PNG, JPG, or WEBP image.' };
  }
  if (Number(file.size || 0) > MAX_QR_FILE_BYTES) {
    return { valid: false, error: 'QR image exceeds the 5 MB maximum size limit.' };
  }
  return { valid: true, error: '' };
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.readAsDataURL(file);
  });
}

export async function loadPaymentConfigsWithStatus() {
  const local = readLocalConfigs();
  if (!isSupabaseLiveMode()) {
    return { configs: local, source: 'local', error: '' };
  }

  try {
    const { data, error } = await supabase.from('payment_configs').select('*');
    if (error) {
      return {
        configs: local,
        source: 'fallback',
        error: formatSupabaseError(error, 'payment_configs')
      };
    }
    if (!Array.isArray(data) || !data.length) {
      return {
        configs: local,
        source: 'supabase',
        error: ''
      };
    }

    const merged = createDefaultPaymentConfigs();
    for (const row of data) {
      const rawId = String(row.method_id || '').trim().toLowerCase();
      // Strictly ignore any legacy 'qr' row in DB so it never overwrites 'gcash'
      if (!ALLOWED_PAYMENT_METHOD_IDS.includes(rawId)) continue;

      let resolvedUrl = row.qr_image_url || '';
      if (row.qr_image_path && !resolvedUrl) {
        const { data: signed } = await supabase.storage
          .from('payment-qrs')
          .createSignedUrl(row.qr_image_path, 3600);
        if (signed?.signedUrl) resolvedUrl = signed.signedUrl;
      }
      merged[rawId] = {
        methodId: rawId,
        displayName: getPaymentMethodMeta(rawId).label,
        enabled: row.enabled !== false,
        accountName: row.account_name || '',
        accountNumber: row.account_number || '',
        instructions: row.instructions || merged[rawId].instructions,
        qrImagePath: row.qr_image_path || '',
        qrImageUrl: resolvedUrl,
        updatedByName: row.updated_by_name || 'Owner / Super Admin',
        updatedAt: row.updated_at || null
      };
    }
    writeLocalConfigs(merged);
    return { configs: merged, source: 'supabase', error: '' };
  } catch (err) {
    return {
      configs: local,
      source: 'fallback',
      error: formatSupabaseError(err, 'payment_configs')
    };
  }
}

export async function loadPaymentConfigs() {
  const { configs } = await loadPaymentConfigsWithStatus();
  return configs;
}

export async function loadPaymentConfigAuditLogsWithStatus() {
  const local = readLocalAuditLogs();
  if (!isSupabaseLiveMode()) {
    return { logs: local, source: 'local', error: '' };
  }
  try {
    const { data, error } = await supabase
      .from('payment_config_audit_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(50);
    if (error) {
      return {
        logs: local,
        source: 'fallback',
        error: formatSupabaseError(error, 'payment_config_audit_logs')
      };
    }
    const logs = (data || []).map((row) => ({
      id: row.id,
      methodId: normalizePaymentMethodKey(row.method_id),
      action: row.action,
      changedByName: row.changed_by_name || 'Owner / Super Admin',
      previousValues: row.previous_values || {},
      newValues: row.new_values || {},
      createdAt: row.created_at
    }));
    return { logs, source: 'supabase', error: '' };
  } catch (err) {
    return {
      logs: local,
      source: 'fallback',
      error: formatSupabaseError(err, 'payment_config_audit_logs')
    };
  }
}

export async function loadPaymentConfigAuditLogs() {
  const { logs } = await loadPaymentConfigAuditLogsWithStatus();
  return logs;
}

export async function savePaymentConfig(methodId, updates = {}, actor = { name: 'Owner / Super Admin' }) {
  const id = normalizePaymentMethodKey(methodId);
  const currentMap = readLocalConfigs();
  const prev = currentMap[id] || createDefaultPaymentConfigs()[id];
  const nowIso = new Date().toISOString();

  const nextEntry = {
    ...prev,
    methodId: id,
    displayName: getPaymentMethodMeta(id).label,
    enabled: updates.enabled !== undefined ? Boolean(updates.enabled) : prev.enabled,
    accountName: updates.accountName !== undefined ? String(updates.accountName).trim() : prev.accountName,
    accountNumber: updates.accountNumber !== undefined ? String(updates.accountNumber).trim() : prev.accountNumber,
    instructions: updates.instructions !== undefined ? String(updates.instructions).trim() : prev.instructions,
    qrImagePath: updates.qrImagePath !== undefined ? String(updates.qrImagePath) : prev.qrImagePath,
    qrImageUrl: updates.qrImageUrl !== undefined ? String(updates.qrImageUrl) : prev.qrImageUrl,
    updatedByName: actor?.name || 'Owner / Super Admin',
    updatedAt: nowIso
  };

  const auditEntry = {
    id: `PCA-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    methodId: id,
    action: updates._auditAction || 'Updated payment details',
    changedByName: actor?.name || 'Owner / Super Admin',
    previousValues: {
      accountName: prev.accountName,
      accountNumber: prev.accountNumber,
      hasQr: Boolean(prev.qrImageUrl || prev.qrImagePath),
      enabled: prev.enabled
    },
    newValues: {
      accountName: nextEntry.accountName,
      accountNumber: nextEntry.accountNumber,
      hasQr: Boolean(nextEntry.qrImageUrl || nextEntry.qrImagePath),
      enabled: nextEntry.enabled
    },
    createdAt: nowIso
  };

  if (isSupabaseLiveMode()) {
    const { error: upsertErr } = await supabase.from('payment_configs').upsert(
      {
        method_id: id,
        display_name: nextEntry.displayName,
        enabled: nextEntry.enabled,
        account_name: nextEntry.accountName,
        account_number: nextEntry.accountNumber,
        instructions: nextEntry.instructions,
        qr_image_path: nextEntry.qrImagePath,
        qr_image_url: nextEntry.qrImageUrl.startsWith('data:') ? '' : nextEntry.qrImageUrl,
        updated_by_name: nextEntry.updatedByName,
        updated_at: nowIso
      },
      { onConflict: 'method_id' }
    );
    if (upsertErr) {
      throw new Error(formatSupabaseError(upsertErr, 'payment_configs'));
    }

    const { error: auditErr } = await supabase.from('payment_config_audit_logs').insert({
      method_id: id,
      action: auditEntry.action,
      changed_by_name: auditEntry.changedByName,
      previous_values: auditEntry.previousValues,
      new_values: auditEntry.newValues,
      created_at: nowIso
    });
    if (auditErr) {
      throw new Error(formatSupabaseError(auditErr, 'payment_config_audit_logs'));
    }
  }

  const nextMap = { ...currentMap, [id]: nextEntry };
  writeLocalConfigs(nextMap);
  appendLocalAuditLog(auditEntry);

  return { configs: nextMap, entry: nextEntry, auditEntry };
}

export async function uploadPaymentQrImage(methodId, file, actor = { name: 'Owner / Super Admin' }) {
  const check = validateQrImageFile(file);
  if (!check.valid) throw new Error(check.error);

  const id = normalizePaymentMethodKey(methodId);
  const ext = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg';
  let qrImagePath = `qr-${id}-${Date.now()}.${ext}`;
  let qrImageUrl = '';

  if (isSupabaseLiveMode()) {
    const { error: uploadErr } = await supabase.storage
      .from('payment-qrs')
      .upload(qrImagePath, file, { upsert: true, contentType: file.type });
    if (uploadErr) {
      throw new Error(formatSupabaseError(uploadErr, 'storage:payment-qrs'));
    }
    const { data: signed, error: signErr } = await supabase.storage
      .from('payment-qrs')
      .createSignedUrl(qrImagePath, 60 * 60 * 24 * 7);
    if (signErr) {
      throw new Error(formatSupabaseError(signErr, 'storage:payment-qrs'));
    }
    qrImageUrl = signed?.signedUrl || '';
  } else {
    qrImageUrl = await readFileAsDataUrl(file);
    qrImagePath = `local/${qrImagePath}`;
  }

  return savePaymentConfig(
    id,
    { qrImagePath, qrImageUrl, _auditAction: `Uploaded ${getPaymentMethodMeta(id).label} QR image` },
    actor
  );
}

export async function removePaymentQrImage(methodId, actor = { name: 'Owner / Super Admin' }) {
  const id = normalizePaymentMethodKey(methodId);
  const current = readLocalConfigs()[id];
  if (isSupabaseLiveMode() && current?.qrImagePath && !current.qrImagePath.startsWith('local/')) {
    const { error: removeErr } = await supabase.storage.from('payment-qrs').remove([current.qrImagePath]);
    if (removeErr) {
      throw new Error(formatSupabaseError(removeErr, 'storage:payment-qrs'));
    }
  }
  return savePaymentConfig(
    id,
    { qrImagePath: '', qrImageUrl: '', _auditAction: `Removed ${getPaymentMethodMeta(id).label} QR image` },
    actor
  );
}

export function buildPaymentSnapshot(methodId, configMap = null, reference = '') {
  const id = normalizePaymentMethodKey(methodId);
  const meta = getPaymentMethodMeta(id);
  const cfg = (configMap || readLocalConfigs())[id] || {};
  return {
    methodId: id,
    methodLabel: meta.label,
    accountName: cfg.accountName || '',
    accountNumber: cfg.accountNumber || '',
    reference: String(reference || '').trim(),
    capturedAt: new Date().toISOString()
  };
}
