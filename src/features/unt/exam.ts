import { PROFILE_COMBINATIONS } from '../../curriculum/registry';
import { loadSubjectQuestions, subjectMeta } from '../../data/subjects/registry';
import type { SubjectQuestion } from '../../data/subjects/types';

/** Full ҰБТ: three mandatory subjects and a profile pair (2026 format). */
export const MANDATORY = [
  { id: 'history', count: 20, maxPoints: 20 },
  { id: 'math_literacy', count: 10, maxPoints: 10 },
  { id: 'reading_literacy', count: 10, maxPoints: 10 },
] as const;
export const PROFILE_COUNT = 40;
export const PROFILE_POINTS = 50;
export const EXAM_MINUTES = 240;

/** Profile pairs from the official list, without German and French. */
export const PAIRS = PROFILE_COMBINATIONS.filter((p) => !p.subjects.some((s) => s === 'german' || s === 'french'));

export interface ExamSection { subjectId: string; name: string; questions: SubjectQuestion[]; maxPoints: number; wanted: number }
export interface ExamResult {
  id: string;
  kind: 'mock' | 'weekly';
  testNo?: number;
  pairId: string;
  at: string;
  sections: { subjectId: string; correct: number; total: number; points: number; maxPoints: number }[];
  total: number;
  maxTotal: number;
}

// Deterministic choice: test №N with the same pair gives everyone the same questions.
function rng(seedText: string) {
  let h = 1779033703 ^ seedText.length;
  for (let i = 0; i < seedText.length; i++) { h = Math.imul(h ^ seedText.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

/** Picks `count` single-answer questions spread over all topics (round robin), shuffled by seed. */
export function pick(pool: SubjectQuestion[], count: number, seed: string): SubjectQuestion[] {
  const r = rng(seed);
  const byTopic = new Map<string, SubjectQuestion[]>();
  for (const q of pool) {
    if (Array.isArray(q.answer)) continue;
    (byTopic.get(q.topicId) ?? byTopic.set(q.topicId, []).get(q.topicId)!).push(q);
  }
  const lists = [...byTopic.values()].map((l) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; });
  for (let i = lists.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [lists[i], lists[j]] = [lists[j], lists[i]]; }
  const out: SubjectQuestion[] = [];
  for (let round = 0; out.length < count && lists.some((l) => l.length > round); round++) {
    for (const l of lists) { if (out.length < count && l[round]) out.push(l[round]); }
  }
  return out;
}

export async function buildExam(pairId: string, seed: string): Promise<ExamSection[]> {
  const pair = PAIRS.find((p) => p.id === pairId) ?? PAIRS[0];
  const plan = [
    ...MANDATORY.map((m) => ({ id: m.id as string, count: m.count as number, maxPoints: m.maxPoints as number })),
    ...pair.subjects.map((id) => ({ id, count: PROFILE_COUNT, maxPoints: PROFILE_POINTS })),
  ];
  return Promise.all(plan.map(async (p) => {
    const pool = await loadSubjectQuestions(p.id).catch(() => [] as SubjectQuestion[]);
    return { subjectId: p.id, name: subjectMeta(p.id)?.kk ?? p.id, questions: pick(pool, p.count, `${seed}|${p.id}`), maxPoints: p.maxPoints, wanted: p.count };
  }));
}

/**
 * Points: one per right answer in mandatory subjects. Profile subjects have 50 points for 40 tasks
 * in the real test (matching and multiple-answer items are worth 2); our bank is single-answer,
 * so profile points are scaled to 50 and the result is shown as an estimate.
 */
export function score(sections: ExamSection[], answers: Record<string, number>): ExamResult['sections'] {
  return sections.map((s) => {
    const correct = s.questions.filter((q) => answers[q.id] === q.answer).length;
    const total = s.questions.length;
    const points = total ? Math.round((correct / s.wanted) * s.maxPoints) : 0;
    return { subjectId: s.subjectId, correct, total, points, maxPoints: total ? s.maxPoints : 0 };
  });
}

const KEY = 'ubt-mock-results-v1';
export function loadResults(): ExamResult[] {
  try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { return []; }
}
export function saveResult(r: ExamResult) {
  try { localStorage.setItem(KEY, JSON.stringify([r, ...loadResults()].slice(0, 100))); } catch { /* not remembered */ }
}

/** Weekly сынақ тестер: №1 opens on the anchor Monday, then one more every Monday. */
export const WEEKLY_START = new Date('2026-11-09T00:00:00+05:00');
export const WEEKLY_COUNT = 30;
export function weeklyTests(now = new Date()) {
  return Array.from({ length: WEEKLY_COUNT }, (_, i) => {
    const opens = new Date(WEEKLY_START.getTime() + i * 7 * 86400000);
    const days = Math.ceil((opens.getTime() - now.getTime()) / 86400000);
    return { no: i + 1, opens, open: days <= 0, days };
  });
}

/** Chance of reaching a target score, from the spread of the learner's own results (normal approximation). */
export function chance(totals: number[], target: number): number | null {
  if (totals.length < 2) return null;
  const recent = totals.slice(0, 5);
  const mean = recent.reduce((a, b) => a + b, 0) / recent.length;
  const sd = Math.max(5, Math.sqrt(recent.reduce((a, b) => a + (b - mean) ** 2, 0) / (recent.length - 1)));
  const z = (mean - target) / sd;
  // Abramowitz–Stegun approximation of the normal CDF.
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const d = 0.3989423 * Math.exp(-z * z / 2);
  const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
  return Math.round((z > 0 ? 1 - p : p) * 100);
}
