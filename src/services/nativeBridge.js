import { Capacitor, registerPlugin } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
import { Share } from '@capacitor/share';
import { StatusBar, Style } from '@capacitor/status-bar';
import { formatMoney, formatOrderTitle } from '../data/managerDemo.js';

const WidgetBridge = registerPlugin('WidgetBridge');
const webTimers = new Map();
let channelsReady = false;

export const isNativeApp = () => {
  try {
    return Boolean(Capacitor?.isNativePlatform?.());
  } catch {
    return false;
  }
};

function stableNotifId(seed) {
  let hash = 0;
  const str = String(seed || 'ab');
  for (let i = 0; i < str.length; i += 1) {
    hash = ((hash << 5) - hash + str.charCodeAt(i)) | 0;
  }
  return Math.abs(hash % 2000000000) + 100;
}

export async function initNativeNotifications() {
  if (!isNativeApp()) return false;
  try {
    const perms = await LocalNotifications.checkPermissions();
    if (perms.display !== 'granted') {
      const req = await LocalNotifications.requestPermissions();
      if (req.display !== 'granted') return false;
    }
    if (!channelsReady && Capacitor.getPlatform() === 'android') {
      await LocalNotifications.createChannel({
        id: 'aquabest-tasks',
        name: 'Task Assignments & Order Updates',
        description: 'Live alerts when tasks are assigned or orders change status',
        importance: 4,
        visibility: 1,
        vibration: true
      });
      await LocalNotifications.createChannel({
        id: 'aquabest-alerts',
        name: 'Overdue Refill & Batch Cutoff Warnings',
        description: 'High-priority warnings for 15-minute overdue refills and upcoming delivery batches',
        importance: 5,
        visibility: 1,
        vibration: true
      });
      channelsReady = true;
    }
    return true;
  } catch {
    return false;
  }
}

export async function fireNativeNotification({ idKey, title, body, urgent = false, atDate = null }) {
  const id = stableNotifId(idKey || `${title}-${Date.now()}`);
  if (isNativeApp()) {
    try {
      const ok = await initNativeNotifications();
      if (!ok) return false;
      const item = {
        id,
        title,
        body,
        channelId: urgent ? 'aquabest-alerts' : 'aquabest-tasks',
        smallIcon: 'ic_launcher',
        autoCancel: true
      };
      if (atDate instanceof Date) {
        item.schedule = { at: atDate, allowWhileIdle: true };
      }
      await LocalNotifications.schedule({ notifications: [item] });
      return true;
    } catch {
      return false;
    }
  }
  return false;
}

export async function fireTaskAssignedNotification(order) {
  if (!order) return;
  const label = formatOrderTitle(order.customer, order.id);
  const qty = Number(order.quantity) || (order.items || []).reduce((n, it) => n + (Number(it.quantity) || 0), 0);
  await fireNativeNotification({
    idKey: `assign:${order.id}:${order.stage || order.status}`,
    title: `New Task Assigned: ${label}`,
    body: `${qty} gal · ${order.gallonLabel || order.service || 'Station Task'} — Open My Tasks to begin.`,
    urgent: false
  });
}

export async function scheduleRefillOverdueWarning(order, delayMinutes = 15, onWebFallback = null) {
  if (!order?.id) return;
  const idKey = `overdue:${order.id}`;
  const label = formatOrderTitle(order.customer, order.id);
  const fireAt = new Date(Date.now() + delayMinutes * 60 * 1000);

  if (isNativeApp()) {
    await fireNativeNotification({
      idKey,
      title: `Refill Overdue (${delayMinutes}m): ${label}`,
      body: `Still marked Refilling — finish sealing so delivery batches stay on schedule.`,
      urgent: true,
      atDate: fireAt
    });
  }

  if (webTimers.has(order.id)) clearTimeout(webTimers.get(order.id));
  const timer = setTimeout(() => {
    webTimers.delete(order.id);
    onWebFallback?.(`Warning: ${label} has been Refilling for ${delayMinutes} minutes!`);
  }, delayMinutes * 60 * 1000);
  webTimers.set(order.id, timer);
}

