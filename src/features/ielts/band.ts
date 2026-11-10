// Band arithmetic. Raw-score tables follow the conversion guides published by
// the IELTS partners; the real table shifts slightly between test versions, so
// every result built on them is shown to the learner as an estimate.

export type BandTable = ReadonlyArray<readonly [minRaw: number, band: number]>;

export const LISTENING_BANDS: BandTable = [
  [39, 9], [37, 8.5], [35, 8], [32, 7.5], [30, 7], [26, 6.5], [23, 6],
  [18, 5.5], [16, 5], [13, 4.5], [10, 4], [8, 3.5], [6, 3], [4, 2.5],
];

export const READING_ACADEMIC_BANDS: BandTable = [
  [39, 9], [37, 8.5], [35, 8], [33, 7.5], [30, 7], [27, 6.5], [23, 6],
  [19, 5.5], [15, 5], [13, 4.5], [10, 4], [8, 3.5], [6, 3], [4, 2.5],
];

export const READING_GENERAL_BANDS: BandTable = [
  [40, 9], [39, 8.5], [37, 8], [36, 7.5], [34, 7], [32, 6.5], [30, 6],
  [27, 5.5], [23, 5], [19, 4.5], [15, 4], [12, 3.5], [9, 3], [6, 2.5],
];

export function rawToBand(raw: number, table: BandTable): number {
  const score = Math.max(0, Math.min(40, Math.round(Number.isFinite(raw) ? raw : 0)));
  for (const [min, band] of table) if (score >= min) return band;
  return score >= 2 ? 2 : score;
}

/** Fewest correct answers (out of 40) that reach the band. */
export function minRawFor(band: number, table: BandTable): number {
  let min = 40;
  for (const [raw, b] of table) if (b >= band) min = Math.min(min, raw);
  return min;
}

/** A trainer set is shorter than 40 questions: scale it before converting. */
export function scoreToBand(correct: number, total: number, table: BandTable): number {
  if (total <= 0) return 0;
  return rawToBand((correct / total) * 40, table);
}

/** IELTS rounding: the mean goes to the nearest half band, .25 and .75 round up. */
export function overallBand(listening: number, reading: number, writing: number, speaking: number): number {
  const mean = (listening + reading + writing + speaking) / 4;
  return Math.floor(mean * 2 + 0.5) / 2;
}

export const BAND_STEPS = [4, 4.5, 5, 5.5, 6, 6.5, 7, 7.5, 8, 8.5, 9] as const;

// ---------------- CEFR ladder ----------------

export const CEFR_LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as const;
export type CefrLevel = (typeof CEFR_LEVELS)[number];

/** Published IELTS ↔ CEFR alignment: 4–5 is B1, 5.5–6.5 is B2, 7–8 is C1, 8.5+ is C2. */
export function cefrOfBand(band: number): CefrLevel {
  if (band >= 8.5) return 'C2';
  if (band >= 7) return 'C1';
  if (band >= 5.5) return 'B2';
  if (band >= 4) return 'B1';
  if (band >= 3) return 'A2';
  return 'A1';
}

export const cefrIndex = (level: CefrLevel) => CEFR_LEVELS.indexOf(level);

/** Band range a rung corresponds to, for labels on the ladder. */
export const CEFR_BANDS: Record<CefrLevel, string> = {
  A1: '1–2.5',
  A2: '3–3.5',
  B1: '4–5',
  B2: '5.5–6.5',
  C1: '7–8',
  C2: '8.5–9',
};

export const formatBand = (band: number) => (Number.isInteger(band) ? `${band}.0` : String(band));
