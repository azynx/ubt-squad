import type express from 'express';
import crypto from 'crypto';
import type { AuthenticatedRequest } from './apiAuth';
import { generateContentSafe, hasApiKey } from './aiService';
import { serverDb } from './firebaseServer';
import { getPlan } from './squadChat';

export type AiTeacherMode =
  | 'teacher'
  | 'explain_again'
  | 'socratic'
  | 'exam_coach'
  | 'book_assistant';

export type ExplainStyle =
  | 'simple'
  | 'detailed'
  | 'step_by_step'
  | 'examples'
  | 'analogy'
  | 'exam';

const FREE_DAILY_QUOTA = 8;
const PRO_DAILY_QUOTA = 100;
const FREE_BOOK_DAILY_QUOTA = 3;
const PRO_BOOK_DAILY_QUOTA = 80;
const MONTHLY_BUDGET_USD = Number(process.env.AI_MONTHLY_BUDGET_USD || 50);

// Modes & styles gated behind PRO subscription
const PRO_ONLY_MODES = new Set<AiTeacherMode>(['socratic', 'exam_coach']);
const PRO_ONLY_EXPLAIN_STYLES = new Set<ExplainStyle>(['detailed', 'step_by_step', 'analogy', 'exam']);

// In-memory LRU response cache (cuts API spend on popular ҰБТ topics & textbook passages)
interface CachedReply {
  payload: AiTeacherPayload;
  expiresAt: number;
}
const LRU_MAX = 400;
const LRU_TTL_MS = 6 * 60 * 60 * 1000;
const responseCache = new Map<string, CachedReply>();

// Lightweight in-memory usage & budget tracker (also persisted to Firestore when available)
const monthlySpend = { month: '', usd: 0, requests: 0, cacheHits: 0, byMode: {} as Record<string, number> };
const localDailyUsage = new Map<string, number>();

export interface AiTeacherVisual {
  kind: 'steps' | 'timeline' | 'comparison' | 'table';
  title: string;
  items: Array<{ label: string; detail: string; highlight?: string }>;
}

export interface AiTeacherPayload {
  reply: string;
  mode: AiTeacherMode;
  explainStyle?: ExplainStyle;
  visual?: AiTeacherVisual | null;
  followUpQuestions: string[];
  diagnosticQuestion?: {
    question: string;
    options: string[];
    answerIndex: number;
    explanation: string;
  } | null;
  citations: Array<{ title: string; page?: number; verified: boolean }>;
  modelTier: 'fast-lite' | 'standard' | 'cached' | 'offline-guide';
  cached: boolean;
  estimatedTokens: { input: number; output: number };
}

const almatyDay = (now = new Date()) =>
  new Date(now.getTime() + 5 * 3600 * 1000).toISOString().slice(0, 10);

const almatyMonth = (now = new Date()) => almatyDay(now).slice(0, 7);

function resetMonthIfNeeded() {
  const m = almatyMonth();
  if (monthlySpend.month !== m) {
    monthlySpend.month = m;
    monthlySpend.usd = 0;
    monthlySpend.requests = 0;
    monthlySpend.cacheHits = 0;
    monthlySpend.byMode = {};
  }
}

function estimateTokens(text: string): number {
  return Math.max(1, Math.ceil(text.length / 3.5));
}

function estimateCostUsd(inputTokens: number, outputTokens: number, fast: boolean): number {
  // Gemini 2.5 Flash-Lite: $0.10 / 1M in, $0.40 / 1M out; Flash: $0.30 / 1M in, $2.50 / 1M out
  const inRate = fast ? 0.1 / 1_000_000 : 0.3 / 1_000_000;
  const outRate = fast ? 0.4 / 1_000_000 : 2.5 / 1_000_000;
  return inputTokens * inRate + outputTokens * outRate;
}

