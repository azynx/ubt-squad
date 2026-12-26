// The adaptive mock: two modules a section, the second routed by the first.
import { domainsOf, MIX, ROUTE_CUT, SPR_SHARE, TEST } from './blueprint';
import { getQuestion, grade } from './bank';
import { RW_BANK } from './data/rw';
import { fitsBox, mathId, SEEDS, TEMPLATES } from './math';
import type { Random } from './practice';
import { rng } from './rng';
import { sectionScore } from './scoring';
import type { Attempt, Difficulty, MockResult, SatProgress, Section } from './types';

export type Route = 'first' | 'higher' | 'lower';

export interface ExamModule {
  section: Section;
  route: Route;
  ids: string[];
  answers: Record<string, string>;
  flags: string[];
  crossed: Record<string, string[]>;
  notes: Record<string, string>;
  spent: Record<string, number>;
}

export interface ExamState {
  v: 1;
  id: string;
  size: 'full' | 'mini';
  startedAt: number;
  phase: 'module' | 'break' | 'done';
  modules: ExamModule[];
  /** Seconds left in the running module or the break. */
  left: number;
  at: number;
}

const LEVELS: Difficulty[] = [1, 2, 3];

/** Whole numbers that keep the proportions and add up to `total`. */
export function apportion(weights: number[], total: number): number[] {
  const sum = weights.reduce((a, b) => a + b, 0);
  const exact = weights.map((weight) => (weight / sum) * total);
  const out = exact.map(Math.floor);
  const order = exact.map((value, i) => [value - out[i], i] as const).sort((a, b) => b[0] - a[0] || a[1] - b[1]);
  const missing = total - out.reduce((a, b) => a + b, 0);
  for (let i = 0; i < missing; i++) out[order[i][1]]++;
  return out;
}

export function composeModule(
  section: Section,
  size: 'full' | 'mini',
  route: Route,
  progress: SatProgress,
  used: ReadonlySet<string>,
  random: Random = Math.random,
): string[] {
  const count = TEST[size].modules[section].questions;
  const domains = domainsOf(section);
  const perDomain = apportion(domains.map((domain) => domain.perModule), count);
  const perLevel = apportion(LEVELS.map((level) => MIX[route][level]), count);
  const r = rng(Math.floor(random() * 2 ** 31));
  const levels = r.shuffle(LEVELS.flatMap((level, i) => Array<Difficulty>(perLevel[i]).fill(level)));
  const slots = domains.flatMap((domain, i) => Array.from({ length: perDomain[i] }, () => domain))
    .map((domain, i) => ({ domain, level: levels[i] }));

  const taken = new Set(used);
  if (section === 'rw') {
    const seen = new Map(progress.attempts.map((attempt) => [attempt.q, attempt.at]));
    const picked = slots.map(({ domain, level }) => {
      const pool = RW_BANK.filter((question) => domain.skills.includes(question.skill) && !taken.has(question.id)).map((question) => ({
        question,
        seen: seen.has(question.id) ? 1 : 0,
        gap: Math.abs(question.difficulty - level),
        when: seen.get(question.id) ?? 0,
        tie: r.next(),
      }));
      pool.sort((a, b) => a.seen - b.seen || a.gap - b.gap || a.when - b.when || a.tie - b.tie);
      taken.add(pool[0].question.id);
      return pool[0].question;
    });
    // The test groups questions that test the same skill, easy to hard.
    const order = domains.flatMap((domain) => domain.skills);
    picked.sort((a, b) => order.indexOf(a.skill) - order.indexOf(b.skill) || a.difficulty - b.difficulty);
    return picked.map((question) => question.id);
  }

  const names = new Set<string>();
  const chosen = slots.map(({ domain, level }) => {
    const pool = TEMPLATES.filter((template) => domain.skills.includes(template.skill) && template.level === level);
    const unused = pool.filter((template) => !names.has(template.id));
    const template = r.pick(unused.length ? unused : pool);
    names.add(template.id);
    return template;
  });
  const typedWanted = Math.round(count * SPR_SHARE);
  const typed = new Set(r.shuffle(chosen.map((template, i) => (template.spr ? i : -1)).filter((i) => i >= 0)).slice(0, typedWanted));
  const ids = chosen.map((template, i) => {
    let id = '';
    for (let attempt = 0; attempt < 40; attempt++) {
      id = mathId(template, r.int(0, SEEDS - 1), typed.has(i));
      if (taken.has(id)) continue;
      if (!typed.has(i)) break;
      const question = getQuestion(id)!;
      if (!question.options && fitsBox(question.answer)) break;
    }
    taken.add(id);
    return { id, level: template.level };
  });
  return ids.sort((a, b) => a.level - b.level).map((item) => item.id);
}

