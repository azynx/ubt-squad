// Live state store for Founder's Birthday Drop ("МОЙ ДЕНЬ РОЖДЕНИЯ" admin broadcast switch + local preview + gift claim).
import { useEffect, useState } from 'react';
import { apiFetch } from '../../lib/apiFetch';

export interface FounderEventState {
  active: boolean;
  launchedAt: string | null;
  expiresAt: string | null;
  titleKk: string;
  titleRu: string;
  messageKk: string;
  messageRu: string;
  communityAnswers: number;
  communityGoal: number;
  version: number;
}

export const FOUNDER_EVENT_BUS = 'ubt-founder-event';
export const BDAY_GIFT_KEY = 'ubt_bday_gift_2026';
const SEEN_VERSION_KEY = 'ubt_bday_seen_ver';
const PREVIEW_KEY = 'ubt_bday_local_preview';

export const DEFAULT_FOUNDER_EVENT: FounderEventState = {
  active: true,
  launchedAt: '2026-12-04T00:00:00.000Z',
  expiresAt: '2026-12-11T00:00:00.000Z',
  titleKk: '🎂 БҮГІН — ҰБТ SQUAD НЕГІЗІН ҚАЛАУШЫНЫҢ ТУҒАН КҮНІ!',
  titleRu: '🎂 СЕГОДНЯ ДЕНЬ РОЖДЕНИЯ ОСНОВАТЕЛЯ ҰБТ SQUAD!',
  messageKk:
    'Достар, бүгін менің туған күнім! Сендерге рақмет айтқым келеді: 3D сыйлық капсуласын ашып, OVR 100 Алтын Легенда картасын, +500 XP, Жаңа жыл 3D тақырыбын және СТ Кураторда бонус минуттарды алып үлгеріңдер!',
  messageRu:
    'Ребята, сегодня мой день рождения! В честь праздника открыл для каждого 3D-капсулу с подарками: забирай OVR 100 Золотую Карту Легенды, +500 XP, Новогоднюю 3D-тему и бонусные минуты в СТ Кураторе!',
  communityAnswers: 42850,
  communityGoal: 100000,
  version: 1,
};

export function hasClaimedBirthdayGift(): boolean {
  try {
    return localStorage.getItem(BDAY_GIFT_KEY) === '1';
  } catch {
    return false;
  }
}

export function markBirthdayGiftClaimed(): void {
  try {
    localStorage.setItem(BDAY_GIFT_KEY, '1');
  } catch {}
  window.dispatchEvent(new Event(FOUNDER_EVENT_BUS));
}

export function hasSeenBirthdayVersion(version: number): boolean {
  try {
    return Number(localStorage.getItem(SEEN_VERSION_KEY) || '0') >= version;
  } catch {
    return false;
  }
}

export function markSeenBirthdayVersion(version: number): void {
  try {
    localStorage.setItem(SEEN_VERSION_KEY, String(version));
  } catch {}
}

export function isLocalPreviewForced(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    if (new URLSearchParams(window.location.search).get('birthday-preview') === '1') return true;
    return localStorage.getItem(PREVIEW_KEY) === '1';
  } catch {
    return false;
  }
}

export function setLocalPreviewForced(on: boolean): void {
  try {
    if (on) localStorage.setItem(PREVIEW_KEY, '1');
    else localStorage.removeItem(PREVIEW_KEY);
  } catch {}
  window.dispatchEvent(new Event(FOUNDER_EVENT_BUS));
}

export async function fetchFounderEventState(): Promise<FounderEventState> {
  try {
    const r = await fetch('/api/founder-event/state');
    if (r.ok) {
      const data = (await r.json()) as FounderEventState;
      if (isLocalPreviewForced()) return { ...data, active: true };
      return data;
    }
  } catch {}
  return { ...DEFAULT_FOUNDER_EVENT, active: isLocalPreviewForced() };
}

