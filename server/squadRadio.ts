import type express from 'express';
import crypto from 'crypto';
import { FieldValue } from 'firebase-admin/firestore';
import type { AuthenticatedRequest } from './apiAuth';
import { generateContentSafe, getAiClient, hasApiKey } from './aiService';
import { serverDb } from './firebaseServer';
import { getPlan, takeAiQuota } from './squadChat';

/** Strict access limits requested: Free gets 1 trial AI Radio episode lifetime, Pro gets 3/day. */
export const FREE_RADIO_LIFETIME = 1;
export const PRO_RADIO_DAILY = 3;
const LIFETIME_KIND = 'squad_radio_lifetime';
const DAILY_KIND = 'squad_radio';
const CALLIN_DAILY_CEILING = 10;

const almatyDay = (now = new Date()) => new Date(now.getTime() + 5 * 3600 * 1000).toISOString().slice(0, 10);

async function getLifetimeRadioUsed(uid: string): Promise<number> {
  const snap = await serverDb.doc(`aiUsage/${uid}_${LIFETIME_KIND}`).get();
  return Number(snap.data()?.count) || 0;
}

async function takeLifetimeRadioQuota(uid: string): Promise<boolean> {
  const ref = serverDb.doc(`aiUsage/${uid}_${LIFETIME_KIND}`);
  return serverDb.runTransaction(async (tx) => {
    const count = Number((await tx.get(ref)).data()?.count) || 0;
    if (count >= FREE_RADIO_LIFETIME) return false;
    tx.set(
      ref,
      { uid, kind: LIFETIME_KIND, count: FieldValue.increment(1), updatedAt: new Date().toISOString() },
      { merge: true },
    );
    return true;
  });
}

function parseJsonSafe(rawText: string): any {
  const cleaned = rawText
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const firstBrace = cleaned.indexOf('{');
    const lastBrace = cleaned.lastIndexOf('}');
    if (firstBrace >= 0 && lastBrace > firstBrace) {
      try {
        return JSON.parse(cleaned.slice(firstBrace, lastBrace + 1));
      } catch {
        return null;
      }
    }
    return null;
  }
}

/* ────────────────────── Voice TTS Cache (Gemini Audio) ────────────────────── */

const RADIO_TTS_MODEL = process.env.GEMINI_TTS_MODEL || 'gemini-3.8-flash-lite-tts';
const HOST_VOICE: Record<'damir' | 'ailyn', string> = { damir: 'Puck', ailyn: 'Kore' };
const MAX_TTS_CHARS = 550;
const TTS_MEMORY_LIMIT = 25 * 1024 * 1024;
const ttsCache = new Map<string, Buffer>();
let ttsBytes = 0;

function rememberTts(key: string, wav: Buffer): void {
  if (ttsCache.has(key)) return;
  ttsCache.set(key, wav);
  ttsBytes += wav.length;
  for (const [k, v] of ttsCache) {
    if (ttsBytes <= TTS_MEMORY_LIMIT) break;
    ttsCache.delete(k);
    ttsBytes -= v.length;
  }
}

function wrapWavPcm(pcm: Buffer, rate = 24000): Buffer {
  const h = Buffer.alloc(44);
  h.write('RIFF', 0);
  h.writeUInt32LE(36 + pcm.length, 4);
  h.write('WAVE', 8);
  h.write('fmt ', 12);
  h.writeUInt32LE(16, 16);
  h.writeUInt16LE(1, 20);
  h.writeUInt16LE(1, 22);
  h.writeUInt32LE(rate, 24);
  h.writeUInt32LE(rate * 2, 28);
  h.writeUInt16LE(2, 32);
  h.writeUInt16LE(16, 34);
  h.write('data', 36);
  h.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([h, pcm]);
}

function normalizeTurns(rawTurns: any[]): Array<{
  speaker: 'damir' | 'ailyn';
  text: string;
  mood: 'hype' | 'laugh' | 'fact' | 'shock';
  keyTakeaway?: string;
}> {
  return rawTurns
    .filter((t) => typeof t?.text === 'string' && t.text.trim())
    .slice(0, 10)
    .map((t, idx) => ({
      speaker: t?.speaker === 'ailyn' ? 'ailyn' : t?.speaker === 'damir' ? 'damir' : idx % 2 === 0 ? 'damir' : 'ailyn',
      text: String(t.text).trim().slice(0, 600),
      mood:
        t?.mood === 'laugh' || t?.mood === 'fact' || t?.mood === 'shock' ? t.mood : 'hype',
      ...(typeof t?.keyTakeaway === 'string' && t.keyTakeaway.trim()
        ? { keyTakeaway: String(t.keyTakeaway).trim().slice(0, 160) }
        : {}),
    }));
}

