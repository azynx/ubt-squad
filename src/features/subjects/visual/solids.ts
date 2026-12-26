// Geometry for the rotatable 3D solids, as plain vertex/face lists (no 3D library).
export type Vec = [number, number, number];
export interface Mesh { verts: Vec[]; faces: number[][]; /** Edges to draw as lines (faces' outlines are drawn too). */ edges?: [number, number][]; smooth?: boolean }

import type { SolidShape } from '../../../data/subjects/types';
export type { SolidShape };

const ring = (n: number, r: number, y: number, phase = 0): Vec[] =>
  Array.from({ length: n }, (_, k) => {
    const a = phase + (k / n) * Math.PI * 2;
    return [r * Math.cos(a), y, r * Math.sin(a)] as Vec;
  });

/** Prism or cylinder: two rings joined by side faces. */
function prism(n: number, r: number, h: number, phase = 0, smooth = false): Mesh {
  const verts = [...ring(n, r, -h / 2, phase), ...ring(n, r, h / 2, phase)];
  const faces: number[][] = [Array.from({ length: n }, (_, k) => k).reverse(), Array.from({ length: n }, (_, k) => n + k)];
  for (let k = 0; k < n; k++) faces.push([k, (k + 1) % n, n + ((k + 1) % n), n + k]);
  return { verts, faces, smooth };
}

/** Pyramid or cone: a ring and an apex. */
function pyramid(n: number, r: number, h: number, phase = 0, smooth = false, top = 0): Mesh {
  if (top > 0) {
    const verts = [...ring(n, r, -h / 2, phase), ...ring(n, top, h / 2, phase)];
    const faces: number[][] = [Array.from({ length: n }, (_, k) => k).reverse(), Array.from({ length: n }, (_, k) => n + k)];
    for (let k = 0; k < n; k++) faces.push([k, (k + 1) % n, n + ((k + 1) % n), n + k]);
    return { verts, faces, smooth };
  }
  const verts: Vec[] = [...ring(n, r, -h / 2, phase), [0, h / 2, 0]];
  const faces: number[][] = [Array.from({ length: n }, (_, k) => k).reverse()];
  for (let k = 0; k < n; k++) faces.push([k, (k + 1) % n, n]);
  return { verts, faces, smooth };
}

function box(a: number, b: number, c: number): Mesh {
  const [x, y, z] = [a / 2, c / 2, b / 2];
  const verts: Vec[] = [[-x, -y, -z], [x, -y, -z], [x, -y, z], [-x, -y, z], [-x, y, -z], [x, y, -z], [x, y, z], [-x, y, z]];
  const faces = [[3, 2, 1, 0], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]];
  return { verts, faces };
}

function sphere(r: number): Mesh {
  const lat = 10, lon = 18;
  const verts: Vec[] = [];
  for (let i = 0; i <= lat; i++) {
    const t = (i / lat) * Math.PI;
    for (let j = 0; j < lon; j++) {
      const p = (j / lon) * Math.PI * 2;
      verts.push([r * Math.sin(t) * Math.cos(p), r * Math.cos(t), r * Math.sin(t) * Math.sin(p)]);
    }
  }
  const faces: number[][] = [];
  for (let i = 0; i < lat; i++) for (let j = 0; j < lon; j++) {
    const a = i * lon + j, b = i * lon + ((j + 1) % lon), c = (i + 1) * lon + ((j + 1) % lon), d = (i + 1) * lon + j;
    faces.push([a, b, c, d]);
  }
  return { verts, faces, smooth: true };
}

/** Builds a solid; dims are lesson numbers (a, b, c, r, h, r2), scaled to fit the view. */
export function buildSolid(shape: SolidShape, dims: Record<string, number> = {}): Mesh {
  const d = (k: string, v: number) => dims[k] ?? v;
  switch (shape) {
    case 'cube': { const a = d('a', 2); return box(a, a, a); }
    case 'cuboid': return box(d('a', 3), d('b', 2), d('c', 1.6));
    case 'prism3': return prism(3, d('r', 1.2), d('h', 2.2), -Math.PI / 2);
    case 'prism6': return prism(6, d('r', 1.2), d('h', 2));
    case 'pyramid4': return pyramid(4, d('r', 1.5), d('h', 2.2), Math.PI / 4);
    case 'pyramid3': return pyramid(3, d('r', 1.4), d('h', 2.2), -Math.PI / 2);
    case 'tetra': { const a = d('a', 2.4); return pyramid(3, a / Math.sqrt(3), a * Math.sqrt(2 / 3), -Math.PI / 2); }
    case 'cylinder': return prism(28, d('r', 1.1), d('h', 2.2), 0, true);
    case 'cone': return pyramid(28, d('r', 1.2), d('h', 2.3), 0, true);
    case 'frustum': return pyramid(28, d('r', 1.3), d('h', 1.8), 0, true, d('r2', 0.7));
    case 'sphere': return sphere(d('r', 1.4));
    default: return box(2, 2, 2);
  }
}

/** Rotation: yaw around Y, then pitch around X. The viewer looks from +z. */
export function rotate(v: Vec, yaw: number, pitch: number): Vec {
  const [x0, y0, z0] = v;
  const x1 = x0 * Math.cos(yaw) + z0 * Math.sin(yaw);
  const z1 = -x0 * Math.sin(yaw) + z0 * Math.cos(yaw);
  return [x1, y0 * Math.cos(pitch) - z1 * Math.sin(pitch), y0 * Math.sin(pitch) + z1 * Math.cos(pitch)];
}

/** Rotation and perspective projection to screen x, y plus depth z. */
export function project(v: Vec, yaw: number, pitch: number, scale: number, cx: number, cy: number): [number, number, number] {
  const [x1, y2, z2] = rotate(v, yaw, pitch);
  const persp = 6 / (6 - z2);
  return [cx + x1 * scale * persp, cy - y2 * scale * persp, z2];
}

/** Each face's outward normal in rotated space and whether it faces the viewer. */
export function faceInfo(m: Mesh, yaw: number, pitch: number): { visible: boolean; light: number; depth: number }[] {
  const rv = m.verts.map((p) => rotate(p, yaw, pitch));
  const c: Vec = [0, 0, 0];
  for (const p of rv) { c[0] += p[0] / rv.length; c[1] += p[1] / rv.length; c[2] += p[2] / rv.length; }
  const L: Vec = [-0.4, 0.6, 0.7];
  const ll = Math.hypot(...L);
  return m.faces.map((f) => {
    const [a, b, d] = [rv[f[0]], rv[f[1]], rv[f[2]]];
    const u: Vec = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const w: Vec = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
    let n: Vec = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
    const fc: Vec = [0, 0, 0];
    for (const i of f) { fc[0] += rv[i][0] / f.length; fc[1] += rv[i][1] / f.length; fc[2] += rv[i][2] / f.length; }
    if (n[0] * (fc[0] - c[0]) + n[1] * (fc[1] - c[1]) + n[2] * (fc[2] - c[2]) < 0) n = [-n[0], -n[1], -n[2]];
    const nl = Math.hypot(...n) || 1;
    const light = Math.max(0, (n[0] * L[0] + n[1] * L[1] + n[2] * L[2]) / (nl * ll));
    return { visible: n[2] > 1e-9, light, depth: fc[2] };
  });
}

/** Size of the mesh, used to fit any dims into the same box. */
export function radius(m: Mesh): number {
  return Math.max(0.001, ...m.verts.map(([x, y, z]) => Math.hypot(x, y, z)));
}
