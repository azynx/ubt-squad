import { Bank, type Diff } from '../../world_history/lib/drill';

export { Bank, events, people, relation, terms, cap, shuffle, rand } from '../../world_history/lib/drill';

/**
 * Calculation items for geography. The key is computed in code, so every generated item is right
 * by construction; distractors are typical mistakes (wrong operation, wrong unit, sign error).
 * Numbers use a decimal comma and the true minus sign "−", as Kazakh textbooks do.
 */
export function fmt(n: number, digits = 2): string {
  const p = 10 ** digits;
  const r = Math.round(n * p) / p;
  const s = String(Math.abs(r)).replace('.', ',');
  return r < 0 ? `−${s}` : s;
}

/** Adds one numeric item; the key and the distractors are formatted the same way. */
export function num(bank: Bank, topic: string, text: string, value: number, wrong: number[], unit: string,
  explanation: string, difficulty: Diff = 'medium', digits = 2) {
  const o = (v: number) => (unit ? `${fmt(v, digits)} ${unit}` : fmt(v, digits));
  const right = o(value);
  const ws = wrong.filter((w) => Number.isFinite(w)).map(o).filter((w) => w !== right);
  return bank.add(topic, text, right, ws, explanation, difficulty);
}

/** Every combination of two lists (small helper for loops over generator parameters). */
export function grid<A, B>(as: readonly A[], bs: readonly B[]): [A, B][] {
  return as.flatMap((a) => bs.map((b) => [a, b] as [A, B]));
}

/** "45° с.е." / "30° о.е." for a signed latitude; "60° ш.б." / "15° б.б." for a signed longitude. */
export const lat = (v: number) => (v === 0 ? '0° (экватор)' : `${Math.abs(v)}° ${v > 0 ? 'с.е.' : 'о.е.'}`);
export const lon = (v: number) => (v === 0 ? '0° (бас меридиан)' : `${Math.abs(v)}° ${v > 0 ? 'ш.б.' : 'б.б.'}`);

/** Minutes from midnight → "HH:MM", wrapping around the day. */
export function clock(min: number): string {
  const m = ((Math.round(min) % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
}
