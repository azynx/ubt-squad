// Diagnostic scoring and the personal lesson order. Pure functions: no React,
// no storage, so the same logic is covered by tests/ielts.test.ts.
import { cefrIndex, cefrOfBand } from './band';
import type {
  DiagArea, DiagQuestion, DiagnosticResult, ExamWindow, IeltsProgress, Lesson, ModuleId, PlanItem, Skill,
} from './types';

export const DIAG_AREAS: DiagArea[] = ['grammar', 'vocab', 'reading', 'listening', 'writing'];

/**
 * Weighted share of correct answers → rough current band. Questions run from
 * A1 to C2 and harder ones weigh more. A short written test cannot certify
 * the top of the scale, so the estimate stops at 8.0.
 */
export function estimateBand(questions: DiagQuestion[], answers: Record<string, number>): number {
  let earned = 0;
  let possible = 0;
  for (const q of questions) {
    possible += q.level;
    if (answers[q.id] === q.answer) earned += q.level;
  }
  const share = possible ? earned / possible : 0;
  if (share < 0.1) return 2.5;
  if (share < 0.22) return 3.5;
  if (share < 0.34) return 4.5;
  if (share < 0.46) return 5;
  if (share < 0.57) return 5.5;
  if (share < 0.68) return 6;
  if (share < 0.78) return 6.5;
  if (share < 0.87) return 7;
  if (share < 0.95) return 7.5;
  return 8;
}

export function areaAccuracy(questions: DiagQuestion[], answers: Record<string, number>): Record<DiagArea, number> {
  const out = {} as Record<DiagArea, number>;
  for (const area of DIAG_AREAS) {
    const items = questions.filter((q) => q.area === area);
    const right = items.filter((q) => answers[q.id] === q.answer).length;
    out[area] = items.length ? right / items.length : 0;
  }
  return out;
}

const HARDEST_MODULES: Record<Skill, ModuleId[]> = {
  listening: ['listening'],
  reading: ['reading'],
  writing: ['writing2', 'writing1'],
  speaking: ['speaking'],
};

/** Lower = weaker = earlier inside a rung. */
export function moduleWeakness(module: ModuleId, result: DiagnosticResult): number {
  const pct = result.areaPct;
  let score: number;
  switch (module) {
    case 'start': return -1;
    case 'foundation':
    case 'grammar': score = ((pct.grammar ?? 0.5) + (pct.vocab ?? 0.5)) / 2; break;
    case 'listening': score = pct.listening ?? 0.5; break;
    case 'reading': score = pct.reading ?? 0.5; break;
    case 'writing1':
    case 'writing2': score = pct.writing ?? 0.5; break;
    // Speaking cannot be measured by a written test: it sits in the middle
    // unless the learner named it as the hardest part.
    default: score = 0.5;
  }
  if (HARDEST_MODULES[result.hardest].includes(module)) score -= 0.25;
  return score;
}

/**
 * Lessons in the order this learner should take them: rung by rung from the
 * one just below the current level up to the target level. Lower rungs are
 * already known, higher ones are beyond the goal. Inside a rung the weakest
 * skills come first and modules are interleaved.
 */
export function buildPlan(result: DiagnosticResult, lessons: Lesson[]): PlanItem[] {
  const from = Math.max(0, cefrIndex(cefrOfBand(result.estimate)) - 1);
  const to = Math.max(cefrIndex(cefrOfBand(result.target)), from);
  const modules = [...new Set(lessons.map((l) => l.module))].filter((m) => m !== 'start');
  const ranked = modules
    .map((module, index) => ({ module, index, weakness: moduleWeakness(module, result) }))
    .sort((a, b) => a.weakness - b.weakness || a.index - b.index);
  const weakest = new Set<ModuleId>(ranked.slice(0, 2).map((r) => r.module));

  const plan: PlanItem[] = lessons
    .filter((l) => l.module === 'start')
    .map((l) => ({ lessonId: l.id, reason: 'start' as const, cefr: l.cefr }));

  for (let rung = from; rung <= to; rung++) {
    const queues = ranked.map((r) => lessons.filter((l) => l.module === r.module && cefrIndex(l.cefr) === rung));
    for (let round = 0; queues.some((q) => q.length > round); round++) {
      for (const queue of queues) {
        const lesson = queue[round];
        if (!lesson) continue;
        plan.push({
          lessonId: lesson.id,
          cefr: lesson.cefr,
          reason: weakest.has(lesson.module) ? 'weak' : rung === to && rung > from ? 'target' : 'base',
        });
      }
    }
  }
  return plan;
}

/** Each lesson is paired with ~20 minutes of trainer practice; six study days a week. */
export function planWeeks(plan: PlanItem[], lessons: Lesson[], minutesPerDay: number): number {
  const byId = new Map(lessons.map((l) => [l.id, l]));
  const minutes = plan.reduce((sum, item) => sum + (byId.get(item.lessonId)?.minutes ?? 0) + 20, 0);
  return Math.max(1, Math.ceil(minutes / (Math.max(10, minutesPerDay) * 6)));
}

export const EXAM_WEEKS: Record<ExamWindow, number | null> = { month: 4, quarter: 12, half: 24, later: null };

export function nextLesson(plan: PlanItem[], progress: IeltsProgress): string | null {
  return plan.find((item) => !progress.lessons[item.lessonId]?.done)?.lessonId ?? null;
}

/** Skill the trainers should push today: the weakest measured one. */
export function focusSkill(result: DiagnosticResult): Skill {
  const scores: Record<Skill, number> = {
    listening: result.areaPct.listening ?? 0.5,
    reading: result.areaPct.reading ?? 0.5,
    writing: result.areaPct.writing ?? 0.5,
    speaking: 0.5,
  };
  scores[result.hardest] -= 0.25;
  return (Object.keys(scores) as Skill[]).sort((a, b) => scores[a] - scores[b])[0];
}
