/**
 * The moving map of a book part: which peoples and cultures lived where, and
 * when. Areas are rough circles around the core lands (never borders), dates
 * are the textbook approximations. Years: negative = before our era.
 */

export interface EraArea {
  lon: number;
  lat: number;
  /** Radius in degrees of longitude. */
  r: number;
  from?: number;
  to?: number;
}

export interface Era {
  id: string;
  name: string;
  from: number;
  to: number;
  color: string;
  areas: EraArea[];
  /** A movement drawn as the years pass: points in order, with the years it spans. */
  route?: { from: number; to: number; points: [number, number][] };
}

export interface EraEvent {
  year: number;
  label: string;
}

export interface PartChronicle {
  /** Slider knots: position 0..1 → year, so short eras still get room. */
  knots: [number, number][];
  eras: Era[];
  events: EraEvent[];
  /** Topic § → the eras it is about. */
  focus: Record<number, string[]>;
}

export const ANCIENT_CHRONICLE: PartChronicle = {
  knots: [
    [0, -3700],
    [0.18, -1800],
    [0.42, -800],
    [0.68, -200],
    [1, 500],
  ],
  eras: [
    { id: 'botai', name: 'Ботай', from: -3700, to: -3100, color: '#ff8a3d', areas: [{ lon: 67.6, lat: 53.2, r: 3 }] },
    { id: 'andronovo', name: 'Андронов мәдениеті', from: -1800, to: -1200, color: '#e0b800', areas: [{ lon: 66, lat: 51, r: 6 }, { lon: 75, lat: 48.5, r: 4.5 }] },
    { id: 'begazy', name: 'Беғазы-Дәндібай', from: -1200, to: -800, color: '#b89cff', areas: [{ lon: 74.5, lat: 47.5, r: 3.2 }] },
    {
      id: 'saka',
      name: 'Сақтар',
      from: -800,
      to: -200,
      color: '#ff7ac6',
      areas: [{ lon: 78, lat: 44, r: 3.4 }, { lon: 61, lat: 44.5, r: 3.4 }, { lon: 86.2, lat: 49.4, r: 2.6 }],
    },
    {
      id: 'huns',
      name: 'Ғұндар',
      from: -209,
      to: 460,
      color: '#ff5c6c',
      areas: [{ lon: 102, lat: 47, r: 6, to: 90 }, { lon: 72, lat: 47, r: 4, from: 150, to: 380 }, { lon: 47, lat: 47.5, r: 3.5, from: 360 }],
      route: { from: 48, to: 375, points: [[102, 47], [88, 47.5], [76, 46], [64, 47], [52, 47.5], [46, 47.5]] },
    },
    { id: 'wusun', name: 'Үйсіндер', from: -160, to: 500, color: '#5ee38f', areas: [{ lon: 78, lat: 43.6, r: 3 }] },
    { id: 'kangju', name: 'Қаңлылар', from: -300, to: 500, color: '#7cb7ff', areas: [{ lon: 67.8, lat: 42.6, r: 3 }] },
  ],
  events: [
    { year: -3500, label: 'Ботайда жылқы қолға үйретілді' },
    { year: -1800, label: 'Қола дәуірі: Андронов мәдениеті' },
    { year: -800, label: 'Сақ тайпалық одақтары' },
    { year: -530, label: 'Томирис парсы патшасы Кир II-ні жеңді' },
    { year: -400, label: 'Есік қорғаны, «Алтын адам»' },
    { year: -209, label: 'Мөде шаньюй билікке келді' },
    { year: 48, label: 'Ғұндар екіге бөлінді' },
    { year: 375, label: 'Ғұндар Еуропаға жетті' },
    { year: 434, label: 'Еділ (Аттила) билігі' },
  ],
  focus: { 1: ['botai'], 2: ['andronovo', 'begazy'], 3: ['saka'], 4: ['huns'], 5: ['wusun', 'kangju'] },
};

export function yearAt(knots: [number, number][], p: number) {
  for (let i = 1; i < knots.length; i++) {
    const [p0, y0] = knots[i - 1];
    const [p1, y1] = knots[i];
    if (p <= p1) return y0 + ((p - p0) / (p1 - p0)) * (y1 - y0);
  }
  return knots[knots.length - 1][1];
}

export function positionOf(knots: [number, number][], year: number) {
  for (let i = 1; i < knots.length; i++) {
    const [p0, y0] = knots[i - 1];
    const [p1, y1] = knots[i];
    if (year <= y1) return p0 + ((year - y0) / (y1 - y0)) * (p1 - p0);
  }
  return 1;
}

/** The moving year is rounded to tens so it does not flicker; event dates stay exact. */
export function formatYear(year: number, exact = false) {
  const y = (exact ? Math.abs(year) : Math.abs(Math.round(year / 10) * 10)) || 1;
  return year < 0 ? `б.з.б. ${y} ж.` : `б.з. ${y} ж.`;
}
