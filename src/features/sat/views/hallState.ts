import { useState } from 'react';
import { SatApiError } from '../api';
import type { CopyKey } from '../i18n';

const KEY = 'sat_hall_muted';

function read(): string[] {
  try {
    const list = JSON.parse(localStorage.getItem(KEY) || '[]');
    return Array.isArray(list) ? list.filter((item): item is string => typeof item === 'string') : [];
  } catch {
    return [];
  }
}

/** Muting stays on this device. */
export function useMuted() {
  const [muted, setMuted] = useState<string[]>(read);
  const save = (next: string[]) => {
    setMuted(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next.slice(-200)));
    } catch {
      /* muted for this visit */
    }
  };
  return { muted, mute: (author: string) => save([...muted, author]), unmuteAll: () => save([]) };
}

export function errorKey(error: unknown): CopyKey {
  if (!(error instanceof SatApiError)) return 'errOffline';
  switch (error.code) {
    case 'short': return 'errShort';
    case 'long': return 'errLong';
    case 'contact': return 'errContact';
    case 'language': return 'errLanguage';
    case 'rate': return 'errRate';
    default: return error.status === 401 ? 'errSignIn' : 'errOffline';
  }
}

export function ago(at: number, lang: 'en' | 'ru' | 'kk'): string {
  const minutes = Math.max(0, Math.round((Date.now() - at) / 60_000));
  const units = { en: ['now', 'min', 'h', 'd'], ru: ['сейчас', 'мин', 'ч', 'дн'], kk: ['қазір', 'мин', 'сағ', 'күн'] }[lang];
  if (minutes < 1) return units[0];
  if (minutes < 60) return `${minutes} ${units[1]}`;
  if (minutes < 1440) return `${Math.round(minutes / 60)} ${units[2]}`;
  return `${Math.round(minutes / 1440)} ${units[3]}`;
}