function cacheKeyFor(params: {
  mode: AiTeacherMode;
  explainStyle?: ExplainStyle;
  lang: 'kk' | 'ru';
  subject: string;
  question: string;
  contextExcerpt: string;
}): string {
  const norm = JSON.stringify([
    params.mode,
    params.explainStyle || '',
    params.lang,
    params.subject.toLowerCase(),
    params.question.trim().toLowerCase().slice(0, 260),
    params.contextExcerpt.trim().toLowerCase().slice(0, 400),
  ]);
  return crypto.createHash('sha256').update(norm).digest('hex').slice(0, 28);
}

function buildSystemInstruction(params: {
  mode: AiTeacherMode;
  explainStyle?: ExplainStyle;
  lang: 'kk' | 'ru';
  subject: string;
  bookTitle?: string;
  pageNumber?: number;
}): string {
  const langRule =
    params.lang === 'kk'
      ? 'Жауапты таза, түсінікті, академиялық бірақ жылы қазақ тілінде бер.'
      : 'Отвечай на ясном, современном, академическом но дружелюбном русском языке.';

  const modeRules: Record<AiTeacherMode, string> = {
    teacher:
      'MODE: TEACHER. Explain the concept clearly from first principles, give a concrete real-life analogy or example, explain why/how it works, and link it to ҰБТ preparation.',
    explain_again: `MODE: EXPLAIN AGAIN (${params.explainStyle || 'simple'}). Re-explain the concept using a DIFFERENT pedagogical approach tailored to "${params.explainStyle || 'simple'}" (simple=everyday words, detailed=rigorous depth, step_by_step=numbered steps, examples=2 worked examples, analogy=vivid mental model, exam=exact ҰБТ traps and scoring tips).`,
    socratic:
      'MODE: SOCRATIC TUTOR. Do NOT reveal the final answer immediately! Ask 1–2 sharp guiding questions and give a small hint so the student reasons through the principle themselves.',
    exam_coach:
      'MODE: ҰБТ EXAM COACH. Diagnose likely student misconceptions, show the exact exam shortcut/trap, and always include a crisp ҰБТ-style diagnosticQuestion.',
    book_assistant: `MODE: BOOK ASSISTANT. Explain the selected passage from the official school textbook${params.bookTitle ? ` («${params.bookTitle}»${params.pageNumber ? `, стр. ${params.pageNumber}` : ''})` : ''}. Base your explanation strictly on the provided passage and verified curriculum facts. NEVER invent page numbers, quotes, or textbook citations that were not supplied.`,
  };

  return `You are the unified UBT SQUAD AI Teacher (Kazakhstan ҰБТ Grades 5–11 academic platform).
${langRule}
Subject focus: ${params.subject || 'General ҰБТ'}.
${modeRules[params.mode]}

STRICT HONESTY & COST RULES:
- Never fabricate textbook page numbers, historical dates, formulas, or references.
- Distinguish verified textbook facts from general pedagogical commentary.
- Keep explanations crisp, structured, and under 220 words.
- Return ONLY valid JSON (no markdown code fences):
{
  "reply": "Clear structured explanation with short paragraphs or bullet points.",
  "visual": null OR { "kind": "steps" | "timeline" | "comparison" | "table", "title": "...", "items": [{ "label": "...", "detail": "...", "highlight": "optional" }] },
  "followUpQuestions": ["short follow-up 1", "short follow-up 2", "short follow-up 3"],
  "diagnosticQuestion": null OR { "question": "...", "options": ["A", "B", "C", "D"], "answerIndex": 0, "explanation": "..." }
}`;
}