const newModule = (section: Section, route: Route, ids: string[]): ExamModule =>
  ({ section, route, ids, answers: {}, flags: [], crossed: {}, notes: {}, spent: {} });

export function createExam(progress: SatProgress, size: 'full' | 'mini', random: Random = Math.random, now = Date.now()): ExamState {
  return {
    v: 1,
    id: `${now.toString(36)}${Math.floor(random() * 1e6).toString(36).padStart(4, '0')}`,
    size,
    startedAt: now,
    phase: 'module',
    modules: [newModule('rw', 'first', composeModule('rw', size, 'first', progress, new Set(), random))],
    left: TEST[size].modules.rw.seconds,
    at: now,
  };
}

const rightIn = (module: ExamModule) => module.ids.filter((id) => grade(getQuestion(id)!, module.answers[id])).length;

/** What follows the module that just ended: routed module 2, the break, or the end. */
export function endModule(state: ExamState, progress: SatProgress, random: Random = Math.random): ExamState {
  const done = state.modules.length;
  if (state.phase !== 'module') return state;
  if (done === 2) return { ...state, phase: 'break', left: TEST[state.size].breakSeconds };
  if (done === 4) return { ...state, phase: 'done', left: 0 };
  const last = state.modules[done - 1];
  const route: Route = rightIn(last) / last.ids.length >= ROUTE_CUT ? 'higher' : 'lower';
  const ids = composeModule(last.section, state.size, route, progress, new Set(last.ids), random);
  return { ...state, modules: [...state.modules, newModule(last.section, route, ids)], left: TEST[state.size].modules[last.section].seconds };
}

export function endBreak(state: ExamState, progress: SatProgress, random: Random = Math.random): ExamState {
  if (state.phase !== 'break') return state;
  const ids = composeModule('math', state.size, 'first', progress, new Set(), random);
  return { ...state, phase: 'module', modules: [...state.modules, newModule('math', 'first', ids)], left: TEST[state.size].modules.math.seconds };
}

export function finishExam(state: ExamState, now = Date.now()): { result: MockResult; attempts: Attempt[] } {
  const attempts: Attempt[] = [];
  const items = { rw: [] as Parameters<typeof sectionScore>[0], math: [] as Parameters<typeof sectionScore>[0] };
  const route: MockResult['route'] = { rw: 'lower', math: 'lower' };
  for (const module of state.modules) {
    if (module.route !== 'first') route[module.section] = module.route;
    for (const id of module.ids) {
      const question = getQuestion(id)!;
      const ok = grade(question, module.answers[id]);
      items[module.section].push({ difficulty: question.difficulty, ok, typed: !question.options });
      attempts.push({
        q: id, at: now + attempts.length, ok, a: (module.answers[id] ?? '').slice(0, 8),
        ms: Math.min(3_600_000, (module.spent[id] ?? 0) * 1000), mode: 'mock',
      });
    }
  }
  return {
    attempts,
    result: {
      id: state.id, at: now, size: state.size,
      rw: sectionScore(items.rw), math: sectionScore(items.math),
      route, correct: attempts.filter((attempt) => attempt.ok).length, total: attempts.length,
    },
  };
}

/** A saved exam is only resumed if every question in it still exists. */
export function restoreExam(raw: unknown): ExamState | null {
  const state = raw as ExamState | null;
  if (!state || state.v !== 1 || !Array.isArray(state.modules) || !state.modules.length || state.modules.length > 4) return null;
  if (state.size !== 'full' && state.size !== 'mini') return null;
  if (!['module', 'break', 'done'].includes(state.phase) || !Number.isFinite(state.left)) return null;
  const whole = state.modules.every((module) =>
    (module.section === 'rw' || module.section === 'math') && Array.isArray(module.ids) && module.answers && module.spent
    && module.crossed && module.notes && Array.isArray(module.flags) && module.ids.every((id) => !!getQuestion(id)));
  return whole ? state : null;
}
