import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { AccessibilityProvider } from './services/accessibilityContext.tsx';
import './index.css';

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // Gracefully skip if browser or sandbox blocks service workers
    });
  });
}

createRoot(document.getElementById('root')!).render(
  <AccessibilityProvider>
    <App />
  </AccessibilityProvider>
);
