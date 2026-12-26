// The SAT notebook speaks English first. A student can switch hints and buttons to Russian or
// Kazakh without changing the rest of the platform; questions always stay English.
import { createContext, useCallback, useContext, useState } from 'react';
import { PAGE_COPY } from './copy/pages';
import { SESSION_COPY } from './copy/session';
import type { Tri } from './data/playbook';

export type SatLang = 'en' | 'ru' | 'kk';

const COPY = { ...PAGE_COPY, ...SESSION_COPY };
export type CopyKey = keyof typeof COPY;

const INDEX: Record<SatLang, 0 | 1 | 2> = { en: 0, ru: 1, kk: 2 };
const KEY = 'sat_lang';
const LOCALE: Record<SatLang, string> = { en: 'en-US', ru: 'ru-RU', kk: 'kk-KZ' };

function readLang(): SatLang {
  try {
    const saved = localStorage.getItem(KEY);
    return saved === 'ru' || saved === 'kk' ? saved : 'en';
  } catch {
    return 'en';
  }
}

export interface SatText {
  lang: SatLang;
  setLang: (next: SatLang) => void;
  t: (key: CopyKey) => string;
  tri: (text: Tri) => string;
  day: (iso: string, withYear?: boolean) => string;
}

export function useSatTextValue(): SatText {
  const [lang, setLangState] = useState<SatLang>(readLang);
  const setLang = useCallback((next: SatLang) => {
    setLangState(next);
    try {
      localStorage.setItem(KEY, next);
    } catch {
      /* the choice lasts for this visit */
    }
  }, []);
  const t = useCallback((key: CopyKey) => COPY[key][INDEX[lang]], [lang]);
  const tri = useCallback((text: Tri) => text[INDEX[lang]], [lang]);
  const day = useCallback((iso: string, withYear = false) =>
    new Date(`${iso}T12:00:00`).toLocaleDateString(LOCALE[lang], { day: 'numeric', month: 'short', ...(withYear ? { year: 'numeric' } : {}) }), [lang]);
  return { lang, setLang, t, tri, day };
}

export const SatTextContext = createContext<SatText | null>(null);

export function useSatText(): SatText {
  const value = useContext(SatTextContext);
  if (!value) throw new Error('SatTextContext is missing');
  return value;
}
