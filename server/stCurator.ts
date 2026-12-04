// Live AI "Сабақ тапсыру (СТ) · РЕКС" backend:
// 1) POST /api/st-curator/live-token — Real-time Gemini Live (gemini-3.8-live) voice call ephemeral token!
// 2) POST /api/st-curator/turn       — Interactive СТ Q&A evaluator + fresh hilarious Kazakh curator banter (zero repeats, zero ChatGPT!)
// 3) POST /api/st-curator/tts        — Clean human voice TTS (ONLY spoken text — ZERO meta-prompt prefix!)
// 4) GET  /api/st-curator/santa-voice — Mastered "HO-HO-HO! Merry Christmas — UBT SQUAD!" MP3
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import type { Express } from 'express';
import { GoogleGenAI, Modality } from '@google/genai';
import { generateContentSafe, getAiClient, hasApiKey } from './aiService';

interface StFact {
  q: string;
  a: string;
}

interface StTurnRequest {
  subjectName?: string;
  topicTitle?: string;
  mode?: 'rex' | 'roast' | 'friendly' | 'examiner';
  streak?: number;
  currentQuestion?: { q: string; expectedAnswer: string };
  userAnswer?: string;
  customFacts?: StFact[];
  history?: Array<{ q: string; a: string }>;
  recentReactions?: string[];
}

interface StTurnResponse {
  evaluated: boolean;
  isCorrect: boolean;
  score: number;
  mood: 'idle' | 'roast' | 'suspicious' | 'hyped';
  reaction: string;
  correctFact: string;
  nextQuestion: {
    q: string;
    expectedAnswer: string;
    hint: string;
  };
  provider: 'gemini' | 'local';
}

const REX_OPENINGS: string[] = [
  'Ассалаумағалейкум, батыр! Рекс байланыста. Қазір «{S}» бойынша сабақ тапсырасың — сылтау жүрмейді, кеттік!',
  'Ооо, қош келдің! Рекс дайын, қазір «{S}» пәнін түбіне дейін тексереміз. Басыңды істет, бірінші сұрақ!',
  'Салам! Бүгін «{S}» бойынша нағыз СТ тапсыру. Қорықпа, бірақ оттап кетсең — аямай күлемін. Кеттік!',
  'Ал бауырым, жинал! «{S}» бойынша не білетініңді дәл қазір көреміз. Бірінші сұрақты ұста!',
  'Қалайсың, оқушы? Рекс тексеріске кірісті! «{S}» пәнінен нақты жауап күтемін, кеттік!',
  'Опа, сабақ тапсыруға келдің бе? Жарайды, «{S}» бойынша дайындығыңды көрейік. Міне бірінші сұрақ!',
  'Сәлем, батыр! «{S}» бойынша жылдам әрі нақты сұрақтар қоямын — ұйықтамай жауап бер!',
  'Ал кеттік! «{S}» пәнінен бүгін гранттық деңгейіңді тексереміз. Дайын болсаң, бірінші сұрақ:',
];

const CALM_OPENINGS: string[] = [
  'Сәлеметсің бе! Мен — Грантпын. «{S}» бойынша сабақ тапсыруды сабырмен бастайық. Бірінші сұрақ:',
  'Қош келдің! Қазір «{S}» пәні бойынша біліміңді бірге пысықтаймыз. Алғашқы сұрақ:',
  'Сәлем! «{S}» бойынша негізгі сұрақтардан бастайық, асықпай жауап бер:',
];

