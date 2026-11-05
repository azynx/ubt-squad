/**
 * Fact base for the Kazakhstan history trainers. Every question in the drill bank is
 * generated from these rows, so one checked fact feeds both directions of a question
 * (date → event and event → date) and the chronology trainer.
 */

/** [time label, event]. The label is parsed into a year range; see parseTimeLabel. */
export type DrillEvent = readonly [label: string, event: string];
/** [name, description, kind]: p = person, m = monument or place, b = written work or document. */
export type DrillEntity = readonly [name: string, fact: string, kind?: 'p' | 'm' | 'b'];
/** [term, meaning]. */
export type DrillTerm = readonly [term: string, meaning: string];

export interface TopicFacts {
  events: readonly DrillEvent[];
  entities: readonly DrillEntity[];
  terms: readonly DrillTerm[];
}

/** One lazily loaded chunk: facts for several topics of one period. */
export type FactChunk = Record<string, TopicFacts>;

const ROMAN: Record<string, number> = { I: 1, V: 5, X: 10, L: 50 };
const roman = (s: string) => {
  let total = 0;
  for (let i = 0; i < s.length; i++) {
    const v = ROMAN[s[i]], next = ROMAN[s[i + 1]] || 0;
    total += v < next ? -v : v;
  }
  return total;
};

/**
 * "1465 ж." → [1465, 1465]; "1723–1727 жж." → [1723, 1727]; "б.з.б. 530 ж." → [-530, -530];
 * "XV ғ." → [1401, 1500]; "б.з.б. VII–III ғғ." → [-700, -201]; "б.з.б. II мыңжылдық" → [-2000, -1001].
 * Returns null for a label it cannot read, which the checker reports.
 */
export function parseTimeLabel(label: string): [number, number] | null {
  const bce = /^б\.з\.б\.\s*/.test(label);
  const body = label.replace(/^б\.з\.б\.\s*/, '').trim();
  const sign = (n: number) => (bce ? -n : n);
  const order = (a: number, b: number): [number, number] => (a <= b ? [a, b] : [b, a]);
  // A day and month may follow the year: "1991 ж. 16 желтоқсан", "1917 ж. ақпан".
  let m = body.match(/^(\d{1,4})(?:[–-](\d{1,4}))?\s*жж?\.(?:\s+(?:\d{1,2}\s+)?(?:қаңтар|ақпан|наурыз|сәуір|мамыр|маусым|шілде|тамыз|қыркүйек|қазан|қараша|желтоқсан))?$/);
  if (m) {
    const a = sign(Number(m[1])), b = sign(Number(m[2] ?? m[1]));
    return order(a, b);
  }
  m = body.match(/^([IVXL]+)(?:[–-]([IVXL]+))?\s*ғғ?\.(?:\s*(басы|ортасы|соңы))?$/);
  if (m) {
    const c1 = roman(m[1]), c2 = roman(m[2] ?? m[1]);
    const span = (c: number): [number, number] => (bce ? [-c * 100, -(c - 1) * 100 - 1] : [(c - 1) * 100 + 1, c * 100]);
    const a = span(c1)[0], b = span(c2)[1];
    const part = m[3];
    if (part && c1 === c2) {
      const [lo, hi] = span(c1);
      if (part === 'басы') return [lo, lo + 32];
      if (part === 'ортасы') return [lo + 33, lo + 66];
      return [lo + 67, hi];
    }
    return order(a, b);
  }
  m = body.match(/^([IVXL]+)(?:[–-]([IVXL]+))?\s*мыңжылдық$/);
  if (m) {
    const k1 = roman(m[1]), k2 = roman(m[2] ?? m[1]);
    const span = (k: number): [number, number] => (bce ? [-k * 1000, -(k - 1) * 1000 - 1] : [(k - 1) * 1000 + 1, k * 1000]);
    return order(span(k1)[0], span(k2)[1]);
  }
  return null;
}

export const overlaps = (a: [number, number], b: [number, number]) => a[0] <= b[1] && b[0] <= a[1];