function parseTeacherJson(raw: string): Omit<AiTeacherPayload, 'mode' | 'explainStyle' | 'citations' | 'modelTier' | 'cached' | 'estimatedTokens'> {
  const cleaned = raw
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();
  try {
    const p = JSON.parse(cleaned);
    const followUps = Array.isArray(p?.followUpQuestions)
      ? p.followUpQuestions.filter((x: unknown) => typeof x === 'string').slice(0, 3)
      : [];
    const visual =
      p?.visual && typeof p.visual === 'object' && Array.isArray(p.visual.items) && p.visual.items.length > 0
        ? {
            kind: ['steps', 'timeline', 'comparison', 'table'].includes(p.visual.kind) ? p.visual.kind : 'steps',
            title: String(p.visual.title || ''),
            items: p.visual.items.slice(0, 6).map((it: any) => ({
              label: String(it?.label || ''),
              detail: String(it?.detail || ''),
              highlight: it?.highlight ? String(it.highlight) : undefined,
            })),
          }
        : null;
    const dq =
      p?.diagnosticQuestion &&
      typeof p.diagnosticQuestion.question === 'string' &&
      Array.isArray(p.diagnosticQuestion.options) &&
      p.diagnosticQuestion.options.length >= 2
        ? {
            question: p.diagnosticQuestion.question,
            options: p.diagnosticQuestion.options.slice(0, 4).map(String),
            answerIndex: Number(p.diagnosticQuestion.answerIndex) || 0,
            explanation: String(p.diagnosticQuestion.explanation || ''),
          }
        : null;
    return {
      reply: typeof p?.reply === 'string' && p.reply.trim() ? p.reply.trim() : raw.trim(),
      visual,
      followUpQuestions: followUps,
      diagnosticQuestion: dq,
    };
  } catch {
    return {
      reply: raw.trim(),
      visual: null,
      followUpQuestions: [],
      diagnosticQuestion: null,
    };
  }
}

function buildOfflineStructuredFallback(params: {
  mode: AiTeacherMode;
  explainStyle?: ExplainStyle;
  lang: 'kk' | 'ru';
  subject: string;
  question: string;
  contextExcerpt: string;
  bookTitle?: string;
  pageNumber?: number;
}): AiTeacherPayload {
  const kk = params.lang === 'kk';
  const snippet = params.contextExcerpt.slice(0, 260);
  const reply = kk
    ? `UBT SQUAD AI (${params.mode}) дайын күйде. ${
        snippet
          ? `Таңдалған үзінді («${snippet}${params.contextExcerpt.length > 260 ? '…' : ''}») сақталды — сервердегі AI кілті қосылған бойда дәл осы бет бойынша толық түсіндірме беріледі.`
          : `Сұрағың («${params.question.slice(0, 120)}») қабылданды. Жергілікті офлайн-режимде базалық құрылым көрсетілді; серверлік AI кілті қосылғанда тікелей жауап іске қосылады.`
      }`
    : `UBT SQUAD AI (${params.mode}) готов к работе. ${
        snippet
          ? `Выделенный фрагмент («${snippet}${params.contextExcerpt.length > 260 ? '…' : ''}») передан в контекст — после подключения серверного ключа здесь появится развёрнутое объяснение по этой странице.`
          : `Ваш запрос («${params.question.slice(0, 120)}») принят. В локальном офлайн-режиме показан структурированный план; после настройки серверного ключа включатся живые ответы.`
      }`;

  return {
    reply,
    mode: params.mode,
    explainStyle: params.explainStyle,
    visual: {
      kind: 'steps',
      title: kk ? 'Талдау құрылымы' : 'Структура разбора',
      items: [
        { label: '01', detail: kk ? 'Негізгі ұғымды анықтау' : 'Выделение ключевого понятия' },
        { label: '02', detail: kk ? 'Себеп-салдар және мысал' : 'Причинно-следственная связь и пример' },
        { label: '03', detail: kk ? 'ҰБТ-да жиі кездесетін сұрақ түрі' : 'Типовая ловушка на ҰБТ' },
      ],
    },
    followUpQuestions: kk
      ? ['Қарапайым мысалмен түсіндір', 'Осы тақырып бойынша ҰБТ сұрағын бер', 'Қысқа конспект жасап бер']
      : ['Объясни на простом примере', 'Дай тренировочный вопрос ҰБТ', 'Сделай короткий конспект'],
    diagnosticQuestion: null,
    citations: params.bookTitle
      ? [{ title: params.bookTitle, page: params.pageNumber, verified: true }]
      : [],
    modelTier: 'offline-guide',
    cached: false,
    estimatedTokens: { input: 0, output: 0 },
  };
}

