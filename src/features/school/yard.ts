import { FACADE, PARK_Y, PIX, WORLD, type Rect } from './map';
import { hardEdges } from './sprites';

/**
 * Outside the school: the front facade with its entrance, the yard with a sports court,
 * flower beds, benches, lamps, a drinks machine, a notice board and the gate.
 * Trees are separate props so students can walk behind their crowns.
 */

const GOLD = '#c9a24a';
const GOLD_LIGHT = '#e8c97a';
const TOP = FACADE.y + FACADE.h; // where the yard begins
const FENCE_Y = PARK_Y - 50;
const GATE = { x: 1290, w: 140 };

const BEDS: [number, number][] = [[40, 1050], [1160, 1240], [1480, 1560], [1650, 2360]];
const BENCHES: Rect[] = [{ x: 1800, y: 1740, w: 100, h: 30 }, { x: 2040, y: 1740, w: 100, h: 30 }, { x: 440, y: 2010, w: 100, h: 26 }];
const LAMPS = [[1270, 1760], [1450, 1760], [1270, 1900], [1450, 1900]];
const VENDING: Rect = { x: 1572, y: 1650, w: 56, h: 50 };
const NOTICE: Rect = { x: 1070, y: 1650, w: 80, h: 50 };
export const TREES: [number, number][] = [[880, 1780], [930, 1990], [1700, 1990], [1990, 1960], [2260, 1790], [2290, 2000], [60, 1700], [790, 1690]];

export const YARD_SOLIDS: Rect[] = [
  ...BEDS.map(([a, b]) => ({ x: a, y: TOP, w: b - a, h: 30 })),
  ...BENCHES, VENDING, NOTICE,
  ...LAMPS.map(([x, y]) => ({ x: x - 5, y: y - 5, w: 10, h: 10 })),
  ...TREES.map(([x, y]) => ({ x: x - 10, y: y - 10, w: 20, h: 12 })),
  { x: 0, y: FENCE_Y, w: GATE.x, h: 20 }, { x: GATE.x + GATE.w, y: FENCE_Y, w: WORLD.w - GATE.x - GATE.w, h: 20 },
];

function rng(seed: number) {
  return () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
}

