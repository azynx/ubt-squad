// The nine worked vector examples. Every line is recomputed from the arrows on screen.
import type { Tri } from '../../data/playbook';
import { num } from '../../math/kit';
import { add, angleBetween, cross, dot, length, sub, times, type V3 } from './space';

export type VectorId = 'sum' | 'components' | 'magnitude' | 'unit' | 'position' | 'dot' | 'cross' | 'area' | 'torque';

export interface Arrow {
  id: string;
  from: V3;
  to: V3;
  tone: 'a' | 'b' | 'result' | 'aux';
  label: string;
}

export interface Worked {
  given: string[];
  /** Formulas, written one under the other. */
  lines: string[];
  answer: string;
  arrows: Arrow[];
  dashed: Array<[V3, V3]>;
  region?: V3[];
}

export interface VectorTopic {
  id: VectorId;
  name: Tri;
  color: string;
  a: V3;
  b: V3 | null;
  names: [string, string];
  idea: Tri;
  work: (a: V3, b: V3) => Worked;
}

const O: V3 = [0, 0, 0];
const n = (value: number) => num(Math.round(value * 100) / 100);
const p = (value: number) => (value < 0 ? `(${n(value)})` : n(value));
const triple = (v: V3) => `(${v.map(n).join(', ')})`;
const squares = (v: V3) => v.map((value) => `${p(value)}^{2}`).join(' + ');
const arrow = (id: string, to: V3, tone: Arrow['tone'], label: string, from: V3 = O): Arrow => ({ id, from, to, tone, label });

