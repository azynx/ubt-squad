import { PARK_Y, WORLD, type Rect } from './map';

/**
 * The park beyond the school gate: an open-air disco, a shop, a running track, a pond with ducks,
 * a quiet garden and a games table. Painted once into the world picture; the moving parts
 * (dance-floor lights, ripples, ducks) are drawn every frame by drawParkLive.
 */

const DISCO = { x: 260, y: 2220, w: 520, h: 360 };
const BOOTH: Rect = { x: 400, y: 2168, w: 240, h: 48 };
const SPEAKERS: Rect[] = [{ x: 300, y: 2172, w: 54, h: 44 }, { x: 686, y: 2172, w: 54, h: 44 }];
const SHOP: Rect = { x: 1760, y: 2160, w: 320, h: 170 };
const TABLE: Rect = { x: 1840, y: 2500, w: 140, h: 60 };
const TRACK = { cx: 680, cy: 2810, rx: 470, ry: 120, w: 46 };
const POND = { cx: 1560, cy: 2790, rx: 150, ry: 80 };
const GARDEN_BENCH: Rect = { x: 2140, y: 2752, w: 120, h: 26 };
const BENCHES: Rect[] = [{ x: 1130, y: 2296, w: 100, h: 26 }, { x: 1490, y: 2296, w: 100, h: 26 }];
const LAMPS = [[1270, 2200], [1450, 2200], [1270, 2560], [1450, 2560], [900, 2440], [1800, 2440]];
const HEDGE_Y = WORLD.h - 46;

export const PARK_TREES: [number, number][] = [
  [70, 2240], [70, 2420], [70, 2600], [70, 2780], [70, 2930], [2330, 2240], [2330, 2420], [2330, 2620],
  [2330, 2930], [1080, 2620], [1200, 2900], [1700, 2620], [2060, 2920], [1060, 2200], [880, 2930], [160, 2950],
];

export const PARK_SOLIDS: Rect[] = [
  BOOTH, ...SPEAKERS, SHOP, TABLE, GARDEN_BENCH, ...BENCHES,
  { x: POND.cx - POND.rx + 20, y: POND.cy - POND.ry + 16, w: POND.rx * 2 - 40, h: POND.ry * 2 - 32 },
  ...LAMPS.map(([x, y]) => ({ x: x - 5, y: y - 5, w: 10, h: 10 })),
  ...PARK_TREES.map(([x, y]) => ({ x: x - 10, y: y - 10, w: 20, h: 12 })),
  { x: 0, y: HEDGE_Y, w: WORLD.w, h: 46 },
];

function rng(seed: number) { return () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; }

