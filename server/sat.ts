// SAT prep on the server: progress sync, the daily five, and "explain it differently".
// Everything lives in server-only collections (satProgress, satDaily, satPosts). Firestore rules
// deny clients by default, so no rules change is needed.
import type { Express, RequestHandler } from 'express';
import express from 'express';
import { serverDb } from './firebaseServer';
import { createUserRateLimit, type AuthenticatedRequest } from './apiAuth';
import { sharedFirestoreCache } from './firestoreCache';
import { generateContentSafe } from './aiService';
import { invokeAiGateway, readAiGatewayConfig } from './aiGateway';
import { registerStudyHall, SatError } from './satStudyHall';
import { getQuestion, grade, keyText } from '../src/features/sat/bank';
import { SKILL_NAME } from '../src/features/sat/blueprint';
import { publicName, type BoardRow } from '../src/features/sat/community';
import { dailyKey, dailySet } from '../src/features/sat/practice';
import { mergeProgress, normalizeProgress } from '../src/features/sat/progress';
import type { Question } from '../src/features/sat/types';

/** A Firestore document is capped at 1 MiB; 1,500 attempts are about 200 KB. */
const PROGRESS_MAX_BYTES = 700_000;
const BOARD_SIZE = 20;
const AI_LANG = { en: 'simple English (B1 level)', ru: 'Russian', kk: 'Kazakh' } as const;

export const handle = (work: (req: AuthenticatedRequest, uid: string) => Promise<unknown>): RequestHandler =>
  async (req: AuthenticatedRequest, res) => {
    try {
      res.set('Cache-Control', 'no-store');
      res.json(await work(req, req.firebaseUser!.uid));
    } catch (error) {
      if (error instanceof SatError) {
        res.status(error.status).json({ error: error.code });
        return;
      }
      console.warn('[sat] request failed:', error instanceof Error ? error.message : error);
      res.status(500).json({ error: 'failed' });
    }
  };

const progressRef = (uid: string) => serverDb.doc(`satProgress/${uid}`);

function parseStored(json: unknown) {
  try {
    return normalizeProgress(JSON.parse(typeof json === 'string' ? json : 'null'));
  } catch {
    return normalizeProgress(null);
  }
}

async function readProgress(uid: string) {
  const snap = await progressRef(uid).get();
  return { progress: parseStored(snap.data()?.json) };
}

async function saveProgress(uid: string, incoming: unknown) {
  const clean = normalizeProgress(incoming);
  const progress = await serverDb.runTransaction(async (tx) => {
    const snap = await tx.get(progressRef(uid));
    const merged = mergeProgress(parseStored(snap.data()?.json), clean);
    const json = JSON.stringify(merged);
    if (Buffer.byteLength(json) > PROGRESS_MAX_BYTES) throw new SatError('too-large', 413);
    // Stored as one string: Firestore would otherwise index thousands of nested fields.
    tx.set(progressRef(uid), { json, updatedAt: Date.now() });
    return merged;
  });
  return { progress };
}

async function readBoard(uid: string) {
  const day = dailyKey();
  const base = serverDb.collection(`satDaily/${day}/results`);
  const [topDocs, mine] = await Promise.all([
    sharedFirestoreCache.getOrLoad(`sat:board:${day}`, 45_000, async () => {
      const all = await base.orderBy('rankKey').limit(BOARD_SIZE).get();
      return all.docs.map((doc) => ({
        id: doc.id,
        name: String(doc.data().name ?? 'Student'),
        correct: Number(doc.data().correct ?? 0),
      }));
    }),
    sharedFirestoreCache.getOrLoad(`sat:mine:${day}:${uid}`, 60_000, async () => {
      const snap = await base.doc(uid).get();
      return snap.exists ? { exists: true, correct: Number(snap.data()!.correct) } : { exists: false, correct: null };
    }),
  ]);
  const rows: BoardRow[] = topDocs.map((doc, i) => ({
    rank: i + 1,
    name: doc.name,
    correct: doc.correct,
    mine: doc.id === uid,
  }));
  return { day, rows, done: mine.exists, correct: mine.correct };
}

