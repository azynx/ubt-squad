// Ball-and-stick models of the molecules met in the school chemistry course.
// Coordinates are in ångström-like units with real bond angles (rounded), enough for teaching.
import type { MoleculeName } from '../../../data/subjects/types';
import type { Vec } from './solids';

export interface Atom { el: string; p: Vec }
export interface Molecule { title: string; atoms: Atom[]; bonds: [number, number, 1 | 2 | 3][] }

export const ATOM_STYLE: Record<string, { color: string; r: number }> = {
  H: { color: '#ffffff', r: 0.32 },
  C: { color: '#3a3a3a', r: 0.5 },
  N: { color: '#4d7cff', r: 0.48 },
  O: { color: '#ff4b4b', r: 0.48 },
  Cl: { color: '#4fd16b', r: 0.6 },
  Na: { color: '#a86bff', r: 0.62 },
  S: { color: '#ffd23f', r: 0.6 },
  F: { color: '#9be564', r: 0.42 },
};

const tetra = (c: Vec, d: number): Vec[] => {
  const k = d / Math.sqrt(3);
  return [[k, k, k], [-k, -k, k], [-k, k, -k], [k, -k, -k]].map(([x, y, z]) => [c[0] + x, c[1] + y, c[2] + z] as Vec);
};

const M = (title: string, atoms: [string, number, number, number][], bonds: [number, number, 1 | 2 | 3][]): Molecule =>
  ({ title, atoms: atoms.map(([el, x, y, z]) => ({ el, p: [x, y, z] })), bonds });

function methane(): Molecule {
  const h = tetra([0, 0, 0], 1.09);
  return { title: 'CH₄ — метан', atoms: [{ el: 'C', p: [0, 0, 0] }, ...h.map((p) => ({ el: 'H', p }))], bonds: [[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1]] };
}

function ethane(): Molecule {
  const c1: Vec = [-0.77, 0, 0], c2: Vec = [0.77, 0, 0];
  const hs = (c: Vec, s: number): Vec[] => [0, 1, 2].map((k) => {
    const a = (k * 2 * Math.PI) / 3 + (s > 0 ? Math.PI / 3 : 0);
    return [c[0] + s * 0.36, c[1] + 1.03 * Math.cos(a), c[2] + 1.03 * Math.sin(a)] as Vec;
  });
  const h1 = hs(c1, -1), h2 = hs(c2, 1);
  return {
    title: 'C₂H₆ — этан',
    atoms: [{ el: 'C', p: c1 }, { el: 'C', p: c2 }, ...h1.map((p) => ({ el: 'H', p })), ...h2.map((p) => ({ el: 'H', p }))],
    bonds: [[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1], [1, 5, 1], [1, 6, 1], [1, 7, 1]],
  };
}

function benzene(): Molecule {
  const atoms: Atom[] = [];
  for (let k = 0; k < 6; k++) atoms.push({ el: 'C', p: [1.4 * Math.cos((k * Math.PI) / 3), 1.4 * Math.sin((k * Math.PI) / 3), 0] });
  for (let k = 0; k < 6; k++) atoms.push({ el: 'H', p: [2.48 * Math.cos((k * Math.PI) / 3), 2.48 * Math.sin((k * Math.PI) / 3), 0] });
  const bonds: [number, number, 1 | 2 | 3][] = [];
  for (let k = 0; k < 6; k++) { bonds.push([k, (k + 1) % 6, k % 2 === 0 ? 2 : 1]); bonds.push([k, k + 6, 1]); }
  return { title: 'C₆H₆ — бензол', atoms, bonds };
}

function nacl(): Molecule {
  const atoms: Atom[] = [];
  const idx = new Map<string, number>();
  for (let x = 0; x < 3; x++) for (let y = 0; y < 3; y++) for (let z = 0; z < 3; z++) {
    idx.set(`${x},${y},${z}`, atoms.length);
    atoms.push({ el: (x + y + z) % 2 === 0 ? 'Na' : 'Cl', p: [(x - 1) * 1.4, (y - 1) * 1.4, (z - 1) * 1.4] });
  }
  const bonds: [number, number, 1 | 2 | 3][] = [];
  for (const [key, i] of idx) {
    const [x, y, z] = key.split(',').map(Number);
    for (const [dx, dy, dz] of [[1, 0, 0], [0, 1, 0], [0, 0, 1]]) {
      const j = idx.get(`${x + dx},${y + dy},${z + dz}`);
      if (j !== undefined) bonds.push([i, j, 1]);
    }
  }
  return { title: 'NaCl — кристалдық тор', atoms, bonds };
}

const deg = (a: number) => (a * Math.PI) / 180;

export const MOLECULES = {
  H2: M('H₂ — сутек', [['H', -0.37, 0, 0], ['H', 0.37, 0, 0]], [[0, 1, 1]]),
  O2: M('O₂ — оттек', [['O', -0.6, 0, 0], ['O', 0.6, 0, 0]], [[0, 1, 2]]),
  N2: M('N₂ — азот', [['N', -0.55, 0, 0], ['N', 0.55, 0, 0]], [[0, 1, 3]]),
  HCl: M('HCl — хлорсутек', [['H', -0.64, 0, 0], ['Cl', 0.64, 0, 0]], [[0, 1, 1]]),
  H2O: M('H₂O — су (104,5°)', [['O', 0, 0, 0], ['H', 0.96 * Math.sin(deg(52.25)), -0.96 * Math.cos(deg(52.25)), 0], ['H', -0.96 * Math.sin(deg(52.25)), -0.96 * Math.cos(deg(52.25)), 0]], [[0, 1, 1], [0, 2, 1]]),
  CO2: M('CO₂ — көмірқышқыл газы (сызықты)', [['C', 0, 0, 0], ['O', 1.16, 0, 0], ['O', -1.16, 0, 0]], [[0, 1, 2], [0, 2, 2]]),
  NH3: M('NH₃ — аммиак (пирамида)', [['N', 0, 0.38, 0], ['H', 0.94, 0, 0], ['H', -0.47, 0, 0.81], ['H', -0.47, 0, -0.81]], [[0, 1, 1], [0, 2, 1], [0, 3, 1]]),
  CH4: methane(),
  C2H6: ethane(),
  C2H4: M('C₂H₄ — этилен', [['C', -0.67, 0, 0], ['C', 0.67, 0, 0], ['H', -1.23, 0.92, 0], ['H', -1.23, -0.92, 0], ['H', 1.23, 0.92, 0], ['H', 1.23, -0.92, 0]], [[0, 1, 2], [0, 2, 1], [0, 3, 1], [1, 4, 1], [1, 5, 1]]),
  C2H2: M('C₂H₂ — ацетилен', [['C', -0.6, 0, 0], ['C', 0.6, 0, 0], ['H', -1.66, 0, 0], ['H', 1.66, 0, 0]], [[0, 1, 3], [0, 2, 1], [1, 3, 1]]),
  C6H6: benzene(),
  NaCl: nacl(),
} satisfies Record<MoleculeName, Molecule>;
