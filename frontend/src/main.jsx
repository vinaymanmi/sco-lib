import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './index.css';
import { libraryApi } from './services/api';

// Capture browser's native PWA/WebAPK install prompt as early as possible
if (typeof window !== 'undefined') {
  window.__scoInstallPrompt = null;
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    window.__scoInstallPrompt = e;
    window.dispatchEvent(new Event('sco-install-prompt-ready'));
  });
}

// Register valid Service Worker for offline shell & Android WebAPK installability
if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/sw.js')
      .then((reg) => {
        reg.update().catch(() => {});
      })
      .catch(() => {});
  });
}

// Kick off core data prefetch immediately so pages render without waiting
libraryApi.prefetchCore();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