async function submitDaily(uid: string, body: Record<string, unknown>) {
  const day = dailyKey();
  if (body.day !== day) throw new SatError('day-over', 409);
  const given = body.answers;
  if (!given || typeof given !== 'object' || Array.isArray(given)) throw new SatError('bad-request');
  const answers = given as Record<string, unknown>;
  // The server rebuilds the five questions and grades them itself.
  const correct = dailySet(day).filter((id) => {
    const answer = answers[id];
    return typeof answer === 'string' && grade(getQuestion(id)!, answer.slice(0, 8));
  }).length;
  const user = (await serverDb.doc(`users/${uid}`).get()).data() ?? {};
  const at = Date.now();
  const ref = serverDb.doc(`satDaily/${day}/results/${uid}`);
  await serverDb.runTransaction(async (tx) => {
    // The first submission is the one that counts.
    if ((await tx.get(ref)).exists) return;
    tx.create(ref, { name: publicName(user.displayName || user.name), correct, at, rankKey: `${5 - correct}-${at}` });
  });
  sharedFirestoreCache.invalidate(`sat:board:${day}`);
  sharedFirestoreCache.invalidate(`sat:mine:${day}:${uid}`);
  return readBoard(uid);
}

function explainPrompt(question: Question, chosen: string, language: string) {
  const picked = question.options?.find((option) => option.id === chosen)?.text
    ?? (/^[-0-9./]{1,7}$/.test(chosen) ? chosen : '');
  return [
    'You are a friendly SAT tutor for a high-school student. Explain this practice question in a new way.',
    `Write in ${language}. At most 110 words, plain text, no headings, no greeting, no emoji, no profanity.`,
    'First say why the correct answer works, step by step. Then, if a wrong answer was chosen, name the trap in one sentence. End with a one-line rule to remember.',
    'Keep English quotations, terms and formulas in English.',
    `Skill: ${SKILL_NAME[question.skill]}`,
    question.passage ? `Text: ${question.passage}` : '',
    question.passage2 ? `Text 2: ${question.passage2}` : '',
    question.notes ? `Notes: ${question.notes.join(' | ')}` : '',
    question.figure ? `Figure: ${JSON.stringify(question.figure)}` : '',
    `Question: ${question.stem}`,
    question.options ? `Options: ${question.options.map((option) => `${option.id}) ${option.text}`).join('; ')}` : '',
    `Correct answer: ${keyText(question)}`,
    picked ? `Student chose: ${picked}` : '',
    `Reference explanation: ${question.explain}`,
  ].filter(Boolean).join('\n');
}

async function explain(body: Record<string, unknown>) {
  // Only ids reach the prompt, so no student text can steer the model.
  const question = getQuestion(String(body.questionId ?? ''));
  if (!question) throw new SatError('no-question', 404);
  const language = body.lang === 'ru' ? AI_LANG.ru : body.lang === 'kk' ? AI_LANG.kk : AI_LANG.en;
  const promptText = explainPrompt(question, String(body.answer ?? '').slice(0, 8), language);
  const gw = readAiGatewayConfig();
  let text = '';
  if (gw.provider !== 'gemini') {
    const resp = await invokeAiGateway({ task: 'tutor', userPrompt: promptText, temperature: 0.4, maxTokens: 320 });
    text = resp.text.trim();
  } else {
    const response = await generateContentSafe({
      fast: true,
      contents: promptText,
      config: { temperature: 0.4 },
    });
    text = (response.text ?? '').trim();
  }
  if (!text) throw new SatError('ai-empty', 502);
  return { text: text.slice(0, 1400) };
}

export function registerSat(app: Express): void {
  app.use('/api/sat', createUserRateLimit(90), express.json({ limit: '1mb' }));
  app.get('/api/sat/progress', handle((_req, uid) => readProgress(uid)));
  app.put('/api/sat/progress', handle((req, uid) => saveProgress(uid, req.body?.progress)));
  app.get('/api/sat/daily', handle((_req, uid) => readBoard(uid)));
  app.post('/api/sat/daily', handle((req, uid) => submitDaily(uid, req.body ?? {})));
  // Under /api/ai so the shared per-account AI ceiling applies too.
  app.post('/api/ai/sat-explain', createUserRateLimit(30, 86_400_000), handle((req) => explain(req.body ?? {})));
  registerStudyHall(app, handle);
}
