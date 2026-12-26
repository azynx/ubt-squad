// A practice estimate on the 200-800 scale. The real SAT uses IRT with item parameters that are
// not public, so this is a three-parameter model with fixed values per difficulty, always shown
// to students as an estimate with a range.
import type { Difficulty } from './types';

export interface Scored {
  difficulty: Difficulty;
  ok: boolean;
  /** Typed answers cannot be guessed. */
  typed: boolean;
}

export interface Estimate {
  score: number;
  low: number;
  high: number;
  count: number;
}

const HARDNESS: Record<Difficulty, number> = { 1: -1.1, 2: 0.1, 3: 1.3 };
const SLOPE = 1.5;
const EDGE = 2.1;
const POINTS = 150;
const MIN_ITEMS = 8;

const chance = (theta: number, item: Scored) => {
  const guess = item.typed ? 0.02 : 0.22;
  return guess + (1 - guess) / (1 + Math.exp(-SLOPE * (theta - HARDNESS[item.difficulty])));
};

const toScore = (theta: number) => Math.min(800, Math.max(200, Math.round((500 + POINTS * theta) / 10) * 10));

/** With `prior`, a short practice history is pulled toward the middle instead of jumping to 800. */
export function ability(items: Scored[], prior: boolean): number {
  let best = 0;
  let bestLikelihood = -Infinity;
  for (let step = 0; step <= 84; step++) {
    const theta = -EDGE + step * 0.05;
    let likelihood = prior ? -(theta * theta) / 2.4 : 0;
    for (const item of items) {
      const p = chance(theta, item);
      likelihood += Math.log(item.ok ? p : 1 - p);
    }
    if (likelihood > bestLikelihood + 1e-12) {
      best = theta;
      bestLikelihood = likelihood;
    }
  }
  return best;
}

/** The score of one finished mock section. */
export function sectionScore(items: Scored[]): number {
  if (!items.some((item) => item.ok)) return 200;
  if (items.every((item) => item.ok)) return 800;
  return toScore(ability(items, false));
}

/** The running estimate from practice, or null until there is enough to say anything. */
export function estimate(items: Scored[]): Estimate | null {
  if (items.length < MIN_ITEMS) return null;
  const theta = ability(items, true);
  let information = 1 / 1.2;
  for (const item of items) {
    const p = chance(theta, item);
    const guess = item.typed ? 0.02 : 0.22;
    information += SLOPE ** 2 * ((1 - p) / p) * ((p - guess) / (1 - guess)) ** 2;
  }
  const spread = Math.min(160, Math.max(30, Math.round((1.3 * POINTS) / Math.sqrt(information) / 10) * 10));
  const score = toScore(theta);
  return { score, low: Math.max(200, score - spread), high: Math.min(800, score + spread), count: items.length };
}
