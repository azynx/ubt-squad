import type { OmniMessage, OmniPersona } from './types';

export interface OmniThread {
  id: string;
  title: string;
  pinned: boolean;
  createdAt: number;
  updatedAt: number;
  persona: OmniPersona;
  deepThink?: boolean;
  messages: OmniMessage[];
}

export const MAX_STORED_THREADS = 50;
const storageKey = (uid?: string) => `ubt_omni_threads_v2_${uid || 'guest'}`;

export function createThread(persona: OmniPersona = 'astra', now = Date.now()): OmniThread {
  return {
    id: `th-${now}-${Math.random().toString(36).slice(2, 6)}`,
    title: '',
    pinned: false,
    createdAt: now,
    updatedAt: now,
    persona,
    deepThink: false,
    messages: [],
  };
}

export function deriveThreadTitle(firstUserText: string, lang: 'kk' | 'ru'): string {
  const cleaned = firstUserText
    .replace(/\s+/g, ' ')
    .replace(/^[?!.,\s]+|[?!.,\s]+$/g, '')
    .trim();
  if (!cleaned) {
    return lang === 'kk' ? 'Жаңа диалог' : 'Новый диалог';
  }
  const words = cleaned.split(' ').slice(0, 6).join(' ');
  return words.length > 42 ? `${words.slice(0, 41)}…` : words;
}

export function upsertThreadMessage(
  threads: OmniThread[],
  threadId: string,
  msg: OmniMessage,
  lang: 'kk' | 'ru' = 'ru',
): OmniThread[] {
  const idx = threads.findIndex((t) => t.id === threadId);
  const now = msg.ts || Date.now();

  if (idx < 0) {
    const fresh = createThread(msg.persona || 'astra', now);
    fresh.id = threadId;
    fresh.messages = [msg];
    if (msg.role === 'user') fresh.title = deriveThreadTitle(msg.text, lang);
    return [fresh, ...threads].slice(0, MAX_STORED_THREADS);
  }

  const next = [...threads];
  const cur = next[idx];
  const msgIdx = cur.messages.findIndex((m) => m.id === msg.id);
  const nextMessages =
    msgIdx >= 0
      ? cur.messages.map((m, i) => (i === msgIdx ? msg : m))
      : [...cur.messages, msg];

  const title =
    cur.title.trim() || msg.role !== 'user'
      ? cur.title
      : deriveThreadTitle(msg.text, lang);

  next[idx] = {
    ...cur,
    title,
    updatedAt: now,
    persona: msg.persona || cur.persona,
    messages: nextMessages,
  };
  return next.sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.updatedAt - a.updatedAt);
}

export function togglePinThread(threads: OmniThread[], threadId: string): OmniThread[] {
  return threads
    .map((t) => (t.id === threadId ? { ...t, pinned: !t.pinned } : t))
    .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.updatedAt - a.updatedAt);
}

export function renameThread(threads: OmniThread[], threadId: string, newTitle: string): OmniThread[] {
  const trimmed = newTitle.trim().slice(0, 64);
  if (!trimmed) return threads;
  return threads.map((t) => (t.id === threadId ? { ...t, title: trimmed } : t));
}

export function deleteThread(threads: OmniThread[], threadId: string): OmniThread[] {
  return threads.filter((t) => t.id !== threadId);
}

export function filterAndGroupThreads(
  threads: OmniThread[],
  query: string,
  now = Date.now(),
): { pinned: OmniThread[]; today: OmniThread[]; earlier: OmniThread[] } {
  const q = query.trim().toLowerCase();
  const nonEmpty = threads.filter((t) => t.messages.length > 0 || t.title.trim().length > 0);
  const matched = q
    ? nonEmpty.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          t.messages.some((m) => m.text.toLowerCase().includes(q)),
      )
    : nonEmpty;

  const dayAgo = now - 24 * 60 * 60 * 1000;
  const pinned: OmniThread[] = [];
  const today: OmniThread[] = [];
  const earlier: OmniThread[] = [];

  for (const t of matched) {
    if (t.pinned) pinned.push(t);
    else if (t.updatedAt >= dayAgo) today.push(t);
    else earlier.push(t);
  }
  return { pinned, today, earlier };
}

export function loadThreads(uid?: string): OmniThread[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(storageKey(uid));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveThreads(uid: string | undefined, threads: OmniThread[]): void {
  if (typeof window === 'undefined') return;
  try {
    // Strip heavy imagePreview data URLs when serializing so localStorage never overflows 5MB
    const sanitized = threads.slice(0, MAX_STORED_THREADS).map((t) => ({
      ...t,
      messages: t.messages.map((m) =>
        m.imagePreview && m.imagePreview.length > 2048 ? { ...m, imagePreview: undefined } : m,
      ),
    }));
    localStorage.setItem(storageKey(uid), JSON.stringify(sanitized));
  } catch {}
}
