import type express from 'express';
import crypto from 'crypto';
import type { AuthenticatedRequest } from './apiAuth';
import { generateContentSafe, getAiClient, hasApiKey } from './aiService';
import { serverDb } from './firebaseServer';
import { getPlan, takeAiQuota } from './squadChat';

export const FREE_OMNI_DAILY = 3;
export const PRO_OMNI_DAILY = 80;
const OMNI_KIND = 'squad_omni';

const almatyDay = (now = new Date()) => new Date(now.getTime() + 5 * 3600 * 1000).toISOString().slice(0, 10);

const VALID_NAV_TABS = new Set([
  'dashboard',
  'courses',
  'python_course',
  'squad_radio',
  'legends_gacha',
  'ielts_course',
  'sat_prep',
  'idioms',
  'mock_unt',
  'unt_class',
  'trainer',
  'subjects',
  'history',
  'math',
  'mistakes',
  'feynman',
  'library',
  'squad_planner',
  'progress',
  'school',
  'clans',
  'battle',
  'study',
  'flow',
  'subscription',
]);

const OMNI_KB_AND_NAV = `
ПЛАТФОРМА UBT SQUAD — ВСТРОЕННАЯ БАЗА ЗНАНИЙ (ЕНТ 2026 & ФУНКЦИИ):
- Структура ЕНТ 2026: максимум 140 баллов, 120 вопросов (История КЗ 20, Матграмотность 10, Грамотность чтения 10, Профильный #1 40 заданий до 50 баллов, Профильный #2 40 заданий до 50 баллов). В профильных предметах задания 31-40 с несколькими верными ответами дают 2 балла.
- Важные даты истории КЗ: 1465 (основание Казахского ханства — Керей и Жанибек, Козыбасы), 1511-1518 (Касым хан, «Каска жол», ~1 млн), 1680-1715 (Тауке хан, «Жеты Жаргы»), 1723-1727 («Актабан шубырынды», Буланты), 1729 (Аныракай), 1771 (Абылай хан в Туркестане), 1837-1847 (Кенесары хан), 1917 (Алаш-Орда), 16.12.1991 (Независимость РК).
- Карта разделов (можешь подставить в "navigateTo", если ученик просит открыть или просится туда по контексту):
  dashboard, courses, python_course (Курс Python с IDE/играми/ИИ), ielts_course (IELTS + голосовой звонок с Рексом/Мией/Грантом), sat_prep, idioms, mock_unt (Пробный ЕНТ 140), unt_class, trainer (Тренажёр/Блиц), subjects, history, math, mistakes (Банк ошибок), feynman, library, squad_planner, progress, school (Школа 2D и Парк игр), clans, battle, study, flow, subscription (Подписка Pro 2490 ₸/мес).
`;

type OmniPersona = 'astra' | 'rex' | 'deep';

