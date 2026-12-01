// Shared Personal Word Bank & Pastel Highlighter store for IELTS Cinema, Cartoons, K-Dramas, Anime & SQUAD Songs.
// Persists in localStorage and syncs across components via a custom window event.
import { useCallback, useEffect, useState } from 'react';
import type { Bi } from './types';

export type MarkerColor = 'butter' | 'rose' | 'mint' | 'sky' | 'apricot';

export type WordSourceKind = 'cartoon' | 'movie' | 'kdrama' | 'anime' | 'song';

export interface MarkerMeta {
  id: MarkerColor;
  swatch: string;
  ink: string;
  label: Bi;
  short: Bi;
}

export const MARKERS: MarkerMeta[] = [
  {
    id: 'butter',
    swatch: '#FFE678',
    ink: '#3A2E00',
    label: ['Новое слово', 'Жаңа сөз'],
    short: ['Новое', 'Жаңа'],
  },
  {
    id: 'rose',
    swatch: '#FFB8D0',
    ink: '#4A1026',
    label: ['Красивая фраза', 'Әдемі тіркес'],
    short: ['Фраза', 'Тіркес'],
  },
  {
    id: 'mint',
    swatch: '#A8E8B8',
    ink: '#0F3B1F',
    label: ['Грамматика', 'Грамматика'],
    short: ['Грамм.', 'Грамм.'],
  },
  {
    id: 'sky',
    swatch: '#A9D6FF',
    ink: '#0D2E52',
    label: ['Для IELTS', 'IELTS үшін'],
    short: ['IELTS', 'IELTS'],
  },
  {
    id: 'apricot',
    swatch: '#FFC896',
    ink: '#4B2305',
    label: ['Повторить', 'Қайталау'],
    short: ['Повтор', 'Қайталау'],
  },
];

export const MARKER_BY_ID: Record<MarkerColor, MarkerMeta> = MARKERS.reduce(
  (acc, item) => ({ ...acc, [item.id]: item }),
  {} as Record<MarkerColor, MarkerMeta>,
);

export interface SavedWord {
  id: string;
  en: string;
  lemma: string;
  pos: string;
  ru: string;
  kk: string;
  example: string;
  ieltsTip?: string;
  marker: MarkerColor;
  sourceKind: WordSourceKind;
  sourceId: string;
  sourceTitle: string;
  addedAt: string;
  /** Leitner mastery box 1..5 */
  box: number;
}

export interface WordBankState {
  v: 1;
  words: Record<string, SavedWord>;
  /** Inline highlight map keyed by `${sourceId}:${lineIdx}:${tokenIdx}` */
  highlights: Record<string, MarkerColor>;
}

const STORAGE_KEY = 'squad_ielts_wordbank_v1';
const SYNC_EVENT = 'squad-wordbank-change';

const EMPTY_STATE: WordBankState = { v: 1, words: {}, highlights: {} };

export const normalizeWordKey = (word: string) =>
  word
    .toLowerCase()
    .replace(/[’`]/g, "'")
    .replace(/[^a-z0-9'\s-]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

export function readWordBank(): WordBankState {
  if (typeof window === 'undefined') return EMPTY_STATE;
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (!raw || typeof raw !== 'object') return EMPTY_STATE;
    const words = raw.words && typeof raw.words === 'object' && !Array.isArray(raw.words) ? raw.words : {};
    const highlights =
      raw.highlights && typeof raw.highlights === 'object' && !Array.isArray(raw.highlights) ? raw.highlights : {};
    return { v: 1, words, highlights };
  } catch {
    return EMPTY_STATE;
  }
}

function writeWordBank(next: WordBankState) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    /* ignore storage quota limits */
  }
  window.dispatchEvent(new CustomEvent(SYNC_EVENT));
}

export function useWordBank(onXp?: (pts: number) => void) {
  const [state, setState] = useState<WordBankState>(readWordBank);

  useEffect(() => {
    const sync = () => setState(readWordBank());
    window.addEventListener(SYNC_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(SYNC_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const mutate = useCallback((fn: (current: WordBankState) => WordBankState) => {
    setState((current) => {
      const next = fn(current);
      writeWordBank(next);
      return next;
    });
  }, []);

  const saveWord = useCallback(
    (entry: Omit<SavedWord, 'id' | 'addedAt' | 'box'>) => {
      const id = normalizeWordKey(entry.lemma || entry.en);
      if (!id) return false;
      let isNew = false;
      mutate((cur) => {
        const existing = cur.words[id];
        isNew = !existing;
        return {
          ...cur,
          words: {
            ...cur.words,
            [id]: {
              ...entry,
              id,
              addedAt: existing?.addedAt ?? new Date().toISOString(),
              box: existing?.box ?? 1,
            },
          },
        };
      });
      if (isNew) onXp?.(2);
      return isNew;
    },
    [mutate, onXp],
  );

  const removeWord = useCallback(
    (idOrWord: string) => {
      const key = normalizeWordKey(idOrWord);
      mutate((cur) => {
        if (!cur.words[key]) return cur;
        const nextWords = { ...cur.words };
        delete nextWords[key];
        return { ...cur, words: nextWords };
      });
    },
    [mutate],
  );

  const updateWordMarker = useCallback(
    (idOrWord: string, marker: MarkerColor) => {
      const key = normalizeWordKey(idOrWord);
      mutate((cur) => {
        const existing = cur.words[key];
        if (!existing) return cur;
        return {
          ...cur,
          words: { ...cur.words, [key]: { ...existing, marker } },
        };
      });
    },
    [mutate],
  );

  const reviewWord = useCallback(
    (idOrWord: string, knew: boolean) => {
      const key = normalizeWordKey(idOrWord);
      mutate((cur) => {
        const existing = cur.words[key];
        if (!existing) return cur;
        const nextBox = knew ? Math.min(5, existing.box + 1) : 1;
        return {
          ...cur,
          words: { ...cur.words, [key]: { ...existing, box: nextBox } },
        };
      });
      if (knew) onXp?.(1);
    },
    [mutate, onXp],
  );

  const setHighlight = useCallback(
    (tokenKey: string, color: MarkerColor | null) => {
      mutate((cur) => {
        const next = { ...cur.highlights };
        if (!color) delete next[tokenKey];
        else next[tokenKey] = color;
        return { ...cur, highlights: next };
      });
    },
    [mutate],
  );

  const isSaved = useCallback(
    (wordOrLemma: string) => Boolean(state.words[normalizeWordKey(wordOrLemma)]),
    [state.words],
  );

  const savedList = Object.values(state.words).sort((a, b) => b.addedAt.localeCompare(a.addedAt));

  return {
    state,
    savedList,
    savedCount: savedList.length,
    highlights: state.highlights,
    isSaved,
    saveWord,
    removeWord,
    updateWordMarker,
    reviewWord,
    setHighlight,
  };
}
