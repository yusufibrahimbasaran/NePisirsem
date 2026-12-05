import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
import { isNativePlatform } from './platform';

/**
 * Triggers a light/medium tactile impact on native mobile devices.
 * Safely no-ops on web browsers.
 */
export async function triggerHapticImpact(style = ImpactStyle.Light) {
  if (!isNativePlatform()) return;
  try {
    await Haptics.impact({ style });
  } catch {
    // Ignore if device haptics are unavailable
  }
}

/**
 * Triggers a notification haptic (success/warning/error) on native devices.
 */
export async function triggerHapticNotification(type = NotificationType.Success) {
  if (!isNativePlatform()) return;
  try {
    await Haptics.notification({ type });
  } catch {
    // Ignore if device haptics are unavailable
  }
}
