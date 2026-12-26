// Progress is a log plus a few small maps, so two devices merge without losing anything.
// Shared with the server, which normalises whatever a browser sends.
import { getQuestion } from './bank';
import { estimate, type Estimate, type Scored } from './scoring';
import type { Attempt, Card, MissReason, MockResult, Mode, SatProfile, SatProgress, Section, SkillId } from './types';

export const DAY = 86_400_000;
export const ATTEMPTS_MAX = 1500;
const MOCKS_MAX = 30;
const MAP_MAX = 600;
const MODES: Mode[] = ['practice', 'endless', 'review', 'placement', 'mock', 'daily', 'warmup'];
const REASONS: MissReason[] = ['concept', 'careless', 'trap', 'time'];

export const defaultProfile = (): SatProfile => ({ target: 1400, testDate: '', dailyGoal: 20, at: 0 });
export const emptyProgress = (): SatProgress => ({ v: 1, attempts: [], cards: {}, reasons: {}, mocks: [], profile: defaultProfile() });

/* ---------- untrusted input */

type Loose = Record<string, unknown>;
const isObject = (value: unknown): value is Loose => !!value && typeof value === 'object' && !Array.isArray(value);
const int = (value: unknown, min: number, max: number, fallback: number) =>
  typeof value === 'number' && Number.isFinite(value) ? Math.min(max, Math.max(min, Math.round(value))) : fallback;
const ID = /^[rm]\.[a-z0-9.]{1,44}$/;
const MAX_TIME = 4_102_444_800_000; // year 2100

function attemptOf(raw: unknown): Attempt | null {
  if (!isObject(raw) || typeof raw.q !== 'string' || !ID.test(raw.q) || typeof raw.ok !== 'boolean') return null;
  if (!MODES.includes(raw.mode as Mode)) return null;
  const at = int(raw.at, 0, MAX_TIME, 0);
  if (!at) return null;
  return {
    q: raw.q,
    at,
    ok: raw.ok,
    a: typeof raw.a === 'string' ? raw.a.slice(0, 8) : '',
    ms: int(raw.ms, 0, 3_600_000, 0),
    mode: raw.mode as Mode,
    ...(raw.sure === true ? { sure: true } : {}),
  };
}

function mockOf(raw: unknown): MockResult | null {
  if (!isObject(raw) || typeof raw.id !== 'string' || !/^[a-z0-9]{6,24}$/.test(raw.id)) return null;
  if (raw.size !== 'full' && raw.size !== 'mini') return null;
  const route = isObject(raw.route) ? raw.route : {};
  return {
    id: raw.id,
    at: int(raw.at, 0, MAX_TIME, 0),
    size: raw.size,
    rw: int(raw.rw, 200, 800, 200),
    math: int(raw.math, 200, 800, 200),
    route: { rw: route.rw === 'higher' ? 'higher' : 'lower', math: route.math === 'higher' ? 'higher' : 'lower' },
    correct: int(raw.correct, 0, 98, 0),
    total: int(raw.total, 1, 98, 98),
  };
}

export function normalizeProgress(raw: unknown): SatProgress {
  const out = emptyProgress();
  if (!isObject(raw)) return out;
  if (Array.isArray(raw.attempts)) {
    out.attempts = raw.attempts.slice(-ATTEMPTS_MAX).map(attemptOf).filter((item): item is Attempt => !!item);
  }
  if (Array.isArray(raw.mocks)) out.mocks = raw.mocks.slice(-MOCKS_MAX).map(mockOf).filter((item): item is MockResult => !!item);
  if (isObject(raw.cards)) {
    for (const [key, card] of Object.entries(raw.cards).slice(0, MAP_MAX)) {
      if (!/^[a-z-]{2,24}$/.test(key) || !isObject(card)) continue;
      out.cards[key] = { box: int(card.box, 0, 5, 0), due: int(card.due, 0, MAX_TIME, 0), at: int(card.at, 0, MAX_TIME, 0) };
    }
  }
  if (isObject(raw.reasons)) {
    for (const [key, value] of Object.entries(raw.reasons).slice(-MAP_MAX)) {
      if (!ID.test(key) || !isObject(value) || !REASONS.includes(value.reason as MissReason)) continue;
      out.reasons[key] = { reason: value.reason as MissReason, at: int(value.at, 0, MAX_TIME, 0) };
    }
  }
  if (isObject(raw.profile)) {
    const profile = raw.profile;
    out.profile = {
      target: Math.round(int(profile.target, 400, 1600, 1400) / 10) * 10,
      testDate: typeof profile.testDate === 'string' && /^\d{4}-\d\d-\d\d$/.test(profile.testDate) ? profile.testDate : '',
      dailyGoal: int(profile.dailyGoal, 5, 100, 20),
      at: int(profile.at, 0, MAX_TIME, 0),
    };
  }
  return out;
}

/* ---------- merge */

