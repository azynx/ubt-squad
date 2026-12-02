// Live Google Translate (EN -> KZ + RU + Dictionary Synonyms + Full Context Sentence)
// Instant 0ms offline baseline from wordLexicon.ts, seamlessly upgraded in ~120ms via /api/ielts/translate
// (with direct client-side translate.googleapis.com fallback).
import type { WordGloss } from './data/cinema/types';
import { resolveWordForUi, type ResolvedWord } from './data/wordLexicon';

export interface LiveTranslationResult extends ResolvedWord {
  provider: 'google' | 'lexicon';
  loading?: boolean;
  dictRu?: string[];
  dictKk?: string[];
  sentenceRu?: string;
  sentenceKk?: string;
}

const MEM_CACHE = new Map<string, LiveTranslationResult>();

async function clientDirectGoogle(text: string, tl: 'ru' | 'kk') {
  try {
    const r = await fetch(
      `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=${tl}&dt=t&dt=bd&q=${encodeURIComponent(text)}`,
    );
    if (!r.ok) return null;
    const raw: any = await r.json();
    const translated = Array.isArray(raw?.[0])
      ? raw[0].map((s: any) => (Array.isArray(s) ? s[0] || '' : '')).join('').trim()
      : '';
    const pos = Array.isArray(raw?.[1]?.[0]) ? String(raw[1][0][0] || '') : '';
    const dict: string[] = [];
    if (Array.isArray(raw?.[1])) {
      for (const g of raw[1]) {
        if (Array.isArray(g?.[1])) {
          for (const w of g[1]) if (typeof w === 'string' && !dict.includes(w) && dict.length < 6) dict.push(w);
        }
      }
    }
    return { translated, pos, dict };
  } catch {
    return null;
  }
}

export function getInstantBaseline(
  rawWord: string,
  contextSentence: string,
  localGlossary?: WordGloss[],
): LiveTranslationResult {
  const base = resolveWordForUi(rawWord, contextSentence, localGlossary);
  const key = `${base.surface.toLowerCase()}||${contextSentence.trim().toLowerCase()}`;
  const cached = MEM_CACHE.get(key);
  if (cached) return cached;
  return { ...base, provider: 'lexicon', loading: true };
}

export async function fetchLiveGoogleTranslation(
  rawWord: string,
  contextSentence: string,
  localGlossary?: WordGloss[],
): Promise<LiveTranslationResult> {
  const base = resolveWordForUi(rawWord, contextSentence, localGlossary);
  const cleanWord = base.surface.trim();
  const cleanSentence = contextSentence.replace(/[{}]/g, '').trim();
  const cacheKey = `${cleanWord.toLowerCase()}||${cleanSentence.toLowerCase()}`;

  const memHit = MEM_CACHE.get(cacheKey);
  if (memHit) return memHit;

  try {
    const ss = sessionStorage.getItem(`sq_gt_v1_${cacheKey.slice(0, 120)}`);
    if (ss) {
      const parsed = JSON.parse(ss) as LiveTranslationResult;
      MEM_CACHE.set(cacheKey, parsed);
      return parsed;
    }
  } catch {
    /* ignore */
  }

  let data: any = null;
  try {
    const params = new URLSearchParams({ q: cleanWord });
    if (cleanSentence && cleanSentence.toLowerCase() !== cleanWord.toLowerCase()) {
      params.set('sentence', cleanSentence);
    }
    const res = await fetch(`/api/ielts/translate?${params.toString()}`);
    if (res.ok) data = await res.json();
  } catch {
    /* fallback below */
  }

  if (!data || (!data.kk && !data.ru)) {
    const [wKk, wRu, sKk, sRu] = await Promise.all([
      clientDirectGoogle(cleanWord, 'kk'),
      clientDirectGoogle(cleanWord, 'ru'),
      cleanSentence && cleanSentence.toLowerCase() !== cleanWord.toLowerCase()
        ? clientDirectGoogle(cleanSentence, 'kk')
        : Promise.resolve(null),
      cleanSentence && cleanSentence.toLowerCase() !== cleanWord.toLowerCase()
        ? clientDirectGoogle(cleanSentence, 'ru')
        : Promise.resolve(null),
    ]);
    if (wKk || wRu) {
      data = {
        kk: wKk?.translated || '',
        ru: wRu?.translated || '',
        pos: wRu?.pos || wKk?.pos || '',
        dictKk: wKk?.dict || [],
        dictRu: wRu?.dict || [],
        sentenceKk: sKk?.translated || '',
        sentenceRu: sRu?.translated || '',
      };
    }
  }

  const merged: LiveTranslationResult = data && (data.kk || data.ru)
    ? {
        ...base,
        kk: data.kk || base.kk,
        ru: data.ru || base.ru,
        pos: data.pos || base.pos,
        dictKk: Array.isArray(data.dictKk) ? data.dictKk : [],
        dictRu: Array.isArray(data.dictRu) ? data.dictRu : [],
        sentenceKk: data.sentenceKk || '',
        sentenceRu: data.sentenceRu || '',
        provider: 'google',
        loading: false,
      }
    : { ...base, provider: 'lexicon', loading: false };

  MEM_CACHE.set(cacheKey, merged);
  try {
    sessionStorage.setItem(`sq_gt_v1_${cacheKey.slice(0, 120)}`, JSON.stringify(merged));
  } catch {
    /* ignore */
  }
  return merged;
}
