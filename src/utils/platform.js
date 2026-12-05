/**
 * Platform detection helpers for Web, PWA, and Capacitor native apps.
 */

export function isNativePlatform() {
  if (typeof window === 'undefined') return false;
  return Boolean(window.Capacitor?.isNativePlatform?.());
}

export function getPlatform() {
  if (typeof window === 'undefined') return 'web';
  return window.Capacitor?.getPlatform?.() || 'web';
}