function newest<T extends { at: number }>(a: Record<string, T>, b: Record<string, T>): Record<string, T> {
  const out = { ...a };
  for (const [key, value] of Object.entries(b)) if (!out[key] || value.at > out[key].at) out[key] = value;
  return out;
}

export function mergeProgress(a: SatProgress, b: SatProgress): SatProgress {
  const attempts = new Map<string, Attempt>();
  for (const item of [...a.attempts, ...b.attempts]) attempts.set(`${item.q}|${item.at}`, item);
  const mocks = new Map<string, MockResult>();
  for (const item of [...a.mocks, ...b.mocks]) mocks.set(item.id, item);
  return {
    v: 1,
    attempts: [...attempts.values()].sort((x, y) => x.at - y.at || x.q.localeCompare(y.q)).slice(-ATTEMPTS_MAX),
    cards: newest<Card>(a.cards, b.cards),
    reasons: newest(a.reasons, b.reasons),
    mocks: [...mocks.values()].sort((x, y) => x.at - y.at).slice(-MOCKS_MAX),
    profile: b.profile.at > a.profile.at ? b.profile : a.profile,
  };
}

/* ---------- what the log says */

export interface Mastery {
  count: number;
  right: number;
  /** Recent-weighted share correct, pulled toward one half while data is thin. */
  level: number;
}

export function masteryBySkill(progress: SatProgress): Map<SkillId, Mastery> {
  const recent = new Map<SkillId, boolean[]>();
  for (const attempt of progress.attempts) {
    const question = getQuestion(attempt.q);
    if (!question) continue;
    recent.set(question.skill, [...(recent.get(question.skill) ?? []), attempt.ok]);
  }
  const out = new Map<SkillId, Mastery>();
  for (const [skill, results] of recent) {
    let weight = 0;
    let right = 0;
    results.slice(-14).reverse().forEach((ok, age) => {
      const w = 0.88 ** age;
      weight += w;
      if (ok) right += w;
    });
    out.set(skill, { count: results.length, right: results.filter(Boolean).length, level: (right + 1) / (weight + 2) });
  }
  return out;
}

/** First answers only: a repeat of a known question says nothing about the score. */
export function estimateSection(progress: SatProgress, section: Section): Estimate | null {
  const seen = new Set<string>();
  const items: Scored[] = [];
  for (const attempt of progress.attempts) {
    if (seen.has(attempt.q)) continue;
    seen.add(attempt.q);
    const question = getQuestion(attempt.q);
    if (question?.section !== section) continue;
    items.push({ difficulty: question.difficulty, ok: attempt.ok, typed: !question.options });
  }
  return estimate(items.slice(-120));
}

export interface Mistake {
  q: string;
  due: number;
  /** Right answers in a row since the last miss. */
  box: number;
  last: Attempt;
  /** The student was sure and still missed it. */
  blindSpot: boolean;
}

const REVIEW_DAYS = [0, 2, 7];

/** Open mistakes. Three right answers in a row close one. */
export function mistakesOf(progress: SatProgress): Mistake[] {
  const open = new Map<string, Mistake>();
  for (const attempt of progress.attempts) {
    if (!attempt.ok) {
      open.set(attempt.q, {
        q: attempt.q, due: attempt.at, box: 0, last: attempt,
        blindSpot: !!attempt.sure || !!open.get(attempt.q)?.blindSpot,
      });
      continue;
    }
    const mistake = open.get(attempt.q);
    if (!mistake) continue;
    mistake.box += 1;
    if (mistake.box >= REVIEW_DAYS.length) open.delete(attempt.q);
    else mistake.due = attempt.at + REVIEW_DAYS[mistake.box] * DAY;
  }
  return [...open.values()].sort((a, b) => Number(b.blindSpot) - Number(a.blindSpot) || a.due - b.due);
}

const dayKey = (time: number) => {
  const date = new Date(time);
  return date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate();
};

export function activity(progress: SatProgress, now = Date.now()) {
  const perDay = new Map<number, number>();
  for (const attempt of progress.attempts) {
    const key = dayKey(attempt.at);
    perDay.set(key, (perDay.get(key) ?? 0) + 1);
  }
  const back = (days: number) => {
    const date = new Date(now);
    date.setDate(date.getDate() - days);
    return dayKey(date.getTime());
  };
  let streak = 0;
  // Today may still be empty without breaking the streak.
  for (let i = perDay.has(back(0)) ? 0 : 1; perDay.has(back(i)); i++) streak++;
  return {
    today: perDay.get(back(0)) ?? 0,
    streak,
    week: Array.from({ length: 7 }, (_, i) => perDay.get(back(6 - i)) ?? 0),
  };
}

/* ---------- vocabulary cards */

const CARD_DAYS = [0, 1, 3, 7, 16, 35];

export function rateCard(card: Card | undefined, knew: boolean, now = Date.now()): Card {
  const box = knew ? Math.min(CARD_DAYS.length - 1, (card?.box ?? 0) + 1) : 0;
  return { box, due: now + (box ? CARD_DAYS[box] * DAY : 60_000), at: now };
}
