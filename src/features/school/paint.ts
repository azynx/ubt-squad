import { FACE, FURNITURE, PIX, ROOMS, WALL, WORLD, type Floor, type Furniture, type Room } from './map';
import { paintDecor } from './decor';
import { paintYard } from './yard';
import { paintPark } from './park';

/**
 * Paints the whole school once, in 3/4 view, into an offscreen canvas at art resolution
 * (one art pixel per PIX world pixels). Each frame copies only the visible slice, scaled up
 * without smoothing, so it reads as crisp pixel art and costs one drawImage.
 */

const GOLD = '#c9a24a';
const GOLD_LIGHT = '#e8c97a';
const WALL_TOP = '#1d2236';
const WALL_EDGE = '#3c4566';

/** Windows on back walls (x, room top y, width): the light beams and dust come from here. */
export const WINDOWS: { x: number; y: number; w: number }[] = [
  { x: 2206, y: 80, w: 84 },
  { x: 2262, y: 570, w: 40 },
  { x: 1960, y: 80, w: 30 },
];

function rng(seed: number) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function floor(c: CanvasRenderingContext2D, r: { x: number; y: number; w: number; h: number }, kind: Floor | 'corridor') {
  const rand = rng(r.x * 7 + r.y * 13);
  c.save();
  c.beginPath(); c.rect(r.x, r.y, r.w, r.h); c.clip();
  const base: Partial<Record<Floor | 'corridor', string>> = { tile: '#b4c2cf', lab: '#2c323e', parquet: '#3b2414', wood: '#8a5f3a' };
  if (base[kind]) { c.fillStyle = base[kind]!; c.fillRect(r.x, r.y, r.w, r.h); }
  if (kind === 'marble' || kind === 'corridor') {
    const s = kind === 'marble' ? 80 : 64;
    for (let y = r.y; y < r.y + r.h; y += s) for (let x = r.x; x < r.x + r.w; x += s) {
      const odd = (Math.floor((x - r.x) / s) + Math.floor((y - r.y) / s)) % 2 === 1;
      c.fillStyle = kind === 'marble' ? (odd ? '#d9d1c1' : '#f1ece2') : (odd ? '#3a3247' : '#443b52');
      c.fillRect(x, y, s, s);
    }
    c.strokeStyle = kind === 'marble' ? 'rgba(120,110,95,0.2)' : 'rgba(255,240,220,0.05)';
    c.lineWidth = 2;
    for (let i = 0; i < (r.w * r.h) / 12000; i++) {
      let x = r.x + rand() * r.w, y = r.y + rand() * r.h;
      c.beginPath(); c.moveTo(x, y);
      for (let k = 0; k < 3; k++) { x += (rand() - 0.5) * 60; y += (rand() - 0.5) * 60; c.lineTo(x, y); }
      c.stroke();
    }
    if (kind === 'marble') {
      c.fillStyle = 'rgba(201,162,74,0.6)';
      for (let y = r.y; y < r.y + r.h; y += s) c.fillRect(r.x, y, r.w, 2);
      for (let x = r.x; x < r.x + r.w; x += s) c.fillRect(x, r.y, 2, r.h);
    }
  } else if (kind === 'parquet' || kind === 'wood') {
    const pw = kind === 'parquet' ? 24 : 30, ph = kind === 'parquet' ? 96 : 140;
    for (let x = r.x, col = 0; x < r.x + r.w; x += pw, col++) {
      for (let y = r.y - (col % 3) * (ph / 3); y < r.y + r.h; y += ph) {
        const v = Math.floor(rand() * 4) * 6;
        c.fillStyle = kind === 'parquet' ? `rgb(${96 + v},${60 + v * 0.6},${34 + v * 0.4})` : `rgb(${186 + v},${132 + v * 0.7},${84 + v * 0.5})`;
        c.fillRect(x, y, pw - 2, ph - 2);
        c.fillStyle = 'rgba(255,255,255,0.08)'; c.fillRect(x, y, pw - 2, 2);
      }
    }
  } else if (kind === 'carpet') {
    c.fillStyle = '#163a40'; c.fillRect(r.x, r.y, r.w, r.h);
    c.fillStyle = 'rgba(232,201,122,0.14)';
    for (let y = r.y + 30; y < r.y + r.h; y += 60) for (let x = r.x + 30; x < r.x + r.w; x += 60) { c.fillRect(x - 2, y - 8, 4, 16); c.fillRect(x - 8, y - 2, 16, 4); }
  } else if (kind === 'tile') {
    for (let y = r.y; y < r.y + r.h; y += 32) for (let x = r.x; x < r.x + r.w; x += 32) {
      c.fillStyle = ((x + y) / 32) % 2 ? '#eef3f7' : '#dae4ec'; c.fillRect(x, y, 30, 30);
    }
  } else {
    for (let y = r.y; y < r.y + r.h; y += 40) for (let x = r.x; x < r.x + r.w; x += 40) {
      c.fillStyle = ((x + y) / 40) % 2 ? '#3e4656' : '#465062'; c.fillRect(x, y, 38, 38);
    }
  }
  c.restore();
}

