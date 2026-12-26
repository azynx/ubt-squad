// The twelve parent functions. Curves, points and asymptotes are computed, never drawn by hand.
import type { Tri } from '../../data/playbook';
import { num } from '../../math/kit';

export type FamilyId =
  | 'linear' | 'quadratic' | 'cubic' | 'exponential' | 'log' | 'reciprocal'
  | 'root' | 'absolute' | 'constant' | 'inverseSquare' | 'cuberoot' | 'sigmoid';

/** y = a · f(x − h) + k */
export interface Shape {
  a: number;
  h: number;
  k: number;
}

export interface Family {
  id: FamilyId;
  name: Tri;
  parent: string;
  f: (u: number) => number;
  /** Wraps the shifted x in this family's notation. */
  form: (x: string) => string;
  start: Shape;
  /** Where the stretch handle sits, measured from h. */
  grip: number;
  /** The point that names the family, measured from (h, k) before stretching. */
  key?: { u: number; label: Tri };
  vertical?: boolean;
  horizontal?: number[];
  /** Domain starts at h. */
  fromZero?: boolean;
  insight: Tri;
  onSat: boolean;
}

const VERTEX: Tri = ['Vertex', 'Вершина', 'Төбе'];
const INFLECTION: Tri = ['Inflection', 'Перегиб', 'Иілу нүктесі'];
const one = { a: 1, h: 0, k: 0 };
const base = (x: string) => (x === 'x' ? x : `(${x})`);

export const FAMILIES: Family[] = [
  { id: 'linear', name: ['Linear', 'Линейная', 'Сызықтық'], parent: 'f(x) = x', f: (u) => u, form: base, start: one, grip: 2, onSat: true,
    key: { u: 0, label: ['Passes here', 'Проходит здесь', 'Осы арқылы өтеді'] },
    insight: ['Slope is the same everywhere: one step right, a steps up.', 'Наклон везде один: шаг вправо, a шагов вверх.', 'Көлбеу бәрінде бірдей: бір қадам оңға, a қадам жоғары.'] },
  { id: 'quadratic', name: ['Quadratic', 'Квадратичная', 'Квадраттық'], parent: 'f(x) = x^{2}', f: (u) => u * u, form: (x) => `${base(x)}^{2}`, start: one, grip: 1, onSat: true,
    key: { u: 0, label: VERTEX },
    insight: ['The vertex is (h, k). The graph mirrors around x = h.', 'Вершина (h, k). График симметричен относительно x = h.', 'Төбесі (h, k). График x = h бойынша симметриялы.'] },
  { id: 'cubic', name: ['Cubic', 'Кубическая', 'Кубтық'], parent: 'f(x) = x^{3}', f: (u) => u ** 3, form: (x) => `${base(x)}^{3}`, start: one, grip: 1, onSat: true,
    key: { u: 0, label: INFLECTION },
    insight: ['Opposite ends: one side climbs forever, the other falls.', 'Концы смотрят в разные стороны.', 'Екі ұшы екі жаққа кетеді.'] },
  { id: 'exponential', name: ['Exponential', 'Показательная', 'Көрсеткіштік'], parent: 'f(x) = 2^{x}', f: (u) => 2 ** u, form: (x) => `2^{${x}}`, start: one, grip: 1, onSat: true,
    key: { u: 0, label: ['Start value', 'Старт', 'Бастапқы мән'] }, horizontal: [0],
    insight: ['Every step right multiplies by 2. It never touches y = k.', 'Каждый шаг умножает на 2. Линию y = k не касается.', 'Әр қадам 2-ге көбейтеді. y = k түзуіне тимейді.'] },
  { id: 'log', name: ['Logarithmic', 'Логарифмическая', 'Логарифмдік'], parent: 'f(x) = log₂(x)', f: (u) => (u > 0 ? Math.log2(u) : NaN), form: (x) => `log₂(${x})`, start: one, grip: 4, onSat: false,
    key: { u: 1, label: ['Crosses y = k', 'Пересекает y = k', 'y = k қиылысы'] }, vertical: true, fromZero: true,
    insight: ['The exponential flipped over y = x. The wall is x = h.', 'Отражение экспоненты. Стена: x = h.', 'Экспонентаның шағылысы. Қабырға: x = h.'] },
  { id: 'reciprocal', name: ['Reciprocal', 'Обратная', 'Кері'], parent: 'f(x) = 1/x', f: (u) => (u === 0 ? NaN : 1 / u), form: (x) => `\\f{1}{${x}}`, start: one, grip: 1, onSat: true,
    vertical: true, horizontal: [0],
    insight: ['Two asymptotes cross at (h, k). The graph avoids both.', 'Две асимптоты пересекаются в (h, k).', 'Екі асимптота (h, k) нүктесінде қиылысады.'] },
  { id: 'root', name: ['Square root', 'Квадратный корень', 'Квадрат түбір'], parent: 'f(x) = \\r{x}', f: (u) => (u >= 0 ? Math.sqrt(u) : NaN), form: (x) => `\\r{${x}}`, start: one, grip: 4, onSat: true,
    key: { u: 0, label: ['Starts here', 'Начало', 'Басы'] }, fromZero: true,
    insight: ['It exists only for x ≥ h.', 'Существует только при x ≥ h.', 'Тек x ≥ h болғанда бар.'] },
  { id: 'absolute', name: ['Absolute value', 'Модуль', 'Модуль'], parent: 'f(x) = |x|', f: Math.abs, form: (x) => `|${x}|`, start: one, grip: 2, onSat: true,
    key: { u: 0, label: VERTEX },
    insight: ['Two lines meet at (h, k), with slopes a and −a.', 'Две прямые в (h, k), наклоны a и −a.', 'Екі түзу (h, k)-де, көлбеуі a және −a.'] },
  { id: 'constant', name: ['Constant', 'Постоянная', 'Тұрақты'], parent: 'f(x) = 3', f: () => 1, form: () => '', start: { a: 3, h: 0, k: 0 }, grip: 2, onSat: true,
    key: { u: 0, label: ['Fixed value', 'Одно значение', 'Тұрақты мән'] },
    insight: ['The input does not matter. The slope is 0.', 'Вход не важен. Наклон 0.', 'x маңызды емес. Көлбеу 0.'] },
  { id: 'inverseSquare', name: ['Rational', 'Рациональная', 'Рационал'], parent: 'f(x) = 1/x^{2}', f: (u) => (u === 0 ? NaN : 1 / (u * u)), form: (x) => `\\f{1}{${base(x)}^{2}}`, start: one, grip: 1, onSat: true,
    vertical: true, horizontal: [0],
    insight: ['A square is positive, so with a > 0 both branches stay above y = k.', 'Квадрат положителен: при a > 0 обе ветви выше y = k.', 'Квадрат оң: a > 0 болса, екі тармақ y = k-дан жоғары.'] },
  { id: 'cuberoot', name: ['Cube root', 'Кубический корень', 'Куб түбір'], parent: 'f(x) = ∛x', f: Math.cbrt, form: (x) => (x === 'x' ? '∛x' : `∛(${x})`), start: one, grip: 1, onSat: false,
    key: { u: 0, label: INFLECTION },
    insight: ['Takes every real number. It flattens out but never stops rising.', 'Принимает любые x. Растёт медленно, но всегда.', 'Кез келген x болады. Баяу, бірақ үнемі өседі.'] },
  { id: 'sigmoid', name: ['Sigmoid', 'Сигмоида', 'Сигмоида'], parent: 'f(x) = \\f{1}{1 + e^{-x}}', f: (u) => 1 / (1 + Math.exp(-u)), form: (x) => `\\f{1}{1 + e^{-${base(x)}}}`, start: one, grip: 3, onSat: false,
    key: { u: 0, label: ['Halfway', 'Середина', 'Ортасы'] }, horizontal: [0, 1],
    insight: ['Squeezed between two lines. AI models use it as a switch.', 'Зажата между двумя линиями. В нейросетях это переключатель.', 'Екі түзу арасында. Нейрожеліде ауыстырғыш.'] },
];

