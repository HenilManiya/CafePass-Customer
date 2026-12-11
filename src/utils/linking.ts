import { Linking } from 'react-native';

/**
 * Safely opens an external URL if supported by the device.
 */
export async function openExternalUrl(url: string): Promise<void> {
  try {
    const supported = await Linking.canOpenURL(url);
    if (supported) {
      await Linking.openURL(url);
    }
  } catch {
    // Ignore malformed or unsupported external links
  }
}

/**
 * Opens a cafe location URL or falls back to a Google Maps search query.
 */
export function openCafeLocation(location: string): void {
  const loc = location.trim();
  if (!loc) return;
  const url = /^https?:\/\//i.test(loc)
    ? loc
    : `https://maps.google.com/?q=${encodeURIComponent(loc)}`;
  void openExternalUrl(url);
}

/**
 * Opens an Instagram profile URL or handle.
 */
export function openInstagram(instagram: string): void {
  const handle = instagram.trim();
  if (!handle) return;
  const url = /^https?:\/\//i.test(handle)
    ? handle
    : /^instagram\.com/i.test(handle)
      ? `https://${handle}`
      : `https://instagram.com/${handle.replace(/^@/, '')}`;
  void openExternalUrl(url);
}

/**
 * Opens the device dialer for the given phone number.
 */
export function openPhone(phone: string): void {
  const num = phone.trim();
  if (!num) return;
  void openExternalUrl(`tel:${num}`);
}

