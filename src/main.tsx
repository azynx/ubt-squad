import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
// Design layer is imported here rather than through CSS @import so it loads
// even when a host environment rewrites index.css.
import './design/fonts.css';
import './design/system.css';
import './design/legacy.css';
import './design/theme/legacy-themes.css';
import './design/theme/themes.css';
import './design/theme/sections.css';
import './design/theme/paper.css';
import './design/theme/backgrounds.css';
import { initAppearance } from './design/theme/theme';

initAppearance();

// Handwritten-note font is decorative: fetch it once the page is idle.
// (Safari lacks requestIdleCallback, although the DOM typings always declare it.)
const loadHandFont = () => void import('./design/fonts-hand.css');
const idle: ((cb: () => void, opts?: { timeout: number }) => number) | undefined =
  typeof window.requestIdleCallback === 'function' ? window.requestIdleCallback.bind(window) : undefined;
window.addEventListener('load', () => (idle ? idle(loadHandFont, { timeout: 4000 }) : setTimeout(loadHandFont, 1500)), { once: true });

// In production the entry stylesheet is preloaded without blocking the static
// first paint (see vite.config.ts); mount only once it has applied.
function appStylesReady(): Promise<void> {
  const link = document.querySelector<HTMLLinkElement>('link[data-app-css]');
  if (!link || link.rel === 'stylesheet') return Promise.resolve();
  return new Promise((resolve) => {
    const done = () => {
      if (link.rel !== 'stylesheet') link.rel = 'stylesheet';
      resolve();
    };
    link.addEventListener('load', done, { once: true });
    link.addEventListener('error', done, { once: true });
    setTimeout(done, 5000);
  });
}

appStylesReady().then(() => {
  ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
});
// Source of truth: GitHub azynx/ubt-squad main. If this file is missing or differs in another workspace, restore it from GitHub instead of recreating it.
