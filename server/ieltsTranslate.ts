// Live Google Translate proxy (EN -> KZ + RU + Dictionary synonyms + full sentence context)
// Lightweight, cached in memory (LRU 2000 entries), zero heavy dependencies.
import type { Express } from 'express';

interface TranslatePayload {
  q: string;
  kk: string;
  ru: string;
  pos: string;
  dictKk: string[];
  dictRu: string[];
  sentenceKk: string;
  sentenceRu: string;
  provider: 'google';
}

const cache = new Map<string, { data: TranslatePayload; ts: number }>();
const CACHE_MAX = 2000;
const CACHE_TTL_MS = 1000 * 60 * 60 * 12;

async function fetchGoogle(text: string, tl: 'ru' | 'kk') {
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=${tl}&dt=t&dt=bd&q=${encodeURIComponent(text)}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4500);
  try {
    const r = await fetch(url, {
      signal: controller.signal,
      headers: { 'User-Agent': 'Mozilla/5.0' },
    });
    if (!r.ok) return null;
    const raw: any = await r.json();
    const translated = Array.isArray(raw?.[0])
      ? raw[0].map((seg: any) => (Array.isArray(seg) ? seg[0] || '' : '')).join('').trim()
      : '';
    const pos = Array.isArray(raw?.[1]) && Array.isArray(raw[1][0]) ? String(raw[1][0][0] || '') : '';
    const dict: string[] = [];
    if (Array.isArray(raw?.[1])) {
      for (const group of raw[1]) {
        if (Array.isArray(group?.[1])) {
          for (const syn of group[1]) {
            if (typeof syn === 'string' && !dict.includes(syn) && dict.length < 8) dict.push(syn);
          }
        }
      }
    }
    return { translated, pos, dict };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export function registerIeltsTranslate(app: Express) {
  app.get('/api/ielts/translate', async (req, res) => {
    try {
      const q = String(req.query.q || '').trim().slice(0, 120);
      const sentence = String(req.query.sentence || '').trim().slice(0, 320);
      if (!q) return res.status(400).json({ error: 'q is required' });

      const key = `${q.toLowerCase()}||${sentence.toLowerCase()}`;
      const hit = cache.get(key);
      if (hit && Date.now() - hit.ts < CACHE_TTL_MS) {
        return res.json(hit.data);
      }

      const jobs: Promise<any>[] = [fetchGoogle(q, 'kk'), fetchGoogle(q, 'ru')];
      if (sentence && sentence.toLowerCase() !== q.toLowerCase()) {
        jobs.push(fetchGoogle(sentence, 'kk'), fetchGoogle(sentence, 'ru'));
      }

      const [wKk, wRu, sKk, sRu] = await Promise.all(jobs);
      const payload: TranslatePayload = {
        q,
        kk: wKk?.translated || '',
        ru: wRu?.translated || '',
        pos: wRu?.pos || wKk?.pos || '',
        dictKk: wKk?.dict || [],
        dictRu: wRu?.dict || [],
        sentenceKk: sKk?.translated || '',
        sentenceRu: sRu?.translated || '',
        provider: 'google',
      };

      if (payload.kk || payload.ru) {
        if (cache.size >= CACHE_MAX) {
          const oldest = cache.keys().next().value;
          if (oldest) cache.delete(oldest);
        }
        cache.set(key, { data: payload, ts: Date.now() });
      }
      res.json(payload);
    } catch (err: any) {
      res.status(502).json({ error: err?.message || 'translate_failed' });
    }
  });

  // Strictly allowlisted server-side cache for Wikimedia Commons WebVTT full-movie subtitles
  const subtitleCache = new Map<string, { text: string; ts: number }>();
  const SUB_CACHE_MAX = 64;
  const SUB_CACHE_TTL_MS = 1000 * 60 * 60 * 24;

  app.get('/api/ielts/subtitles', async (req, res) => {
    try {
      const rawUrl = String(req.query.url || '').trim();
      if (!rawUrl || rawUrl.length > 1000) return res.status(400).send('invalid url');

      let parsed: URL;
      try {
        parsed = new URL(rawUrl);
      } catch {
        return res.status(400).send('invalid url');
      }
      if (
        parsed.protocol !== 'https:' ||
        (parsed.hostname !== 'commons.wikimedia.org' && parsed.hostname !== 'upload.wikimedia.org')
      ) {
        return res.status(400).send('host not allowed');
      }

      const cached = subtitleCache.get(parsed.href);
      if (cached && Date.now() - cached.ts < SUB_CACHE_TTL_MS) {
        res.setHeader('Content-Type', 'text/vtt; charset=utf-8');
        res.setHeader('Cache-Control', 'public, max-age=86400');
        return res.send(cached.text);
      }

      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 9000);
      try {
        const upstream = await fetch(parsed.href, {
          signal: controller.signal,
          headers: { 'User-Agent': 'UBT-Squad-IELTS/2.0 (https://ubtsquad.kz; contact@ubtsquad.kz)' },
        });
        if (!upstream.ok) return res.status(upstream.status).send('upstream error');
        const text = await upstream.text();
        if (text.trim().length > 16) {
          if (subtitleCache.size >= SUB_CACHE_MAX) {
            const oldest = subtitleCache.keys().next().value;
            if (oldest) subtitleCache.delete(oldest);
          }
          subtitleCache.set(parsed.href, { text, ts: Date.now() });
        }
        res.setHeader('Content-Type', 'text/vtt; charset=utf-8');
        res.setHeader('Cache-Control', 'public, max-age=86400');
        return res.send(text);
      } finally {
        clearTimeout(timer);
      }
    } catch (err: any) {
      return res.status(502).send(err?.message || 'subtitle_fetch_failed');
    }
  });
}