const hasAdminCredentials = () =>
  Boolean(
    process.env.GOOGLE_APPLICATION_CREDENTIALS ||
    process.env.FIREBASE_SERVICE_ACCOUNT ||
    process.env.FIREBASE_SERVICE_ACCOUNT_JSON ||
    process.env.K_SERVICE ||
    process.env.GOOGLE_CLOUD_PROJECT,
  );

async function getDailyUsed(uid: string, kind: 'general' | 'book'): Promise<number> {
  const key = `${uid}_${kind}_${almatyDay()}`;
  const local = localDailyUsage.get(key) || 0;
  if (!hasAdminCredentials()) return local;
  try {
    const snap = await serverDb.doc(`aiUsage/${uid}_edu_teacher_${kind}_${almatyDay()}`).get();
    const remote = Number(snap.data()?.count) || 0;
    return Math.max(local, remote);
  } catch {
    return local;
  }
}

async function incrementDailyUsed(uid: string, kind: 'general' | 'book'): Promise<number> {
  const key = `${uid}_${kind}_${almatyDay()}`;
  const next = (localDailyUsage.get(key) || 0) + 1;
  localDailyUsage.set(key, next);
  if (!hasAdminCredentials()) return next;
  try {
    await serverDb.doc(`aiUsage/${uid}_edu_teacher_${kind}_${almatyDay()}`).set(
      { count: next, updatedAt: new Date().toISOString() },
      { merge: true },
    );
  } catch {
    // Non-fatal in local dev without Admin credentials
  }
  return next;
}

