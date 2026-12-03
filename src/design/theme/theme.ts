// Appearance preferences: theme, accent colour and the light theme's background.
//
// Stored in localStorage only (the Firestore user profile has no settings
// field: firestore.rules allow-lists profile keys). index.html applies the
// same keys before first paint, so keep THEME_KEY / ACCENT_KEY / LIGHT_BG_KEY and the
// resolve logic in sync with the inline script there.
import { useCallback, useEffect, useState } from 'react';

export type ThemeChoice = 'auto' | 'dark' | 'light' | 'focus' | 'galaxy' | 'newyear' | 'gold';
export type ResolvedTheme = Exclude<ThemeChoice, 'auto'>;
export type AccentChoice = 'yellow' | 'pink' | 'blue' | 'violet' | 'orange' | 'mint';
/** Background of the light theme (<html data-bg>), see paper.css and backgrounds.css. */
export type LightBg = 'paper' | 'clouds' | 'marble' | 'silk' | 'classic';

export const THEME_KEY = 'ubt_theme';
export const ACCENT_KEY = 'ubt_accent';
export const LIGHT_BG_KEY = 'ubt_light_bg';
export const THEME_EVENT = 'ubt-appearance';
const NY_DEFAULT_MIGRATION_KEY = 'ubt_ny2026_default_v1';

// In-memory fallbacks so sandboxed iframes (e.g., Google AI Studio) still start in New Year 3D
// and support manual theme switching even if localStorage is restricted.
let memTheme: ThemeChoice = 'newyear';
let memAccent: AccentChoice = 'yellow';
let memBg: LightBg = 'paper';
let seasonMigrated = false;

const THEMES: ThemeChoice[] = ['auto', 'dark', 'light', 'focus', 'galaxy', 'newyear', 'gold'];
const ACCENTS: AccentChoice[] = ['yellow', 'pink', 'blue', 'violet', 'orange', 'mint'];
const LIGHT_BGS: LightBg[] = ['paper', 'clouds', 'marble', 'silk', 'classic'];

/** Browser chrome colour for each light background. */
const LIGHT_BG_CHROME: Record<LightBg, string> = {
  paper: '#233c72',
  clouds: '#e4eaf2',
  marble: '#f4f4f3',
  silk: '#eceef2',
  classic: '#f1f1ef',
};

/** Browser chrome colour (status bar / tab strip) per theme. */
export const THEME_CHROME: Record<ResolvedTheme, string> = {
  dark: '#121212',
  light: '#eeebe4',
  focus: '#f6f1e7',
  galaxy: '#0b0d26',
  newyear: '#07131d',
  gold: '#1e1611',
};

function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* private mode: the choice lasts for this visit only */
  }
}

function ensureNewYearDefault() {
  if (seasonMigrated) return;
  seasonMigrated = true;
  try {
    if (localStorage.getItem(NY_DEFAULT_MIGRATION_KEY) !== '1') {
      localStorage.setItem(THEME_KEY, 'newyear');
      localStorage.setItem(NY_DEFAULT_MIGRATION_KEY, '1');
      memTheme = 'newyear';
    }
  } catch {
    /* sandboxed iframe / private mode: memTheme already defaults to 'newyear' */
  }
}

export function getThemeChoice(): ThemeChoice {
  ensureNewYearDefault();
  const v = read(THEME_KEY) as ThemeChoice | null;
  // Everyone starts on the 3D New Year season look; other themes stay one tap away in Appearance.
  return v && THEMES.includes(v) ? v : memTheme;
}

export function getAccentChoice(): AccentChoice {
  const v = read(ACCENT_KEY) as AccentChoice | null;
  return v && ACCENTS.includes(v) ? v : memAccent;
}

export function getLightBg(): LightBg {
  const v = read(LIGHT_BG_KEY) as LightBg | null;
  return v && LIGHT_BGS.includes(v) ? v : memBg;
}

const prefersLight = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: light)').matches;

export function resolveTheme(choice: ThemeChoice): ResolvedTheme {
  if (choice !== 'auto') return choice;
  return prefersLight() ? 'light' : 'dark';
}

export function applyAppearance(choice: ThemeChoice, accent: AccentChoice) {
  const root = document.documentElement;
  const theme = resolveTheme(choice);
  const bg = getLightBg();
  // Skip untouched attributes: each write restyles the whole page.
  if (root.getAttribute('data-theme') !== theme) root.setAttribute('data-theme', theme);
  if (root.getAttribute('data-accent') !== accent) root.setAttribute('data-accent', accent);
  if (root.getAttribute('data-bg') !== bg) root.setAttribute('data-bg', bg);
  const scheme = theme === 'light' || theme === 'focus' ? 'light' : 'dark';
  const chrome = theme === 'light' ? LIGHT_BG_CHROME[bg] : THEME_CHROME[theme];
  document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute('content', chrome));
  document.querySelector('meta[name="color-scheme"]')?.setAttribute('content', scheme);
}