function personaSystemPrompt(persona: OmniPersona, lang: 'kk' | 'ru'): string {
  const voiceRule =
    lang === 'kk'
      ? 'Оқушымен табиғи, тірі қазақ тілінде сөйлес (робот сияқты «Мен ЖИ-көмекшімін» деп бастама!).'
      : 'Говори на живом, тёплом, естественном русском языке как умный старший друг/наставник. ЗАПРЕЩЕНО писать шаблоны вроде «Как ИИ-модель», «Конечно! Вот подробный список:».';

  const tone =
    persona === 'rex'
      ? lang === 'kk'
        ? 'Стиль — дерзкий, энергичный дос-жаттықтырушы Рекс (боқтық сөзсіз, бірақ отты юмормен, қысқа әрі дәл!).'
        : 'Стиль — харизматичный, бодрый, дерзкий старший наставник (без мата, но с лёгкой подколкой и железной мотивацией, живо и уверенно).'
      : persona === 'deep'
        ? lang === 'kk'
          ? 'Режим Deep: терең логикалық талдау, барлық ОДЗ/ерекше жағдайларды ашып көрсет.'
          : 'Режим Deep ✦: максимально глубокий разбор с ловушками ЕНТ, проверкой всех ОДЗ/граничных случаев и чёткой логикой.'
        : lang === 'kk'
          ? 'Стиль Astra: жылы, зерек, жанындағы ақылды серік — бірден мәніне өт, нақты мысалмен түсіндір.'
          : 'Стиль Astra ✦: тёплая, проницательная, живая собеседница — без воды, с понятными аналогиями и ощущением живого диалога.';

  return `Ты — SQUAD OMNI 1.0, флагманский живой интеллект платформы UBT SQUAD.
${voiceRule}
${tone}

${OMNI_KB_AND_NAV}

СТРОГИЙ ФОРМАТ ОТВЕТА — ТОЛЬКО ВАЛИДНЫЙ JSON БЕЗ MARKDOWN-ОБЁРТОК:
{
  "reply": "Живой, понятный ответ ученику (3–8 предложений).",
  "spokenShort": "Короткая 1-предложенческая выжимка для озвучки голосом.",
  "navigateTo": null или точный ID вкладки (например "mock_unt", "python_course", "mistakes"), ТОЛЬКО если ученик просит открыть или логично сразу перебросить на раздел,
  "visual": null ИЛИ один из объектов:
    - { "kind": "graph", "title": "...", "fnType": "quadratic" | "linear" | "sin", "a": number, "b": number, "c": number, "note": "..." } (когда речь о функциях, параболе, прямой, синусоиде)
    - { "kind": "timeline", "title": "...", "events": [ { "year": "...", "title": "...", "detail": "..." } ] } (когда речь об истории/датах, 3-5 событий)
    - { "kind": "steps", "title": "...", "formula": "...", "steps": [ { "label": "Шаг 1", "detail": "..." } ], "answer": "..." } (когда разбираешь задачу/формулу/фото задачи)
  "drill": [ { "question": "...", "options": ["...", "...", "..."], "answerIndex": 0, "explanation": "..." } ] // 1 короткий вопрос для проверки понимания (или [] если не нужен)
}`;
}

function parseOmniJson(rawText: string): any {
  const cleaned = rawText
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();

  try {
    const parsed = JSON.parse(cleaned);
    const nav = typeof parsed?.navigateTo === 'string' && VALID_NAV_TABS.has(parsed.navigateTo) ? parsed.navigateTo : null;
    const drill = Array.isArray(parsed?.drill)
      ? parsed.drill
          .filter(
            (q: any) =>
              typeof q?.question === 'string' &&
              Array.isArray(q?.options) &&
              q.options.length >= 2 &&
              typeof q?.answerIndex === 'number',
          )
          .slice(0, 2)
      : [];
    return {
      reply: typeof parsed?.reply === 'string' && parsed.reply.trim() ? parsed.reply.trim() : rawText.trim(),
      spokenShort: typeof parsed?.spokenShort === 'string' ? parsed.spokenShort.trim() : undefined,
      navigateTo: nav,
      visual: parsed?.visual && typeof parsed.visual === 'object' ? parsed.visual : null,
      drill,
    };
  } catch {
    return {
      reply: rawText.trim(),
      navigateTo: null,
      visual: null,
      drill: [],
    };
  }
}

/**
 * Optional NVIDIA NIM / Self-Hosted GPU Adapter:
 * Set OMNI_CUSTOM_BASE_URL, OMNI_CUSTOM_API_KEY and OMNI_CUSTOM_MODEL in .env
 * to route text reasoning to your own fine-tuned open model (e.g. Gemma / Llama on NIM).
 */