/** The back wall seen from the front: wallpaper above, wood panelling below, a gold rail between. */
function face(c: CanvasRenderingContext2D, r: Room) {
  const x = r.x + WALL, y = r.y + WALL, w = r.w - WALL * 2;
  const paperH = Math.round(FACE * 0.58);
  c.fillStyle = r.paper; c.fillRect(x, y, w, paperH);
  c.fillStyle = 'rgba(255,255,255,0.07)';
  for (let sx = x; sx < x + w; sx += 16) c.fillRect(sx, y, 6, paperH);
  c.fillStyle = 'rgba(0,0,0,0.18)'; c.fillRect(x, y, w, 6); // shadow under the ceiling
  c.fillStyle = '#6b4423'; c.fillRect(x, y + paperH, w, FACE - paperH);
  c.fillStyle = '#5a3418';
  for (let px = x + 6; px < x + w - 20; px += 34) c.fillRect(px, y + paperH + 8, 26, FACE - paperH - 16);
  c.fillStyle = '#7d5230';
  for (let px = x + 8; px < x + w - 20; px += 34) c.fillRect(px, y + paperH + 10, 22, FACE - paperH - 20);
  c.fillStyle = GOLD; c.fillRect(x, y + paperH, w, 3);
  c.fillStyle = '#2a1a10'; c.fillRect(x, y + FACE - 4, w, 4); // baseboard
  // Doorways cut through the face, with wooden frames.
  for (const d of r.doors.filter((q) => q.side === 'n')) {
    const dx = r.x + d.at;
    c.fillStyle = '#141824'; c.fillRect(dx, r.y, d.width, WALL + FACE - 10);
    c.fillStyle = 'rgba(255,220,160,0.12)'; c.fillRect(dx + 6, r.y + 10, d.width - 12, WALL + FACE - 20);
    c.fillStyle = '#4a2a17'; c.fillRect(dx - 6, r.y, 6, WALL + FACE); c.fillRect(dx + d.width, r.y, 6, WALL + FACE); c.fillRect(dx - 6, r.y + WALL - 4, d.width + 12, 6);
  }
}

function windowOn(c: CanvasRenderingContext2D, wx: number, wy: number, ww: number) {
  const y = wy + WALL + 6, h = Math.round(FACE * 0.58) - 10;
  c.fillStyle = '#f4ecd8'; c.fillRect(wx - 4, y - 4, ww + 8, h + 8);
  const g = c.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, '#8fd0ff'); g.addColorStop(1, '#d8f0ff');
  c.fillStyle = g; c.fillRect(wx, y, ww, h);
  c.fillStyle = 'rgba(255,255,255,0.5)'; c.fillRect(wx + 4, y + 4, 6, h - 8);
  c.fillStyle = '#f4ecd8'; c.fillRect(wx + ww / 2 - 2, y, 4, h); c.fillRect(wx, y + h / 2 - 2, ww, 4);
  // Daylight falling onto the floor.
  const by = wy + WALL + FACE;
  const lg = c.createLinearGradient(0, by, 0, by + 170);
  lg.addColorStop(0, 'rgba(255,240,200,0.22)'); lg.addColorStop(1, 'rgba(255,240,200,0)');
  c.fillStyle = lg;
  c.beginPath(); c.moveTo(wx, by); c.lineTo(wx + ww, by); c.lineTo(wx + ww + 50, by + 170); c.lineTo(wx + 30, by + 170); c.closePath(); c.fill();
}

