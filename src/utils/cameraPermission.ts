import { Linking, Platform } from 'react-native';

interface CameraPermissionResult {
  granted: boolean;
  canAskAgain?: boolean;
}

/**
 * Requests camera permission cleanly on both web (including iOS Chrome HTTPS check) and native.
 * Returns a user-facing hint string if permission could not be granted, or null on success.
 */
export async function requestCameraWithHint(
  requestPermission: () => Promise<CameraPermissionResult>
): Promise<string | null> {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && (!window.isSecureContext || !navigator?.mediaDevices?.getUserMedia)) {
      return 'Camera on iOS Chrome requires HTTPS (e.g. your deployed Netlify URL). Plain http:// local IP URLs block camera access.';
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      stream.getTracks().forEach((t) => t.stop());
    } catch (err: any) {
      return err?.name === 'NotAllowedError'
        ? 'Camera permission is blocked. On iPhone: open Settings → Chrome → Camera and allow access, then reload.'
        : err?.message || 'Unable to access camera in this browser.';
    }
  }

  const res = await requestPermission();
  if (!res?.granted) {
    if (Platform.OS !== 'web' && res && !res.canAskAgain) {
      void Linking.openSettings();
      return 'Camera permission was denied. Please enable it in device settings.';
    }
    return 'Camera permission was not granted. Please allow camera access and try again.';
  }

  return null;
}