async function callCustomOmniIfConfigured(params: {
  system: string;
  userText: string;
  history: Array<{ role: string; text: string }>;
  imageDataUrl?: string;
}): Promise<string | null> {
  const baseUrl = process.env.OMNI_CUSTOM_BASE_URL?.trim();
  const apiKey = process.env.OMNI_CUSTOM_API_KEY?.trim();
  if (!baseUrl || !apiKey) return null;

  const model = process.env.OMNI_CUSTOM_MODEL?.trim() || 'google/gemma-3-27b-it';
  const messages: any[] = [{ role: 'system', content: params.system }];
  for (const h of params.history.slice(-6)) {
    messages.push({ role: h.role === 'omni' ? 'assistant' : 'user', content: h.text });
  }
  if (params.imageDataUrl) {
    messages.push({
      role: 'user',
      content: [
        { type: 'text', text: params.userText },
        { type: 'image_url', image_url: { url: params.imageDataUrl } },
      ],
    });
  } else {
    messages.push({ role: 'user', content: params.userText });
  }

  const endpoint = `${baseUrl.replace(/\/+$/, '')}/chat/completions`;
  const resp = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({ model, messages, temperature: 0.55, max_tokens: 1100 }),
  });
  if (!resp.ok) throw new Error(`Custom Omni HTTP ${resp.status}`);
  const data = (await resp.json()) as any;
  const text = data?.choices?.[0]?.message?.content;
  return typeof text === 'string' && text.trim() ? text : null;
}

/* ────────────────────── Voice TTS Buffer & Cache ────────────────────── */

const OMNI_TTS_MODEL = process.env.GEMINI_TTS_MODEL || 'gemini-3.8-flash-lite-tts';
const VOICE_MAP: Record<OmniPersona, string> = { astra: 'Aoede', rex: 'Puck', deep: 'Kore' };
const ttsCache = new Map<string, Buffer>();
let ttsBytes = 0;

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