export function registerSquadRadio(app: express.Express): void {
  app.get('/api/ai/radio/quota', async (req: AuthenticatedRequest, res) => {
    const uid = req.firebaseUser?.uid;
    if (!uid) return res.status(401).json({ error: 'Кіру қажет.' });
    try {
      const { plan } = await getPlan(uid);
      if (plan === 'pro') {
        const snap = await serverDb.doc(`aiUsage/${uid}_${DAILY_KIND}_${almatyDay()}`).get();
        const used = Number(snap.data()?.count) || 0;
        return res.json({
          plan,
          used,
          limit: PRO_RADIO_DAILY,
          remaining: Math.max(0, PRO_RADIO_DAILY - used),
          isLifetimeFree: false,
        });
      }
      const used = await getLifetimeRadioUsed(uid);
      return res.json({
        plan: 'free',
        used,
        limit: FREE_RADIO_LIFETIME,
        remaining: Math.max(0, FREE_RADIO_LIFETIME - used),
        isLifetimeFree: true,
      });
    } catch (err) {
      console.error('[radio:quota]', err);
      res.status(500).json({ error: 'Quota check failed' });
    }
  });

  app.post('/api/ai/radio/generate', async (req: AuthenticatedRequest, res) => {
    const uid = req.firebaseUser?.uid;
    if (!uid) return res.status(401).json({ error: 'Кіру қажет.' });

    const topic = String(req.body?.topic ?? '').trim().slice(0, 280);
    const lang = req.body?.lang === 'kk' ? 'kk' : 'ru';
    const vibe = req.body?.vibe === 'story' || req.body?.vibe === 'roast' ? req.body.vibe : 'debate';

    if (!topic || topic.length < 2) {
      return res.status(400).json({ error: lang === 'kk' ? 'Тақырып жаз.' : 'Напиши тему для подкаста.' });
    }
    if (!hasApiKey()) {
      return res.status(503).json({ error: lang === 'kk' ? 'AI Радио уақытша қолжетімсіз.' : 'AI Радио временно недоступно.' });
    }

    try {
      const { plan } = await getPlan(uid);
      let remaining = 0;

      if (plan === 'pro') {
        const quota = await takeAiQuota(uid, DAILY_KIND, FREE_RADIO_LIFETIME, PRO_RADIO_DAILY);
        if (!quota.ok) {
          return res.status(429).json({
            error:
              lang === 'kk'
                ? `Pro тарифте күніне ${PRO_RADIO_DAILY} AI-подкаст. Ертең жаңа эфир ашылады!`
                : `Лимит Pro на сегодня (${PRO_RADIO_DAILY} эфира в день) исчерпан. Возвращайся завтра!`,
            plan,
            limitReached: true,
          });
        }
        const snap = await serverDb.doc(`aiUsage/${uid}_${DAILY_KIND}_${almatyDay()}`).get();
        remaining = Math.max(0, PRO_RADIO_DAILY - (Number(snap.data()?.count) || 0));
      } else {
        const ok = await takeLifetimeRadioQuota(uid);
        if (!ok) {
          return res.status(429).json({
            error:
              lang === 'kk'
                ? 'Тегін 1 сынақ эфирі қолданылды! Pro-да күніне 3 эксклюзив 3D-эфир ашылады.'
                : 'Твой 1 бесплатный пробный эфир использован! С подпиской Pro открывается 3 живых 3D-эфира каждый день.',
            plan: 'free',
            limitReached: true,
          });
        }
        remaining = 0;
      }

      const vibeHint =
        vibe === 'story'
          ? 'Подай материал как захватывающий киношный сторителлинг с поворотами.'
          : vibe === 'roast'
            ? 'Формат — дерзкая прожарка типичных глупых ошибок учеников (с юмором, без мата!).'
            : 'Формат — живой жаркий спор двух друзей в студии с конкретными ловушками ЕНТ/IELTS.';

      const langInstruction =
        lang === 'kk'
          ? 'БҮКІЛ диалог табиғи, жанды қазақ тілінде болсын (робот сияқты аударма емес, жастарша тірі сөйлеу).'
          : 'Весь диалог на живом, дерзком, разговорном русском языке (никаких шаблонов «В современном мире...»).';

      const systemInstruction = `Ты — сценарист ночного молодёжного образовательного 3D-подкаста «SQUAD TALK» для подготовки к ЕНТ/IELTS/SAT.
${langInstruction}
Ведущих двое:
- "damir" (Дамир) — харизматичный старшеклассник, перебивает, шутит, задаёт жизненные вопросы, честно признаётся где сам тупил.
- "ailyn" (Айлин) — 140/140 по ЕНТ, острая на язык отличница, даёт убойные ассоциации, даты, формулы и главные ловушки теста.
${vibeHint}

СТРОГИЙ ОТВЕТ — ТОЛЬКО ВАЛИДНЫЙ JSON БЕЗ MARKDOWN:
{
  "title": "Короткий цепляющий заголовок выпуска",
  "summary": "1 предложение — главная суть выпуска",
  "turns": [
    { "speaker": "damir", "mood": "hype", "text": "2–3 живых предложения" },
    { "speaker": "ailyn", "mood": "fact", "text": "2–3 живых предложения", "keyTakeaway": "Короткая шпаргалка (до 90 симв.)" }
  ],
  "mnemonicChant": ["2 короткие ритмичные строчки под фонк-бит для запоминания"]
}
Сделай ровно 8 реплик (turns) с чередованием damir / ailyn. Последняя реплика пусть приглашает слушателя нажать кнопку «Ворваться в эфир 🎤», если что-то непонятно.`;

      const aiRes = await generateContentSafe({
        contents: `Тема эфира: ${topic}`,
        config: { systemInstruction, temperature: 0.8, maxOutputTokens: 2200 },
        fast: true,
      });

      const parsed = parseJsonSafe(aiRes.text || '');
      const turns = Array.isArray(parsed?.turns) ? normalizeTurns(parsed.turns) : [];
      if (turns.length === 0) {
        return res.status(502).json({ error: lang === 'kk' ? 'Эфир сценарийін құру мүмкін болмады.' : 'Не удалось собрать сценарий эфира. Попробуй ещё раз.' });
      }

      const mnemonicChant = Array.isArray(parsed?.mnemonicChant)
        ? parsed.mnemonicChant.map((s: any) => String(s ?? '').trim()).filter(Boolean).slice(0, 4)
        : [];

      return res.json({
        id: `radio-${Date.now()}`,
        title: typeof parsed?.title === 'string' && parsed.title.trim() ? parsed.title.trim() : topic,
        summary: typeof parsed?.summary === 'string' && parsed.summary.trim() ? parsed.summary.trim() : topic,
        topic,
        vibe,
        turns,
        mnemonicChant,
        plan,
        remaining,
      });
    } catch (err) {
      console.error('[radio:generate]', err);
      return res.status(502).json({ error: lang === 'kk' ? 'Радио сервері жауап бермеді.' : 'Студия сейчас перегружена, попробуй через минуту.' });
    }
  });

  app.post('/api/ai/radio/callin', async (req: AuthenticatedRequest, res) => {
    const uid = req.firebaseUser?.uid;
    if (!uid) return res.status(401).json({ error: 'Кіру қажет.' });

    const topic = String(req.body?.topic ?? '').trim().slice(0, 240);
    const question = String(req.body?.question ?? '').trim().slice(0, 600);
    const studentName = String(req.body?.studentName ?? 'Слушатель').trim().slice(0, 40) || 'Слушатель';
    const lang = req.body?.lang === 'kk' ? 'kk' : 'ru';

    if (!question) {
      return res.status(400).json({ error: lang === 'kk' ? 'Сұрағыңды айт не жаз!' : 'Задай свой вопрос для эфира!' });
    }
    if (!hasApiKey()) {
      return res.status(503).json({ error: 'AI Radio TTS/Call-in unavailable' });
    }

    try {
      const { plan } = await getPlan(uid);
      if (plan !== 'pro') {
        const trialUsed = await getLifetimeRadioUsed(uid);
        if (trialUsed < 1) {
          return res.status(403).json({
            error:
              lang === 'kk'
                ? 'Тікелей эфирге кіру үшін алдымен 1 тегін эфирді іске қос немесе Pro қос!'
                : 'Сначала запусти свой пробный эфир или подключи Pro, чтобы врываться в прямой эфир к ведущим!',
            limitReached: true,
          });
        }
      }

      const callinQuota = await takeAiQuota(uid, 'squad_radio_callin', 3, CALLIN_DAILY_CEILING);
      if (!callinQuota.ok) {
        return res.status(429).json({
          error: lang === 'kk' ? 'Бүгінгі тікелей эфир лимиті бітті!' : 'Дневной лимит выходов в прямой эфир исчерпан.',
          limitReached: true,
        });
      }

      const recentTurns = Array.isArray(req.body?.recentTurns)
        ? req.body.recentTurns
            .slice(-4)
            .map((t: any) => `${String(t?.speaker || 'host').toUpperCase()}: ${String(t?.text || '').slice(0, 200)}`)
            .join('\n')
        : '';

      const systemInstruction = `Ты управляешь прямым эфиром 3D-подкаста «SQUAD TALK».
Слушатель ${studentName} только что поднял руку и ворвался в эфир с вопросом!
${lang === 'kk' ? 'Жауап таза, тірі қазақ тілінде болсын!' : 'Отвечайте на живом русском языке!'}
Верни ТОЛЬКО валидный JSON:
{
  "turns": [
    { "speaker": "damir", "mood": "shock", "text": "Опа! Стоп-эфир, у нас на линии [имя]! Реакция на вопрос..." },
    { "speaker": "ailyn", "mood": "fact", "text": "Чёткий, понятный ответ с жизненной аналогией и фактом ЕНТ", "keyTakeaway": "Короткий вывод" },
    { "speaker": "damir", "mood": "hype", "text": "Крутая реплика-завершение и возврат в шоу" }
  ]
}`;

      const aiRes = await generateContentSafe({
        contents: `Тема шоу: ${topic}\nНедавний фрагмент:\n${recentTurns}\nВопрос слушателя (${studentName}): ${question}`,
        config: { systemInstruction, temperature: 0.75, maxOutputTokens: 1100 },
        fast: true,
      });

      const parsed = parseJsonSafe(aiRes.text || '');
      const turns = Array.isArray(parsed?.turns) ? normalizeTurns(parsed.turns) : [];
      if (!turns.length) {
        return res.status(502).json({ error: 'Не удалось получить ответ ведущих.' });
      }
      return res.json({ turns });
    } catch (err) {
      console.error('[radio:callin]', err);
      return res.status(502).json({ error: 'Сбой связи в студии.' });
    }
  });

  app.post('/api/ai/radio/tts', async (req: AuthenticatedRequest, res) => {
    const uid = req.firebaseUser?.uid;
    if (!uid) return res.status(401).json({ error: 'Кіру қажет.' });

    const text = typeof req.body?.text === 'string' ? req.body.text.trim().replace(/\s+/g, ' ').slice(0, MAX_TTS_CHARS) : '';
    const speaker: 'damir' | 'ailyn' = req.body?.speaker === 'ailyn' ? 'ailyn' : 'damir';
    const lang = req.body?.lang === 'kk' ? 'kk' : 'ru';
    if (!text) return res.status(400).json({ error: 'empty-text' });

    const ai = getAiClient();
    if (!ai) return res.status(503).json({ error: 'tts-unavailable' });

    const voice = HOST_VOICE[speaker];
    const cacheKey = crypto.createHash('sha1').update(`${RADIO_TTS_MODEL}|${voice}|${lang}|${text}`).digest('hex');
    const sendWav = (buf: Buffer) =>
      res.set({ 'Content-Type': 'audio/wav', 'Cache-Control': 'private, max-age=86400' }).send(buf);

    try {
      const hit = ttsCache.get(cacheKey);
      if (hit) return sendWav(hit);

      const prompt =
        lang === 'kk'
          ? `Read aloud enthusiastically as a young lively Kazakh podcast co-host with natural Kazakh intonation (no robotic pauses): ${text}`
          : `Read aloud energetically as a witty young podcast host speaking natural modern Russian with clear emphasis (do not add extra words): ${text}`;

      const ttsRes = await ai.models.generateContent({
        model: RADIO_TTS_MODEL,
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } } },
        },
      });
      const part = ttsRes.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data);
      if (!part?.inlineData?.data) return res.status(503).json({ error: 'no-audio' });

      const rate = Number(/rate=(\d+)/.exec(part.inlineData.mimeType || '')?.[1]) || 24000;
      const wavBuf = wrapWavPcm(Buffer.from(part.inlineData.data, 'base64'), rate);
      rememberTts(cacheKey, wavBuf);
      return sendWav(wavBuf);
    } catch (err) {
      console.error('[radio:tts]', err);
      return res.status(503).json({ error: 'tts-unavailable' });
    }
  });
}
