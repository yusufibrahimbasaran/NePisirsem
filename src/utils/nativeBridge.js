import { App as CapApp } from '@capacitor/app';
import { StatusBar, Style } from '@capacitor/status-bar';
import { getPlatform, isNativePlatform } from './platform';

/**
 * Syncs native status bar style and color with the app theme.
 */
export async function syncNativeStatusBar(theme) {
  if (!isNativePlatform()) return;
  try {
    await StatusBar.setStyle({
      style: theme === 'dark' ? Style.Dark : Style.Light
    });
    if (getPlatform() === 'android') {
      await StatusBar.setBackgroundColor({
        color: theme === 'dark' ? '#121212' : '#e0533c'
      });
    }
  } catch {
    // Ignore on platforms where StatusBar API is restricted
  }
}

/**
 * Registers Android hardware back button handler.
 * Returns a cleanup function to remove the listener.
 */
export function registerNativeBackButton(onBack) {
  if (!isNativePlatform() || getPlatform() !== 'android') {
    return () => {};
  }

  let listenerHandle = null;
  let removed = false;

  CapApp.addListener('backButton', () => {
    const handled = onBack();
    if (!handled) {
      CapApp.exitApp();
    }
  }).then((handle) => {
    if (removed) {
      handle.remove();
    } else {
      listenerHandle = handle;
    }
  }).catch(() => {});

  return () => {
    removed = true;
    if (listenerHandle) {
      listenerHandle.remove();
    }
  };
}
