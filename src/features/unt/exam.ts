import { PROFILE_COMBINATIONS } from '../../curriculum/registry';
import { subjectMeta } from '../../data/subjects/meta';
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

export type AnswerValue = number | number[];

export interface ExamSection { subjectId: string; name: string; questions: SubjectQuestion[]; maxPoints: number; wanted: number }
export interface ExamResult {
  id: string;
  kind: 'mock' | 'weekly' | 'hard' | 'subject';
  testNo?: number;
  variantNo?: number;
  subjectId?: string;
  pairId: string;
  at: string;
  sections: { subjectId: string; correct: number; total: number; points: number; maxPoints: number; seconds?: number }[];
  total: number;
  maxTotal: number;
  /** Seconds spent in the test. */
  seconds?: number;
}

/** What the learner did during a run; kept in a draft so a reload can resume. */
export interface ExamState {
  answers: Record<string, AnswerValue>;
  flags: string[];
  struck: Record<string, number[]>;
  times: Record<string, number>;
  left: number;
}
export interface ExamDraft extends ExamState {
  seed: string;
  pairId: string;
  kind: ExamResult['kind'];
  testNo?: number;
  variantNo?: number;
  subjectId?: string;
  minutes?: number;
  title: string;
  savedAt: string;
}

export const isMultiQuestion = (q: SubjectQuestion): q is SubjectQuestion & { answer: number[] } => Array.isArray(q.answer);
export const questionMaxPoints = (q: SubjectQuestion): number => (Array.isArray(q.answer) ? 2 : 1);
export const isAnswered = (v: AnswerValue | undefined): boolean =>
  typeof v === 'number' || (Array.isArray(v) && v.length > 0);

/**
 * Official ҰТО rubric:
 * - Single-answer item: 1 pt for exact match, 0 otherwise.
 * - Multi-answer item (up to 3 options, max 2 pts): 2 pts for exact set,
 *   1 pt when total missing+extra mistakes equal 1, 0 pts otherwise.
 */
export function scoreQuestion(q: SubjectQuestion, given: AnswerValue | undefined): number {
  const ans = q.answer;
  if (!Array.isArray(ans)) {
    return typeof given === 'number' && given === ans ? 1 : 0;
  }
  const picked = Array.isArray(given) ? [...new Set(given)] : [];
  if (picked.length === 0) return 0;
  const missing = ans.filter((k) => !picked.includes(k)).length;
  const extra = picked.filter((k) => !ans.includes(k)).length;
  const diff = missing + extra;
  return diff === 0 ? 2 : diff === 1 ? 1 : 0;
}

export function isExactRight(q: SubjectQuestion, given: AnswerValue | undefined): boolean {
  return scoreQuestion(q, given) === questionMaxPoints(q);
}