/** Wall tops (dark, seen from above) on all four sides, leaving door gaps. */
function wallTops(c: CanvasRenderingContext2D, r: Room) {
  const sides: [string, number, number, number, number][] = [
    ['n', r.x, r.y, r.w, WALL], ['s', r.x, r.y + r.h - WALL, r.w, WALL], ['w', r.x, r.y, WALL, r.h], ['e', r.x + r.w - WALL, r.y, WALL, r.h],
  ];
  for (const [side, x, y, w, h] of sides) {
    const horizontal = side === 'n' || side === 's';
    const len = horizontal ? w : h;
    let from = 0;
    const doors = r.doors.filter((d) => d.side === side).sort((a, b) => a.at - b.at);
    for (const d of [...doors, { at: len, width: 0, locked: false }]) {
      if (d.at > from) {
        c.fillStyle = WALL_TOP;
        if (horizontal) c.fillRect(x + from, y, d.at - from, h); else c.fillRect(x, y + from, w, d.at - from);
        c.fillStyle = WALL_EDGE;
        if (horizontal) c.fillRect(x + from, y, d.at - from, 4); else c.fillRect(x, y + from, 4, d.at - from);
      }
      if (d.width && side !== 'n') {
        // Door frame posts.
        c.fillStyle = '#4a2a17';
        if (horizontal) { c.fillRect(x + d.at - 6, y - 4, 6, h + 8); c.fillRect(x + d.at + d.width, y - 4, 6, h + 8); }
        else { c.fillRect(x - 4, y + d.at - 6, w + 8, 6); c.fillRect(x - 4, y + d.at + d.width, w + 8, 6); }
        if (d.locked) {
          c.fillStyle = '#5c3520';
          if (horizontal) c.fillRect(x + d.at, y - 2, d.width, h + 4); else c.fillRect(x - 2, y + d.at, w + 4, d.width);
        }
      }
      from = d.at + d.width;
    }
  }
  // The room's shadow on the corridor floor.
  c.fillStyle = 'rgba(0,0,0,0.3)'; c.fillRect(r.x + 8, r.y + r.h, r.w, 10); c.fillRect(r.x + r.w, r.y + 10, 10, r.h);
}

/** A block seen from above and the front: lighter top, darker front face, short legs. */
function box3d(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, top: string, front: string, frontH = 10, legs = true) {
  c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(x + 4, y + h + 2, w, 6);
  if (legs) { c.fillStyle = '#2a1a10'; c.fillRect(x + 4, y + h - 2, 4, 8); c.fillRect(x + w - 8, y + h - 2, 4, 8); }
  c.fillStyle = front; c.fillRect(x, y + h - frontH, w, frontH);
  c.fillStyle = top; c.fillRect(x, y, w, h - frontH);
  c.fillStyle = 'rgba(255,255,255,0.18)'; c.fillRect(x, y, w, 2);
  c.fillStyle = 'rgba(0,0,0,0.2)'; c.fillRect(x, y + h - frontH, w, 2);
}

const BOOKS = ['#7a1f2b', '#1f4e7a', '#2f6b3a', '#c9a24a', '#5b2a6e', '#a8553a', '#e6dcc8', '#24324f'];

