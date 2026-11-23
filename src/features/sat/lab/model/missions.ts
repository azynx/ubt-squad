// Graph missions: bend a curve through every target and the hero travels along it.
// Each level lists one solution, which the tests fly.
import type { Tri } from '../../data/playbook';
import type { SkillId } from '../../types';
import { FAMILY, valueAt, type FamilyId, type Shape } from './functions';

export interface Mission {
  id: string;
  family: FamilyId;
  title: Tri;
  story: Tri;
  learned: Tri;
  skill: SkillId;
  start: Shape;
  solution: Shape;
  targets: Array<[number, number]>;
  /** Which targets look like what. */
  prop: 'star' | 'drone' | 'ring' | 'coin';
  /** The hero flies from here to there. */
  path: [number, number];
}

export const REACH = 0.3;

export const MISSIONS: Mission[] = [
  { id: 'zipline', family: 'linear', prop: 'coin', skill: 'linear2', path: [-5, 5],
    title: ['Zipline over the city', 'Зиплайн над городом', 'Қала үстіндегі зиплайн'],
    story: ['Three coins hang over the block. One straight cable takes them all.', 'Три монеты над кварталом. Один прямой трос соберёт все.', 'Квартал үстінде үш тиын. Бір түзу арқан бәрін жинайды.'],
    learned: ['Two points fix a line. The third checks your slope.', 'Две точки задают прямую, третья проверяет наклон.', 'Екі нүкте түзуді анықтайды, үшіншісі көлбеуді тексереді.'],
    start: { a: -1, h: 0, k: 0 }, solution: { a: 0.5, h: 0, k: 1 }, targets: [[-4, -1], [0, 1], [4, 3]] },
  { id: 'rooftop', family: 'quadratic', prop: 'ring', skill: 'nlfn', path: [-4, 4],
    title: ['Rooftop leap', 'Прыжок между крышами', 'Төбеден төбеге секіру'],
    story: ['The gap is wide. Jump in an arc through every ring.', 'Пропасть широкая. Пролети дугой через все кольца.', 'Арасы алыс. Барлық сақинадан доғамен өт.'],
    learned: ['A jump opens downward, so a < 0. The top is (h, k).', 'Прыжок смотрит вниз, значит a < 0. Верх это (h, k).', 'Секіру төмен қарайды, a < 0. Шыңы — (h, k).'],
    start: { a: 0.25, h: 0, k: 0 }, solution: { a: -0.25, h: 0, k: 4 }, targets: [[-3, 1.75], [0, 4], [3, 1.75]] },
  { id: 'ricochet', family: 'absolute', prop: 'drone', skill: 'nlfn', path: [-4, 5],
    title: ['Drone ricochet', 'Рикошет от дрона', 'Дроннан рикошет'],
    story: ['Dive, bounce once, come back up through the last drone.', 'Спикируй, отскочи и выйди через последний дрон.', 'Құла, бір рет серпіл, соңғы дрон арқылы көтеріл.'],
    learned: ['The bounce is the vertex. Both sides share one |slope|.', 'Отскок это вершина. Наклон по модулю один.', 'Серпілу — төбе. Екі жақтың көлбеуі модулі бірдей.'],
    start: { a: 1, h: 0, k: 1 }, solution: { a: 1, h: 1, k: -2 }, targets: [[-2, 1], [1, -2], [4, 1]] },
  { id: 'skate', family: 'root', prop: 'star', skill: 'nlfn', path: [-4, 5],
    title: ['Skate ramp', 'Скейт-рампа', 'Скейт рампасы'],
    story: ['Build a ramp that starts steep and flattens by the last star.', 'Построй рампу: крутой старт и плавный финиш.', 'Рампа сал: басы тік, соңы жатық.'],
    learned: ['A square root starts at (h, k) and needs 4× the run for 2× the rise.', 'Корень стартует в (h, k): вдвое выше значит вчетверо дальше.', 'Түбір (h, k)-ден басталады: екі есе биіктікке төрт есе қашықтық.'],
    start: { a: 1, h: 0, k: 0 }, solution: { a: 2, h: -4, k: -3 }, targets: [[-4, -3], [-3, -1], [0, 1], [5, 3]] },
  { id: 'viral', family: 'exponential', prop: 'star', skill: 'nlfn', path: [-5, 2.5],
    title: ['Go viral', 'Залети в реки', 'Вирусқа айнал'],
    story: ['Day after day the views double. Catch every milestone.', 'Просмотры удваиваются каждый день. Поймай все рубежи.', 'Қаралым күн сайын екі еселенеді. Барлық межені ұста.'],
    learned: ['Equal steps in x, equal multipliers in y: exponential.', 'Равные шаги по x, равные множители по y: экспонента.', 'x-тегі тең қадам, y-тегі тең көбейткіш: экспонента.'],
    start: { a: -1, h: 0, k: 0 }, solution: { a: 1, h: 0, k: 0 }, targets: [[-1, 0.5], [0, 1], [1, 2], [2, 4]] },
  { id: 'coaster', family: 'cubic', prop: 'ring', skill: 'nlfn', path: [-4, 4],
    title: ['Roller coaster', 'Американские горки', 'Америкалық төбешіктер'],
    story: ['Up, a flat breath in the middle, up again.', 'Вверх, вдох посередине и снова вверх.', 'Жоғары, ортада тыныс, қайта жоғары.'],
    learned: ['The flat spot of a cubic is its inflection point, (h, k).', 'Плоское место кубической это перегиб (h, k).', 'Кубтықтың жатық жері — иілу нүктесі (h, k).'],
    start: { a: 1, h: -1, k: 0 }, solution: { a: 0.25, h: 1, k: 1 }, targets: [[-1, -1], [1, 1], [3, 3]] },
  { id: 'portal', family: 'reciprocal', prop: 'drone', skill: 'equivalent', path: [-5, 5],
    title: ['Portal jump', 'Прыжок через портал', 'Портал арқылы секіру'],
    story: ['The portal is a gap in the graph. Hit targets on both sides of it.', 'Портал это разрыв графика. Возьми цели по обе стороны.', 'Портал — графиктің үзігі. Екі жағындағы нысанды ал.'],
    learned: ['x = h is never allowed: the bottom would be 0.', 'x = h запрещён: знаменатель был бы 0.', 'x = h болмайды: бөлім 0 болар еді.'],
    start: { a: 1, h: 0, k: 0 }, solution: { a: 2, h: -1, k: 1 }, targets: [[-3, 0], [-2, -1], [0, 3], [1, 2]] },
  { id: 'boss', family: 'quadratic', prop: 'star', skill: 'nlsystems', path: [-3, 5.5],
    title: ['Boss level', 'Босс-уровень', 'Босс деңгейі'],
    story: ['The vertex is hidden. Symmetry tells you where it is.', 'Вершина спрятана. Её выдаёт симметрия.', 'Төбе жасырын. Оны симметрия көрсетеді.'],
    learned: ['Equal heights mean h is halfway between them.', 'Равные высоты: h ровно посередине.', 'Биіктік тең болса, h дәл ортасында.'],
    start: { a: 1, h: 0, k: 0 }, solution: { a: 0.5, h: 2, k: -2 }, targets: [[-1, 2.5], [0, 0], [4, 0], [5, 2.5]] },
];

/** Which targets this curve collects. */
export const collected = (mission: Mission, shape: Shape): boolean[] =>
  mission.targets.map(([x, y]) => {
    const value = valueAt(FAMILY[mission.family], shape, x);
    return Number.isFinite(value) && Math.abs(value - y) <= REACH;
  });

export const starsFor = (tries: number) => (tries <= 1 ? 3 : tries <= 3 ? 2 : 1);
