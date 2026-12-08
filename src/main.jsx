import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { SplashScreen } from '@capacitor/splash-screen'
import './index.css'
import App from './App.jsx'
import { isNativePlatform } from './utils/platform.js'
import { hydrateNativeStorage } from './utils/storage.js'

async function bootstrapApp() {
  await hydrateNativeStorage();

  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );

  if (isNativePlatform()) {
    SplashScreen.hide().catch(() => {});
  }
}

bootstrapApp();

// Register PWA Service Worker only in production; in dev mode unregister stale workers & clear caches
if (!isNativePlatform() && 'serviceWorker' in navigator) {
  if (import.meta.env.PROD) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js').then(
        (registration) => {
          if (registration.waiting) {
            window.dispatchEvent(new CustomEvent('sw-update-available', { detail: registration }));
          }

          registration.addEventListener('updatefound', () => {
            const installingWorker = registration.installing;
            if (installingWorker) {
              installingWorker.addEventListener('statechange', () => {
                if (installingWorker.state === 'installed' && navigator.serviceWorker.controller) {
                  window.dispatchEvent(new CustomEvent('sw-update-available', { detail: registration }));
                }
              });
            }
          });
        },
        (err) => {
          console.warn('PWA ServiceWorker registration failed:', err);
        }
      );
    });
  } else {
    navigator.serviceWorker.getRegistrations().then((regs) => {
      regs.forEach((reg) => reg.unregister());
    }).catch(() => {});
    if ('caches' in window) {
      caches.keys().then((keys) => {
        keys.forEach((key) => caches.delete(key));
      }).catch(() => {});
    }
  }
}