/** Screen point the new look grows from (centre of the pressed control). */
export type RevealOrigin = { x: number; y: number };

type ViewTransitionDoc = Document & { startViewTransition?: (update: () => void) => unknown };
let switching = false;

/**
 * Applies a change with a View Transition: the new look is revealed as a
 * circle growing from `origin` (or a short cross-fade). The browser swaps two
 * snapshots on the compositor, so the reveal stays smooth while the page
 * restyles underneath. Instant with prefers-reduced-motion or without
 * View Transitions support.
 */
function transition(update: () => void, origin?: RevealOrigin) {
  const doc = document as ViewTransitionDoc;
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if (reduce || switching || typeof doc.startViewTransition !== 'function') {
    update();
    return;
  }
  const root = document.documentElement;
  const x = origin?.x ?? window.innerWidth / 2;
  const y = origin?.y ?? window.innerHeight / 2;
  const r = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
  root.style.setProperty('--vt-x', `${Math.round(x)}px`);
  root.style.setProperty('--vt-y', `${Math.round(y)}px`);
  root.style.setProperty('--vt-r', `${Math.ceil(r)}px`);
  root.toggleAttribute('data-vt-reveal', Boolean(origin));
  switching = true;
  const vt = doc.startViewTransition(update) as { finished?: Promise<void> };
  const done = () => {
    switching = false;
    root.removeAttribute('data-vt-reveal');
  };
  if (vt?.finished) vt.finished.then(done, done);
  else done();
  // A hidden tab can pause the transition forever; never block later switches.
  window.setTimeout(done, 1200);
}

/** Saves any of theme / accent / light background and applies them in one go. */
export function updateAppearance(
  patch: { theme?: ThemeChoice; accent?: AccentChoice; bg?: LightBg },
  origin?: RevealOrigin,
) {
  if (patch.theme) {
    memTheme = patch.theme;
    write(THEME_KEY, patch.theme);
  }
  if (patch.accent) {
    memAccent = patch.accent;
    write(ACCENT_KEY, patch.accent);
  }
  if (patch.bg) {
    memBg = patch.bg;
    write(LIGHT_BG_KEY, patch.bg);
  }
  transition(() => {
    applyAppearance(getThemeChoice(), getAccentChoice());
    window.dispatchEvent(new Event(THEME_EVENT));
  }, origin);
}

export const setThemeChoice = (theme: ThemeChoice, origin?: RevealOrigin) => updateAppearance({ theme }, origin);
export const setAccentChoice = (accent: AccentChoice, origin?: RevealOrigin) => updateAppearance({ accent }, origin);
export const setLightBg = (bg: LightBg, origin?: RevealOrigin) => updateAppearance({ bg }, origin);

/** Keeps "auto" in step with the OS and other tabs. Call once at startup. */
export function initAppearance() {
  applyAppearance(getThemeChoice(), getAccentChoice());
  // Entrance animations run on first load only (see paper.css).
  window.setTimeout(() => document.documentElement.removeAttribute('data-booting'), 2500);
  const media = window.matchMedia?.('(prefers-color-scheme: light)');
  const onSystem = () => {
    if (getThemeChoice() === 'auto') {
      transition(() => {
        applyAppearance('auto', getAccentChoice());
        window.dispatchEvent(new Event(THEME_EVENT));
      });
    }
  };
  media?.addEventListener?.('change', onSystem);
  window.addEventListener('storage', (e) => {
    if (e.key !== THEME_KEY && e.key !== ACCENT_KEY && e.key !== LIGHT_BG_KEY) return;
    applyAppearance(getThemeChoice(), getAccentChoice());
    window.dispatchEvent(new Event(THEME_EVENT));
  });
}

export function useAppearance() {
  const [state, setState] = useState(() => ({ theme: getThemeChoice(), accent: getAccentChoice(), bg: getLightBg() }));
  useEffect(() => {
    const sync = () => setState({ theme: getThemeChoice(), accent: getAccentChoice(), bg: getLightBg() });
    window.addEventListener(THEME_EVENT, sync);
    return () => window.removeEventListener(THEME_EVENT, sync);
  }, []);
  const setTheme = useCallback((t: ThemeChoice, origin?: RevealOrigin) => setThemeChoice(t, origin), []);
  const setAccent = useCallback((a: AccentChoice, origin?: RevealOrigin) => setAccentChoice(a, origin), []);
  const setBg = useCallback((b: LightBg, origin?: RevealOrigin) => setLightBg(b, origin), []);
  const update = useCallback(
    (patch: { theme?: ThemeChoice; accent?: AccentChoice; bg?: LightBg }, origin?: RevealOrigin) => updateAppearance(patch, origin),
    [],
  );
  return { theme: state.theme, resolved: resolveTheme(state.theme), accent: state.accent, bg: state.bg, setTheme, setAccent, setBg, update };
}