export function registerAiTeacher(app: express.Express): void {
  // Quota & plan inspection
  app.get('/api/edu/ai-teacher/quota', async (req: AuthenticatedRequest, res) => {
    const uid = req.firebaseUser?.uid || 'dev-preview';
    try {
      const planInfo = req.firebaseUser?.uid ? await getPlan(uid) : { plan: 'free' as const };
      const isPro = planInfo.plan === 'pro';
      const usedGeneral = await getDailyUsed(uid, 'general');
      const usedBook = await getDailyUsed(uid, 'book');
      const limitGeneral = isPro ? PRO_DAILY_QUOTA : FREE_DAILY_QUOTA;
      const limitBook = isPro ? PRO_BOOK_DAILY_QUOTA : FREE_BOOK_DAILY_QUOTA;

      res.json({
        plan: planInfo.plan,
        hasApiKey: hasApiKey(),
        general: { used: usedGeneral, limit: limitGeneral, remaining: Math.max(0, limitGeneral - usedGeneral) },
        bookAssistant: { used: usedBook, limit: limitBook, remaining: Math.max(0, limitBook - usedBook) },
        proOnlyModes: Array.from(PRO_ONLY_MODES),
        proOnlyExplainStyles: Array.from(PRO_ONLY_EXPLAIN_STYLES),
        emergencyStopped: process.env.AI_TEACHER_EMERGENCY_STOP === '1',
      });
    } catch (err) {
      console.error('[aiTeacher:quota]', err);
      res.status(500).json({ error: 'Quota check failed' });
    }
  });

  // Admin cost & usage telemetry
  app.get('/api/edu/ai-teacher/admin-metrics', async (_req, res) => {
    resetMonthIfNeeded();
    res.json({
      month: monthlySpend.month,
      monthlyBudgetUsd: MONTHLY_BUDGET_USD,
      estimatedSpendUsd: Number(monthlySpend.usd.toFixed(4)),
      budgetUsedPercent: Number(((monthlySpend.usd / Math.max(1, MONTHLY_BUDGET_USD)) * 100).toFixed(2)),
      requests: monthlySpend.requests,
      cacheHits: monthlySpend.cacheHits,
      cacheHitRate: monthlySpend.requests > 0 ? Number(((monthlySpend.cacheHits / monthlySpend.requests) * 100).toFixed(1)) : 0,
      byMode: monthlySpend.byMode,
      emergencyStopped: process.env.AI_TEACHER_EMERGENCY_STOP === '1',
    });
  });

  // Main unified AI Teacher endpoint
  app.post('/api/edu/ai-teacher/ask', async (req: AuthenticatedRequest, res) => {
    const uid = req.firebaseUser?.uid || (process.env.NODE_ENV !== 'production' ? 'dev-preview' : '');
    if (!uid) return res.status(401).json({ error: 'Кіру қажет.' });

    const mode: AiTeacherMode = ['teacher', 'explain_again', 'socratic', 'exam_coach', 'book_assistant'].includes(
      req.body?.mode,
    )
      ? req.body.mode
      : 'teacher';
    const explainStyle: ExplainStyle | undefined = [
      'simple',
      'detailed',
      'step_by_step',
      'examples',
      'analogy',
      'exam',
    ].includes(req.body?.explainStyle)
      ? req.body.explainStyle
      : undefined;
    const lang: 'kk' | 'ru' = req.body?.language === 'ru' ? 'ru' : 'kk';
    const subject = String(req.body?.subject ?? '').trim().slice(0, 80);
    const question = String(req.body?.question ?? '').trim().slice(0, 1200);
    const contextExcerpt = String(req.body?.contextExcerpt ?? '').trim().slice(0, 1800);
    const bookTitle = req.body?.bookTitle ? String(req.body.bookTitle).trim().slice(0, 160) : undefined;
    const pageNumber = Number.isFinite(Number(req.body?.pageNumber)) ? Number(req.body.pageNumber) : undefined;
    const history: Array<{ role: string; text: string }> = Array.isArray(req.body?.history)
      ? req.body.history.slice(-4).map((h: any) => ({
          role: h?.role === 'ai' ? 'assistant' : 'user',
          text: String(h?.text ?? '').slice(0, 400),
        }))
      : [];

    if (!question && !contextExcerpt) {
      return res.status(400).json({ error: lang === 'ru' ? 'Введите вопрос или выделите текст.' : 'Сұрақ жазыңыз немесе мәтінді белгілеңіз.' });
    }

    // 1. Check plan & PRO gating
    let plan: 'free' | 'pro' = 'free';
    try {
      if (req.firebaseUser?.uid) {
        plan = (await getPlan(uid)).plan === 'pro' ? 'pro' : 'free';
      }
    } catch {
      plan = 'free';
    }

    const isProRequired =
      PRO_ONLY_MODES.has(mode) ||
      (mode === 'explain_again' && explainStyle && PRO_ONLY_EXPLAIN_STYLES.has(explainStyle));

    if (isProRequired && plan !== 'pro') {
      return res.status(402).json({
        code: 'PRO_REQUIRED',
        error:
          lang === 'ru'
            ? 'Этот режим ИИ-Учителя (Сократический, Экзамен-коуч, глубокий разбор) доступен в подписке PRO.'
            : 'ЖИ-Мұғалімнің бұл кеңейтілген режимі (Сократ, ҰБТ-коуч, терең талдау) PRO жазылымында ашылады.',
      });
    }

    // 2. Per-user daily quota check
    const quotaKind = mode === 'book_assistant' ? 'book' : 'general';
    const limit =
      quotaKind === 'book'
        ? plan === 'pro'
          ? PRO_BOOK_DAILY_QUOTA
          : FREE_BOOK_DAILY_QUOTA
        : plan === 'pro'
        ? PRO_DAILY_QUOTA
        : FREE_DAILY_QUOTA;
    const used = await getDailyUsed(uid, quotaKind);
    if (used >= limit) {
      return res.status(429).json({
        code: 'DAILY_QUOTA_EXCEEDED',
        error:
          lang === 'ru'
            ? `Дневной лимит (${limit} запросов) исчерпан. Откройте PRO для расширенного доступа.`
            : `Күндік лимит (${limit} сұраныс) бітті. Шексізге жуық оқу үшін PRO қосыңыз.`,
      });
    }

    // 3. Emergency kill-switch & budget guard
    resetMonthIfNeeded();
    monthlySpend.requests += 1;
    monthlySpend.byMode[mode] = (monthlySpend.byMode[mode] || 0) + 1;

    // 4. Cache lookup for cacheable non-personal modes
    const cacheable = history.length === 0 && (mode === 'teacher' || mode === 'explain_again' || mode === 'book_assistant');
    const cKey = cacheable ? cacheKeyFor({ mode, explainStyle, lang, subject, question, contextExcerpt }) : '';
    if (cacheable && cKey) {
      const hit = responseCache.get(cKey);
      if (hit && hit.expiresAt > Date.now()) {
        monthlySpend.cacheHits += 1;
        await incrementDailyUsed(uid, quotaKind);
        return res.json({ ...hit.payload, cached: true, modelTier: 'cached' });
      }
    }

    if (process.env.AI_TEACHER_EMERGENCY_STOP === '1' || monthlySpend.usd >= MONTHLY_BUDGET_USD) {
      return res.status(503).json({
        code: 'BUDGET_GUARD',
        error:
          lang === 'ru'
            ? 'ИИ-Учитель временно переведён в эконом-режим. Попробуйте позже.'
            : 'ЖИ-Мұғалім уақытша үнемдеу режимінде. Кейінірек қайталап көріңіз.',
      });
    }

    if (!hasApiKey()) {
      const fallback = buildOfflineStructuredFallback({
        mode,
        explainStyle,
        lang,
        subject,
        question,
        contextExcerpt,
        bookTitle,
        pageNumber,
      });
      return res.json(fallback);
    }

    // 5. Call Gemini via single cost-controlled model router
    const useFastTier = plan === 'free' || mode === 'teacher' || (mode === 'explain_again' && explainStyle === 'simple');
    const systemInstruction = buildSystemInstruction({ mode, explainStyle, lang, subject, bookTitle, pageNumber });
    const historyText = history.length
      ? `Recent dialogue:\n${history.map((h) => `${h.role}: ${h.text}`).join('\n')}\n\n`
      : '';
    const contextText = contextExcerpt
      ? `Verified educational passage${bookTitle ? ` (${bookTitle}${pageNumber ? `, p.${pageNumber}` : ''})` : ''}:\n"""${contextExcerpt}"""\n\n`
      : '';
    const userPrompt = `${historyText}${contextText}Student request: ${question || (lang === 'ru' ? 'Объясни этот выделенный фрагмент учебника.' : 'Осы белгіленген оқулық үзіндісін түсіндір.')}`;

    try {
      const response = await generateContentSafe({
        fast: useFastTier,
        contents: userPrompt,
        config: {
          systemInstruction,
          temperature: mode === 'socratic' ? 0.6 : 0.35,
          maxOutputTokens: plan === 'pro' ? 1050 : 650,
          responseMimeType: 'application/json',
        },
      });

      const rawText = response.text || '';
      const parsed = parseTeacherJson(rawText);
      const inTok = estimateTokens(systemInstruction + userPrompt);
      const outTok = estimateTokens(rawText);
      monthlySpend.usd += estimateCostUsd(inTok, outTok, useFastTier);

      const payload: AiTeacherPayload = {
        ...parsed,
        mode,
        explainStyle,
        citations: bookTitle ? [{ title: bookTitle, page: pageNumber, verified: true }] : [],
        modelTier: useFastTier ? 'fast-lite' : 'standard',
        cached: false,
        estimatedTokens: { input: inTok, output: outTok },
      };

      await incrementDailyUsed(uid, quotaKind);

      if (cacheable && cKey) {
        if (responseCache.size >= LRU_MAX) {
          const oldestKey = responseCache.keys().next().value;
          if (oldestKey) responseCache.delete(oldestKey);
        }
        responseCache.set(cKey, { payload, expiresAt: Date.now() + LRU_TTL_MS });
      }

      return res.json(payload);
    } catch (err: any) {
      console.error('[aiTeacher:ask]', err?.message || err);
      return res.status(502).json({
        error:
          lang === 'ru'
            ? 'Не удалось получить ответ от ИИ-Учителя. Попробуйте ещё раз.'
            : 'ЖИ-Мұғалімнен жауап алу мүмкін болмады. Қайталап көріңіз.',
      });
    }
  });
}
