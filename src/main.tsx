import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';

// A tab left open across a new deployment asks for files that no longer exist: reload once to update.
const RELOAD_KEY = 'bms-reloaded-at';
window.addEventListener('vite:preloadError', () => {
  try {
    if (Date.now() - Number(sessionStorage.getItem(RELOAD_KEY) ?? 0) < 60_000) return;
    sessionStorage.setItem(RELOAD_KEY, String(Date.now()));
    window.location.reload();
  } catch { /* storage is blocked: the error boundary offers a manual reload */ }
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