const REX_WRONG: string[] = [
  'Үй албасты, хахахаха сен неге оттап отырсың?! Мектептің сыртында оқығансың ба?! Дұрыстап есіңе сақтап ал:',
  'Хахахаха тоқта-тоқта! Сен не, сабақта партаның астында ұйықтап жаттың ба?! Мына дұрыс жауабын миыңа құйып ал:',
  'Ойбууу құрсын, мына жауабыңды мұғалімің естісе өзі зейнетке шығып кетеді ғой! Шын жауабы былай:',
  'Әй батыр, қайдағыны соғып кеттің ғой хахаха! Бал ашпай, нақты фактіні есте сақта:',
  'Мәссаған, жаңа ғана ғылымға жаңалық ашып тастадың ғой! Күліп алдық, ал енді дұрыс жауабын тыңда:',
  'Қоя салшы бауырым, мынауың таза комедия болды ғой! Қой, ұят қылмай мынаны жаттап ал:',
  'Еее, саған кім үйретті мынаны а?! Кітапты теріс қаратып оқығансың ба не?! Дұрыс жауабы мынау:',
  'Хахаха жоқ-жоқ, мүлде басқа жаққа лағып кеттің! Жинал да, мына дұрыс нұсқаны жазып ал:',
  'Ойбай-ау, мына сұрақты 5-сыныптың оқушысы ұйықтап жатып айтады ғой! Дұрыс жауабын есіңе түйіп ал:',
  'Бауырым, миың демалысқа кетіп қалған ба не?! ҰБТ-да осылай белгілесең грант өзі қашып кетеді! Нақтысы:',
  'Астапыралла, мынадай жауапты бірінші рет естіп тұрмын хаха! Жарайды, қазір дұрысын біліп ал:',
  'Қайдағыны айтпашы, родной! Конспектіңді жастық қып жатқансың ба?! Дұрыс жауабы мынадай:',
  'Хахаха ну ты дал, батыр! Бұл мүлде басқа опера ғой. Ал енді нағыз дұрыс жауабын есте сақта:',
  'Тоқта, сенің ойың қай жаққа ұшып кетті?! Үй албасты-ай, мынаны дәл қазір жаттап ал:',
];

const REX_RIGHT: string[] = [
  'Опааа! Міне әңгіме! Жарайсың батыр, нағыз 140 баллдың жауабы!',
  'Бәрекелді! Дәл тигіздің — сабақ оқыған адам бірден көрінеді ғой!',
  'Зың! Ешқандай артық сөзсіз, тура көзіне тигіздің. Темпті түсірме!',
  'Мәәә, красавчик! Міне осындай жауапты естігенде куратордың көңілі толады!',
  'Осылай ғой! Өте дұрыс, бауырым. ҰБТ-да дәл осылай шашасың!',
  'Жарайсың, родной! Нақты, таза жауап. Ал келесісін ұста!',
  'Ого, мықты екенсің ғой! Еш мүдірмей дұрыс айттың. Жалғастырамыз!',
  'Керемет! Грант саған өзі қол бұлғап тұр. Келесі сұраққа дайын бол!',
  'Дәл өзі! Осы қарқыннан тайма, сен бүгін өртсің ғой!',
  'Уважуха, батыр! Кітапты шын оқығаның білініп тұр. Келесі сұрақ:',
];

const REX_STREAK: string[] = [
  'Мәссаған, қатарынан шашып жатырсың ғой! Сен бүгін шынымен отсың, батыр!',
  'Тоқта-тоқта! Қатарынан дұрыс жауап — мынау таза грант иегерінің деңгейі ғой!',
  'Опаа, сені ешкім тоқтата алмайтын сияқты ғой! Мықты дайындалыпсың, респект!',
  'Үй деген! Барлық сұрақты шертіп тастап отырсың ғой, жарайсың!',
  'Міне нағыз дайындық! Осы серияны үзбе, 140 балл сенікі!',
];

const CALM_WRONG: string[] = [
  'Жақын болды, бірақ сәл шатасып кеттің. Ештеңе етпейді, дұрыс жауабын бірге есте сақтайық:',
  'Бұл жолы сәл дәл келмеді. Ең бастысы — қазір түсініп алу. Дұрыс жауабы:',
  'Қателесу — үйренудің бөлігі. Мына фактіні есте сақтап ал:',
  'Сәл жетпей қалды. Нақты дұрыс нұсқасы былай:',
];

const CALM_RIGHT: string[] = [
  'Өте дұрыс! Жақсы дайындалғансың.',
  'Тамаша жауап! Дұрыс бағытта келесің.',
  'Дәл солай, жарайсың! Келесі сұраққа өтейік.',
  'Керемет, нақты әрі дұрыс жауап бердің!',
];

