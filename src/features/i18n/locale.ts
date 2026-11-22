// The interface locale: Kazakh, Russian or English.
//
// Screens are written in Kazakh and Russian, so English is a layer over Kazakh: choosing it keeps
// the app's content language at 'kk' and AutoTranslate swaps what is on screen. Every place that
// types its language as 'kk' | 'ru' (Firestore rules included) keeps working unchanged.
// A further language needs a dictionary like en/ and a target in server/i18n.ts.
import { useEffect, useState } from 'react';

export type UiLocale = 'kk' | 'ru' | 'en';

const LOCALE_KEY = 'ubt_ui_locale';
const LANGUAGE_KEY = 'ubt_landing_language';
const CHANGE = 'ubt-language-change';

// A shared link like /?tab=sat&lang=en opens in English.
if (typeof window !== 'undefined') {
  try {
    if (new URLSearchParams(window.location.search).get('lang') === 'en') {
      localStorage.setItem(LOCALE_KEY, 'en');
      localStorage.setItem(LANGUAGE_KEY, 'kk');
    }
  } catch {
    /* storage blocked: the default language applies */
  }
}

export function readUiLocale(): UiLocale {
  try {
    if (localStorage.getItem(LOCALE_KEY) === 'en') return 'en';
    return localStorage.getItem(LANGUAGE_KEY) === 'ru' ? 'ru' : 'kk';
  } catch {
    return 'kk';
  }
}

export function setUiLocale(next: UiLocale) {
  try {
    if (next === 'en') localStorage.setItem(LOCALE_KEY, 'en');
    else localStorage.removeItem(LOCALE_KEY);
    localStorage.setItem(LANGUAGE_KEY, next === 'ru' ? 'ru' : 'kk');
  } catch {
    /* not saved */
  }
  window.dispatchEvent(new Event(CHANGE));
}

export function useUiLocale(): [UiLocale, (next: UiLocale) => void] {
  const [locale, setLocale] = useState<UiLocale>(readUiLocale);
  useEffect(() => {
    const sync = () => setLocale(readUiLocale());
    sync();
    window.addEventListener(CHANGE, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(CHANGE, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);
  return [locale, setUiLocale];
}
