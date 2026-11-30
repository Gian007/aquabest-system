// Capacitor Mobile-Safe File Export & Share Helper (Phase 3 & Phase 4)
// On Capacitor Android/iOS WebViews, `<a download>` and `doc.save()` fail silently.
// This helper detects Capacitor.isNativePlatform(), writes Base64 into Directory.Cache
// via @capacitor/filesystem, and opens the native Save/Share sheet via @capacitor/share.
// On desktop web browsers, it uses standard doc.save() / anchor download.

import { Capacitor } from '@capacitor/core';
import { Directory, Filesystem } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';

export async function exportJsPdfDocument(doc, filename, title = 'AquaBest Report') {
  if (Capacitor.isNativePlatform()) {
    try {
      const dataUri = doc.output('datauristring');
      const base64Data = dataUri.includes(',') ? dataUri.split(',')[1] : dataUri;
      const safeName = filename.replace(/[^a-zA-Z0-9._-]/g, '_');
      const written = await Filesystem.writeFile({
        path: safeName,
        data: base64Data,
        directory: Directory.Cache,
        recursive: true
      });
      await Share.share({
        title,
        text: `AquaBest PDF Report: ${safeName}`,
        url: written.uri,
        dialogTitle: 'Save or Share PDF Report'
      });
      return { filename: safeName, mode: 'capacitor', uri: written.uri };
    } catch (err) {
      // Fallback to browser download if native share is dismissed or unavailable
      console.warn('Capacitor PDF share fallback:', err);
    }
  }
  doc.save(filename);
  return { filename, mode: 'web' };
}

async function urlToBase64(imageUrl) {
  if (String(imageUrl || '').startsWith('data:')) {
    return imageUrl.split(',')[1] || '';
  }
  const res = await fetch(imageUrl);
  if (!res.ok) throw new Error('Could not fetch QR image.');
  const blob = await res.blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const str = String(reader.result || '');
      resolve(str.includes(',') ? str.split(',')[1] : str);
    };
    reader.onerror = () => reject(new Error('Could not encode QR image.'));
    reader.readAsDataURL(blob);
  });
}

export async function downloadQrImage(imageUrl, filename = 'AquaBest_Payment_QR.png', title = 'AquaBest Payment QR') {
  if (!imageUrl) throw new Error('No QR image available to download.');
  const safeName = filename.replace(/[^a-zA-Z0-9._-]/g, '_');

  if (Capacitor.isNativePlatform()) {
    const base64Data = await urlToBase64(imageUrl);
    const written = await Filesystem.writeFile({
      path: safeName,
      data: base64Data,
      directory: Directory.Cache,
      recursive: true
    });
    await Share.share({
      title,
      text: `Save or share ${title}`,
      url: written.uri,
      dialogTitle: 'Save Payment QR'
    });
    return { filename: safeName, mode: 'capacitor' };
  }

  let href = imageUrl;
  let revoke = false;
  if (!String(imageUrl).startsWith('data:')) {
    try {
      const res = await fetch(imageUrl);
      const blob = await res.blob();
      href = URL.createObjectURL(blob);
      revoke = true;
    } catch {
      href = imageUrl;
    }
  }
  const link = document.createElement('a');
  link.href = href;
  link.download = safeName;
  link.rel = 'noopener noreferrer';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  if (revoke) setTimeout(() => URL.revokeObjectURL(href), 2000);
  return { filename: safeName, mode: 'web' };
}