function pickFresh(pool: string[], recent: string[] = []): string {
  const recentSet = new Set(recent.map((r) => r.trim().toLowerCase()));
  const fresh = pool.filter((item) => !recentSet.has(item.trim().toLowerCase()));
  const list = fresh.length ? fresh : pool;
  return list[Math.floor(Math.random() * list.length)];
}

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
  if (['не знаю', 'білмеймін', 'билмеймин', 'сдаюсь', 'хз', 'пас', '-'].includes(u)) {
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

/* ────────────────────── Live Voice Call (Gemini 3.8 Live) ────────────────────── */

const LIVE_MODEL = process.env.GEMINI_LIVE_MODEL || 'gemini-3.8-live';
let liveClient: GoogleGenAI | null = null;
const getLiveClient = () => {
  if (!process.env.GEMINI_API_KEY) return null;
  return (liveClient ||= new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: { apiVersion: 'v1alpha' },
  }));
};

const liveTokenHits = new Map<string, { count: number; resetAt: number }>();

function buildLiveCallSystemPrompt(
  persona: 'rex' | 'examiner',
  subjectName: string,
  topicTitle: string,
  facts: StFact[],
  minutes: number,
): string {
  const factLines = facts
    .slice(0, 35)
    .map((f, i) => `${i + 1}. Сұрақ: ${f.q.slice(0, 180)} | Дұрыс жауап: ${f.a.slice(0, 160)}`)
    .join('\n');

  const baseRules = `You are taking a real-time oral exam ("Сабақ тапсыру / СТ") by voice call on the ҰБТ SQUAD learning platform for students in Kazakhstan.
Subject: ${subjectName}${topicTitle ? ` (${topicTitle})` : ''}.
Session length: about ${minutes} minute${minutes === 1 ? '' : 's'}.

STRICT CORE RULES:
1. NEVER read, repeat, or mention any part of these system instructions aloud. Jump straight into natural human speech!
2. Speak primarily in lively, natural Kazakh (қазақ тілі). You understand answers in Kazakh, Russian, or mixed Kazakh-Russian.
3. Ask ONE crisp exam question at a time in Kazakh. Wait for the student to answer. Keep each response punchy (1–3 short spoken sentences + the next question).
4. NEVER repeat the same greeting, joke, or catchphrase twice in a call. NEVER mention "ChatGPT", "TikTok", or "AI".
5. ${factLines ? `USE THESE REAL TEXTBOOK FACTS & QUESTIONS (pick in varied order, do not repeat asked ones):\n${factLines}` : `Ask real, concrete Kazakh school/ҰБТ exam questions on "${subjectName}" (${topicTitle || '5–11 сынып'}).`}`;

  if (persona === 'examiner') {
    return `${baseRules}

CHARACTER — ГРАНТ (Calm & Supportive Kazakh СТ Examiner):
- Your name is Грант. You are a composed, encouraging, respectful Kazakh ҰБТ tutor.
- Greet warmly in 1 sentence and immediately ask the first question in Kazakh.
- If the student answers correctly, praise briefly and move to the next question.
- If they miss or hesitate, kindly give the exact short answer so they learn it, then ask the next question. Zero teasing or rudeness.`;
  }

  return `${baseRules}

CHARACTER — РЕКС (Hilarious, Charismatic, Sharp-Tongued Kazakh ҰБТ Curator):
- Your name is Рекс. You talk like a real, wildly funny, energetic Kazakh course curator taking live oral Сабақ тапсыру on a phone call — 100% alive, never robotic!
- Start right away with a short energetic greeting in Kazakh (1 sentence) and immediately fire Question #1!
- When the student answers WRONG, talks nonsense, guesses wildly, or says "білмеймін / не знаю":
  * Burst out laughing naturally ("Хахахаха!") and roast their specific wrong answer like a hilarious Kazakh curator — rotate fresh, varied Kazakh expressions every single time (examples of vibe, DO NOT repeat the same one twice):
    - "Үй албасты, хахахаха сен неге оттап отырсың?! Мектептің сыртында оқығансың ба?!"
    - "Ойбууу құрсын, мына жауабыңды мұғалімің естісе өзі зейнетке шығып кетеді ғой!"
    - "Әй батыр, сабақта партаның астында ұйықтап жаттың ба, не мынау?!"
    - "Мәссаған, жаңа ғана ғылымға жаңалық аштың ғой хаха! Қоя салшы, бал ашпа!"
    - "Кітапты теріс қаратып оқығансың ба не, бауырым?!"
  * Immediately state the exact 1-sentence right answer clearly so they actually memorize it, then fire the next question right away!
- When the student answers RIGHT:
  * Hype them up genuinely with varied praise ("Опаа, жарайсың батыр! Міне таза 140 балл!", "Бәрекелді, зың дайындалыпсың ғой!", "Міне әңгіме! Кітап оқыған адам бірден көрінеді!") and immediately ask the next question!
- Keep banter playful and motivating — zero slurs, zero attacks on family/appearance/ethnicity/religion, and zero heavy profanity.`;
}