function facade(c: CanvasRenderingContext2D) {
  const y0 = FACADE.y, h = FACADE.h, { doorX, doorW } = FACADE;
  // Roof edge and cornice.
  c.fillStyle = '#2a2f45'; c.fillRect(0, y0, WORLD.w, 16);
  c.fillStyle = GOLD; c.fillRect(0, y0 + 14, WORLD.w, 3);
  // Stone face with courses.
  c.fillStyle = '#e6d6b8'; c.fillRect(0, y0 + 17, WORLD.w, h - 47);
  c.fillStyle = 'rgba(120,100,70,0.18)';
  for (let y = y0 + 32; y < y0 + h - 30; y += 16) c.fillRect(0, y, WORLD.w, 2);
  c.fillStyle = '#8c7f70'; c.fillRect(0, y0 + h - 30, WORLD.w, 30);
  c.fillStyle = '#7a6e60'; for (let x = 0; x < WORLD.w; x += 40) c.fillRect(x, y0 + h - 30, 2, 30);
  // Pilasters and windows between them.
  for (let x = 60; x < WORLD.w - 60; x += 200) {
    if (x > doorX - 120 && x < doorX + doorW + 60) continue;
    c.fillStyle = '#f4ead6'; c.fillRect(x, y0 + 17, 18, h - 47); c.fillStyle = '#d8c7a6'; c.fillRect(x + 14, y0 + 17, 4, h - 47);
    c.fillStyle = '#f4ead6'; c.fillRect(x - 4, y0 + 17, 26, 8);
    for (const wx of [x + 50, x + 120]) {
      if (wx + 50 > doorX - 60 && wx < doorX + doorW + 60) continue;
      c.fillStyle = '#f4ead6'; c.fillRect(wx - 6, y0 + 28, 52, 84);
      const lit = ((wx / 70) | 0) % 3 === 0;
      c.fillStyle = lit ? '#f6d68a' : '#30456e'; c.fillRect(wx, y0 + 34, 40, 70);
      c.fillStyle = lit ? 'rgba(255,255,255,0.35)' : 'rgba(160,200,255,0.35)'; c.fillRect(wx + 4, y0 + 38, 8, 62);
      c.fillStyle = '#f4ead6'; c.fillRect(wx + 18, y0 + 34, 4, 70); c.fillRect(wx, y0 + 64, 40, 4);
      c.fillStyle = '#b3a37f'; c.fillRect(wx - 8, y0 + 104, 56, 6);
    }
  }
  // Banners either side of the entrance.
  for (const bx of [doorX - 110, doorX + doorW + 80]) {
    c.fillStyle = '#14204a'; c.fillRect(bx, y0 + 24, 30, 80);
    c.beginPath(); c.moveTo(bx, y0 + 104); c.lineTo(bx + 15, y0 + 92); c.lineTo(bx + 30, y0 + 104); c.fill();
    c.fillStyle = GOLD; c.fillRect(bx, y0 + 24, 30, 3); c.fillRect(bx + 9, y0 + 44, 12, 12);
  }
  // Entrance portal: columns, sign, open doors, warm light inside.
  c.fillStyle = '#f4ead6'; c.fillRect(doorX - 40, y0 + 17, doorW + 80, h - 17);
  for (const cx of [doorX - 34, doorX + doorW + 10]) {
    c.fillStyle = '#fbf4e4'; c.fillRect(cx, y0 + 40, 24, h - 40); c.fillStyle = '#d8c7a6'; c.fillRect(cx + 18, y0 + 40, 6, h - 40);
    c.fillStyle = '#e9dcc3'; c.fillRect(cx - 4, y0 + 36, 32, 8); c.fillRect(cx - 4, y0 + h - 8, 32, 8);
  }
  c.fillStyle = '#14204a'; c.fillRect(doorX - 20, y0 + 18, doorW + 40, 22);
  c.fillStyle = GOLD; c.fillRect(doorX - 20, y0 + 18, doorW + 40, 2); c.fillRect(doorX - 20, y0 + 38, doorW + 40, 2);
  c.fillStyle = GOLD_LIGHT; c.font = '900 15px Manrope, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText('SQUAD ACADEMY', doorX + doorW / 2, y0 + 30);
  const g = c.createLinearGradient(0, y0 + 44, 0, y0 + h);
  g.addColorStop(0, '#3a2a1c'); g.addColorStop(1, '#8a6a3a');
  c.fillStyle = g; c.fillRect(doorX, y0 + 44, doorW, h - 44);
  c.fillStyle = '#7a1426'; c.fillRect(doorX + 30, y0 + 70, doorW - 60, h - 70);
  c.fillStyle = '#5c3520'; c.fillRect(doorX, y0 + 44, 14, h - 44); c.fillRect(doorX + doorW - 14, y0 + 44, 14, h - 44);
  c.fillStyle = GOLD_LIGHT; c.fillRect(doorX + 9, y0 + 90, 3, 8); c.fillRect(doorX + doorW - 12, y0 + 90, 3, 8);
  // Clock over the entrance.
  const cx = doorX + doorW / 2;
  c.fillStyle = '#2a2f45'; c.beginPath(); c.arc(cx, y0 + 4, 22, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#f5f1e6'; c.beginPath(); c.arc(cx, y0 + 4, 17, 0, Math.PI * 2); c.fill();
  c.fillStyle = GOLD; c.beginPath(); c.arc(cx, y0 + 4, 19, 0, Math.PI * 2); c.lineWidth = 3; c.strokeStyle = GOLD; c.stroke();
  c.fillStyle = '#222'; c.fillRect(cx - 1, y0 - 8, 3, 13); c.fillRect(cx - 1, y0 + 3, 10, 3);
}

function ground(c: CanvasRenderingContext2D) {
  const rand = rng(7);
  // Grass.
  c.fillStyle = '#5f9e4f'; c.fillRect(0, TOP, WORLD.w, PARK_Y - TOP);
  for (let i = 0; i < 900; i++) {
    const x = rand() * WORLD.w, y = TOP + rand() * (PARK_Y - TOP);
    c.fillStyle = rand() > 0.5 ? '#6fb15c' : '#538c45'; c.fillRect(x, y, 4, 6);
  }
  // Paved plaza in front of the school and the path to the gate.
  const pave = (x0: number, y0: number, w: number, h: number, a: string, b: string) => {
    for (let y = y0; y < y0 + h; y += 32) for (let x = x0 + (((y - y0) / 32) % 2) * 16; x < x0 + w; x += 32) {
      c.fillStyle = (((x + y) / 32) | 0) % 3 ? a : b; c.fillRect(x, y, Math.min(30, x0 + w - x), Math.min(30, y0 + h - y));
    }
  };
  c.fillStyle = '#a8977a'; c.fillRect(960, TOP, 840, 190); c.fillRect(1240, TOP, 240, PARK_Y - TOP);
  pave(960, TOP, 840, 190, '#d6c5a6', '#cbb898');
  pave(1240, TOP + 190, 240, PARK_Y - TOP - 190, '#d6c5a6', '#cbb898');
  c.fillStyle = '#7a1426'; c.fillRect(1310, TOP, 100, PARK_Y - TOP);
  c.fillStyle = GOLD; c.fillRect(1310, TOP, 3, PARK_Y - TOP); c.fillRect(1407, TOP, 3, PARK_Y - TOP);
  // Entrance steps.
  for (let k = 0; k < 3; k++) { c.fillStyle = k % 2 ? '#e2d5bc' : '#efe5d2'; c.fillRect(FACADE.doorX - 20 + k * 6, TOP + k * 10, FACADE.doorW + 40 - k * 12, 10); }
  // Sports court.
  const ct = { x: 120, y: 1730, w: 620, h: 280 };
  c.fillStyle = '#4a6b8a'; c.fillRect(ct.x - 12, ct.y - 12, ct.w + 24, ct.h + 24);
  c.fillStyle = '#c0623a'; c.fillRect(ct.x, ct.y, ct.w, ct.h);
  c.strokeStyle = '#f4f4ee'; c.lineWidth = 4;
  c.strokeRect(ct.x + 6, ct.y + 6, ct.w - 12, ct.h - 12);
  c.beginPath(); c.moveTo(ct.x + ct.w / 2, ct.y + 6); c.lineTo(ct.x + ct.w / 2, ct.y + ct.h - 6); c.stroke();
  c.beginPath(); c.arc(ct.x + ct.w / 2, ct.y + ct.h / 2, 40, 0, Math.PI * 2); c.stroke();
  c.strokeRect(ct.x + 6, ct.y + ct.h / 2 - 50, 90, 100); c.strokeRect(ct.x + ct.w - 96, ct.y + ct.h / 2 - 50, 90, 100);
  for (const hx of [ct.x + 14, ct.x + ct.w - 22]) {
    c.fillStyle = '#555'; c.fillRect(hx, ct.y + ct.h / 2 - 40, 8, 80);
    c.fillStyle = '#ffffff'; c.fillRect(hx - 2, ct.y + ct.h / 2 - 20, 12, 40);
    c.fillStyle = '#e8572a'; c.fillRect(hx + (hx < ct.x + 100 ? 10 : -10), ct.y + ct.h / 2 - 8, 8, 16);
  }
}

function details(c: CanvasRenderingContext2D) {
  // Flower beds along the facade.
  const fl = ['#e84a5f', '#ffd24a', '#ff8fc7', '#ffffff', '#b36bff'];
  for (const [a, b] of BEDS) {
    c.fillStyle = '#8a4a2a'; c.fillRect(a, TOP, b - a, 30); c.fillStyle = '#4a2a17'; c.fillRect(a + 4, TOP + 4, b - a - 8, 22);
    for (let x = a + 8; x < b - 8; x += 12) { c.fillStyle = '#3f8a3a'; c.fillRect(x, TOP + 10, 8, 12); c.fillStyle = fl[((x / 12) | 0) % fl.length]; c.fillRect(x + 1, TOP + 8, 6, 6); }
  }
  // Benches.
  for (const b of BENCHES) {
    c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(b.x + 4, b.y + b.h, b.w, 6);
    c.fillStyle = '#3a3f4a'; c.fillRect(b.x + 6, b.y + b.h - 4, 6, 8); c.fillRect(b.x + b.w - 12, b.y + b.h - 4, 6, 8);
    c.fillStyle = '#a0683a'; c.fillRect(b.x, b.y, b.w, 8); c.fillRect(b.x, b.y + 12, b.w, 12);
    c.fillStyle = '#c08050'; c.fillRect(b.x, b.y + 12, b.w, 3);
  }
  // Street lamps.
  for (const [x, y] of LAMPS) {
    const g = c.createRadialGradient(x, y, 2, x, y, 60);
    g.addColorStop(0, 'rgba(255,230,160,0.25)'); g.addColorStop(1, 'rgba(255,230,160,0)');
    c.fillStyle = g; c.beginPath(); c.arc(x, y, 60, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#2a2f45'; c.fillRect(x - 3, y - 50, 6, 52); c.fillRect(x - 7, y - 2, 14, 4);
    c.fillStyle = '#ffe9a8'; c.fillRect(x - 8, y - 62, 16, 12); c.fillStyle = '#2a2f45'; c.fillRect(x - 10, y - 66, 20, 5);
  }
  // Drinks machine.
  const v = VENDING;
  c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(v.x + 4, v.y + v.h, v.w, 6);
  c.fillStyle = '#d13a4a'; c.fillRect(v.x, v.y - 30, v.w, v.h + 30);
  c.fillStyle = '#bfe4ff'; c.fillRect(v.x + 5, v.y - 24, v.w - 18, 44);
  for (let k = 0; k < 4; k++) for (let q = 0; q < 3; q++) { c.fillStyle = ['#ffd24a', '#5ee38f', '#7cb7ff', '#ff8a3d'][(k + q) % 4]; c.fillRect(v.x + 8 + q * 11, v.y - 21 + k * 11, 7, 8); }
  c.fillStyle = '#222'; c.fillRect(v.x + 8, v.y + 26, v.w - 20, 8); c.fillStyle = '#ffd24a'; c.fillRect(v.x + v.w - 10, v.y - 10, 5, 10);
  c.fillStyle = '#fff'; c.font = '900 9px Manrope, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('DRINK', v.x + v.w / 2, v.y + 42);
  // Notice board.
  const n = NOTICE;
  c.fillStyle = '#4a2a17'; c.fillRect(n.x + 8, n.y + 30, 6, 22); c.fillRect(n.x + n.w - 14, n.y + 30, 6, 22);
  c.fillStyle = '#6b4423'; c.fillRect(n.x, n.y - 20, n.w, 52); c.fillStyle = '#2f5a42'; c.fillRect(n.x + 4, n.y - 16, n.w - 8, 44);
  for (const [px, py, col] of [[8, -12, '#f4ecd8'], [30, -8, '#ffd24a'], [52, -12, '#ff8fc7'], [16, 6, '#9fd3ff']] as [number, number, string][]) { c.fillStyle = col; c.fillRect(n.x + px, n.y + py, 18, 16); c.fillStyle = '#d13a4a'; c.fillRect(n.x + px + 8, n.y + py, 3, 3); }
  // Flag pole.
  c.fillStyle = '#c4ccd4'; c.fillRect(1196, TOP + 30, 5, 120); c.fillStyle = '#3aa9e0'; c.fillRect(1201, TOP + 32, 50, 32);
  c.fillStyle = '#ffd24a'; c.beginPath(); c.arc(1228, TOP + 46, 7, 0, Math.PI * 2); c.fill();
  // Bike rack.
  c.fillStyle = '#8d99a5'; for (let x = 860; x < 980; x += 20) c.fillRect(x, 1680, 4, 30);
  c.fillRect(850, 1708, 140, 4);
  // Fence and gate.
  c.fillStyle = '#2a2f45';
  for (let x = 0; x < WORLD.w; x += 20) if (x < GATE.x || x > GATE.x + GATE.w) c.fillRect(x, FENCE_Y - 18, 5, 36);
  c.fillRect(0, FENCE_Y - 14, GATE.x, 5); c.fillRect(GATE.x + GATE.w, FENCE_Y - 14, WORLD.w, 5); c.fillRect(0, FENCE_Y + 8, GATE.x, 5); c.fillRect(GATE.x + GATE.w, FENCE_Y + 8, WORLD.w, 5);
  for (const px of [GATE.x - 30, GATE.x + GATE.w]) { c.fillStyle = '#e6d6b8'; c.fillRect(px, FENCE_Y - 40, 30, 60); c.fillStyle = GOLD; c.fillRect(px, FENCE_Y - 40, 30, 4); c.fillStyle = '#ffe9a8'; c.fillRect(px + 9, FENCE_Y - 52, 12, 12); }
}

export function paintYard(c: CanvasRenderingContext2D) {
  ground(c);
  details(c);
  facade(c);
}

/** A tree as its own small picture, drawn in depth order with the students. */
let treeCache: HTMLCanvasElement | null = null;
export const TREE = { w: 120, h: 150, ax: 60, ay: 140 };
export function treeSprite(): HTMLCanvasElement {
  if (treeCache) return treeCache;
  const s = document.createElement('canvas');
  s.width = TREE.w / PIX; s.height = TREE.h / PIX;
  const c = s.getContext('2d')!;
  c.scale(1 / PIX, 1 / PIX);
  c.fillStyle = 'rgba(0,0,0,0.25)'; c.beginPath(); c.ellipse(60, 140, 40, 10, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#6b4423'; c.fillRect(52, 90, 16, 52); c.fillStyle = '#5a3418'; c.fillRect(60, 90, 8, 52);
  const blobs: [number, number, number, string][] = [[60, 60, 46, '#2f7d3a'], [36, 70, 30, '#2a6e33'], [86, 70, 30, '#2a6e33'], [60, 40, 34, '#3f9a4a'], [44, 46, 20, '#4fae58'], [74, 34, 16, '#5fc066']];
  for (const [x, y, r, col] of blobs) { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); }
  c.fillStyle = '#ff8fc7'; for (const [x, y] of [[40, 50], [70, 30], [86, 62], [52, 74], [30, 66]]) c.fillRect(x, y, 6, 6);
  hardEdges(c, s.width, s.height);
  treeCache = s;
  return s;
}
