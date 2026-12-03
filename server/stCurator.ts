// Live AI "СТ Куратор" (Куратор Али) backend:
// 1) POST /api/st-curator/turn — Kazakh exam questions + hilarious live Kazakh+Russian TikTok Roast reactions
// 2) POST /api/st-curator/tts  — Natural human voice (Gemini Native Audio `Puck`/`Charon` in production + neural translate_tts MP3 on localhost!)
// 3) GET  /api/st-curator/santa-voice — Jolly classic "Ho-ho-ho! Merry Christmas!" Santa voice
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import type { Express } from 'express';
import { generateContentSafe, getAiClient, hasApiKey } from './aiService';

interface StFact {
  q: string;
  a: string;
}

interface StTurnRequest {
  subjectName?: string;
  topicTitle?: string;
  mode?: 'roast' | 'friendly';
  streak?: number;
  currentQuestion?: { q: string; expectedAnswer: string };
  userAnswer?: string;
  customFacts?: StFact[];
  history?: Array<{ q: string; a: string }>;
}

interface StTurnResponse {
  evaluated: boolean;
  isCorrect: boolean;
  score: number;
  mood: 'idle' | 'roast' | 'suspicious' | 'hyped';
  reaction: string;
  correctFact: string;
  memeTop: string;
  memeBottom: string;
  nextQuestion: {
    q: string;
    expectedAnswer: string;
    hint: string;
  };
  provider: 'gemini' | 'local';
}

const ROAST_WRONG: Array<{ reaction: string; top: string; bottom: string }> = [
  {
    reaction:
      'Еее албасты-ау, сені осы курста не оқытып жүр а?! Конспектті жастық қып ұйықтадың ба, бауырым? Қайта оқып ал да, миды қосып жіберші! 😂🔥',
    top: 'КОГДА ОТВЕТИЛ НАУГАД',
    bottom: 'А КУРАТОР АЛИ ВСЁ ВИДИТ 💀',
  },
  {
    reaction:
      'Тоқта-тоқта... миың Wi-Fi-дан шығып кетті ме?! Мына сұрақты 5-сыныптың баласы ұйықтап жатып айтып береді ғой, живи давай! 😭📶',
    top: 'МОЗГ: ПОТЕРЯНО СОЕДИНЕНИЕ',
    bottom: 'ПЕРЕПОДКЛЮЧАЙСЯ ДАВАЙ 😂',
  },
  {
    reaction:
      'Ойбай-ау, мынауың не жауап?! ҰБТ-да осылай белгілесең, грант өзі қашып кетеді ғой! Есте сақтап ал қазір, позор қылма сквадты! 🤦‍♂️🔥',
    top: 'ГРАНТ ПОСЛЕ ЭТОГО ОТВЕТА:',
    bottom: '«НУ Я ПОШЁЛ...» 🏃‍♂️💨',
  },
  {
    reaction:
      'Апчу! 🤧 У меня аллергия на неправильные ответы басталды! Сен осы тақырыпты көзіңді жұмып оқыдың ба? Жаттап ал, келесіде қайта сұраймын!',
    top: 'АЛЛЕРГИЯ НА ПРОМАХИ',
    bottom: 'ЖМИ ПОВТОР, РОДНОЙ 😤',
  },
  {
    reaction:
      'Мәссаған, ну ты выдал конечно! 😂 Даже калькулятор сейчас в шоке отыр. Жарайды, күліп алдық, енді нақты дұрыс жауабын миға шегелеп қой!',
    top: 'ЧТО Я ТОЛЬКО ЧТО УСЛЫШАЛ?!',
    bottom: 'ЗАПОМИНАЙ ФАКТ БЫСТРО ⚡',
  },
];

const FRIENDLY_WRONG: Array<{ reaction: string; top: string; bottom: string }> = [
  {
    reaction:
      'Жақын болды, братан, бірақ сәл жетпей қалды! Ештеңе етпейді, дәл қазір миға жазып ал — ҰБТ-да дәл осы сұрақ келсе 100% аласың! 💪',
    top: 'ПОЧТИ ПОПАЛ!',
    bottom: 'ЗАПОМНИЛ = +1 БАЛЛ 🎯',
  },
  {
    reaction:
      'Ой, сәл шатасып кеттің! Ничего страшного, ошибка на СТ — это спасённый балл на реальном ЕНТ. Келесі сұраққа жинал! ⚡',
    top: 'ОШИБКА СЕГОДНЯ',
    bottom: 'ГРАНТ ЗАВТРА 🚀',
  },
];

