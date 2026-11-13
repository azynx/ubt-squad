// Appearance preferences: theme, accent colour and the light theme's background.
//
// Stored in localStorage only (the Firestore user profile has no settings
// field: firestore.rules allow-lists profile keys). index.html applies the
// same keys before first paint, so keep THEME_KEY / ACCENT_KEY / LIGHT_BG_KEY and the
// resolve logic in sync with the inline script there.
import { useCallback, useEffect, useState } from 'react';

export type ThemeChoice = 'auto' | 'dark' | 'light' | 'focus' | 'galaxy';
export type ResolvedTheme = Exclude<ThemeChoice, 'auto'>;
export type AccentChoice = 'yellow' | 'pink' | 'blue' | 'violet' | 'orange' | 'mint';
/** Background of the light theme (<html data-bg>), see paper.css and backgrounds.css. */
export type LightBg = 'paper' | 'clouds' | 'marble' | 'silk' | 'classic';

export const THEME_KEY = 'ubt_theme';
export const ACCENT_KEY = 'ubt_accent';
export const LIGHT_BG_KEY = 'ubt_light_bg';
export const THEME_EVENT = 'ubt-appearance';

const THEMES: ThemeChoice[] = ['auto', 'dark', 'light', 'focus', 'galaxy'];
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

export function getThemeChoice(): ThemeChoice {
  const v = read(THEME_KEY) as ThemeChoice | null;
  return v && THEMES.includes(v) ? v : 'auto';
}

export function getAccentChoice(): AccentChoice {
  const v = read(ACCENT_KEY) as AccentChoice | null;
  return v && ACCENTS.includes(v) ? v : 'yellow';
}

export function getLightBg(): LightBg {
  const v = read(LIGHT_BG_KEY) as LightBg | null;
  return v && LIGHT_BGS.includes(v) ? v : 'paper';
}

const prefersLight = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: light)').matches;

export function resolveTheme(choice: ThemeChoice): ResolvedTheme {
  if (choice !== 'auto') return choice;
  return prefersLight() ? 'light' : 'dark';
}

export function applyAppearance(choice: ThemeChoice, accent: AccentChoice, animate = false) {
  const root = document.documentElement;
  const theme = resolveTheme(choice);
  if (animate) {
    root.setAttribute('data-theme-switching', '');
    window.setTimeout(() => root.removeAttribute('data-theme-switching'), 400);
  }
  root.setAttribute('data-theme', theme);
  root.setAttribute('data-accent', accent);
  const bg = getLightBg();
  root.setAttribute('data-bg', bg);
  const scheme = theme === 'light' || theme === 'focus' ? 'light' : 'dark';
  const chrome = theme === 'light' ? LIGHT_BG_CHROME[bg] : THEME_CHROME[theme];
  document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute('content', chrome));
  document.querySelector('meta[name="color-scheme"]')?.setAttribute('content', scheme);
}

export function setThemeChoice(choice: ThemeChoice) {
  write(THEME_KEY, choice);
  applyAppearance(choice, getAccentChoice(), true);
  window.dispatchEvent(new Event(THEME_EVENT));
}

export function setAccentChoice(accent: AccentChoice) {
  write(ACCENT_KEY, accent);
  applyAppearance(getThemeChoice(), accent, true);
  window.dispatchEvent(new Event(THEME_EVENT));
}

export function setLightBg(bg: LightBg) {
  write(LIGHT_BG_KEY, bg);
  applyAppearance(getThemeChoice(), getAccentChoice(), true);
  window.dispatchEvent(new Event(THEME_EVENT));
}

/** Keeps "auto" in step with the OS and other tabs. Call once at startup. */
export function initAppearance() {
  applyAppearance(getThemeChoice(), getAccentChoice());
  const media = window.matchMedia?.('(prefers-color-scheme: light)');
  const onSystem = () => {
    if (getThemeChoice() === 'auto') {
      applyAppearance('auto', getAccentChoice(), true);
      window.dispatchEvent(new Event(THEME_EVENT));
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
  const setTheme = useCallback((t: ThemeChoice) => setThemeChoice(t), []);
  const setAccent = useCallback((a: AccentChoice) => setAccentChoice(a), []);
  const setBg = useCallback((b: LightBg) => setLightBg(b), []);
  return { theme: state.theme, resolved: resolveTheme(state.theme), accent: state.accent, bg: state.bg, setTheme, setAccent, setBg };
}
