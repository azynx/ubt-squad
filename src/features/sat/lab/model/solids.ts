// Ten solids as convex meshes. All ten share one renderer, and the tests check volume formulas against the meshes.
import type { Tri } from '../../data/playbook';
import { num } from '../../math/kit';
import { cross, dot, sub, times, add, length, type V3 } from './space';

export type SolidId =
  | 'cube' | 'cuboid' | 'cylinder' | 'sphere' | 'cone'
  | 'squarePyramid' | 'rectPyramid' | 'hemisphere' | 'prism' | 'frustum';

export interface Mesh {
  points: V3[];
  faces: number[][];
  /** Flat solids show their edges, hidden ones dashed. Round ones show rings. */
  flat: boolean;
  rings: V3[][];
  marks: Array<{ from: V3; to: V3; label: string }>;
}

export interface Dimension {
  key: string;
  label: Tri;
  initial: number;
}

type Values = Record<string, number>;

export interface Solid {
  id: SolidId;
  name: Tri;
  color: string;
  formula: string;
  dims: Dimension[];
  volume: (v: Values) => number;
  /** The formula with the numbers in it. */
  plug: (v: Values) => string;
  /** On the test's reference sheet. */
  given: boolean;
  idea: Tri;
  mesh: (v: Values) => Mesh;
}

const SEGMENTS = 40;
const BANDS = 16;

const circle = (radius: number, z: number): V3[] =>
  Array.from({ length: SEGMENTS }, (_, i) => [radius * Math.cos((i / SEGMENTS) * 2 * Math.PI), radius * Math.sin((i / SEGMENTS) * 2 * Math.PI), z]);

const mark = (from: V3, to: V3, label: string) => ({ from, to, label });

function box(l: number, w: number, h: number, labels: [string, string, string]): Mesh {
  const [x, y, z] = [l / 2, w / 2, h / 2];
  return {
    points: [[-x, -y, -z], [x, -y, -z], [x, y, -z], [-x, y, -z], [-x, -y, z], [x, -y, z], [x, y, z], [-x, y, z]],
    faces: [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]],
    flat: true,
    rings: [],
    marks: [mark([-x, -y, -z], [x, -y, -z], labels[0]), mark([x, -y, -z], [x, y, -z], labels[1]), mark([x, -y, -z], [x, -y, z], labels[2])],
  };
}

function pyramid(l: number, w: number, h: number, labels: string[]): Mesh {
  const [x, y, z] = [l / 2, w / 2, h / 2];
  return {
    points: [[-x, -y, -z], [x, -y, -z], [x, y, -z], [-x, y, -z], [0, 0, z]],
    faces: [[0, 1, 2, 3], [0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4]],
    flat: true,
    rings: [],
    marks: [mark([0, 0, -z], [0, 0, z], 'h'), mark([-x, -y, -z], [x, -y, -z], labels[0]), mark([x, -y, -z], [x, y, -z], labels[1])],
  };
}

/** A surface of revolution from a profile of [radius, z], bottom to top. */
function lathe(profile: Array<[number, number]>, rings: number[], marks: Mesh['marks']): Mesh {
  const points: V3[] = [];
  const rows = profile.map(([radius, z]) => {
    const start = points.length;
    if (radius < 1e-9) {
      points.push([0, 0, z]);
      return Array<number>(SEGMENTS).fill(start);
    }
    points.push(...circle(radius, z));
    return Array.from({ length: SEGMENTS }, (_, i) => start + i);
  });

  const faces: number[][] = [];
  for (let r = 0; r + 1 < rows.length; r++) {
    for (let i = 0; i < SEGMENTS; i++) {
      const j = (i + 1) % SEGMENTS;
      const face = [...new Set([rows[r][i], rows[r][j], rows[r + 1][j], rows[r + 1][i]])];
      if (face.length >= 3) faces.push(face);
    }
  }
  if (profile[0][0] > 1e-9) faces.push(rows[0]);
  if (profile[profile.length - 1][0] > 1e-9) faces.push(rows[rows.length - 1]);

  return { points, faces, flat: false, marks, rings: rings.map((r) => circle(profile[r][0], profile[r][1])) };
}

const R: Dimension = { key: 'r', label: ['Radius', 'Радиус', 'Радиус'], initial: 2 };
const H: Dimension = { key: 'h', label: ['Height', 'Высота', 'Биіктік'], initial: 4 };
const L: Dimension = { key: 'l', label: ['Length', 'Длина', 'Ұзындық'], initial: 4 };
const W: Dimension = { key: 'w', label: ['Width', 'Ширина', 'Ені'], initial: 3 };
const A: Dimension = { key: 'a', label: ['Side', 'Сторона', 'Қабырға'], initial: 3 };