const SUSPICIOUS_STREAK: Array<{ reaction: string; top: string; bottom: string }> = [
  {
    reaction:
      'ЭЭЭ ТЫ ЧО ОТВЕЧАЕШЬ НА ВСЕ ВОПРОСЫ ПОДРЯД?! Ну ты и крут... ТОҚТА, сен точно без ChatGPT отырсың ба?! Қолыңды экранға көрсетші! 👀🕵️‍♂️🔥',
    top: 'ОТВЕТИЛ 3+ ПОДРЯД',
    bottom: 'ТЫ ТОЧНО БЕЗ CHATGPT?! 🕵️‍♂️',
  },
  {
    reaction:
      'Подожди-подожди! Сен не, ҰБТ базасын түнімен жеп қойдың ба?! Красавчик, но я всё равно подозреваю, что там вторая вкладка открыта! 😎🔎',
    top: 'ПОДОЗРИТЕЛЬНО УМНЫЙ',
    bottom: 'ПРОВЕРЯЮ ВТОРУЮ ВКЛАДКУ 👀',
  },
  {
    reaction:
      'МӘӘӘ, сен машинасың ғой! 140 балл пахнет уже! Бірақ шыныңды айт — жаныңда Абай мен Эйнштейн көмектесіп отырған жоқ па?! 😂👑',
    top: 'РЕЖИМ 140/140 ВКЛЮЧЁН',
    bottom: 'АЛИ В ШОКЕ 👑🔥',
  },
];

const HYPED_RIGHT: Array<{ reaction: string; top: string; bottom: string }> = [
  {
    reaction:
      'ОПААА! Дәл тигіздің, красава! Міне, осылай жауап беру керек — грант саған қол бұлғап тұр! 🔥🏆',
    top: 'ТОЧНО В ЯБЛОЧКО',
    bottom: 'ГРАНТ ВСЁ БЛИЖЕ 🔥',
  },
  {
    reaction:
      'Бәрекелді! Чётко, без воды, на опыте! Міне осындай оқушыны мақтауға болады. Келесі сұраққа дайынсың ба? 🚀',
    top: 'ЧИСТАЯ ПОБЕДА',
    bottom: 'ТАЩИ ДАЛЬШЕ 💪',
  },
  {
    reaction:
      'Еее, жарайсың! Не зря конспект оқығансың, уважуха! Давай темпті түсірмейміз, келесісін ұста! ⚡😎',
    top: 'УВАЖУХА ОТ АЛИ',
    bottom: 'НЕ СБАВЛЯЙ ТЕМП ⚡',
  },
];