export const VECTOR_TOPICS: VectorTopic[] = [
  { id: 'sum', name: ['Addition', 'Сложение', 'Қосу'], color: '#2f63e0', a: [1, 2, 2], b: [2, -1, 1], names: ['A', 'B'],
    idea: ['Walk A, then walk B. A + B is the shortcut.', 'Пройди A, потом B. A + B это короткий путь.', 'A-мен, сосын B-мен жүр. A + B — төте жол.'],
    work: (a, b) => {
      const s = add(a, b);
      return {
        given: [`A = ${triple(a)}`, `B = ${triple(b)}`],
        lines: [`A + B = (${n(a[0])} + ${p(b[0])}, ${n(a[1])} + ${p(b[1])}, ${n(a[2])} + ${p(b[2])})`, `|A + B| = \\r{${squares(s)}}`],
        answer: `A + B = ${triple(s)},  |A + B| ≈ ${n(length(s))}`,
        arrows: [arrow('a', a, 'a', 'A'), arrow('b', b, 'b', 'B'), arrow('s', s, 'result', 'A + B')],
        dashed: [[a, s], [b, s]],
      };
    } },
  { id: 'components', name: ['Components', 'Разложение', 'Жіктеу'], color: '#1f9d63', a: [3, 0, 2], b: null, names: ['A', ''],
    idea: ['Any arrow is a walk along each axis.', 'Любая стрелка это шаги по осям.', 'Кез келген жебе — осьтер бойымен жүріс.'],
    work: (a) => {
      const flat = Math.hypot(a[0], a[1]);
      const angle = (Math.atan2(a[2], flat) * 180) / Math.PI;
      return {
        given: [`|A| ≈ ${n(length(a))}`, `θ ≈ ${n(angle)}°`],
        lines: ['horizontal = |A| cos θ', 'vertical = |A| sin θ'],
        answer: `horizontal ≈ ${n(flat)},  vertical = ${n(a[2])}`,
        arrows: [arrow('h', [a[0], a[1], 0], 'aux', 'cos'), arrow('v', [0, 0, a[2]], 'b', 'sin'), arrow('a', a, 'a', 'A')],
        dashed: [[[a[0], a[1], 0], a], [[0, 0, a[2]], a]],
      };
    } },
  { id: 'magnitude', name: ['Magnitude', 'Длина', 'Ұзындық'], color: '#7a4fc9', a: [2, 3, -1], b: null, names: ['A', ''],
    idea: ['Pythagoras, used twice.', 'Пифагор, применённый дважды.', 'Екі рет қолданылған Пифагор.'],
    work: (a) => ({
      given: [`A = ${triple(a)}`],
      lines: [`|A| = \\r{${squares(a)}}`, `|A| = \\r{${n(dot(a, a))}}`],
      answer: `|A| ≈ ${n(length(a))}`,
      arrows: [arrow('a', a, 'a', 'A')],
      dashed: [[O, [a[0], a[1], 0]], [[a[0], a[1], 0], a]],
    }) },
  { id: 'unit', name: ['Unit vector', 'Единичный', 'Бірлік вектор'], color: '#d97a21', a: [2, 1, 2], b: null, names: ['A', ''],
    idea: ['Same direction, length exactly 1.', 'То же направление, длина ровно 1.', 'Бағыты сол, ұзындығы дәл 1.'],
    work: (a) => {
      const size = length(a);
      const unit = times(a, size ? 1 / size : 0);
      return {
        given: [`A = ${triple(a)}`],
        lines: [`|A| = \\r{${squares(a)}} ≈ ${n(size)}`, 'u = \\f{A}{|A|}'],
        answer: size ? `u ≈ ${triple(unit)}` : '|A| = 0: no direction',
        arrows: [arrow('a', a, 'a', 'A'), arrow('u', unit, 'result', 'u')],
        dashed: [],
      };
    } },
  { id: 'position', name: ['Position', 'Радиус-вектор', 'Радиус-вектор'], color: '#16847f', a: [3, -1, 1], b: [-1, 2, 3], names: ['P', 'Q'],
    idea: ['From P to Q: the end minus the start.', 'Из P в Q: конец минус начало.', 'P-дан Q-ға: соңы минус басы.'],
    work: (a, b) => {
      const pq = sub(b, a);
      return {
        given: [`P = ${triple(a)}`, `Q = ${triple(b)}`],
        lines: ['PQ = Q - P', `PQ = (${n(b[0])} - ${p(a[0])}, ${n(b[1])} - ${p(a[1])}, ${n(b[2])} - ${p(a[2])})`],
        answer: `PQ = ${triple(pq)}`,
        arrows: [arrow('a', a, 'a', 'P'), arrow('b', b, 'b', 'Q'), arrow('pq', b, 'result', 'PQ', a)],
        dashed: [],
      };
    } },
  { id: 'dot', name: ['Dot product', 'Скалярное', 'Скаляр көбейтінді'], color: '#c8364a', a: [3, 1, 1], b: [1, 2, -1], names: ['A', 'B'],
    idea: ['Positive: same way. Zero: at 90°. Negative: against.', 'Плюс: в одну сторону. Ноль: 90°. Минус: навстречу.', 'Оң: бір бағыт. Нөл: 90°. Теріс: қарсы.'],
    work: (a, b) => {
      const angle = angleBetween(a, b);
      return {
        given: [`A = ${triple(a)}`, `B = ${triple(b)}`],
        lines: [`A · B = ${a.map((value, i) => `${p(value)}${p(b[i]).startsWith('(') ? '' : ' · '}${p(b[i])}`).join(' + ')}`, 'cos θ = \\f{A · B}{|A| |B|}'],
        answer: `A · B = ${n(dot(a, b))}${angle === null ? '' : `,  θ ≈ ${angle.toFixed(1)}°`}`,
        arrows: [arrow('a', a, 'a', 'A'), arrow('b', b, 'b', 'B')],
        dashed: [],
      };
    } },
  { id: 'cross', name: ['Cross product', 'Векторное', 'Векторлық көбейтінді'], color: '#c9681c', a: [2, 0, 1], b: [0, 1.5, 0.5], names: ['A', 'B'],
    idea: ['The result stands at 90° to both. Rotate and look.', 'Результат под 90° к обоим. Поверни и посмотри.', 'Нәтиже екеуіне де 90°. Айналдырып қара.'],
    work: (a, b) => {
      const c = cross(a, b);
      return {
        given: [`A = ${triple(a)}`, `B = ${triple(b)}`],
        lines: [
          `x: ${p(a[1])} · ${p(b[2])} - ${p(a[2])} · ${p(b[1])} = ${n(c[0])}`,
          `y: ${p(a[2])} · ${p(b[0])} - ${p(a[0])} · ${p(b[2])} = ${n(c[1])}`,
          `z: ${p(a[0])} · ${p(b[1])} - ${p(a[1])} · ${p(b[0])} = ${n(c[2])}`,
        ],
        answer: `A × B = ${triple(c)},  |A × B| ≈ ${n(length(c))}`,
        arrows: [arrow('a', a, 'a', 'A'), arrow('b', b, 'b', 'B'), arrow('c', c, 'result', 'A × B')],
        dashed: [],
      };
    } },
  { id: 'area', name: ['Parallelogram area', 'Площадь', 'Аудан'], color: '#2d6fb7', a: [3, 1, 0], b: [1, 2.5, 0], names: ['A', 'B'],
    idea: ['The length of A × B is the shaded area.', 'Длина A × B это закрашенная площадь.', '|A × B| — боялған аудан.'],
    work: (a, b) => {
      const c = cross(a, b);
      return {
        given: [`A = ${triple(a)}`, `B = ${triple(b)}`],
        lines: ['S = |A × B|', `A × B = ${triple(c)}`],
        answer: `S ≈ ${n(length(c))}`,
        arrows: [arrow('a', a, 'a', 'A'), arrow('b', b, 'b', 'B')],
        dashed: [],
        region: [O, a, add(a, b), b],
      };
    } },
  { id: 'torque', name: ['Torque', 'Момент силы', 'Күш моменті'], color: '#8a3fb0', a: [2, 0, 0], b: [0.5, 1.5, 1], names: ['r', 'F'],
    idea: ['A long wrench makes the same push turn harder.', 'Длинный ключ усиливает тот же толчок.', 'Ұзын кілт сол күшпен көбірек бұрайды.'],
    work: (a, b) => {
      const t = cross(a, b);
      return {
        given: [`r = ${triple(a)} m`, `F = ${triple(b)} N`],
        lines: ['τ = r × F'],
        answer: `τ = ${triple(t)} N·m`,
        arrows: [arrow('a', a, 'a', 'r'), arrow('b', add(a, b), 'b', 'F', a), arrow('t', t, 'result', 'τ')],
        dashed: [],
      };
    } },
];
