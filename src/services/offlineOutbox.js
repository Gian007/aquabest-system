// Persistent Offline Outbox & Connectivity Auto-Merge Engine (Phase 2)
// Operational Rules:
//   - Offline Shared Queues: Read-only (no Claim / double-claim prevention)
//   - Offline My Tasks: Full completion support (delivered/collected qty, COD cash, proof photo)
//   - Auto-Merge on Reconnect: Every queued completion carries a unique `client_event_id`
//     for idempotent, duplicate-free merging into Supabase once connectivity returns.

import { checkSupabaseReachable, supabaseConfigured } from './supabaseClient.js';

export const OFFLINE_OUTBOX_KEY = 'aquabest-offline-outbox-v1';

export function makeClientEventId(prefix = 'ev', entityId = '') {
  const safeEntity = String(entityId || 'task').replace(/[^a-zA-Z0-9_-]/g, '');
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${safeEntity}-${Date.now()}-${rand}`;
}

export function readOfflineOutbox() {
  if (typeof window === 'undefined' || !window.localStorage) return [];
  try {
    const raw = window.localStorage.getItem(OFFLINE_OUTBOX_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function writeOfflineOutbox(items) {
  if (typeof window === 'undefined' || !window.localStorage) return [];
  try {
    window.localStorage.setItem(OFFLINE_OUTBOX_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors
  }
  return items;
}

export function enqueueOfflineTaskEvent(event) {
  const current = readOfflineOutbox();
  const clientEventId = event.client_event_id || makeClientEventId(event.type || 'task', event.orderId);
  if (current.some((e) => e.client_event_id === clientEventId)) {
    return current;
  }
  const record = {
    ...event,
    client_event_id: clientEventId,
    queuedAt: event.queuedAt || new Date().toISOString(),
    syncStatus: 'pending',
    attempts: 0,
    lastError: ''
  };
  const next = [...current, record];
  writeOfflineOutbox(next);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('aquabest-outbox-updated', { detail: { count: next.length } }));
  }
  return next;
}

export function getPendingOutboxCount() {
  return readOfflineOutbox().filter((item) => item.syncStatus !== 'synced').length;
}

export async function flushOfflineOutbox(syncHandler) {
  const queue = readOfflineOutbox();
  const pending = queue.filter((item) => item.syncStatus !== 'synced');
  if (!pending.length) {
    return { syncedCount: 0, failedCount: 0, remaining: 0 };
  }

  let syncedCount = 0;
  let failedCount = 0;
  const remaining = [];

  for (const item of queue) {
    if (item.syncStatus === 'synced') continue;
    try {
      await syncHandler(item);
      syncedCount += 1;
    } catch (err) {
      failedCount += 1;
      remaining.push({
        ...item,
        attempts: (Number(item.attempts) || 0) + 1,
        lastError: err?.message || 'Sync error'
      });
    }
  }

  writeOfflineOutbox(remaining);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent('aquabest-outbox-updated', {
        detail: { count: remaining.length, syncedCount, failedCount }
      })
    );
  }
  return { syncedCount, failedCount, remaining: remaining.length };
}

export async function detectEffectiveOnlineStatus() {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return { online: false, supabaseReachable: false };
  }
  if (!supabaseConfigured) {
    return { online: true, supabaseReachable: false };
  }
  const reachable = await checkSupabaseReachable();
  return { online: reachable, supabaseReachable: reachable };
}