function normalizeText(s: string): string {
  return s
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/[^a-zа-яәіңғүұқөһ0-9\s]/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function evaluateLocally(userAnswer: string, expectedAnswer: string): { isCorrect: boolean; score: number } {
  const u = normalizeText(userAnswer);
  const e = normalizeText(expectedAnswer);
  if (!u || u.length < 2) return { isCorrect: false, score: 0 };
  if (u === 'не знаю' || u === 'білмеймін' || u === 'билмеймин' || u === 'сдаюсь' || u === 'хз' || u === '-') {
    return { isCorrect: false, score: 0 };
  }
  if (e.includes(u) && u.length >= Math.min(4, e.length)) return { isCorrect: true, score: 95 };
  if (u.includes(e) && e.length >= 2) return { isCorrect: true, score: 100 };

  const expNums = e.match(/\d{2,4}/g) || [];
  if (expNums.length > 0 && expNums.every((n) => u.includes(n))) {
    return { isCorrect: true, score: 92 };
  }

  const eTokens = e.split(' ').filter((w) => w.length >= 3);
  const uTokens = new Set(u.split(' ').filter((w) => w.length >= 2));
  if (!eTokens.length) return { isCorrect: u.includes(e), score: u.includes(e) ? 90 : 15 };

  let hits = 0;
  for (const tok of eTokens) {
    const stem = tok.slice(0, Math.max(3, Math.floor(tok.length * 0.72)));
    for (const ut of uTokens) {
      if (ut.startsWith(stem) || tok.startsWith(ut.slice(0, Math.max(3, Math.floor(ut.length * 0.72))))) {
        hits++;
        break;
      }
    }
  }
  const ratio = hits / eTokens.length;
  const score = Math.round(Math.min(100, ratio * 115));
  return { isCorrect: ratio >= 0.48 || (eTokens.length <= 2 && hits >= 1), score };
}

function pickNextFact(customFacts: StFact[], history: Array<{ q: string; a: string }>, subjectName: string, topicTitle: string) {
  const asked = new Set(history.map((h) => h.q.trim().toLowerCase()));
  const pool = customFacts.filter((f) => f.q && f.a && !asked.has(f.q.trim().toLowerCase()));
  const chosen = pool.length ? pool[Math.floor(Math.random() * pool.length)] : customFacts[0];
  if (chosen) {
    const cleanA = chosen.a.trim();
    const hint = cleanA.length > 5 ? `${cleanA.slice(0, Math.min(10, Math.ceil(cleanA.length * 0.35)))}…` : `${cleanA[0] || ''}…`;
    return { q: chosen.q.trim(), expectedAnswer: cleanA, hint };
  }
  return {
    q: `${subjectName}${topicTitle ? ` («${topicTitle}»)` : ''} бойынша ең басты ұғымды немесе формуланы өз сөзіңмен айтып берші?`,
    expectedAnswer: topicTitle || subjectName,
    hint: 'Негізгі термин мен мағынасын ата',
  };
}

function parseJsonLoose(raw: string): any {
  const cleaned = raw.trim().replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```\s*$/i, '').trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const a = cleaned.indexOf('{');
    const b = cleaned.lastIndexOf('}');
    if (a >= 0 && b > a) {
      try {
        return JSON.parse(cleaned.slice(a, b + 1));
      } catch {
        return null;
      }
    }
    return null;
  }
}

/* ────────────────────── Natural Human Voice Engine (Gemini TTS + Neural Fallback) ────────────────────── */

const TTS_MODEL = process.env.GEMINI_TTS_MODEL || 'gemini-3.8-flash-lite-tts';
const TTS_MEM_LIMIT = 40 * 1024 * 1024;
const audioCache = new Map<string, { buf: Buffer; mime: string }>();
let audioBytes = 0;

function rememberAudio(key: string, buf: Buffer, mime: string) {
  if (audioCache.has(key)) return;
  audioCache.set(key, { buf, mime });
  audioBytes += buf.length;
  for (const [k, v] of audioCache) {
    if (audioBytes <= TTS_MEM_LIMIT) break;
    audioCache.delete(k);
    audioBytes -= v.buf.length;
  }
}

function wrapPcmToWav(pcm: Buffer, rate = 24000): Buffer {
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

function stripEmojiForSpeech(s: string): string {
  return s
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function splitSpeechChunks(text: string, maxLen = 175): string[] {
  const parts = text.split(/(?<=[.!?…])\s+/).filter(Boolean);
  const chunks: string[] = [];
  let cur = '';
  for (const p of parts) {
    if ((cur + ' ' + p).trim().length <= maxLen) {
      cur = (cur + ' ' + p).trim();
    } else {
      if (cur) chunks.push(cur);
      if (p.length <= maxLen) {
        cur = p;
      } else {
        const words = p.split(/\s+/);
        let sub = '';
        for (const w of words) {
          if ((sub + ' ' + w).trim().length <= maxLen) sub = (sub + ' ' + w).trim();
          else {
            if (sub) chunks.push(sub);
            sub = w;
          }
        }
        cur = sub;
      }
    }
  }
  if (cur) chunks.push(cur);
  return chunks.slice(0, 6);
}

async function synthesizeHumanVoice(rawText: string, style: 'ali' | 'santa'): Promise<{ buf: Buffer; mime: string }> {
  const clean = stripEmojiForSpeech(rawText).slice(0, 520);
  if (!clean) throw new Error('empty_text');
  const cacheKey = crypto.createHash('sha1').update(`${style}|${clean}`).digest('hex');
  const hit = audioCache.get(cacheKey);
  if (hit) return hit;

  // Tier 1: Gemini Native Audio Human Voice (production / whenever GEMINI_API_KEY is configured!)
  if (hasApiKey()) {
    const ai = getAiClient();
    if (ai) {
      try {
        const voiceName = style === 'santa' ? 'Charon' : 'Puck';
        const direction =
          style === 'santa'
            ? `Read aloud in a deep, warm, iconic, jolly Santa Claus voice with genuine holiday laughter and excitement: ${clean}`
            : `Произнеси живо, естественно и выразительно как харизматичный молодой куратор Али — с живой человеческой интонацией, дружеским смешком и эмоциями (казахско-русский разговорный стиль, совершенно НЕ как робот): ${clean}`;
        const res = await ai.models.generateContent({
          model: TTS_MODEL,
          contents: [{ role: 'user', parts: [{ text: direction }] }],
          config: {
            responseModalities: ['AUDIO'],
            speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName } } },
          },
        });
        const part = res.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data);
        if (part?.inlineData?.data) {
          const rate = Number(/rate=(\d+)/.exec(part.inlineData.mimeType || '')?.[1]) || 24000;
          const wavBuf = wrapPcmToWav(Buffer.from(part.inlineData.data, 'base64'), rate);
          rememberAudio(cacheKey, wavBuf, 'audio/wav');
          return { buf: wavBuf, mime: 'audio/wav' };
        }
      } catch (err: any) {
        console.warn('[st-tts] Gemini TTS fallback:', err?.message || err);
      }
    }
  }

  // Tier 2: Smooth Neural Google TTS MP3 stream (natural human cadence even on localhost without API key!)
  const chunks = splitSpeechChunks(clean, 175);
  const buffers: Buffer[] = [];
  for (const chunk of chunks) {
    const tl = style === 'santa' ? 'en' : 'ru';
    const url = `https://translate.googleapis.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${tl}&q=${encodeURIComponent(chunk)}`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    try {
      const r = await fetch(url, {
        signal: controller.signal,
        headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' },
      });
      if (r.ok) {
        const ab = await r.arrayBuffer();
        if (ab.byteLength > 200) buffers.push(Buffer.from(ab));
      }
    } finally {
      clearTimeout(timer);
    }
  }
  if (!buffers.length) throw new Error('tts_unavailable');
  const mp3 = Buffer.concat(buffers);
  rememberAudio(cacheKey, mp3, 'audio/mpeg');
  return { buf: mp3, mime: 'audio/mpeg' };
}