export function paintPark(c: CanvasRenderingContext2D) {
  const rand = rng(91);
  const top = PARK_Y - 30; // just below the yard fence
  // Grass with tufts and wild flowers.
  c.fillStyle = '#64a854'; c.fillRect(0, top, WORLD.w, WORLD.h - top);
  for (let i = 0; i < 1100; i++) {
    const x = rand() * WORLD.w, y = top + rand() * (WORLD.h - top);
    c.fillStyle = rand() > 0.5 ? '#74b964' : '#579a48'; c.fillRect(x, y, 4, 6);
    if (rand() < 0.08) { c.fillStyle = ['#ffffff', '#ffd24a', '#ff8fc7', '#b36bff'][Math.floor(rand() * 4)]; c.fillRect(x, y - 2, 4, 4); }
  }
  // Stone paths: from the gate south, and across the park.
  const stones = (x0: number, y0: number, w: number, h: number) => {
    c.fillStyle = '#9c8c72'; c.fillRect(x0, y0, w, h);
    for (let y = y0; y < y0 + h; y += 24) for (let x = x0 + (((y - y0) / 24) % 2) * 12; x < x0 + w; x += 24) {
      c.fillStyle = rand() > 0.5 ? '#cdbd9e' : '#c2b190'; c.fillRect(x + 1, y + 1, Math.min(22, x0 + w - x - 1), Math.min(22, y0 + h - y - 1));
    }
  };
  stones(1290, top, 140, HEDGE_Y - top);
  stones(160, 2440, 2120, 60);
  // Running track: a red oval with white lanes around a grass field.
  const t = TRACK;
  c.fillStyle = '#c4553a'; c.beginPath(); c.ellipse(t.cx, t.cy, t.rx, t.ry, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#5c9e4c'; c.beginPath(); c.ellipse(t.cx, t.cy, t.rx - t.w, t.ry - t.w, 0, 0, Math.PI * 2); c.fill();
  c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 2;
  for (const k of [0, 15, 30]) { c.beginPath(); c.ellipse(t.cx, t.cy, t.rx - 4 - k, t.ry - 4 - k, 0, 0, Math.PI * 2); c.stroke(); }
  c.fillStyle = '#fff'; c.fillRect(t.cx - 3, t.cy - t.ry, 6, t.w);
  // Start arch over the track.
  c.fillStyle = '#2a2f45'; c.fillRect(t.cx - 70, t.cy - t.ry - 70, 8, 90); c.fillRect(t.cx + 62, t.cy - t.ry - 70, 8, 90);
  c.fillStyle = '#ff4fd8'; c.fillRect(t.cx - 74, t.cy - t.ry - 84, 148, 22);
  c.fillStyle = '#fff'; c.font = '900 14px Manrope, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText('SQUAD RUN', t.cx, t.cy - t.ry - 73);
  // Pond.
  c.fillStyle = '#3a6f8f'; c.beginPath(); c.ellipse(POND.cx, POND.cy, POND.rx + 8, POND.ry + 8, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#4f97c4'; c.beginPath(); c.ellipse(POND.cx, POND.cy, POND.rx, POND.ry, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.25)'; c.fillRect(POND.cx - 70, POND.cy - 30, 50, 4); c.fillRect(POND.cx + 10, POND.cy + 10, 70, 4);
  for (const [x, y] of [[POND.cx - 120, POND.cy + 30], [POND.cx + 110, POND.cy - 40]]) { c.fillStyle = '#3f8a3a'; c.beginPath(); c.arc(x, y, 12, 0, Math.PI * 2); c.fill(); c.fillStyle = '#ff8fc7'; c.fillRect(x - 3, y - 3, 6, 6); }
  // Open-air disco: a glowing tiled floor, a DJ booth and two big speakers.
  const d = DISCO;
  c.fillStyle = '#12091f'; c.fillRect(d.x - 10, d.y - 10, d.w + 20, d.h + 20);
  for (let y = d.y; y < d.y + d.h; y += 40) for (let x = d.x; x < d.x + d.w; x += 40) {
    c.fillStyle = ['#2a1450', '#1d2b5a', '#3a1238', '#16324a'][((x / 40) + (y / 40)) % 4 | 0]; c.fillRect(x + 2, y + 2, 36, 36);
  }
  c.fillStyle = '#1b1b28'; c.fillRect(BOOTH.x, BOOTH.y - 20, BOOTH.w, BOOTH.h + 20);
  c.fillStyle = '#2f2f44'; c.fillRect(BOOTH.x + 10, BOOTH.y - 14, BOOTH.w - 20, 16);
  for (const k of [0, 1]) { c.fillStyle = '#111'; c.beginPath(); c.arc(BOOTH.x + 70 + k * 100, BOOTH.y - 6, 14, 0, Math.PI * 2); c.fill(); c.fillStyle = '#ff4fd8'; c.beginPath(); c.arc(BOOTH.x + 70 + k * 100, BOOTH.y - 6, 4, 0, Math.PI * 2); c.fill(); }
  c.fillStyle = '#ff4fd8'; c.font = '900 16px Manrope, sans-serif'; c.fillText('SQUAD DISCO', BOOTH.x + BOOTH.w / 2, BOOTH.y + 20);
  for (const s of SPEAKERS) {
    c.fillStyle = '#16161f'; c.fillRect(s.x, s.y - 40, s.w, s.h + 40);
    for (const [r, oy] of [[16, -12], [10, 24]]) { c.fillStyle = '#333'; c.beginPath(); c.arc(s.x + s.w / 2, s.y + oy, r, 0, Math.PI * 2); c.fill(); c.fillStyle = '#555'; c.beginPath(); c.arc(s.x + s.w / 2, s.y + oy, r / 3, 0, Math.PI * 2); c.fill(); }
  }
  // String lights around the dance floor.
  for (let x = d.x; x <= d.x + d.w; x += 26) { c.fillStyle = ['#ffd24a', '#ff4fd8', '#4fe3ff', '#7dff8a'][(x / 26) % 4 | 0]; c.beginPath(); c.arc(x, d.y - 14 + Math.sin(x / 40) * 4, 4, 0, Math.PI * 2); c.fill(); }
  // The shop: striped awning, shop window, door.
  const s = SHOP;
  c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(s.x + 8, s.y + s.h, s.w, 10);
  c.fillStyle = '#f2e6cf'; c.fillRect(s.x, s.y + 40, s.w, s.h - 40);
  c.fillStyle = '#d8c7a6'; c.fillRect(s.x, s.y + s.h - 12, s.w, 12);
  for (let k = 0; k < 8; k++) { c.fillStyle = k % 2 ? '#ffffff' : '#e8414f'; c.fillRect(s.x - 10 + k * 42.5, s.y, 42.5, 46); }
  c.fillStyle = '#c23340'; for (let k = 0; k < 8; k++) { c.beginPath(); c.arc(s.x + 11 + k * 42.5, s.y + 46, 21, 0, Math.PI); c.fill(); }
  c.fillStyle = '#9fd3ff'; c.fillRect(s.x + 20, s.y + 84, 150, 62); c.fillStyle = 'rgba(255,255,255,0.5)'; c.fillRect(s.x + 26, s.y + 88, 10, 54);
  for (const [k, e] of ['🍦', '🍫', '🍋', '🌭'].entries()) { c.font = '22px sans-serif'; c.fillText(e, s.x + 42 + k * 34, s.y + 118); }
  c.fillStyle = '#7a4a2a'; c.fillRect(s.x + 200, s.y + 80, 64, 90); c.fillStyle = '#ffd24a'; c.fillRect(s.x + 252, s.y + 124, 5, 8);
  c.fillStyle = '#14204a'; c.fillRect(s.x + 90, s.y + 52, 140, 24);
  c.fillStyle = '#ffd24a'; c.font = '900 14px Manrope, sans-serif'; c.fillText('ДҮКЕН · SHOP', s.x + 160, s.y + 65);
  // Games table with two benches.
  const g = TABLE;
  c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(g.x + 6, g.y + g.h, g.w, 8);
  c.fillStyle = '#a0683a'; c.fillRect(g.x - 10, g.y - 22, g.w + 20, 12); c.fillRect(g.x - 10, g.y + g.h + 10, g.w + 20, 12);
  c.fillStyle = '#c08050'; c.fillRect(g.x, g.y, g.w, g.h); c.fillStyle = '#d99a62'; c.fillRect(g.x, g.y, g.w, 6);
  c.font = '22px sans-serif'; c.fillText('🎲', g.x + 40, g.y + 32); c.fillText('🃏', g.x + 100, g.y + 32);
  // Quiet garden: a bench among flowers.
  const b = GARDEN_BENCH;
  for (let k = 0; k < 26; k++) { const a = (k / 26) * Math.PI * 2; c.fillStyle = ['#ff8fc7', '#ffffff', '#b36bff', '#ffd24a'][k % 4]; c.fillRect(b.x + 60 + Math.cos(a) * 110, b.y + 20 + Math.sin(a) * 60, 6, 6); }
  for (const bench of [b, ...BENCHES]) {
    c.fillStyle = '#3a3f4a'; c.fillRect(bench.x + 6, bench.y + bench.h - 4, 6, 8); c.fillRect(bench.x + bench.w - 12, bench.y + bench.h - 4, 6, 8);
    c.fillStyle = '#a0683a'; c.fillRect(bench.x, bench.y, bench.w, 8); c.fillRect(bench.x, bench.y + 12, bench.w, 12);
  }
  // Lamps.
  for (const [x, y] of LAMPS) {
    const glow = c.createRadialGradient(x, y, 2, x, y, 60);
    glow.addColorStop(0, 'rgba(255,230,160,0.25)'); glow.addColorStop(1, 'rgba(255,230,160,0)');
    c.fillStyle = glow; c.beginPath(); c.arc(x, y, 60, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#2a2f45'; c.fillRect(x - 3, y - 50, 6, 52); c.fillStyle = '#ffe9a8'; c.fillRect(x - 8, y - 62, 16, 12);
  }
  // Hedge along the far edge.
  c.fillStyle = '#2f6b33'; c.fillRect(0, HEDGE_Y, WORLD.w, 46);
  c.fillStyle = '#3f8a43'; for (let x = 0; x < WORLD.w; x += 28) { c.beginPath(); c.arc(x + 14, HEDGE_Y + 6, 16, 0, Math.PI * 2); c.fill(); }
}

/** Moving parts of the park, drawn over the world each frame (only what is on screen). */
export function drawParkLive(c: CanvasRenderingContext2D, t: number, inView: (x: number, y: number, m?: number) => boolean) {
  if (inView(DISCO.x + DISCO.w / 2, DISCO.y + DISCO.h / 2, 420)) {
    const beat = Math.floor(t * 2.1);
    for (let y = DISCO.y; y < DISCO.y + DISCO.h; y += 40) for (let x = DISCO.x; x < DISCO.x + DISCO.w; x += 40) {
      const k = ((x / 40) * 3 + (y / 40) * 5 + beat) % 7;
      if (k > 1) continue;
      c.globalAlpha = 0.45 + Math.sin(t * 8) * 0.15;
      c.fillStyle = ['#ff4fd8', '#4fe3ff', '#ffd24a', '#7dff8a'][((x + y) / 40 + beat) % 4 | 0];
      c.fillRect(x + 2, y + 2, 36, 36);
    }
    // Sweeping light beams from the booth.
    for (let i = 0; i < 3; i++) {
      const a = Math.PI / 2 + Math.sin(t * 0.9 + i * 2) * 0.7;
      c.globalAlpha = 0.12; c.fillStyle = ['#ff4fd8', '#4fe3ff', '#ffd24a'][i];
      c.beginPath(); c.moveTo(BOOTH.x + BOOTH.w / 2, BOOTH.y);
      c.lineTo(BOOTH.x + BOOTH.w / 2 + Math.cos(a - 0.12) * 420, BOOTH.y + Math.sin(a - 0.12) * 420);
      c.lineTo(BOOTH.x + BOOTH.w / 2 + Math.cos(a + 0.12) * 420, BOOTH.y + Math.sin(a + 0.12) * 420); c.fill();
    }
    c.globalAlpha = 1;
  }
  if (inView(POND.cx, POND.cy, 300)) {
    c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 1.5;
    for (let i = 0; i < 3; i++) { const r = (t * 14 + i * 18) % 54; c.globalAlpha = 1 - r / 54; c.beginPath(); c.ellipse(POND.cx - 30, POND.cy + 10, r, r * 0.5, 0, 0, Math.PI * 2); c.stroke(); }
    c.globalAlpha = 1;
    // Two ducks paddling around.
    for (let k = 0; k < 2; k++) {
      const a = t * (0.25 + k * 0.08) + k * 3, x = POND.cx + Math.cos(a) * (POND.rx - 50), y = POND.cy + Math.sin(a) * (POND.ry - 30);
      const dir = -Math.sin(a) > 0 ? 1 : -1;
      c.fillStyle = '#fff'; c.beginPath(); c.ellipse(x, y, 12, 7, 0, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.arc(x + 8 * dir, y - 7, 5, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#ff9f1f'; c.fillRect(x + 12 * dir - (dir < 0 ? 4 : 0), y - 8, 4, 3);
    }
  }
}