export const FAMILY = Object.fromEntries(FAMILIES.map((family) => [family.id, family])) as Record<FamilyId, Family>;

export const valueAt = (family: Family, shape: Shape, x: number) => shape.a * family.f(x - shape.h) + shape.k;

const round = (value: number) => Math.round(value * 100) / 100;

export function equation(family: Family, shape: Shape): string {
  const a = round(shape.a);
  const h = round(shape.h);
  const k = round(shape.k);
  if (family.id === 'constant') return `y = ${num(round(a + k))}`;
  const shifted = h === 0 ? 'x' : h > 0 ? `x - ${num(h)}` : `x + ${num(-h)}`;
  const tail = k === 0 ? '' : k > 0 ? ` + ${num(k)}` : ` - ${num(-k)}`;
  if (a === 0) return `y = ${num(k)}`;
  const body = family.form(shifted);
  const times = /^\d/.test(body) ? ' · ' : '';
  const head = a === 1 ? '' : a === -1 ? '-' : `${num(a)}${times}`;
  return `y = ${head}${body}${tail}`;
}

/** The stretch that puts the grip handle at height y. */
export function stretchFor(family: Family, shape: Shape, y: number): number {
  const a = Math.round(((y - shape.k) / family.f(family.grip)) * 4) / 4;
  return Math.max(-6, Math.min(6, a));
}

/** The ghost graph counts as matched when the whole visible curve agrees. */
export function matches(family: Family, shape: Shape, goal: Shape): boolean {
  let compared = 0;
  for (let x = -5; x <= 5; x += 0.35) {
    const want = valueAt(family, goal, x);
    const got = valueAt(family, shape, x);
    if (Number.isFinite(want) !== Number.isFinite(got)) return false;
    if (!Number.isFinite(want) || Math.abs(want) > 7) continue;
    if (Math.abs(want - got) > 0.16) return false;
    compared++;
  }
  return compared > 0;
}