export function registerStCuratorRoutes(app: Express): void {
  // 1) Interactive СТ Turn
  app.post('/api/st-curator/turn', async (req, res) => {
    const body = (req.body || {}) as StTurnRequest;
    const subjectName = String(body.subjectName || 'Қазақстан тарихы').slice(0, 120);
    const topicTitle = String(body.topicTitle || '').slice(0, 140);
    const mode = body.mode === 'friendly' ? 'friendly' : 'roast';
    const streak = Math.max(0, Math.min(50, Number(body.streak) || 0));
    const customFacts = Array.isArray(body.customFacts) ? body.customFacts.slice(0, 40) : [];
    const history = Array.isArray(body.history) ? body.history.slice(-12) : [];
    const hasAnswer = Boolean(body.currentQuestion?.q && typeof body.userAnswer === 'string');

    const fallbackNext = pickNextFact(customFacts, history, subjectName, topicTitle);

    if (hasApiKey()) {
      try {
        const factSample = customFacts
          .slice(0, 12)
          .map((f, i) => `${i + 1}. Сұрақ: ${f.q} | Жауап: ${f.a}`)
          .join('\n');
        const askedList = history.map((h) => h.q).join(' ; ');

        const prompt = `Сен — «Куратор Али», ҰБТ SQUAD платформасының ең атақты, тірі, харизматичный, әзілқой, TikTok-та трендке шығатын ИИ СТ-Кураторысың!
ЕРЕЖЕЛЕР:
1. ЖАҢА СҰРАҚТЫ (nextQuestion.q) МІНДЕТТІ ТҮРДЕ ТАЗА ҚАЗАҚША қой! (Пән: ${subjectName}${topicTitle ? `, Тақырып: ${topicTitle}` : ''}).
2. РЕАКЦИЯҢДЫ (reaction) ЖАНДЫ ҚАЗАҚША + ОРЫСША АРАЛАС (шала-қазақ TikTok стилінде) өте күлкілі, тірі адам сияқты эмоциямен жаз!
   - Режим: ${mode === 'roast' ? 'ЖЁСТКИЙ СМЕШНОЙ ПРОЖАР (мысалы: «Еее албасты-ау, сені осы курста не оқытып жүр а?! Конспектті жастық қып ұйықтадың ба?!», бірақ ауыр балағат сөздерсіз, харизматичный куратор-әзіл!)' : 'ДРУЖЕСКИЙ ПОДКОЛ (күлкілі, бірақ қолдау көрсететін)'}.
   - Егер оқушы дұрыс жауап берсе және streak >= 2 болса: mood="suspicious" қой да «ЭЭЭ ТЫ ЧО ОТВЕЧАЕШЬ НА ВСЕ ВОПРОСЫ?! Ну ты и крут, но сен точно без ChatGPT отырсың ба?!» стилінде күдіктеніп мақта!
3. Тек ҚАТАҢ JSON қайтар (басқа мәтінсіз):
{
  "isCorrect": true/false,
  "score": 0..100,
  "mood": "roast" | "suspicious" | "hyped" | "idle",
  "reaction": "2-3 сөйлем, күлкілі қазақша+орысша реакция",
  "correctFact": "1 қысқа нақты факті (дұрыс жауап)",
  "memeTop": "3-5 СЛОВ ЗАГОЛОВОК МЕМА CAPS",
  "memeBottom": "3-5 СЛОВ ПАНЧЛАЙН МЕМА CAPS",
  "nextQuestion": {
    "q": "Келесі нақты қазақша СТ сұрағы (алдыңғыларды қайталама)",
    "expectedAnswer": "Қысқа нақты дұрыс жауап",
    "hint": "Қысқа көмек (3-6 сөз)"
  }
}

${factSample ? `ОҚУШЫ БАЗАСЫ (осыдан сұрақ құрастыр):\n${factSample}\n` : ''}
${askedList ? `БҰРЫН ҚОЙЫЛҒАН СҰРАҚТАР (қайталама): ${askedList}\n` : ''}
${
  hasAnswer
    ? `ҚАЗІРГІ СҰРАҚ: ${body.currentQuestion!.q}\nКҮТІЛЕТІН ЖАУАП: ${body.currentQuestion!.expectedAnswer}\nОҚУШЫНЫҢ ЖАУАБЫ: ${body.userAnswer}\nҚАЗІРГІ СЕРИЯ (streak): ${streak}`
    : `Бұл сессияның БІРІНШІ сұрағы! Қысқа, күлкілі сәлемдесіп (mood="idle", isCorrect=true, score=100), оқушыны қыздырып бірінші сұрақты қазақша қой.`
}`;

        const aiResp = await generateContentSafe({
          model: process.env.GEMINI_FAST_MODEL || 'gemini-2.5-flash',
          contents: prompt,
        });
        const rawText = aiResp?.text || '';
        const parsed = parseJsonLoose(rawText);
        if (parsed && parsed.nextQuestion?.q && parsed.reaction) {
          const isCorrect = Boolean(parsed.isCorrect);
          const nextStreak = isCorrect ? streak + 1 : 0;
          const mood: StTurnResponse['mood'] = !hasAnswer
            ? 'idle'
            : !isCorrect
              ? 'roast'
              : nextStreak >= 3
                ? 'suspicious'
                : 'hyped';
          const out: StTurnResponse = {
            evaluated: hasAnswer,
            isCorrect,
            score: Math.max(0, Math.min(100, Number(parsed.score) || (isCorrect ? 95 : 15))),
            mood,
            reaction: String(parsed.reaction).slice(0, 420),
            correctFact: String(parsed.correctFact || body.currentQuestion?.expectedAnswer || '').slice(0, 260),
            memeTop: String(parsed.memeTop || (isCorrect ? 'АЛИ ОДОБРЯЕТ' : 'ОЙБАЙ НЕ БОЛДЫ?!')).slice(0, 60),
            memeBottom: String(parsed.memeBottom || (isCorrect ? 'ТАЩИ НА 140 🔥' : 'УЧИ КОНСПЕКТ 💀')).slice(0, 60),
            nextQuestion: {
              q: String(parsed.nextQuestion.q).slice(0, 320),
              expectedAnswer: String(parsed.nextQuestion.expectedAnswer || fallbackNext.expectedAnswer).slice(0, 240),
              hint: String(parsed.nextQuestion.hint || fallbackNext.hint).slice(0, 120),
            },
            provider: 'gemini',
          };
          return res.json(out);
        }
      } catch {
        // Fall through cleanly to local evaluator.
      }
    }

    if (!hasAnswer) {
      const intro: StTurnResponse = {
        evaluated: false,
        isCorrect: true,
        score: 100,
        mood: 'idle',
        reaction:
          mode === 'roast'
            ? `Ассалаумағалейкум, родной! Куратор Али на связи! 🔥 Қазір «${subjectName}» бойынша СТ тапсырасың — телефонды алып таста, ChatGPT-ді жап! Бірінші сұрақты ұста:`
            : `Сәлем! Мен — Алимын! 😎 «${subjectName}» бойынша СТ-ны бастайық — қорықпа, бірге 140 баллға дейін шыңдаймыз! Бірінші сұрақ:`,
        correctFact: '',
        memeTop: 'СТ БАСТАЛДЫ 🔥',
        memeBottom: 'АЛИ НА СВЯЗИ — БЕЗ CHATGPT!',
        nextQuestion: fallbackNext,
        provider: 'local',
      };
      return res.json(intro);
    }

    const grade = evaluateLocally(body.userAnswer || '', body.currentQuestion!.expectedAnswer || '');
    const nextStreak = grade.isCorrect ? streak + 1 : 0;
    const pool = !grade.isCorrect
      ? mode === 'roast'
        ? ROAST_WRONG
        : FRIENDLY_WRONG
      : nextStreak >= 3
        ? SUSPICIOUS_STREAK
        : HYPED_RIGHT;
    const picked = pool[Math.floor(Math.random() * pool.length)];

    const out: StTurnResponse = {
      evaluated: true,
      isCorrect: grade.isCorrect,
      score: grade.score,
      mood: !grade.isCorrect ? 'roast' : nextStreak >= 3 ? 'suspicious' : 'hyped',
      reaction: picked.reaction,
      correctFact: body.currentQuestion!.expectedAnswer,
      memeTop: picked.top,
      memeBottom: picked.bottom,
      nextQuestion: fallbackNext,
      provider: 'local',
    };
    return res.json(out);
  });

  // 2) Natural Human Voice TTS (Gemini Native Audio in prod + neural translate_tts on localhost)
  app.post('/api/st-curator/tts', async (req, res) => {
    const text = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
    const style = req.body?.style === 'santa' ? 'santa' : 'ali';
    if (!text) return res.status(400).json({ error: 'text required' });
    try {
      const { buf, mime } = await synthesizeHumanVoice(text, style);
      res.setHeader('Content-Type', mime);
      res.setHeader('Cache-Control', 'public, max-age=86400');
      return res.send(buf);
    } catch {
      return res.status(503).json({ error: 'tts_unavailable' });
    }
  });

  // 3) Jolly Santa Claus "Ho-ho-ho! Merry Christmas — UBT SQUAD!" voice clip
  app.get('/api/st-curator/santa-voice', async (_req, res) => {
    try {
      const staticClip = path.resolve(process.cwd(), 'public/audio/santa-ubt-squad.mp3');
      if (fs.existsSync(staticClip)) {
        res.setHeader('Content-Type', 'audio/mpeg');
        res.setHeader('Cache-Control', 'public, max-age=604800');
        return res.sendFile(staticClip);
      }
      const { buf, mime } = await synthesizeHumanVoice('Ho, ho, ho! Merry Christmas! Happy New Year, UBT Squad!', 'santa');
      res.setHeader('Content-Type', mime);
      res.setHeader('Cache-Control', 'public, max-age=604800');
      return res.send(buf);
    } catch {
      return res.status(503).json({ error: 'santa_tts_unavailable' });
    }
  });
}