function piece(c: CanvasRenderingContext2D, f: Furniture, rand: () => number) {
  const { x, y, w, h } = f;
  switch (f.kind) {
    case 'shelf': {
      c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(x + 4, y + 6, w, h);
      c.fillStyle = '#3b2414'; c.fillRect(x, y, w, h);
      for (let i = 4; i < h - 4; i += 8) { c.fillStyle = BOOKS[Math.floor(rand() * BOOKS.length)]; c.fillRect(x + 4, y + i, w - 8, 6); }
      c.fillStyle = '#5a3418'; c.fillRect(x, y, w, 4);
      break;
    }
    case 'wallShelf': {
      c.fillStyle = '#3b2414'; c.fillRect(x, y, w, h);
      for (let r = 0; r < 3; r++) {
        const ry = y + 4 + r * 21;
        c.fillStyle = '#24160c'; c.fillRect(x + 4, ry, w - 8, 17);
        for (let bx = x + 6; bx < x + w - 8; bx += 6) {
          const k = Math.floor(rand() * BOOKS.length);
          c.fillStyle = BOOKS[k]; c.fillRect(bx, ry + (k % 3) * 2, 5, 17 - (k % 3) * 2);
        }
        c.fillStyle = '#6b4423'; c.fillRect(x, ry + 17, w, 4);
      }
      c.fillStyle = '#6b4423'; c.fillRect(x, y, 4, h); c.fillRect(x + w - 4, y, 4, h);
      break;
    }
    case 'longTable': {
      box3d(c, x, y, w, h, '#5a3418', '#3b2414', 12);
      c.fillStyle = GOLD; c.fillRect(x, y + h - 12, w, 2);
      for (let lx = x + 60; lx < x + w - 30; lx += 120) {
        const g = c.createRadialGradient(lx, y + 14, 2, lx, y + 14, 70);
        g.addColorStop(0, 'rgba(255,230,150,0.3)'); g.addColorStop(1, 'rgba(255,230,150,0)');
        c.fillStyle = g; c.beginPath(); c.arc(lx, y + 14, 70, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#c9a24a'; c.fillRect(lx - 2, y + 10, 4, 12);
        c.fillStyle = '#1f6b45'; c.fillRect(lx - 12, y + 4, 24, 8); c.fillStyle = '#2f8a5a'; c.fillRect(lx - 12, y + 4, 24, 3);
      }
      break;
    }
    case 'desk': box3d(c, x, y, w, h, '#c8945f', '#8a5a32', 10); break;
    case 'teacherDesk':
      box3d(c, x, y, w, h, '#7a4b2a', '#4a2a17', 14, false);
      c.fillStyle = '#5a3418'; c.fillRect(x + 8, y + h - 11, w / 2 - 12, 8); c.fillRect(x + w / 2 + 4, y + h - 11, w / 2 - 12, 8);
      c.fillStyle = GOLD; c.fillRect(x + w / 2 - 8, y + h - 8, 3, 3); c.fillRect(x + w / 2 + 6, y + h - 8, 3, 3);
      break;
    case 'diningTable': box3d(c, x, y, w, h, '#f4efe6', '#c9c2b4', 10); c.fillStyle = GOLD; c.fillRect(x + w / 2 - 5, y + 20, 10, 10); break;
    case 'labBench':
      box3d(c, x, y, w, h, '#d9dde3', '#5a6372', 16, false);
      c.fillStyle = '#4a5260'; for (let dx = x + 6; dx < x + w - 30; dx += 50) c.fillRect(dx, y + h - 13, 44, 10);
      break;
    case 'board': {
      c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(x + 3, y + 4, w, h);
      c.fillStyle = '#8a6240'; c.fillRect(x - 4, y - 4, w + 8, h + 8);
      c.fillStyle = '#2f5a42'; c.fillRect(x, y, w, h);
      c.fillStyle = 'rgba(255,255,255,0.06)'; c.fillRect(x, y, w, h / 2);
      c.fillStyle = '#6b4a30'; c.fillRect(x - 4, y + h, w + 8, 5);
      c.fillStyle = '#f4f4ee'; c.fillRect(x + 20, y + h, 10, 3); c.fillStyle = '#f2c94c'; c.fillRect(x + 36, y + h, 8, 3);
      break;
    }
    case 'sofa': {
      c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(x + 4, y + h, w, 8);
      c.fillStyle = '#5a1422'; c.fillRect(x, y, w, 24);            // backrest
      c.fillStyle = '#7a1f2b'; c.fillRect(x + 12, y + 20, w - 24, h - 30); // seat
      c.fillStyle = '#8a2436'; for (let k = 0; k < 3; k++) c.fillRect(x + 16 + k * ((w - 32) / 3), y + 24, (w - 32) / 3 - 4, h - 38);
      c.fillStyle = '#5a1422'; c.fillRect(x, y + 14, 14, h - 14); c.fillRect(x + w - 14, y + 14, 14, h - 14); // arms
      c.fillStyle = '#3d0e18'; c.fillRect(x, y + h - 10, w, 10);
      c.fillStyle = GOLD; c.fillRect(x, y, w, 2);
      break;
    }
    case 'plant':
      c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(x + 4, y + h - 2, w, 6);
      c.fillStyle = '#9a5a32'; c.fillRect(x + 4, y + h / 2, w - 8, h / 2); c.fillStyle = '#b86e3e'; c.fillRect(x + 2, y + h / 2, w - 4, 4);
      for (let i = 0; i < 7; i++) { c.fillStyle = i % 2 ? '#2f7d4a' : '#3f9a5c'; c.fillRect(x + w / 2 - 4 + Math.cos(i * 1.3) * 10, y + h / 2 - 14 + Math.sin(i * 1.7) * 8, 9, 9); }
      break;
    case 'counter': {
      box3d(c, x, y, w, h, '#c4ccd4', '#7d8794', 14, false);
      const food = ['#e8b04a', '#c0612f', '#f5e6c8', '#7cc46b', '#d14b4b'];
      for (let i = 0; i < 5; i++) {
        const px = x + 10 + i * 54;
        c.fillStyle = '#8d99a5'; c.fillRect(px, y + 6, 44, 24);
        c.fillStyle = food[i]; c.fillRect(px + 3, y + 9, 38, 18);
        c.fillStyle = 'rgba(255,255,255,0.3)'; for (let k = 0; k < 4; k++) c.fillRect(px + 8 + k * 8, y + 12 + (k % 2) * 7, 4, 4);
      }
      c.fillStyle = '#5a6372'; for (let dx = x + 8; dx < x + w - 20; dx += 56) c.fillRect(dx, y + h - 11, 48, 8);
      break;
    }
    case 'leaderboard': {
      c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(x + 3, y + 4, w, h);
      c.fillStyle = GOLD; c.fillRect(x - 4, y - 4, w + 8, h + 8);
      c.fillStyle = '#0b1226'; c.fillRect(x, y, w, h);
      c.fillStyle = GOLD_LIGHT; c.font = '900 13px Manrope, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText('★ LEADERBOARD ★', x + w / 2, y + 13);
      c.fillStyle = 'rgba(232,201,122,0.4)'; c.fillRect(x + 20, y + 24, w - 40, 2);
      break;
    }
    case 'fountain': {
      const cx = x + w / 2, cy = y + h / 2;
      c.fillStyle = 'rgba(0,0,0,0.25)'; c.beginPath(); c.ellipse(cx + 4, cy + 10, w / 2, w / 2.4, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#a89e8a'; c.beginPath(); c.ellipse(cx, cy + 8, w / 2, w / 2.4, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#cfc6b4'; c.beginPath(); c.ellipse(cx, cy, w / 2, w / 2.4, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#4fa3cf'; c.beginPath(); c.ellipse(cx, cy, w / 2 - 10, w / 2.4 - 10, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#7cc4e8'; c.beginPath(); c.ellipse(cx - 10, cy - 8, 18, 8, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#e9e3d6'; c.fillRect(cx - 8, cy - 22, 16, 26); c.fillStyle = '#cfc6b4'; c.fillRect(cx - 14, cy - 26, 28, 6);
      c.strokeStyle = GOLD; c.lineWidth = 3; c.beginPath(); c.ellipse(cx, cy, w / 2, w / 2.4, 0, 0, Math.PI * 2); c.stroke();
      break;
    }
    case 'statue': {
      const cx = x + w / 2;
      c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(x + 4, y + h, w, 6);
      c.fillStyle = '#8c8476'; c.fillRect(x, y + h - 16, w, 16); c.fillStyle = '#b8b2a6'; c.fillRect(x, y + 10, w, h - 26);
      c.fillStyle = GOLD; c.fillRect(x, y + 10, w, 2); c.fillRect(x + 8, y + h - 22, w - 16, 3);
      c.fillStyle = '#ece6da'; c.fillRect(cx - 14, y + 2, 28, 10); c.fillRect(cx - 8, y - 18, 16, 18);
      c.fillStyle = '#d9d1c1'; c.fillRect(cx - 9, y - 22, 18, 7); c.fillStyle = 'rgba(0,0,0,0.12)'; c.fillRect(cx + 2, y - 16, 6, 14);
      break;
    }
    case 'piano':
      c.fillStyle = 'rgba(0,0,0,0.3)'; c.fillRect(x + 4, y + h, w, 8);
      c.fillStyle = '#121212'; c.fillRect(x, y, w, h);
      c.fillStyle = '#2a2a2a'; c.fillRect(x + 6, y + 4, w - 12, 20);
      c.fillStyle = '#f2f2f2'; c.fillRect(x + 8, y + h - 22, w - 16, 14);
      c.fillStyle = '#111'; for (let kx = x + 12; kx < x + w - 12; kx += 8) if ((((kx - x) / 8) | 0) % 7 !== 2 && (((kx - x) / 8) | 0) % 7 !== 6) c.fillRect(kx, y + h - 22, 4, 8);
      c.fillStyle = '#2a1a10'; c.fillRect(x + w / 2 - 26, y + h + 8, 52, 12);
      c.fillStyle = GOLD; c.fillRect(x, y, w, 2);
      break;
  }
}

function plaque(c: CanvasRenderingContext2D, r: Room) {
  const label = r.kk.toUpperCase();
  c.font = '800 16px Manrope, sans-serif';
  const w = c.measureText(label).width + 24;
  const door = r.doors[0];
  let x = r.x + r.w / 2, y = r.y + r.h + 20;
  if (door.side === 'n') { x = r.x + door.at + door.width / 2; y = r.y - 18; }
  if (door.side === 's') { x = r.x + door.at + door.width / 2; y = r.y + r.h + 22; }
  if (door.side === 'w') { x = r.x - w / 2 - 6; y = r.y + door.at - 16; }
  if (door.side === 'e') { x = r.x + r.w + w / 2 + 6; y = r.y + door.at - 16; }
  c.fillStyle = 'rgba(11,18,38,0.92)'; c.fillRect(x - w / 2, y - 13, w, 26);
  c.fillStyle = GOLD; c.fillRect(x - w / 2, y - 13, w, 2); c.fillRect(x - w / 2, y + 11, w, 2);
  c.fillStyle = GOLD_LIGHT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(label, x, y + 1);
}

export function paintWorld(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = WORLD.w / PIX; canvas.height = WORLD.h / PIX;
  const c = canvas.getContext('2d')!;
  c.scale(1 / PIX, 1 / PIX);
  floor(c, { x: 0, y: 0, w: WORLD.w, h: 1500 }, 'corridor');
  c.fillStyle = '#7a1426'; c.fillRect(1300, 1120, 120, 380);
  c.fillStyle = GOLD; c.fillRect(1300, 1120, 4, 380); c.fillRect(1416, 1120, 4, 380);
  for (const r of ROOMS) floor(c, r, r.floor);
  c.fillStyle = '#7a1426'; c.fillRect(1310, 656, 100, 474);
  c.fillStyle = GOLD; c.fillRect(1310, 656, 3, 474); c.fillRect(1407, 656, 3, 474);
  for (const [lx, ly] of [[1080, 780], [1640, 780], [1080, 1000], [1640, 1000]]) {
    const g = c.createRadialGradient(lx, ly, 4, lx, ly, 150);
    g.addColorStop(0, 'rgba(255,225,150,0.32)'); g.addColorStop(1, 'rgba(255,225,150,0)');
    c.fillStyle = g; c.beginPath(); c.arc(lx, ly, 150, 0, Math.PI * 2); c.fill();
  }
  for (const r of ROOMS) face(c, r);
  for (const wdw of WINDOWS) windowOn(c, wdw.x, wdw.y, wdw.w);
  paintDecor(c, 'under');
  const rand = rng(42);
  for (const f of FURNITURE) piece(c, f, rand);
  paintDecor(c, 'top');
  for (const r of ROOMS) wallTops(c, r);
  paintDecor(c, 'wall');
  for (const r of ROOMS) plaque(c, r);
  paintYard(c);
  paintPark(c);
  return canvas;
}