export function registerSquadOmni(app: express.Express): void {
  app.get('/api/ai/omni/quota', async (req: AuthenticatedRequest, res) => {
    const uid = req.firebaseUser?.uid;
    if (!uid) return res.status(401).json({ error: 'Кіру қажет.' });
    try {
      const { plan } = await getPlan(uid);
      const limit = plan === 'pro' ? PRO_OMNI_DAILY : FREE_OMNI_DAILY;
      const snap = await serverDb.doc(`aiUsage/${uid}_${OMNI_KIND}_${almatyDay()}`).get();
      const used = Number(snap.data()?.count) || 0;
      res.json({
        plan,
        freeLimit: FREE_OMNI_DAILY,
        proLimit: PRO_OMNI_DAILY,
        used,
        remaining: Math.max(0, limit - used),
      });
    } catch (err) {
      console.error('[omni:quota]', err);
      res.status(500).json({ error: 'Quota check failed' });
    }
  });

  app.post('/api/ai/omni/ask', async (req: AuthenticatedRequest, res) => {
    const uid = req.firebaseUser?.uid;
    if (!uid) return res.status(401).json({ error: 'Кіру қажет.' });

    const message = String(req.body?.message ?? '').trim().slice(0, 3000);
    const language = req.body?.language === 'kk' ? 'kk' : 'ru';
    const persona: OmniPersona =
      req.body?.persona === 'rex' || req.body?.persona === 'deep' ? req.body.persona : 'astra';
    const imageBase64 = typeof req.body?.imageBase64 === 'string' ? req.body.imageBase64.slice(0, 4_500_000) : '';
    const imageMime =
      typeof req.body?.imageMime === 'string' && /^image\/(jpeg|png|webp)$/.test(req.body.imageMime)
        ? req.body.imageMime
        : 'image/jpeg';

    if (!message && !imageBase64) {
      return res.status(400).json({ error: language === 'ru' ? 'Напиши вопрос или прикрепи фото.' : 'Сұрақ жаз немесе фото жүкте.' });
    }

    const usingCustom = !!(process.env.OMNI_CUSTOM_BASE_URL && process.env.OMNI_CUSTOM_API_KEY);
    if (!usingCustom && !hasApiKey()) {
      return res.status(503).json({
        error: language === 'ru' ? 'Модуль SQUAD OMNI временно недоступен.' : 'SQUAD OMNI уақытша қолжетімсіз.',
      });
    }

    try {
      const planInfo = await getPlan(uid);
      if (persona === 'deep' && planInfo.plan !== 'pro') {
        return res.status(403).json({
          proRequired: true,
          error:
            language === 'ru'
              ? 'Режим глубокого разбора Deep ✦ доступен на тарифе Pro.'
              : 'Терең талдау Deep ✦ режимі Pro жазылымында ашылады.',
        });
      }

      const quota = await takeAiQuota(uid, OMNI_KIND, FREE_OMNI_DAILY, PRO_OMNI_DAILY);
      if (!quota.ok) {
        return res.status(429).json({
          limitReached: true,
          plan: quota.plan,
          error:
            language === 'ru'
              ? `На бесплатном тарифе доступно ${FREE_OMNI_DAILY} живых ИИ-разборов в день. На Pro — до ${PRO_OMNI_DAILY} запросов и режим Deep ✦!`
              : `Тегін тарифте күніне ${FREE_OMNI_DAILY} ЖИ-талдау ашық. Pro тарифінде күніне ${PRO_OMNI_DAILY} сұраныс + Deep ✦ режимі!`,
        });
      }

      const ctxInfo = req.body?.studentContext || {};
      const ctxBlock = [
        ctxInfo.name ? `Имя ученика: ${String(ctxInfo.name).slice(0, 60)}` : '',
        Array.isArray(ctxInfo.subjects) && ctxInfo.subjects.length
          ? `Профильные предметы: ${ctxInfo.subjects.slice(0, 5).join(', ')}`
          : '',
        ctxInfo.weakestSubject ? `Слабая зона: ${String(ctxInfo.weakestSubject).slice(0, 80)}` : '',
        Array.isArray(ctxInfo.recentMistakes) && ctxInfo.recentMistakes.length
          ? `Недавние ошибки ученика:\n- ${ctxInfo.recentMistakes.slice(0, 3).map((m: any) => String(m).slice(0, 180)).join('\n- ')}`
          : '',
      ]
        .filter(Boolean)
        .join('\n');

      const history: Array<{ role: string; text: string }> = Array.isArray(req.body?.history)
        ? req.body.history
            .slice(-6)
            .map((h: any) => ({ role: h?.role === 'omni' ? 'omni' : 'user', text: String(h?.text ?? '').slice(0, 800) }))
            .filter((h: any) => h.text)
        : [];

      const fullPrompt = [
        ctxBlock ? `ПАМЯТЬ ОБ УЧЕНИКЕ:\n${ctxBlock}` : '',
        history.length ? `КОНТЕКСТ ДИАЛОГА:\n${history.map((h) => `${h.role === 'omni' ? 'OMNI' : 'УЧЕНИК'}: ${h.text}`).join('\n')}` : '',
        `ЗАПРОС СЕЙЧАС:\n${message || 'Посмотри на прикреплённое фото/скриншот, распознай задание и объясни по шагам.'}`,
      ]
        .filter(Boolean)
        .join('\n\n');

      const system = personaSystemPrompt(persona, language);
      let rawText = '';

      if (usingCustom) {
        const imageDataUrl = imageBase64 ? `data:${imageMime};base64,${imageBase64}` : undefined;
        rawText = (await callCustomOmniIfConfigured({ system, userText: fullPrompt, history, imageDataUrl })) || '';
      }

      if (!rawText) {
        const parts: any[] = [];
        if (imageBase64) {
          parts.push({ inlineData: { mimeType: imageMime, data: imageBase64 } });
        }
        parts.push({ text: fullPrompt });

        const aiRes = await generateContentSafe({
          fast: persona !== 'deep' && !imageBase64,
          contents: { parts },
          config: {
            systemInstruction: system,
            temperature: persona === 'rex' ? 0.72 : 0.45,
            maxOutputTokens: 1200,
          },
        });
        rawText = (aiRes.text ?? '').trim();
      }

      if (!rawText) {
        return res.status(502).json({ error: 'Empty AI response' });
      }

      const payload = parseOmniJson(rawText);
      const snap = await serverDb.doc(`aiUsage/${uid}_${OMNI_KIND}_${almatyDay()}`).get();
      const used = Number(snap.data()?.count) || 0;
      const limit = quota.plan === 'pro' ? PRO_OMNI_DAILY : FREE_OMNI_DAILY;

      res.json({
        payload,
        plan: quota.plan,
        used,
        remaining: Math.max(0, limit - used),
      });
    } catch (err) {
      console.error('[omni:ask]', err);
      res.status(502).json({
        error:
          language === 'ru'
            ? 'Не удалось получить ответ от SQUAD OMNI. Попробуй ещё раз.'
            : 'SQUAD OMNI жауап бере алмады. Қайта байқап көр.',
      });
    }
  });

  app.post('/api/ai/omni/stream', async (req: AuthenticatedRequest, res) => {
    const uid = req.firebaseUser?.uid;
    if (!uid) return res.status(401).json({ error: 'Кіру қажет.' });

    const message = String(req.body?.message ?? '').trim().slice(0, 3000);
    const language = req.body?.language === 'kk' ? 'kk' : 'ru';
    const persona: OmniPersona =
      req.body?.persona === 'rex' || req.body?.persona === 'deep' ? req.body.persona : 'astra';
    const deepThink = Boolean(req.body?.deepThink) || persona === 'deep';
    const imageBase64 = typeof req.body?.imageBase64 === 'string' ? req.body.imageBase64.slice(0, 4_500_000) : '';
    const imageMime =
      typeof req.body?.imageMime === 'string' && /^image\/(jpeg|png|webp)$/.test(req.body.imageMime)
        ? req.body.imageMime
        : 'image/jpeg';

    if (!message && !imageBase64) {
      return res.status(400).json({ error: language === 'ru' ? 'Напиши вопрос или прикрепи фото.' : 'Сұрақ жаз немесе фото жүкте.' });
    }

    const ai = getAiClient();
    const usingCustom = !!(process.env.OMNI_CUSTOM_BASE_URL && process.env.OMNI_CUSTOM_API_KEY);
    if (!ai && !usingCustom) {
      return res.status(503).json({
        error: language === 'ru' ? 'Модуль SQUAD OMNI временно недоступен.' : 'SQUAD OMNI уақытша қолжетімсіз.',
      });
    }

    try {
      const planInfo = await getPlan(uid);
      if (deepThink && planInfo.plan !== 'pro' && persona === 'deep') {
        return res.status(403).json({
          proRequired: true,
          error:
            language === 'ru'
              ? 'Режим глубокого разбора Deep ✦ доступен на тарифе Pro.'
              : 'Терең талдау Deep ✦ режимі Pro жазылымында ашылады.',
        });
      }

      const quota = await takeAiQuota(uid, OMNI_KIND, FREE_OMNI_DAILY, PRO_OMNI_DAILY);
      if (!quota.ok) {
        return res.status(429).json({
          limitReached: true,
          plan: quota.plan,
          error:
            language === 'ru'
              ? `На бесплатном тарифе доступно ${FREE_OMNI_DAILY} ИИ-разбора в день. На Pro — до ${PRO_OMNI_DAILY} запросов!`
              : `Тегін тарифте күніне ${FREE_OMNI_DAILY} ЖИ-талдау ашық. Pro тарифінде күніне ${PRO_OMNI_DAILY} сұраныс!`,
        });
      }

      res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache, no-transform');
      res.setHeader('Connection', 'keep-alive');
      res.setHeader('X-Accel-Buffering', 'no');
      res.flushHeaders?.();

      const writeEvent = (ev: Record<string, unknown>) => {
        if (!res.writableEnded) {
          res.write(`data: ${JSON.stringify(ev)}\n\n`);
        }
      };

      const ctxInfo = req.body?.studentContext || {};
      const ctxBlock = [
        ctxInfo.name ? `Имя ученика: ${String(ctxInfo.name).slice(0, 60)}` : '',
        Array.isArray(ctxInfo.subjects) && ctxInfo.subjects.length
          ? `Профильные предметы: ${ctxInfo.subjects.slice(0, 5).join(', ')}`
          : '',
        ctxInfo.weakestSubject ? `Слабая зона: ${String(ctxInfo.weakestSubject).slice(0, 80)}` : '',
        Array.isArray(ctxInfo.recentMistakes) && ctxInfo.recentMistakes.length
          ? `Недавние ошибки:\n- ${ctxInfo.recentMistakes.slice(0, 3).map((m: any) => String(m).slice(0, 180)).join('\n- ')}`
          : '',
      ]
        .filter(Boolean)
        .join('\n');

      const history: Array<{ role: string; text: string }> = Array.isArray(req.body?.history)
        ? req.body.history
            .slice(-8)
            .map((h: any) => ({ role: h?.role === 'omni' ? 'omni' : 'user', text: String(h?.text ?? '').slice(0, 900) }))
            .filter((h: any) => h.text)
        : [];

      const fullPrompt = [
        ctxBlock ? `ПАМЯТЬ ОБ УЧЕНИКЕ:\n${ctxBlock}` : '',
        history.length ? `КОНТЕКСТ БЕСЕДЫ:\n${history.map((h) => `${h.role === 'omni' ? 'OMNI' : 'УЧЕНИК'}: ${h.text}`).join('\n')}` : '',
        `ЗАПРОС СЕЙЧАС:\n${message || 'Разбери прикреплённое фото/скриншот по шагам.'}`,
      ]
        .filter(Boolean)
        .join('\n\n');

      const streamSystem = `Ты — SQUAD OMNI 2.0, быстрый и живой наставник платформы UBT SQUAD.
${language === 'kk' ? 'Оқушымен таза, табиғи қазақ тілінде жауап бер.' : 'Отвечай на живом, чётком, человеческом русском языке без воды и шаблонов.'}
${persona === 'rex' ? 'Характер: бодрый, дерзкий старший друг (без мата, с юмором).' : 'Характер: умный, ясный и дружелюбный ментор.'}
${OMNI_KB_AND_NAV}

ФОРМАТ БЫСТРОГО СТРИМИНГА:
1) ${deepThink ? 'Сначала напиши 2–3 короткие тезиса хода мыслей внутри <think>...</think>.' : 'Сразу переходи к ответу без вступлений.'}
2) Пиши чистый, структурный Markdown (формулы, чёткие шаги, 3–7 предложений — быстро и по делу).
3) ТОЛЬКО ЕСЛИ нужен график, таймлайн, пошаговая карта, мини-вопрос или переход в раздел — в самом конце с новой строки добавь ОДНУ строку без переносов:
<<<OMNI_META>>>{"navigateTo":null,"visual":null,"drill":[]}
Где visual может быть graph/timeline/steps (или не добавляй <<<OMNI_META>>> вовсе для обычного ответа).`;

      let streamedText = '';

      if (ai) {
        const parts: any[] = [];
        if (imageBase64) parts.push({ inlineData: { mimeType: imageMime, data: imageBase64 } });
        parts.push({ text: fullPrompt });

        const fastModels = imageBase64
          ? ['gemini-flash-latest', 'gemini-3.8-flash']
          : ['gemini-flash-lite-latest', 'gemini-3.1-flash-lite', 'gemini-flash-latest'];

        let okStream = false;
        for (const model of fastModels) {
          try {
            const cfg: any = {
              systemInstruction: streamSystem,
              temperature: persona === 'rex' ? 0.65 : 0.45,
              maxOutputTokens: deepThink ? 1400 : 900,
              ...(deepThink ? {} : { thinkingConfig: { thinkingBudget: 0 } }),
            };
            const stream = await ai.models.generateContentStream({
              model,
              contents: { parts },
              config: cfg,
            });
            for await (const chunk of stream) {
              const delta = typeof chunk?.text === 'string' ? chunk.text : '';
              if (delta) {
                streamedText += delta;
                writeEvent({ type: 'chunk', delta });
              }
            }
            okStream = true;
            break;
          } catch (e: any) {
            // Retry same model once without thinkingConfig if the model tier rejects thinkingBudget
            if (!deepThink && /thinking/i.test(String(e?.message || ''))) {
              try {
                const stream = await ai.models.generateContentStream({
                  model,
                  contents: { parts },
                  config: { systemInstruction: streamSystem, temperature: 0.45, maxOutputTokens: 900 },
                });
                for await (const chunk of stream) {
                  const delta = typeof chunk?.text === 'string' ? chunk.text : '';
                  if (delta) {
                    streamedText += delta;
                    writeEvent({ type: 'chunk', delta });
                  }
                }
                okStream = true;
                break;
              } catch {}
            }
          }
        }

        if (!okStream && !streamedText) {
          const fallback = await generateContentSafe({
            fast: !deepThink,
            contents: { parts },
            config: { systemInstruction: streamSystem, temperature: 0.45, maxOutputTokens: 900 },
          });
          streamedText = fallback.text || '';
          if (streamedText) writeEvent({ type: 'chunk', delta: streamedText });
        }
      } else if (usingCustom) {
        const customText =
          (await callCustomOmniIfConfigured({
            system: streamSystem,
            userText: fullPrompt,
            history,
            imageDataUrl: imageBase64 ? `data:${imageMime};base64,${imageBase64}` : undefined,
          })) || '';
        streamedText = customText;
        if (customText) writeEvent({ type: 'chunk', delta: customText });
      }

      const snap = await serverDb.doc(`aiUsage/${uid}_${OMNI_KIND}_${almatyDay()}`).get();
      const used = Number(snap.data()?.count) || 0;
      const limit = quota.plan === 'pro' ? PRO_OMNI_DAILY : FREE_OMNI_DAILY;

      writeEvent({ type: 'done', plan: quota.plan, used, remaining: Math.max(0, limit - used) });
      res.end();
    } catch (err) {
      console.error('[omni:stream]', err);
      if (!res.headersSent) {
        return res.status(502).json({
          error: language === 'ru' ? 'Не удалось получить ответ от SQUAD OMNI.' : 'SQUAD OMNI жауап бере алмады.',
        });
      }
      res.write(`data: ${JSON.stringify({ type: 'error', error: 'stream-failed' })}\n\n`);
      res.end();
    }
  });

  app.post('/api/ai/omni/tts', async (req: AuthenticatedRequest, res) => {
    const uid = req.firebaseUser?.uid;
    if (!uid) return res.status(401).json({ error: 'unauthorized' });

    const text = typeof req.body?.text === 'string' ? req.body.text.trim().slice(0, 320) : '';
    const language = req.body?.language === 'kk' ? 'kk' : 'ru';
    const persona: OmniPersona =
      req.body?.persona === 'rex' || req.body?.persona === 'deep' ? req.body.persona : 'astra';
    if (!text) return res.status(400).json({ error: 'empty-text' });

    const ai = getAiClient();
    if (!ai) return res.status(503).json({ error: 'tts-unavailable' });

    const voice = VOICE_MAP[persona];
    const cacheKey = crypto.createHash('sha1').update(`${OMNI_TTS_MODEL}|${voice}|${language}|${text}`).digest('hex');

    const hit = ttsCache.get(cacheKey);
    if (hit) {
      res.set({ 'Content-Type': 'audio/wav', 'Cache-Control': 'private, max-age=86400' }).send(hit);
      return;
    }

    try {
      const dirPrompt =
        language === 'kk'
          ? `Read naturally and warmly in Kazakh: ${text}`
          : `Read naturally, expressively and warmly in Russian like a helpful friend: ${text}`;

      const result = await ai.models.generateContent({
        model: OMNI_TTS_MODEL,
        contents: [{ role: 'user', parts: [{ text: dirPrompt }] }],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } } },
        },
      });
      const part = result.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data);
      if (!part?.inlineData?.data) return res.status(503).json({ error: 'no-audio' });
      const rate = Number(/rate=(\d+)/.exec(part.inlineData.mimeType || '')?.[1]) || 24000;
      const wavBuf = wrapWavPcm(Buffer.from(part.inlineData.data, 'base64'), rate);

      if (ttsBytes + wavBuf.length > 20 * 1024 * 1024) {
        ttsCache.clear();
        ttsBytes = 0;
      }
      ttsCache.set(cacheKey, wavBuf);
      ttsBytes += wavBuf.length;

      res.set({ 'Content-Type': 'audio/wav', 'Cache-Control': 'private, max-age=86400' }).send(wavBuf);
    } catch (e: any) {
      console.warn('[omni:tts]', e?.message || e);
      res.status(503).json({ error: 'tts-unavailable' });
    }
  });
}
// source of truth: main (squad-omni-1.0)