export const SOLIDS: Solid[] = [
  { id: 'cube', name: ['Cube', 'Куб', 'Куб'], color: '#5b8def', formula: 'V = a^{3}', given: false, dims: [A],
    volume: ({ a }) => a ** 3, plug: ({ a }) => `${num(a)}^{3}`,
    idea: ['A square of area a², stacked a high.', 'Квадрат a², повторённый на высоту a.', 'a² шаршысы a биіктікке жиналған.'],
    mesh: ({ a }) => box(a, a, a, ['a', 'a', 'a']) },
  { id: 'cuboid', name: ['Rectangular prism', 'Параллелепипед', 'Параллелепипед'], color: '#68b36b', formula: 'V = lwh', given: true, dims: [L, W, H],
    volume: ({ l, w, h }) => l * w * h, plug: ({ l, w, h }) => `(${num(l)})(${num(w)})(${num(h)})`,
    idea: ['Base area times height.', 'Площадь основания на высоту.', 'Табан ауданы көбейту биіктік.'],
    mesh: ({ l, w, h }) => box(l, w, h, ['l', 'w', 'h']) },
  { id: 'cylinder', name: ['Cylinder', 'Цилиндр', 'Цилиндр'], color: '#9a6fd6', formula: 'V = πr^{2}h', given: true, dims: [R, H],
    volume: ({ r, h }) => Math.PI * r * r * h, plug: ({ r, h }) => `π(${num(r)})^{2}(${num(h)})`,
    idea: ['A stack of circles: πr² times height.', 'Стопка кругов: πr² на высоту.', 'Дөңгелектер бумасы: πr² көбейту биіктік.'],
    mesh: ({ r, h }) => lathe([[r, -h / 2], [r, h / 2]], [0, 1], [mark([0, 0, h / 2], [r, 0, h / 2], 'r'), mark([r, 0, -h / 2], [r, 0, h / 2], 'h')]) },
  { id: 'sphere', name: ['Sphere', 'Шар', 'Шар'], color: '#f0903c', formula: 'V = \\f{4}{3}πr^{3}', given: true, dims: [R],
    volume: ({ r }) => (4 / 3) * Math.PI * r ** 3, plug: ({ r }) => `\\f{4}{3}π(${num(r)})^{3}`,
    idea: ['Exactly two thirds of the cylinder around it.', 'Ровно две трети описанного цилиндра.', 'Сырттай сызылған цилиндрдің дәл 2/3 бөлігі.'],
    mesh: ({ r }) => lathe(
      Array.from({ length: BANDS + 1 }, (_, i) => {
        const a = -Math.PI / 2 + (i / BANDS) * Math.PI;
        return [i % BANDS ? r * Math.cos(a) : 0, r * Math.sin(a)] as [number, number];
      }),
      [BANDS / 2], [mark([0, 0, 0], [r, 0, 0], 'r')]) },
  { id: 'cone', name: ['Cone', 'Конус', 'Конус'], color: '#3fb5a8', formula: 'V = \\f{1}{3}πr^{2}h', given: true, dims: [R, H],
    volume: ({ r, h }) => (Math.PI * r * r * h) / 3, plug: ({ r, h }) => `\\f{1}{3}π(${num(r)})^{2}(${num(h)})`,
    idea: ['Three cones fill one cylinder.', 'Три конуса заполняют один цилиндр.', 'Үш конус бір цилиндрді толтырады.'],
    mesh: ({ r, h }) => lathe([[r, -h / 2], [0, h / 2]], [0], [mark([0, 0, -h / 2], [r, 0, -h / 2], 'r'), mark([0, 0, -h / 2], [0, 0, h / 2], 'h')]) },
  { id: 'squarePyramid', name: ['Square pyramid', 'Квадратная пирамида', 'Шаршы пирамида'], color: '#e0639c', formula: 'V = \\f{1}{3}a^{2}h', given: false, dims: [A, H],
    volume: ({ a, h }) => (a * a * h) / 3, plug: ({ a, h }) => `\\f{1}{3}(${num(a)})^{2}(${num(h)})`,
    idea: ['A third of the prism with the same base.', 'Треть призмы с тем же основанием.', 'Табаны бірдей призманың үштен бірі.'],
    mesh: ({ a, h }) => pyramid(a, a, h, ['a', 'a']) },
  { id: 'rectPyramid', name: ['Rectangular pyramid', 'Прямоугольная пирамида', 'Тікбұрышты пирамида'], color: '#8bbf4d', formula: 'V = \\f{1}{3}lwh', given: true, dims: [L, W, H],
    volume: ({ l, w, h }) => (l * w * h) / 3, plug: ({ l, w, h }) => `\\f{1}{3}(${num(l)})(${num(w)})(${num(h)})`,
    idea: ['Height is straight up, not along the slanted face.', 'Высота вертикальна, не по наклонной грани.', 'Биіктік тік, көлбеу жақ бойымен емес.'],
    mesh: ({ l, w, h }) => pyramid(l, w, h, ['l', 'w']) },
  { id: 'hemisphere', name: ['Hemisphere', 'Полушар', 'Жарты шар'], color: '#4aa3df', formula: 'V = \\f{2}{3}πr^{3}', given: false, dims: [{ ...R, initial: 3 }],
    volume: ({ r }) => (2 / 3) * Math.PI * r ** 3, plug: ({ r }) => `\\f{2}{3}π(${num(r)})^{3}`,
    idea: ['Half a sphere. Halve the formula, not the radius.', 'Половина шара: дели формулу, а не радиус.', 'Шардың жартысы: радиусты емес, формуланы бөл.'],
    mesh: ({ r }) => lathe(
      Array.from({ length: BANDS / 2 + 1 }, (_, i) => {
        const a = -Math.PI / 2 + (i / (BANDS / 2)) * (Math.PI / 2);
        return [i ? r * Math.cos(a) : 0, r * Math.sin(a) + r / 2] as [number, number];
      }),
      [BANDS / 2], [mark([0, 0, r / 2], [r, 0, r / 2], 'r')]) },
  { id: 'prism', name: ['Triangular prism', 'Треугольная призма', 'Үшбұрышты призма'], color: '#e8736c', formula: 'V = \\f{1}{2}bhl', given: false,
    dims: [{ key: 'b', label: ['Triangle base', 'Основание треугольника', 'Үшбұрыш табаны'], initial: 3 }, { ...H, initial: 3 }, { ...L, initial: 5 }],
    volume: ({ b, h, l }) => (b * h * l) / 2, plug: ({ b, h, l }) => `\\f{1}{2}(${num(b)})(${num(h)})(${num(l)})`,
    idea: ['Triangle area, pulled along the length.', 'Площадь треугольника, протянутая по длине.', 'Үшбұрыш ауданы ұзындық бойымен созылған.'],
    mesh: ({ b, h, l }) => {
      const [x, y, z] = [b / 2, l / 2, h / 2];
      return {
        points: [[-x, -y, -z], [x, -y, -z], [0, -y, z], [-x, y, -z], [x, y, -z], [0, y, z]],
        faces: [[0, 1, 2], [3, 4, 5], [0, 1, 4, 3], [1, 2, 5, 4], [2, 0, 3, 5]],
        flat: true,
        rings: [],
        marks: [mark([-x, -y, -z], [x, -y, -z], 'b'), mark([0, -y, -z], [0, -y, z], 'h'), mark([x, -y, -z], [x, y, -z], 'l')],
      };
    } },
  { id: 'frustum', name: ['Frustum of a cone', 'Усечённый конус', 'Қиық конус'], color: '#c99649', formula: 'V = \\f{1}{3}πh(R^{2} + Rr + r^{2})', given: false,
    dims: [{ key: 'R', label: ['Bottom radius', 'Нижний радиус', 'Төменгі радиус'], initial: 3 }, { key: 'r', label: ['Top radius', 'Верхний радиус', 'Жоғарғы радиус'], initial: 1.5 }, H],
    volume: (v) => (Math.PI * v.h * (v.R * v.R + v.R * v.r + v.r * v.r)) / 3,
    plug: (v) => `\\f{1}{3}π(${num(v.h)})(${num(v.R * v.R)} + ${num(v.R * v.r)} + ${num(v.r * v.r)})`,
    idea: ['A cone with its tip cut off: big cone minus small cone.', 'Конус без верхушки: большой минус малый.', 'Ұшы кесілген конус: үлкені минус кішісі.'],
    mesh: (v) => lathe([[v.R, -v.h / 2], [v.r, v.h / 2]], [0, 1],
      [mark([0, 0, -v.h / 2], [v.R, 0, -v.h / 2], 'R'), mark([0, 0, v.h / 2], [v.r, 0, v.h / 2], 'r'), mark([0, 0, -v.h / 2], [0, 0, v.h / 2], 'h')]) },
];

const middleOf = (points: V3[]): V3 => times(points.reduce<V3>(add, [0, 0, 0]), 1 / points.length);

export function centreOf(mesh: Mesh): V3 {
  return middleOf(mesh.points);
}

/** The outward normal of a face of a convex mesh. */
export function outward(mesh: Mesh, face: number[], centre: V3): V3 {
  const p = face.map((i) => mesh.points[i]);
  // Newell's method copes with the repeated and near-collinear corners of a lathe.
  let normal: V3 = [0, 0, 0];
  for (let i = 0; i < p.length; i++) normal = add(normal, cross(p[i], p[(i + 1) % p.length]));
  const size = length(normal) || 1;
  const unit = times(normal, 1 / size);
  return dot(unit, sub(middleOf(p), centre)) < 0 ? times(unit, -1) : unit;
}

export function meshVolume(mesh: Mesh): number {
  const centre = centreOf(mesh);
  let total = 0;
  for (const face of mesh.faces) {
    const p = face.map((i) => sub(mesh.points[i], centre));
    for (let i = 1; i + 1 < p.length; i++) total += Math.abs(dot(p[0], cross(p[i], p[i + 1]))) / 6;
  }
  return total;
}