export async function cancelRefillOverdueWarning(orderId) {
  if (!orderId) return;
  if (webTimers.has(orderId)) {
    clearTimeout(webTimers.get(orderId));
    webTimers.delete(orderId);
  }
  if (isNativeApp()) {
    try {
      await LocalNotifications.cancel({
        notifications: [{ id: stableNotifId(`overdue:${orderId}`) }]
      });
    } catch {
      // Safe no-op
    }
  }
}

export async function fireBatchCutoffWarning(batchLabel, pendingCount) {
  await fireNativeNotification({
    idKey: `batch:${batchLabel}:${new Date().toLocaleDateString('en-CA')}`,
    title: `${batchLabel} Dispatch Soon!`,
    body: `${pendingCount} order${pendingCount === 1 ? '' : 's'} still not Ready for Delivery. Prioritize refilling now.`,
    urgent: true
  });
}

export async function fireCustomerStatusNotification(order) {
  if (!order?.id) return;
  const statusCopy = {
    Confirmed: 'Your order is confirmed and queued for refilling.',
    'Out for Delivery': 'Our AquaBest rider is on the way with your water!',
    Delivered: 'Your water order has been delivered. Thank you!'
  }[order.status];
  if (!statusCopy) return;
  await fireNativeNotification({
    idKey: `cust:${order.id}:${order.status}`,
    title: `Order #${order.id} · ${order.status}`,
    body: statusCopy,
    urgent: order.status === 'Out for Delivery'
  });
}

export async function triggerHaptic(kind = 'light') {
  if (!isNativeApp()) return;
  try {
    if (kind === 'success') {
      await Haptics.notification({ type: NotificationType.Success });
    } else if (kind === 'warning') {
      await Haptics.notification({ type: NotificationType.Warning });
    } else if (kind === 'medium') {
      await Haptics.impact({ style: ImpactStyle.Medium });
    } else {
      await Haptics.impact({ style: ImpactStyle.Light });
    }
  } catch {
    // Ignore unsupported devices
  }
}

export async function shareReceipt(order, itemsText = '') {
  if (!order) return false;
  const title = `AquaBest Receipt — ${order.id}`;
  const lines = [
    'AQUABEST MILAN RESIDENZE (Fairview, QC)',
    `Order: ${formatOrderTitle(order.customer, order.id)}`,
    order.gallonLabel ? `Gallon Label: ${order.gallonLabel}` : null,
    itemsText ? `Items: ${itemsText}` : null,
    `Total: ${formatMoney(order.amount ?? order.totalAmount ?? 0)}`,
    `Payment: ${order.paymentMethod || 'Cash'} (${order.paymentStatus || 'Paid'})`,
    `Status: ${order.status || order.stage || 'Completed'}`,
    'Thank you for choosing AquaBest!'
  ].filter(Boolean);
  const text = lines.join('\n');

  if (isNativeApp()) {
    try {
      await Share.share({ title, text, dialogTitle: 'Share AquaBest Receipt' });
      return true;
    } catch {
      return false;
    }
  }
  try {
    if (navigator?.share) {
      await navigator.share({ title, text });
      return true;
    }
    if (navigator?.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Ignore user cancellation
  }
  return false;
}

export async function syncNativeWidget(payload = {}) {
  if (!isNativeApp() || Capacitor.getPlatform() !== 'android') return;
  try {
    await WidgetBridge.updateWidget(payload);
  } catch {
    // Ignore if widget plugin unavailable
  }
}

export async function syncNativeStatusBar(theme = 'light') {
  if (!isNativeApp()) return;
  try {
    await StatusBar.setStyle({ style: theme === 'dark' ? Style.Dark : Style.Light });
  } catch {
    // Ignore
  }
}

export function consumeLaunchTarget() {
  try {
    const val = window.sessionStorage.getItem('aquabest_launch_target');
    if (val) window.sessionStorage.removeItem('aquabest_launch_target');
    return val || null;
  } catch {
    return null;
  }
}
