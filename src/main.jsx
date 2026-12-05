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

// Register PWA Service Worker & listen for updates (skip inside native Capacitor shell)
if (!isNativePlatform() && 'serviceWorker' in navigator && (import.meta.env.PROD || window.location.hostname === 'localhost')) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').then(
      (registration) => {
        // If an updated worker is already waiting, prompt immediately
        if (registration.waiting) {
          window.dispatchEvent(new CustomEvent('sw-update-available', { detail: registration }));
        }

        // Listen for new workers being installed
        registration.addEventListener('updatefound', () => {
          const installingWorker = registration.installing;
          if (installingWorker) {
            installingWorker.addEventListener('statechange', () => {
              if (installingWorker.state === 'installed' && navigator.serviceWorker.controller) {
                // New content is available and ready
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
}
