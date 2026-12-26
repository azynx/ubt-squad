// The cheat sheet, sorted by what the test hands you, what you must remember, and what is extra.
import type { Tri } from '../../data/playbook';

/** given: on the reference sheet. know: memorise it. beyond: not needed for the SAT. */
export type Need = 'given' | 'know' | 'beyond';

export interface Formula {
  name: Tri;
  tex: string;
  need: Need;
}

export interface FormulaGroup {
  id: string;
  title: Tri;
  color: string;
  items: Formula[];
}

const f = (need: Need, tex: string, en: string, ru: string, kk: string): Formula => ({ need, tex, name: [en, ru, kk] });

export const FORMULA_GROUPS: FormulaGroup[] = [
  { id: 'lines', title: ['Lines and systems', 'Прямые и системы', 'Түзулер мен жүйелер'], color: '#ffe08a', items: [
    f('know', 'm = \\f{y₂ - y₁}{x₂ - x₁}', 'Slope', 'Наклон', 'Көлбеу'),
    f('know', 'y = mx + b', 'Slope-intercept form', 'Через наклон и b', 'Көлбеу мен b арқылы'),
    f('know', 'y - y₁ = m(x - x₁)', 'Point-slope form', 'Через точку', 'Нүкте арқылы'),
    f('know', 'm₁ = m₂', 'Parallel lines', 'Параллельные', 'Параллель түзулер'),
    f('know', 'm₁ · m₂ = -1', 'Perpendicular lines', 'Перпендикулярные', 'Перпендикуляр түзулер'),
  ] },
  { id: 'quadratics', title: ['Quadratics', 'Квадратные', 'Квадраттық'], color: '#cdb9f2', items: [
    f('know', 'x = \\f{-b ± \\r{b^{2} - 4ac}}{2a}', 'Quadratic formula', 'Корни', 'Түбірлер'),
    f('know', 'D = b^{2} - 4ac', 'D > 0 two, D = 0 one, D < 0 no real solutions', 'D > 0 два, D = 0 один, D < 0 нет', 'D > 0 екі, D = 0 бір, D < 0 жоқ'),
    f('know', 'x = -\\f{b}{2a}', 'x of the vertex', 'x вершины', 'Төбенің x-і'),
    f('know', 'y = a(x - h)^{2} + k', 'Vertex form', 'Через вершину', 'Төбе арқылы'),
    f('know', 'x₁ + x₂ = -\\f{b}{a}', 'Sum of solutions', 'Сумма корней', 'Түбірлер қосындысы'),
    f('know', 'x₁ · x₂ = \\f{c}{a}', 'Product of solutions', 'Произведение корней', 'Түбірлер көбейтіндісі'),
  ] },
  { id: 'exponents', title: ['Exponents', 'Степени', 'Дәрежелер'], color: '#a9c9f0', items: [
    f('know', 'a^{m} · a^{n} = a^{m+n}', 'Multiply', 'Умножение', 'Көбейту'),
    f('know', '\\f{a^{m}}{a^{n}} = a^{m-n}', 'Divide', 'Деление', 'Бөлу'),
    f('know', '(a^{m})^{n} = a^{mn}', 'Power of a power', 'Степень степени', 'Дәреженің дәрежесі'),
    f('know', 'a^{0} = 1, a ≠ 0', 'Zero power', 'Нулевая степень', 'Нөлдік дәреже'),
    f('know', 'a^{-n} = \\f{1}{a^{n}}', 'Negative power', 'Отрицательная степень', 'Теріс дәреже'),
    f('know', 'y = a(1 + r)^{t}', 'Growth at rate r', 'Рост со скоростью r', 'r қарқынымен өсу'),
  ] },
  { id: 'percent', title: ['Percents and rates', 'Проценты и скорости', 'Пайыз бен жылдамдық'], color: '#f6b3c4', items: [
    f('know', 'p% = \\f{p}{100}', 'Percent to decimal', 'Процент в число', 'Пайыздан санға'),
    f('know', '\\f{new - old}{old} × 100%', 'Percent change', 'Изменение в %', 'Пайыздық өзгеріс'),
    f('know', '\\f{a}{b} = \\f{c}{d}  ⇒  ad = bc', 'Proportion', 'Пропорция', 'Пропорция'),
    f('know', 'rate = \\f{distance}{time}', 'Rate', 'Скорость', 'Жылдамдық'),
  ] },
  { id: 'inequalities', title: ['Inequalities', 'Неравенства', 'Теңсіздіктер'], color: '#f3c3a3', items: [
    f('know', '-ax > b  ⇒  x < -\\f{b}{a}', 'Dividing by a negative flips it (a > 0)', 'Деление на минус меняет знак (a > 0)', 'Теріске бөлсе, таңба ауысады (a > 0)'),
    f('know', '|x| < a  ⇒  -a < x < a', 'Absolute value', 'Модуль', 'Модуль'),
  ] },
  { id: 'geometry', title: ['Geometry', 'Геометрия', 'Геометрия'], color: '#a5d8e6', items: [
    f('given', 'A = \\f{1}{2}bh', 'Triangle', 'Треугольник', 'Үшбұрыш'),
    f('given', 'A = πr^{2},  C = 2πr', 'Circle', 'Круг', 'Шеңбер'),
    f('given', 'c^{2} = a^{2} + b^{2}', 'Pythagoras', 'Пифагор', 'Пифагор'),
    f('given', 'x : x\\r{3} : 2x', '30-60-90 triangle', 'Треугольник 30-60-90', '30-60-90 үшбұрышы'),
    f('given', 's : s : s\\r{2}', '45-45-90 triangle', 'Треугольник 45-45-90', '45-45-90 үшбұрышы'),
    f('know', '(x - h)^{2} + (y - k)^{2} = r^{2}', 'Circle equation', 'Уравнение окружности', 'Шеңбер теңдеуі'),
    f('know', 'arc = \\f{θ}{360} · 2πr', 'Arc length', 'Длина дуги', 'Доға ұзындығы'),
    f('know', 'A = \\f{1}{2}(b₁ + b₂)h', 'Trapezoid', 'Трапеция', 'Трапеция'),
    f('know', 'sin θ = cos(90° - θ)', 'Complementary angles', 'Дополнительные углы', 'Толықтауыш бұрыштар'),
  ] },
  { id: 'data', title: ['Data and probability', 'Данные и вероятность', 'Деректер мен ықтималдық'], color: '#b9e2c2', items: [
    f('know', 'mean = \\f{sum}{n}', 'Mean', 'Среднее', 'Орташа'),
    f('know', 'range = max - min', 'Range', 'Размах', 'Ауқым'),
    f('know', 'P(E) = \\f{wanted}{total}', 'Probability', 'Вероятность', 'Ықтималдық'),
    f('know', 'P(not E) = 1 - P(E)', 'Complement', 'Противоположное', 'Қарама-қарсы'),
    f('know', 'P(A given B) = \\f{A and B}{all B}', 'Conditional', 'Условная', 'Шартты'),
    f('beyond', 's = \\r{\\f{Σ(x - mean)^{2}}{n - 1}}', 'Standard deviation: only compare spreads', 'Станд. отклонение: только сравнивать', 'Станд. ауытқу: тек салыстыру'),
  ] },
  { id: 'points', title: ['Points', 'Точки', 'Нүктелер'], color: '#f2d08f', items: [
    f('know', 'd = \\r{(x₂ - x₁)^{2} + (y₂ - y₁)^{2}}', 'Distance', 'Расстояние', 'Қашықтық'),
    f('know', '(\\f{x₁ + x₂}{2}, \\f{y₁ + y₂}{2})', 'Midpoint', 'Середина', 'Орта нүкте'),
  ] },
  { id: 'series', title: ['Number tricks', 'Суммы чисел', 'Сандар қосындысы'], color: '#d7d3c8', items: [
    f('beyond', '1 + 2 + … + n = \\f{n(n+1)}{2}', 'First n integers', 'Первые n чисел', 'Алғашқы n сан'),
    f('beyond', '1^{2} + … + n^{2} = \\f{n(n+1)(2n+1)}{6}', 'Squares', 'Квадраты', 'Квадраттар'),
    f('beyond', '1^{3} + … + n^{3} = (\\f{n(n+1)}{2})^{2}', 'Cubes', 'Кубы', 'Кубтар'),
  ] },
];

