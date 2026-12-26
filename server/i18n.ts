import type { Express } from 'express';
import { createHash } from 'node:crypto';
import { Type } from '@google/genai';
import { serverDb } from './firebaseServer';
import { generateContentSafe } from './aiService';
import { createUserRateLimit, type AuthenticatedRequest } from './apiAuth';

/**
 * Russian and English interface: the app is written in Kazakh, and with another language chosen the
 * client sends the Kazakh text it shows here (src/features/i18n/AutoTranslate.tsx).
 * Every string is translated once and kept in Firestore (`i18nCache`, server-only), so the next
 * student gets it from the cache. Numbers arrive as {#} so "12 тақырып" and "3 тақырып" share one entry.
 */

const MAX_TEXTS = 40;
const MAX_LEN = 600;
const MAX_TOTAL = 9_000;
const memory = new Map<string, string>();
const MEMORY_MAX = 20_000;

type Target = 'ru' | 'en';
const keyOf = (text: string, target: Target) => createHash('sha256').update(`kk>${target}:${text}`).digest('hex').slice(0, 40);
const placeholders = (s: string) => (s.match(/\{#\}/g) || []).length;

function remember(text: string, value: string, target: Target) {
  if (memory.size >= MEMORY_MAX) memory.delete(memory.keys().next().value as string);
  memory.set(`${target}:${text}`, value);
}

const STYLE: Record<Target, [task: string, terms: string]> = {
  ru: ['natural Russian', 'use ЕНТ for ҰБТ; use the usual Russian school terms; if a string is already Russian or has nothing to translate, return it unchanged.'],
  en: ['clear, natural English', 'use UNT for ҰБТ; use plain words and sentence case; transliterate people’s names; if a string is already English or has nothing to translate, return it unchanged.'],
};

async function translateWithAi(texts: string[], target: Target): Promise<string[]> {
  const prompt = [
    `Translate each Kazakh string to ${STYLE[target][0]} for a Kazakhstan ҰБТ (ЕНТ) exam-prep app used by school students.`,
    'Rules: keep the meaning exact; keep emojis, punctuation, line breaks, Latin words, formulas and every {#} token exactly as they are (same count);',
    STYLE[target][1],
    'Return a JSON array of strings with exactly the same length and order as the input.',
    '',
    JSON.stringify(texts),
  ].join('\n');
  const response = await generateContentSafe({
    fast: true,
    contents: prompt,
    config: {
      temperature: 0.1,
      responseMimeType: 'application/json',
      responseSchema: { type: Type.ARRAY, items: { type: Type.STRING } },
    },
  });
  const parsed = JSON.parse(response.text || '[]');
  if (!Array.isArray(parsed) || parsed.length !== texts.length) throw new Error('Bad translation batch');
  return parsed.map((t, i) => (typeof t === 'string' && t.trim() && placeholders(t) === placeholders(texts[i]) ? t : texts[i]));
}

export async function translateKk(input: unknown, target: Target = 'ru'): Promise<string[]> {
  if (!Array.isArray(input) || !input.length || input.length > MAX_TEXTS) throw new Error('Send 1–40 texts');
  const texts = input.map((t) => (typeof t === 'string' ? t.slice(0, MAX_LEN) : ''));
  if (texts.reduce((n, t) => n + t.length, 0) > MAX_TOTAL) throw new Error('Too much text at once');

  const out: (string | null)[] = texts.map((t) => (t.trim() ? memory.get(`${target}:${t}`) ?? null : t));
  const missingIdx = out.map((v, i) => (v === null ? i : -1)).filter((i) => i >= 0);
  if (missingIdx.length) {
    const refs = missingIdx.map((i) => serverDb.doc(`i18nCache/${keyOf(texts[i], target)}`));
    const snaps = await serverDb.getAll(...refs);
    snaps.forEach((snap, k) => {
      const i = missingIdx[k];
      const data = snap.data();
      if (snap.exists && data?.kk === texts[i] && typeof data[target] === 'string') {
        out[i] = data[target];
        remember(texts[i], data[target], target);
      }
    });
  }

  const todo = [...new Set(out.map((v, i) => (v === null ? texts[i] : null)).filter((t): t is string => t !== null))];
  if (todo.length) {
    const translated = await translateWithAi(todo, target);
    const batch = serverDb.batch();
    todo.forEach((kk, k) => {
      remember(kk, translated[k], target);
      batch.set(serverDb.doc(`i18nCache/${keyOf(kk, target)}`), { kk, [target]: translated[k], at: new Date().toISOString() });
    });
    await batch.commit().catch((e) => console.warn('[i18n] cache write note:', e?.message || e));
    out.forEach((v, i) => { if (v === null) out[i] = memory.get(`${target}:${texts[i]}`) ?? texts[i]; });
  }
  return out as string[];
}

export function registerI18n(app: Express): void {
  // A page is a few batches; this lets a student browse freely but stops a script.
  const perMinute = createUserRateLimit(40);
  const perDay = createUserRateLimit(1_500, 24 * 60 * 60 * 1000);
  app.post('/api/i18n/translate', perMinute, perDay, async (req: AuthenticatedRequest, res) => {
    try {
      res.json({ translations: await translateKk(req.body?.texts, req.body?.target === 'en' ? 'en' : 'ru') });
    } catch (error) {
      console.warn('[i18n] translate note:', error instanceof Error ? error.message : error);
      res.status(400).json({ error: error instanceof Error ? error.message : 'Translation failed' });
    }
  });
}
