// Seeded randomness: the same question id always rebuilds the same question, on any device and on the server.

export function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}

export interface Rng {
  next(): number;
  /** An integer from lo to hi, both included. */
  int(lo: number, hi: number): number;
  /** An integer from lo to hi that is none of the excluded values. */
  intNot(lo: number, hi: number, ...exclude: number[]): number;
  pick<T>(list: readonly T[]): T;
  shuffle<T>(list: readonly T[]): T[];
}

export function rng(seed: number | string): Rng {
  let a = typeof seed === 'number' ? seed >>> 0 : hash(seed);
  const next = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const int = (lo: number, hi: number) => lo + Math.floor(next() * (hi - lo + 1));
  return {
    next,
    int,
    intNot(lo, hi, ...exclude) {
      const allowed: number[] = [];
      for (let n = lo; n <= hi; n++) if (!exclude.includes(n)) allowed.push(n);
      return allowed[int(0, allowed.length - 1)];
    },
    pick: (list) => list[int(0, list.length - 1)],
    shuffle(list) {
      const out = [...list];
      for (let i = out.length - 1; i > 0; i--) {
        const j = int(0, i);
        [out[i], out[j]] = [out[j], out[i]];
      }
      return out;
    },
  };
}