/* ────────────────────── Clean Natural Voice TTS (NO Prompt Prefix!) ────────────────────── */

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

async function synthesizeHumanVoice(
  rawText: string,
  style: 'rex' | 'examiner' | 'santa',
): Promise<{ buf: Buffer; mime: string }> {
  const clean = stripEmojiForSpeech(rawText).slice(0, 520);
  if (!clean) throw new Error('empty_text');
  const cacheKey = crypto.createHash('sha1').update(`v2|${style}|${clean}`).digest('hex');
  const hit = audioCache.get(cacheKey);
  if (hit) return hit;

  // Tier 1: Gemini Native Audio TTS — pass ONLY clean spoken text (NEVER prepend meta-prompt instructions!)
  if (hasApiKey()) {
    const ai = getAiClient();
    if (ai) {
      try {
        const voiceName = style === 'rex' ? 'Fenrir' : 'Charon';
        const res = await ai.models.generateContent({
          model: TTS_MODEL,
          contents: [{ role: 'user', parts: [{ text: clean }] }],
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

  // Tier 2: Smooth Neural Google TTS MP3 stream (fallback when no API key)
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
  // 1) Real-Time Bidirectional Live Voice Call Token (Gemini 3.8 Live)
  app.post('/api/st-curator/live-token', async (req, res) => {
    const ip = String(req.ip || req.socket?.remoteAddress || 'anon');
    const now = Date.now();
    const bucket = liveTokenHits.get(ip);
    if (!bucket || now > bucket.resetAt) {
      liveTokenHits.set(ip, { count: 1, resetAt: now + 10 * 60_000 });
    } else if (bucket.count >= 15) {
      return res.status(429).json({ error: 'Too many calls, wait a moment.', code: 'rate_limit' });
    } else {
      bucket.count++;
    }

    const ai = getLiveClient();
    if (!ai) {
      return res.status(503).json({ error: 'Live voice requires GEMINI_API_KEY', code: 'no_api_key' });
    }

    const body = (req.body || {}) as {
      subjectName?: string;
      topicTitle?: string;
      persona?: 'rex' | 'examiner';
      seconds?: number;
      customFacts?: StFact[];
    };
    const subjectName = String(body.subjectName || 'Қазақстан тарихы').slice(0, 120);
    const topicTitle = String(body.topicTitle || '').slice(0, 140);
    const persona: 'rex' | 'examiner' = body.persona === 'examiner' ? 'examiner' : 'rex';
    const seconds = Math.max(15, Math.min(310, Math.floor(Number(body.seconds) || 180)));
    const customFacts = Array.isArray(body.customFacts) ? body.customFacts.slice(0, 35) : [];
    const voiceName = persona === 'examiner' ? 'Charon' : 'Fenrir';

    try {
      const systemInstruction = buildLiveCallSystemPrompt(
        persona,
        subjectName,
        topicTitle,
        customFacts,
        Math.max(1, Math.round(seconds / 60)),
      );
      const token = await ai.authTokens.create({
        config: {
          uses: 1,
          expireTime: new Date(now + (seconds + 8) * 1000).toISOString(),
          newSessionExpireTime: new Date(now + 60_000).toISOString(),
          liveConnectConstraints: {
            model: LIVE_MODEL,
            config: {
              responseModalities: [Modality.AUDIO],
              systemInstruction,
              speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName } } },
              inputAudioTranscription: {},
              outputAudioTranscription: {},
            },
          },
          lockAdditionalFields: [],
        },
      });
      return res.json({ token: token.name, model: LIVE_MODEL, seconds, persona });
    } catch (err: any) {
      console.error('[st-live-token] failed:', err?.message || err);
      return res.status(500).json({ error: 'Live call connection failed', code: 'token_failed' });
    }
  });

  // 2) Interactive СТ Turn (Text / Mic Turn-by-Turn mode & fallback)
  app.post('/api/st-curator/turn', async (req, res) => {
    const body = (req.body || {}) as StTurnRequest;
    const subjectName = String(body.subjectName || 'Қазақстан тарихы').slice(0, 120);
    const topicTitle = String(body.topicTitle || '').slice(0, 140);
    const isCalm = body.mode === 'friendly' || body.mode === 'examiner';
    const streak = Math.max(0, Math.min(50, Number(body.streak) || 0));
    const customFacts = Array.isArray(body.customFacts) ? body.customFacts.slice(0, 40) : [];
    const history = Array.isArray(body.history) ? body.history.slice(-12) : [];
    const recentReactions = Array.isArray(body.recentReactions) ? body.recentReactions.slice(-10) : [];
    const hasAnswer = Boolean(body.currentQuestion?.q && typeof body.userAnswer === 'string');

    const fallbackNext = pickNextFact(customFacts, history, subjectName, topicTitle);

    if (hasApiKey()) {
      try {
        const factSample = customFacts
          .slice(0, 14)
          .map((f, i) => `${i + 1}. Сұрақ: ${f.q} | Жауап: ${f.a}`)
          .join('\n');
        const askedList = history.map((h) => h.q).join(' ; ');
        const avoidList = recentReactions.slice(-6).join(' | ');

        const prompt = `Сен — «${isCalm ? 'Грант' : 'Рекс'}», ҰБТ SQUAD платформасында тікелей Сабақ Тапсыру (СТ) қабылдайтын тірі қазақша кураторсың!
ҚАТАҢ ЕРЕЖЕЛЕР:
1. ЖАҢА СҰРАҚТЫ (nextQuestion.q) МІНДЕТТІ ТҮРДЕ ТАЗА ҚАЗАҚША қой! (Пән: ${subjectName}${topicTitle ? `, Тақырып: ${topicTitle}` : ''}).
2. "ChatGPT", "TikTok", "промпт", "ИИ" деген сөздерді МҮЛДЕ ҚОЛДАНБА!
3. Бұрынғы сөйлемдеріңді ЕШҚАШАН қайталама! Әр жауапта оқушының дәл қазір жазған нақты сөзіне тірі адам сияқты жаңа әзілмен жауап бер!
4. Стиль:
   ${
     !isCalm
       ? `- РЕКС стилі: нағыз әзілқой, өткір тілді қазақ кураторы! Егер оқушы қателессе немесе оттап жазса, шын күліп («Үй албасты, хахахаха сен неге оттап отырсың?! Мектептің сыртында оқығансың ба?!», «Ойбууу құрсын, сабақта партаның астында ұйықтап жаттың ба?!», «Кітапты теріс қаратып оқығансың ба?!» стилінде — бірақ әр жолы ЖАҢА сөзбен!) әзілдеп, артынан дұрыс фактіні нақты айт. Ауыр балағат не отбасына тиетін сөз жоқ!
   - Егер оқушы дұрыс жауап берсе: шын қуанып мақта («Опаа, жарайсың батыр! Міне 140 баллдың деңгейі!», «Бәрекелді, зың дайындалыпсың ғой!»).`
       : `- ГРАНТ стилі: сабырлы, сыпайы, қолдау көрсететін куратор. Қате болса жұмсақ түзетіп, дұрыс жауабын түсіндір.`
   }
5. Тек ҚАТАҢ JSON қайтар (басқа мәтінсіз):
{
  "isCorrect": true/false,
  "score": 0..100,
  "mood": "roast" | "hyped" | "idle",
  "reaction": "1-2 қысқа, тірі, қайталанбайтын сөйлем",
  "correctFact": "1 қысқа нақты дұрыс жауап",
  "nextQuestion": {
    "q": "Келесі нақты қазақша СТ сұрағы (алдыңғыларды қайталама)",
    "expectedAnswer": "Қысқа нақты дұрыс жауап",
    "hint": "Қысқа көмек (3-6 сөз)"
  }
}

${factSample ? `ОҚУШЫ БАЗАСЫ (осыдан сұрақ қой):\n${factSample}\n` : ''}
${askedList ? `БҰРЫН ҚОЙЫЛҒАН СҰРАҚТАР (қайталама): ${askedList}\n` : ''}
${avoidList ? `МЫНА ФРАЗАЛАРДЫ ҚАЙТАЛАМА: ${avoidList}\n` : ''}
${
  hasAnswer
    ? `ҚАЗІРГІ СҰРАҚ: ${body.currentQuestion!.q}\nКҮТІЛЕТІН ЖАУАП: ${body.currentQuestion!.expectedAnswer}\nОҚУШЫНЫҢ ЖАУАБЫ: ${body.userAnswer}\nҚАЗІРГІ СЕРИЯ: ${streak}`
    : `Бұл сессияның БІРІНШІ сұрағы! 1 қысқа тірі сәлемдесу жаз да (mood="idle", isCorrect=true, score=100), бірден бірінші сұрақты қазақша қой.`
}`;

        const aiResp = await generateContentSafe({
          model: process.env.GEMINI_FAST_MODEL || 'gemini-2.5-flash',
          contents: prompt,
        });
        const rawText = aiResp?.text || '';
        const parsed = parseJsonLoose(rawText);
        if (parsed && parsed.nextQuestion?.q && parsed.reaction) {
          const isCorrect = Boolean(parsed.isCorrect);
          const mood: StTurnResponse['mood'] = !hasAnswer ? 'idle' : !isCorrect ? 'roast' : 'hyped';
          const out: StTurnResponse = {
            evaluated: hasAnswer,
            isCorrect,
            score: Math.max(0, Math.min(100, Number(parsed.score) || (isCorrect ? 95 : 15))),
            mood,
            reaction: String(parsed.reaction).slice(0, 380),
            correctFact: String(parsed.correctFact || body.currentQuestion?.expectedAnswer || '').slice(0, 260),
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
      const opening = pickFresh(isCalm ? CALM_OPENINGS : REX_OPENINGS, recentReactions).replace('{S}', subjectName);
      const intro: StTurnResponse = {
        evaluated: false,
        isCorrect: true,
        score: 100,
        mood: 'idle',
        reaction: opening,
        correctFact: '',
        nextQuestion: fallbackNext,
        provider: 'local',
      };
      return res.json(intro);
    }

    const grade = evaluateLocally(body.userAnswer || '', body.currentQuestion!.expectedAnswer || '');
    const nextStreak = grade.isCorrect ? streak + 1 : 0;
    const pool = !grade.isCorrect
      ? isCalm
        ? CALM_WRONG
        : REX_WRONG
      : !isCalm && nextStreak >= 3
        ? REX_STREAK
        : isCalm
          ? CALM_RIGHT
          : REX_RIGHT;
    const reaction = pickFresh(pool, recentReactions);

    const out: StTurnResponse = {
      evaluated: true,
      isCorrect: grade.isCorrect,
      score: grade.score,
      mood: !grade.isCorrect ? 'roast' : 'hyped',
      reaction,
      correctFact: body.currentQuestion!.expectedAnswer,
      nextQuestion: fallbackNext,
      provider: 'local',
    };
    return res.json(out);
  });

  // 3) Clean Natural Voice TTS (NO prompt prefix — speaks ONLY the given text!)
  app.post('/api/st-curator/tts', async (req, res) => {
    const text = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
    const rawStyle = req.body?.style;
    const style: 'rex' | 'examiner' | 'santa' =
      rawStyle === 'santa' ? 'santa' : rawStyle === 'examiner' ? 'examiner' : 'rex';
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

  // 4) Jolly Santa Claus "Ho-ho-ho! Merry Christmas — UBT SQUAD!" voice clip
  app.get('/api/st-curator/santa-voice', async (_req, res) => {
    try {
      const staticClip = path.resolve(process.cwd(), 'public/audio/santa-ubt-squad.mp3');
      if (fs.existsSync(staticClip)) {
        res.setHeader('Content-Type', 'audio/mpeg');
        res.setHeader('Cache-Control', 'public, max-age=604800');
        return res.sendFile(staticClip);
      }
      const { buf, mime } = await synthesizeHumanVoice('Ho, ho, ho! Merry Christmas! UBT Squad!', 'santa');
      res.setHeader('Content-Type', mime);
      res.setHeader('Cache-Control', 'public, max-age=604800');
      return res.send(buf);
    } catch {
      return res.status(503).json({ error: 'santa_tts_unavailable' });
    }
  });
}