export async function launchFounderEvent(payload: {
  titleKk?: string;
  titleRu?: string;
  messageKk?: string;
  messageRu?: string;
  durationHours?: number;
}): Promise<FounderEventState> {
  const devPreview = import.meta.env.DEV;
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (devPreview) headers['x-dev-founder-preview'] = '1';

  const r = await apiFetch('/api/founder-event/launch', {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
  }).catch(() => null);

  if (!r || !r.ok) {
    // Sandboxed preview fallback (e.g. Google AI Studio preview without Firebase Auth sign-in)
    if (!r || r.status === 401 || r.status === 403) {
      const now = Date.now();
      const hours = Math.max(1, Math.min(168, Number(payload.durationHours) || 72));
      const localSaved: FounderEventState = {
        ...DEFAULT_FOUNDER_EVENT,
        active: true,
        launchedAt: new Date(now).toISOString(),
        expiresAt: new Date(now + hours * 3600 * 1000).toISOString(),
        titleKk: payload.titleKk || DEFAULT_FOUNDER_EVENT.titleKk,
        titleRu: payload.titleRu || DEFAULT_FOUNDER_EVENT.titleRu,
        messageKk: payload.messageKk || DEFAULT_FOUNDER_EVENT.messageKk,
        messageRu: payload.messageRu || DEFAULT_FOUNDER_EVENT.messageRu,
        version: Math.max(2, Math.floor(now / 1000)),
      };
      setLocalPreviewForced(true);
      window.dispatchEvent(new CustomEvent(FOUNDER_EVENT_BUS, { detail: localSaved }));
      return localSaved;
    }
    const err = await r.json().catch(() => ({}));
    throw new Error(err.error || `HTTP ${r.status}`);
  }
  const saved = (await r.json()) as FounderEventState;
  window.dispatchEvent(new CustomEvent(FOUNDER_EVENT_BUS, { detail: saved }));
  return saved;
}

export async function stopFounderEvent(): Promise<FounderEventState> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (import.meta.env.DEV) headers['x-dev-founder-preview'] = '1';
  const r = await apiFetch('/api/founder-event/stop', { method: 'POST', headers }).catch(() => null);
  if (!r || !r.ok) {
    if (!r || r.status === 401 || r.status === 403) {
      const localStopped: FounderEventState = { ...DEFAULT_FOUNDER_EVENT, active: false };
      setLocalPreviewForced(false);
      window.dispatchEvent(new CustomEvent(FOUNDER_EVENT_BUS, { detail: localStopped }));
      return localStopped;
    }
    throw new Error(`HTTP ${r.status}`);
  }
  const saved = (await r.json()) as FounderEventState;
  setLocalPreviewForced(false);
  window.dispatchEvent(new CustomEvent(FOUNDER_EVENT_BUS, { detail: saved }));
  return saved;
}

export function useFounderEvent(): {
  event: FounderEventState;
  loading: boolean;
  claimed: boolean;
  refresh: () => void;
} {
  const [event, setEvent] = useState<FounderEventState>(() => ({
    ...DEFAULT_FOUNDER_EVENT,
    active: isLocalPreviewForced(),
  }));
  const [loading, setLoading] = useState(true);
  const [claimed, setClaimed] = useState(hasClaimedBirthdayGift);

  const load = () => {
    void fetchFounderEventState().then((s) => {
      setEvent(s);
      setClaimed(hasClaimedBirthdayGift());
      setLoading(false);
    });
  };

  useEffect(() => {
    load();
    const onBus = (ev: Event) => {
      const detail = (ev as CustomEvent<FounderEventState | undefined>).detail;
      if (detail && typeof detail.active === 'boolean') {
        setEvent(isLocalPreviewForced() ? { ...detail, active: true } : detail);
      } else {
        load();
      }
      setClaimed(hasClaimedBirthdayGift());
    };
    window.addEventListener(FOUNDER_EVENT_BUS, onBus);
    return () => window.removeEventListener(FOUNDER_EVENT_BUS, onBus);
  }, []);

  return { event, loading, claimed, refresh: load };
}