const DRAFT_KEY = 'ubt-exam-draft-v1';
export function loadDraft(): ExamDraft | null {
  try { const d = JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null'); return d && d.left > 0 ? d : null; } catch { return null; }
}
export function saveDraft(d: ExamDraft | null) {
  try { if (d) localStorage.setItem(DRAFT_KEY, JSON.stringify(d)); else localStorage.removeItem(DRAFT_KEY); } catch { /* not remembered */ }
}

export interface TopicStat { subjectId: string; topicId: string; right: number; total: number }
/** Accuracy per topic, per difficulty and the slowest questions of a finished run. */
export function analyse(sections: ExamSection[], st: ExamState) {
  const topics = new Map<string, TopicStat>();
  const diff = { easy: [0, 0], medium: [0, 0], hard: [0, 0] } as Record<'easy' | 'medium' | 'hard', [number, number]>;
  const timed: { id: string; subjectId: string; text: string; seconds: number; right: boolean }[] = [];
  for (const s of sections) {
    for (const q of s.questions) {
      const right = isExactRight(q, st.answers[q.id]);
      const k = `${s.subjectId}|${q.topicId}`;
      const t = topics.get(k) ?? { subjectId: s.subjectId, topicId: q.topicId, right: 0, total: 0 };
      t.total++; if (right) t.right++; topics.set(k, t);
      diff[q.difficulty][1]++; if (right) diff[q.difficulty][0]++;
      timed.push({ id: q.id, subjectId: s.subjectId, text: q.text, seconds: st.times[q.id] ?? 0, right });
    }
  }
  const weak = [...topics.values()].filter((t) => t.total >= 2 && t.right / t.total < 0.7)
    .sort((a, b) => a.right / a.total - b.right / b.total || b.total - a.total).slice(0, 6);
  const slow = timed.filter((x) => x.seconds > 0).sort((a, b) => b.seconds - a.seconds).slice(0, 3);
  return { weak, diff, slow };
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

function roundRobin(pool: SubjectQuestion[], count: number, seed: string): SubjectQuestion[] {
  if (count <= 0 || !pool.length) return [];
  const r = rng(seed);
  const byTopic = new Map<string, SubjectQuestion[]>();
  for (const q of pool) {
    (byTopic.get(q.topicId) ?? byTopic.set(q.topicId, []).get(q.topicId)!).push(q);
  }
  const lists = [...byTopic.values()].map((l) => {
    const a = [...l];
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  });
  for (let i = lists.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [lists[i], lists[j]] = [lists[j], lists[i]]; }
  const out: SubjectQuestion[] = [];
  for (let round = 0; out.length < count && lists.some((l) => l.length > round); round++) {
    for (const l of lists) { if (out.length < count && l[round]) out.push(l[round]); }
  }
  return out;
}

function rankedPick(pool: SubjectQuestion[], count: number, seed: string): SubjectQuestion[] {
  if (count <= 0 || !pool.length) return [];
  const out: SubjectQuestion[] = [];
  const used = new Set<string>();
  for (const tier of ['hard', 'medium', 'easy'] as const) {
    if (out.length >= count) break;
    const candidates = pool.filter((q) => q.difficulty === tier && !used.has(q.id));
    for (const q of roundRobin(candidates, count - out.length, `${seed}|${tier}`)) {
      if (out.length >= count) break;
      used.add(q.id);
      out.push(q);
    }
  }
  return out;
}

/** Picks `count` single-answer questions spread over all topics (round robin), shuffled by seed. */
export function pick(pool: SubjectQuestion[], count: number, seed: string): SubjectQuestion[] {
  return roundRobin(pool.filter((q) => !Array.isArray(q.answer)), count, seed);
}

/**
 * Picks hard official-style questions prioritized by difficulty (`hard` → `medium` → `easy`)
 * across all topics: single-answer items first, followed by 2-point multi-answer items.
 */
export function pickHard(pool: SubjectQuestion[], singleCount: number, multiCount: number, seed: string): SubjectQuestion[] {
  const singlesPool = pool.filter((q) => !Array.isArray(q.answer));
  const multiPool = pool.filter((q) => Array.isArray(q.answer));
  const selectedMulti = multiCount > 0 ? rankedPick(multiPool, multiCount, `${seed}|multi`) : [];
  const topUp = Math.max(0, multiCount - selectedMulti.length);
  const selectedSingle = rankedPick(singlesPool, singleCount + topUp, `${seed}|single`);
  return [...selectedSingle, ...selectedMulti];
}

export interface HardVariantSpec {
  no: number;
  code: string;
  title: string;
  subtitle: string;
  tag: string;
  free?: boolean;
}

export const HARD_VARIANTS: HardVariantSpec[] = [
  { no: 101, code: 'NTC-2026 · 01', title: 'Нұсқа №101 · Қаңтар легі', subtitle: 'ҰТО-2026 күрделілік деңгейі: 2-баллды көпжауапты сұрақтар, контекст және логикалық тұзақтар', tag: 'Хит · Тегін', free: true },
  { no: 102, code: 'NTC-2026 · 02', title: 'Нұсқа №102 · Наурыз легі', subtitle: 'Бейіндік пәндердің күрделі есептері, дереккөздер мен нормативтік актілер', tag: 'Тегін', free: true },
  { no: 103, code: 'NTC-2026 · 03', title: 'Нұсқа №103 · Грант шегі 115+', subtitle: 'Талдамалы мәтіндер, аралас теңдеулер мен хронологиялық салыстыру', tag: 'Тегін', free: true },
  { no: 104, code: 'NTC-2026 · 04', title: 'Нұсқа №104 · Мамыр-1', subtitle: 'Жоғары күрделіліктегі іріктеу: көпсалалы комбинаторика және реакция тізбектері', tag: 'Hard 2026' },
  { no: 105, code: 'NTC-2026 · 05', title: 'Нұсқа №105 · Мамыр-2', subtitle: 'Қиын контекстік тапсырмалар, параметрлер және ғылыми салыстырулар', tag: 'Hard 2026' },
  { no: 106, code: 'NTC-2026 · 06', title: 'Нұсқа №106 · Маусым легі', subtitle: 'Негізгі грант байқауы форматы: жылдамдық пен дәлдікке арналған күрделі жинақ', tag: 'Hard 2026' },
  { no: 107, code: 'NTC-2026 · 07', title: 'Нұсқа №107 · Олимпиада қоры', subtitle: 'Ең жиі қате жіберілетін тақырыптар мен күрделі тұжырымдамалар', tag: 'Ultra Hard' },
  { no: 108, code: 'NTC-2026 · 08', title: 'Нұсқа №108 · Апелляция сүзгісі', subtitle: 'Айлакер дистракторлары бар 31–40 көпжауапты блоктарға екпін', tag: 'Ultra Hard' },
  { no: 109, code: 'NTC-2026 · 09', title: 'Нұсқа №109 · 125+ мақсат', subtitle: 'Кешенді аралас нұсқа: барлық міндетті + терең бейіндік блоктар', tag: 'Ultra Hard' },
  { no: 110, code: 'NTC-2026 · 10', title: 'Нұсқа №110 · Финалдық емтихан', subtitle: '2026 жылғы басты грант сынағына теңестірілген қорытынды нұсқа', tag: 'Финал' },
];

export const SUBJECT_VARIANT_COUNT = 3;

export function subjectExamSpec(subjectId: string) {
  if (subjectId === 'history') return { single: 20, multi: 0, maxPoints: 20, minutes: 35 };
  if (subjectId === 'math_literacy' || subjectId === 'reading_literacy') {
    return { single: 10, multi: 0, maxPoints: 10, minutes: 25 };
  }
  return { single: 30, multi: 10, maxPoints: 50, minutes: 90 };
}

export async function buildExam(pairId: string, seed: string): Promise<ExamSection[]> {
  const { loadSubjectQuestions } = await import('../../data/subjects/registry');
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

/** Builds a full 120-task / exact 140-point hard authentic 2026 UNT variant (with 2-pt multi-answer items). */
export async function buildHardExam(pairId: string, variantNo: number): Promise<ExamSection[]> {
  const { loadSubjectQuestions } = await import('../../data/subjects/registry');
  const pair = PAIRS.find((p) => p.id === pairId) ?? PAIRS[0];
  const plan = [
    ...MANDATORY.map((m) => ({ id: m.id as string, single: m.count as number, multi: 0, maxPoints: m.maxPoints as number })),
    ...pair.subjects.map((id) => ({ id, single: 30, multi: 10, maxPoints: PROFILE_POINTS })),
  ];
  return Promise.all(plan.map(async (p) => {
    const pool = await loadSubjectQuestions(p.id).catch(() => [] as SubjectQuestion[]);
    const questions = pickHard(pool, p.single, p.multi, `hard-2026-v${variantNo}|${p.id}`);
    return { subjectId: p.id, name: subjectMeta(p.id)?.kk ?? p.id, questions, maxPoints: p.maxPoints, wanted: p.single + p.multi };
  }));
}

/** Builds a standalone hard practice variant for any of the 16 subjects. */
export async function buildSubjectHardExam(subjectId: string, variantNo: number): Promise<{ section: ExamSection; minutes: number }> {
  const { loadSubjectQuestions } = await import('../../data/subjects/registry');
  const spec = subjectExamSpec(subjectId);
  const pool = await loadSubjectQuestions(subjectId).catch(() => [] as SubjectQuestion[]);
  const questions = pickHard(pool, spec.single, spec.multi, `subj-hard-2026-v${variantNo}|${subjectId}`);
  return {
    minutes: spec.minutes,
    section: {
      subjectId,
      name: subjectMeta(subjectId)?.kk ?? subjectId,
      questions,
      maxPoints: spec.maxPoints,
      wanted: spec.single + spec.multi,
    },
  };
}

/**
 * Points: uses exact ҰТО rubric (1 pt single, 2/1/0 pts multi) when section items sum to
 * `s.maxPoints` (e.g. 30×1 + 10×2 = 50), or scales proportionally for single-only mocks.
 */
export function score(sections: ExamSection[], answers: Record<string, AnswerValue>): ExamResult['sections'] {
  return sections.map((s) => {
    const rawPoints = s.questions.reduce((sum, q) => sum + scoreQuestion(q, answers[q.id]), 0);
    const rawMax = s.questions.reduce((sum, q) => sum + questionMaxPoints(q), 0);
    const correct = s.questions.filter((q) => isExactRight(q, answers[q.id])).length;
    const total = s.questions.length;
    const points = !total
      ? 0
      : rawMax === s.maxPoints
        ? rawPoints
        : Math.round((rawPoints / Math.max(1, rawMax)) * s.maxPoints);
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