export interface Identity {
  left: string;
  right: string;
  l: (a: number, b: number, c: number) => number;
  r: (a: number, b: number, c: number) => number;
  need: Need;
}

const id = (need: Need, left: string, right: string, l: Identity['l'], r: Identity['r']): Identity => ({ need, left, right, l, r });

// The tests check every one over a grid of values.
export const IDENTITIES: Identity[] = [
  id('know', '(a + b)^{2}', 'a^{2} + 2ab + b^{2}', (a, b) => (a + b) ** 2, (a, b) => a * a + 2 * a * b + b * b),
  id('know', '(a - b)^{2}', 'a^{2} - 2ab + b^{2}', (a, b) => (a - b) ** 2, (a, b) => a * a - 2 * a * b + b * b),
  id('know', 'a^{2} - b^{2}', '(a + b)(a - b)', (a, b) => a * a - b * b, (a, b) => (a + b) * (a - b)),
  id('know', 'a^{2} + b^{2}', '(a + b)^{2} - 2ab', (a, b) => a * a + b * b, (a, b) => (a + b) ** 2 - 2 * a * b),
  id('know', 'a^{2} + b^{2}', '(a - b)^{2} + 2ab', (a, b) => a * a + b * b, (a, b) => (a - b) ** 2 + 2 * a * b),
  id('beyond', '(a + b)^{2}', '(a - b)^{2} + 4ab', (a, b) => (a + b) ** 2, (a, b) => (a - b) ** 2 + 4 * a * b),
  id('beyond', '2(a^{2} + b^{2})', '(a + b)^{2} + (a - b)^{2}', (a, b) => 2 * (a * a + b * b), (a, b) => (a + b) ** 2 + (a - b) ** 2),
  id('beyond', 'ab', '(\\f{a+b}{2})^{2} - (\\f{a-b}{2})^{2}', (a, b) => a * b, (a, b) => ((a + b) / 2) ** 2 - ((a - b) / 2) ** 2),
  id('beyond', '(a + b)^{3}', 'a^{3} + 3a^{2}b + 3ab^{2} + b^{3}', (a, b) => (a + b) ** 3, (a, b) => a ** 3 + 3 * a * a * b + 3 * a * b * b + b ** 3),
  id('beyond', '(a - b)^{3}', 'a^{3} - b^{3} - 3ab(a - b)', (a, b) => (a - b) ** 3, (a, b) => a ** 3 - b ** 3 - 3 * a * b * (a - b)),
  id('beyond', 'a^{3} + b^{3}', '(a + b)(a^{2} - ab + b^{2})', (a, b) => a ** 3 + b ** 3, (a, b) => (a + b) * (a * a - a * b + b * b)),
  id('beyond', 'a^{3} - b^{3}', '(a - b)(a^{2} + ab + b^{2})', (a, b) => a ** 3 - b ** 3, (a, b) => (a - b) * (a * a + a * b + b * b)),
  id('beyond', '(a + b + c)^{2}', 'a^{2} + b^{2} + c^{2} + 2(ab + bc + ca)', (a, b, c) => (a + b + c) ** 2, (a, b, c) => a * a + b * b + c * c + 2 * (a * b + b * c + c * a)),
  id('beyond', '(a + b + c)^{3}', 'a^{3} + b^{3} + c^{3} + 3(a + b)(b + c)(c + a)', (a, b, c) => (a + b + c) ** 3, (a, b, c) => a ** 3 + b ** 3 + c ** 3 + 3 * (a + b) * (b + c) * (c + a)),
  id('beyond', '(a + b)(b + c)(c + a) + abc', '(a + b + c)(ab + bc + ca)', (a, b, c) => (a + b) * (b + c) * (c + a) + a * b * c, (a, b, c) => (a + b + c) * (a * b + b * c + c * a)),
  id('beyond', 'a^{2}(b - c) + b^{2}(c - a) + c^{2}(a - b)', '-(b - c)(c - a)(a - b)', (a, b, c) => a * a * (b - c) + b * b * (c - a) + c * c * (a - b), (a, b, c) => -(b - c) * (c - a) * (a - b)),
  id('beyond', 'a^{3} + b^{3} + c^{3} - 3abc', '(a + b + c)(a^{2} + b^{2} + c^{2} - ab - bc - ca)', (a, b, c) => a ** 3 + b ** 3 + c ** 3 - 3 * a * b * c, (a, b, c) => (a + b + c) * (a * a + b * b + c * c - a * b - b * c - c * a)),
  id('beyond', 'a^{3}(b - c) + b^{3}(c - a) + c^{3}(a - b)', '-(b - c)(c - a)(a - b)(a + b + c)', (a, b, c) => a ** 3 * (b - c) + b ** 3 * (c - a) + c ** 3 * (a - b), (a, b, c) => -(b - c) * (c - a) * (a - b) * (a + b + c)),
];
