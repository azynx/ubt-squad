import { DESK_STEP, DESK_Y, type Rect } from './map';

/**
 * Small details that make the school feel lived in: rugs, chairs, books, posters, lockers,
 * pillars, trophies. Painted once with the rest of the world, so they cost nothing per frame.
 * Layers: 'under' sits on the floor below furniture, 'top' on furniture, 'wall' on top of walls.
 */

type Kind = 'rug' | 'chair' | 'books' | 'lamp' | 'globe' | 'armchair' | 'chalk' | 'notebook' | 'clock' | 'poster'
  | 'pillar' | 'bench' | 'trophy' | 'medallion' | 'mat' | 'locker' | 'tray' | 'menuBoard' | 'vending' | 'cooler'
  | 'fireplace' | 'bookcase' | 'chess' | 'flask' | 'periodic' | 'tape' | 'pool' | 'door' | 'banner' | 'beanbag' | 'portrait';

interface Decor { kind: Kind; x: number; y: number; w: number; h: number; layer: 'under' | 'top' | 'wall'; solid?: boolean; text?: string; color?: string }

const D = (kind: Kind, x: number, y: number, w: number, h: number, layer: Decor['layer'] = 'under', extra: Partial<Decor> = {}): Decor => ({ kind, x, y, w, h, layer, ...extra });

const GOLD = '#c9a24a';
const GOLD_LIGHT = '#e8c97a';

function classroomDecor(rx: number, chalk: string, poster: string): Decor[] {
  const out: Decor[] = [
    D('chalk', rx + 50, 102, 200, 54, 'top', { text: chalk }), D('clock', rx + 262, 108, 14, 14),
    D('poster', rx + 14, 104, 30, 38, 'under', { text: poster }), D('books', rx + 115, 184, 22, 14, 'top'),
  ];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) {
    const dx = rx + 40 + c * 140, dy = DESK_Y + r * DESK_STEP;
    out.push(D('chair', dx + 25, dy + 38, 30, 16), D('notebook', dx + 10 + ((r + c) % 2) * 34, dy + 8, 24, 16, 'top'));
  }
  return out;
}

export const DECOR: Decor[] = [
  // Library: a big rug under the reading tables, chairs at every seat, books, a reading corner.
  D('rug', 196, 176, 408, 390, 'under', { color: '#5a1622' }),
  ...[210, 340, 470].flatMap((ty) => [0, 1, 2].flatMap((i) => [
    D('chair', 255 + i * 130, ty - 26, 30, 16, 'under', { text: 'back-top' }), D('chair', 255 + i * 130, ty + 62, 30, 16),
    D('books', 240 + i * 130 + (i % 2) * 40, ty + 10, 26, 16, 'top'),
  ])),
  D('globe', 150, 575, 40, 40, 'under', { solid: true }),
  D('armchair', 560, 604, 48, 44, 'under', { solid: true }), D('armchair', 650, 604, 48, 44, 'under', { solid: true }),
  D('pool', 604, 600, 40, 40),
  D('portrait', 396, 102, 68, 56),
  // Lounge: rug, fireplace, bookcases on the back wall, chess table, bean bags, lamps.
  D('rug', 120, 870, 580, 360, 'under', { color: '#3b2a5a' }),
  D('fireplace', 96, 980, 30, 100, 'under', { solid: true }), D('pool', 126, 1030, 0, 0),
  D('bookcase', 110, 800, 200, 64), D('bookcase', 520, 800, 200, 64),
  D('chess', 640, 1000, 56, 56, 'under', { solid: true }),
  D('beanbag', 180, 1010, 40, 36), D('beanbag', 240, 1040, 40, 36),
  D('pool', 110, 1240, 0, 0), D('pool', 740, 880, 0, 0),
  // Classrooms.
  ...classroomDecor(880, '1465 · Қазақ хандығы', 'ТАРИХ'),
  ...classroomDecor(1210, 'a²+b²=c²  ∫x dx', 'π √'),
  ...classroomDecor(1540, 'F = m·a   E = mc²', 'E=mc²'),
  // Great hall: floor medallion, portraits and trophy cabinets on the back wall, pillars, benches.
  D('medallion', 1240, 730, 240, 240),
  D('portrait', 940, 598, 52, 50), D('portrait', 1740, 598, 52, 50),
  D('trophy', 1565, 598, 90, 54), D('trophy', 1680, 598, 50, 54),
  D('pillar', 1000, 720, 36, 36, 'under', { solid: true }), D('pillar', 1000, 980, 36, 36, 'under', { solid: true }),
  D('pillar', 1684, 720, 36, 36, 'under', { solid: true }), D('pillar', 1684, 980, 36, 36, 'under', { solid: true }),
  D('bench', 1100, 1040, 120, 30, 'under', { solid: true }), D('bench', 1500, 1040, 120, 30, 'under', { solid: true }),
  // Lab (closed): flasks, periodic table, hazard tape across the door.
  D('periodic', 2000, 100, 180, 56),
  ...[2010, 2090, 2170, 2230].flatMap((x, i) => [D('flask', x, 202 + (i % 2) * 6, 14, 18, 'top'), D('flask', x + 20, 322 + ((i + 1) % 2) * 6, 14, 18, 'top')]),
  D('tape', 2086, 450, 88, 24, 'wall'),
  // Canteen: menu board on the back wall, chairs around tables, trays, vending machine, water cooler.
  D('menuBoard', 2010, 594, 240, 44),
  ...[1990, 2160].flatMap((tx) => [800, 950, 1100].flatMap((ty) => [
    D('chair', tx + 15, ty - 20, 30, 16, 'under', { text: 'back-top' }), D('chair', tx + 65, ty - 20, 30, 16, 'under', { text: 'back-top' }), D('chair', tx + 15, ty + 74, 30, 16), D('chair', tx + 65, ty + 74, 30, 16),
    D('tray', tx + 18 + ((tx + ty) % 3) * 12, ty + 18, 34, 24, 'top'),
  ])),
  D('vending', 2266, 1224, 40, 56, 'under', { solid: true }), D('cooler', 1962, 1236, 28, 40, 'under', { solid: true }),
  // Corridors: lockers and pools of lamp light.
  ...[[900, 80], [1080, 110], [1230, 80], [1420, 100], [1560, 80], [1750, 80]].map(([x, w]) => D('locker', x, 476, w, 18, 'under', { solid: true })),
  D('locker', 900, 1136, 380, 18, 'under', { solid: true }), D('locker', 1440, 1136, 380, 18, 'under', { solid: true }),
  ...[[830, 300], [830, 730], [830, 1200], [1880, 520], [1880, 1200], [1360, 520], [600, 1400], [2100, 1400]].map(([x, y]) => D('pool', x, y, 0, 0)),
];

export const DECOR_SOLIDS: Rect[] = DECOR.filter((d) => d.solid).map(({ x, y, w, h }) => ({ x, y, w, h }));

function rr(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) { c.beginPath(); c.roundRect(x, y, w, h, r); }

function paint(c: CanvasRenderingContext2D, d: Decor, i: number) {
  const { x, y, w, h } = d;
  switch (d.kind) {
    case 'rug': {
      c.fillStyle = d.color!; rr(c, x, y, w, h, 10); c.fill();
      c.strokeStyle = GOLD; c.lineWidth = 3; rr(c, x + 8, y + 8, w - 16, h - 16, 8); c.stroke();
      c.strokeStyle = 'rgba(232,201,122,0.35)'; c.lineWidth = 1.5; rr(c, x + 18, y + 18, w - 36, h - 36, 6); c.stroke();
      c.fillStyle = 'rgba(232,201,122,0.18)';
      for (let k = 0; k < 4; k++) { const cx = x + w / 2, cy = y + h / 2, s = 30 + k * 26; c.beginPath(); c.moveTo(cx, cy - s); c.lineTo(cx + s, cy); c.lineTo(cx, cy + s); c.lineTo(cx - s, cy); c.closePath(); c.fill(); }
      for (let fx = x + 6; fx < x + w - 4; fx += 8) { c.fillStyle = 'rgba(240,230,210,0.5)'; c.fillRect(fx, y - 4, 2, 4); c.fillRect(fx, y + h, 2, 4); }
      break;
    }
    case 'chair': {
      // Seen from above and behind: seat, then the backrest on the side the student sits with their back.
      const backTop = d.text === 'back-top';
      c.fillStyle = 'rgba(0,0,0,0.22)'; c.fillRect(x + 3, y + h + 2, w, 5);
      c.fillStyle = '#4a2a17'; c.fillRect(x + 2, y + h - 2, 3, 6); c.fillRect(x + w - 5, y + h - 2, 3, 6);
      c.fillStyle = '#8a5a32'; c.fillRect(x, y, w, h); c.fillStyle = '#7a1f2b'; c.fillRect(x + 3, y + 3, w - 6, h - 7);
      c.fillStyle = 'rgba(255,255,255,0.15)'; c.fillRect(x + 3, y + 3, w - 6, 2);
      const by = backTop ? y - 10 : y + h - 6;
      c.fillStyle = '#5a3418'; c.fillRect(x, by, w, 4); c.fillRect(x, by + 8, w, 4);
      for (let sx = x + 2; sx < x + w - 2; sx += 7) c.fillRect(sx, by, 3, 12);
      break;
    }
    case 'books': {
      const cols = ['#7a1f2b', '#1f4e7a', '#2f6b3a', GOLD, '#5b2a6e'];
      for (let k = 0; k < 3; k++) { c.fillStyle = cols[(i + k) % cols.length]; c.fillRect(x + k * 2, y + k * 4, w - k * 3, 5); c.fillStyle = 'rgba(255,255,255,0.5)'; c.fillRect(x + k * 2 + 2, y + k * 4 + 1, w - k * 3 - 4, 1); }
      break;
    }
    case 'notebook':
      c.fillStyle = '#f7f3e8'; c.fillRect(x, y, w, h); c.fillStyle = ['#1f4e7a', '#7a1f2b', '#2f6b3a'][i % 3]; c.fillRect(x, y, 4, h);
      c.strokeStyle = 'rgba(30,60,120,0.35)'; c.lineWidth = 0.8; for (let ly = y + 4; ly < y + h; ly += 3) { c.beginPath(); c.moveTo(x + 6, ly); c.lineTo(x + w - 2, ly); c.stroke(); }
      c.fillStyle = '#c9a24a'; c.fillRect(x + w - 6, y + 2, 2, h - 4);
      break;
    case 'globe':
      c.fillStyle = '#5a3418'; c.fillRect(x + w / 2 - 3, y + h - 8, 6, 8);
      c.fillStyle = '#2f6fa8'; c.beginPath(); c.arc(x + w / 2, y + h / 2 - 2, w / 2 - 2, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#4f9a5a'; c.beginPath(); c.ellipse(x + w / 2 - 5, y + h / 2 - 6, 8, 5, 0.6, 0, Math.PI * 2); c.ellipse(x + w / 2 + 7, y + h / 2 + 3, 6, 4, -0.4, 0, Math.PI * 2); c.fill();
      c.strokeStyle = GOLD; c.lineWidth = 2; c.beginPath(); c.arc(x + w / 2, y + h / 2 - 2, w / 2, 0, Math.PI * 2); c.stroke();
      break;
    case 'armchair':
      c.fillStyle = 'rgba(0,0,0,0.25)'; rr(c, x + 3, y + 5, w, h, 12); c.fill();
      c.fillStyle = '#3d5a3a'; rr(c, x, y, w, h, 12); c.fill();
      c.fillStyle = '#4f7449'; rr(c, x + 8, y + 10, w - 16, h - 16, 8); c.fill();
      c.strokeStyle = GOLD; c.lineWidth = 1.5; rr(c, x, y, w, h, 12); c.stroke();
      break;
    case 'chalk':
      c.fillStyle = 'rgba(240,240,230,0.9)'; c.font = '600 10px "Segoe Print", "Comic Sans MS", cursive'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(d.text!, x + w / 2, y + h / 2 + 1, w - 10);
      c.fillStyle = '#e9e5d8'; c.fillRect(x + w - 26, y + h - 3, 10, 2);
      break;
    case 'clock':
      c.fillStyle = '#f5f1e6'; c.beginPath(); c.arc(x + 7, y + 7, 7, 0, Math.PI * 2); c.fill(); c.strokeStyle = GOLD; c.lineWidth = 1.5; c.stroke();
      c.strokeStyle = '#222'; c.lineWidth = 1; c.beginPath(); c.moveTo(x + 7, y + 7); c.lineTo(x + 7, y + 2.5); c.moveTo(x + 7, y + 7); c.lineTo(x + 10.5, y + 8); c.stroke();
      break;
    case 'poster': case 'banner':
      c.fillStyle = 'rgba(0,0,0,0.2)'; c.fillRect(x + 2, y + 3, w, h);
      c.fillStyle = d.kind === 'banner' ? '#7a1426' : '#f4ecd8'; c.fillRect(x, y, w, h); c.strokeStyle = d.kind === 'banner' ? GOLD : '#8a6a2a'; c.lineWidth = 2; c.strokeRect(x, y, w, h);
      if (d.kind === 'poster' && h > 24) {
        c.fillStyle = ['#3f7fbf', '#c0612f', '#2f8a5a'][i % 3]; c.fillRect(x + 4, y + 4, w - 8, h - 16);
        c.fillStyle = '#ffffff'; c.beginPath(); c.arc(x + w / 2, y + (h - 12) / 2, 5, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#20150e'; c.font = '800 9px Manrope, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(d.text!, x + w / 2, y + h - 6, w - 4);
      } else {
        c.fillStyle = GOLD_LIGHT; c.font = '800 9px Manrope, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(d.text!, x + w / 2, y + h / 2 + 0.5, w - 4);
      }
      break;
    case 'pillar': {
      c.fillStyle = 'rgba(0,0,0,0.25)'; c.beginPath(); c.arc(x + w / 2 + 4, y + h / 2 + 6, w / 2, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#d8d0c0'; c.fillRect(x - 3, y - 3, w + 6, h + 6);
      const g = c.createRadialGradient(x + w / 2 - 6, y + h / 2 - 6, 2, x + w / 2, y + h / 2, w / 2);
      g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#bdb3a0');
      c.fillStyle = g; c.beginPath(); c.arc(x + w / 2, y + h / 2, w / 2, 0, Math.PI * 2); c.fill();
      c.strokeStyle = GOLD; c.lineWidth = 2; c.stroke();
      break;
    }
    case 'bench':
      c.fillStyle = 'rgba(0,0,0,0.22)'; rr(c, x + 3, y + 5, w, h, 6); c.fill();
      c.fillStyle = '#5a3418'; rr(c, x, y, w, h, 6); c.fill();
      c.strokeStyle = 'rgba(0,0,0,0.25)'; for (let bx = x + 10; bx < x + w; bx += 14) { c.beginPath(); c.moveTo(bx, y + 3); c.lineTo(bx, y + h - 3); c.stroke(); }
      c.strokeStyle = GOLD; c.lineWidth = 1.5; rr(c, x, y, w, h, 6); c.stroke();
      break;
    case 'trophy':
      c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(x + 3, y + 4, w, h);
      c.fillStyle = '#3b2414'; c.fillRect(x, y, w, h); c.fillStyle = 'rgba(160,200,255,0.2)'; c.fillRect(x + 4, y + 4, w - 8, h - 8);
      for (let row = 0; row < 2; row++) {
        const ry = y + 6 + row * ((h - 8) / 2);
        c.fillStyle = '#5a3418'; c.fillRect(x + 4, ry + (h - 8) / 2 - 4, w - 8, 2);
        for (let tx = x + 12; tx < x + w - 6; tx += 20) {
          c.fillStyle = (tx + row) % 3 ? GOLD_LIGHT : '#d9d9d9';
          c.beginPath(); c.moveTo(tx - 6, ry + 2); c.lineTo(tx + 6, ry + 2); c.lineTo(tx + 2, ry + 11); c.lineTo(tx - 2, ry + 11); c.closePath(); c.fill(); c.fillRect(tx - 4, ry + 12, 8, 4);
        }
      }
      c.fillStyle = 'rgba(255,255,255,0.18)'; c.fillRect(x + 6, y + 6, 4, h - 12);
      c.strokeStyle = GOLD; c.lineWidth = 2; c.strokeRect(x, y, w, h);
      break;
    case 'medallion': {
      const cx = x + w / 2, cy = y + h / 2;
      c.strokeStyle = 'rgba(201,162,74,0.7)'; c.lineWidth = 3; c.beginPath(); c.arc(cx, cy, w / 2, 0, Math.PI * 2); c.stroke();
      c.lineWidth = 1.5; c.beginPath(); c.arc(cx, cy, w / 2 - 10, 0, Math.PI * 2); c.stroke();
      c.fillStyle = 'rgba(201,162,74,0.22)';
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2, b = a + Math.PI / 8, s = w / 2 - 12;
        c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(a) * s, cy + Math.sin(a) * s); c.lineTo(cx + Math.cos(b) * s * 0.45, cy + Math.sin(b) * s * 0.45); c.closePath(); c.fill();
      }
      break;
    }
    case 'mat':
      c.fillStyle = '#7a1426'; rr(c, x, y, w, h, 6); c.fill(); c.strokeStyle = GOLD; c.lineWidth = 2; rr(c, x + 4, y + 4, w - 8, h - 8, 4); c.stroke();
      c.fillStyle = GOLD_LIGHT; c.font = '800 9px Manrope, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('WELCOME', x + w / 2, y + h / 2 + 1);
      break;
    case 'locker':
      for (let lx = x; lx < x + w - 2; lx += 20) {
        c.fillStyle = (lx / 20) % 2 ? '#1f3b6e' : '#24447d'; c.fillRect(lx, y, 19, h);
        c.fillStyle = 'rgba(255,255,255,0.18)'; c.fillRect(lx + 3, y + 3, 13, 1.5); c.fillRect(lx + 3, y + 6, 13, 1.5);
        c.fillStyle = GOLD_LIGHT; c.fillRect(lx + 14, y + h / 2 + 1, 2, 4);
      }
      c.fillStyle = 'rgba(0,0,0,0.3)'; c.fillRect(x, y + h, w, 3);
      break;
    case 'tray':
      c.fillStyle = '#c7ced6'; rr(c, x, y, w, h, 4); c.fill();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(x + 11, y + h / 2, 8, 0, Math.PI * 2); c.fill();
      c.fillStyle = ['#e8b04a', '#c0612f', '#7cc46b'][i % 3]; c.beginPath(); c.arc(x + 11, y + h / 2, 5, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#9fd3ff'; c.fillRect(x + 23, y + 6, 6, 10);
      break;
    case 'menuBoard': {
      c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(x + 3, y + 4, w, h);
      c.fillStyle = '#1f3328'; c.fillRect(x, y, w, h); c.strokeStyle = '#8a6240'; c.lineWidth = 4; c.strokeRect(x, y, w, h);
      c.fillStyle = GOLD_LIGHT; c.font = '900 11px Manrope, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText('МӘЗІР · МЕНЮ', x + w / 2, y + 12);
      c.fillStyle = '#f4ecd8'; c.font = '700 10px Manrope, sans-serif';
      c.fillText('Шай 5 · Шырын 8 · Бауырсақ 10 · Самса 15 · Палау 30', x + w / 2, y + 30, w - 10);
      break;
    }
    case 'vending':
      c.fillStyle = '#b3263a'; rr(c, x, y, w, h, 4); c.fill(); c.fillStyle = 'rgba(180,220,255,0.6)'; c.fillRect(x + 4, y + 6, w - 14, h - 18);
      for (let k = 0; k < 4; k++) { c.fillStyle = ['#ffd24a', '#5ee38f', '#7cb7ff', '#ff8a3d'][k]; c.fillRect(x + 7, y + 10 + k * 9, w - 20, 5); }
      c.fillStyle = '#111'; c.fillRect(x + 6, y + h - 9, w - 12, 5);
      break;
    case 'cooler':
      c.fillStyle = '#e9eef3'; rr(c, x, y + 12, w, h - 12, 4); c.fill(); c.fillStyle = 'rgba(95,179,217,0.8)'; c.beginPath(); c.arc(x + w / 2, y + 10, 10, 0, Math.PI * 2); c.fill();
      break;
    case 'fireplace': {
      c.fillStyle = '#6e5a4a'; c.fillRect(x, y, w, h); c.fillStyle = '#1a1210'; c.fillRect(x + 6, y + 18, w - 6, h - 36);
      const g = c.createRadialGradient(x + w, y + h / 2, 2, x + w, y + h / 2, 30);
      g.addColorStop(0, '#ffd24a'); g.addColorStop(0.5, '#ff7a2a'); g.addColorStop(1, 'rgba(255,90,30,0)');
      c.fillStyle = g; c.fillRect(x + 6, y + 18, w - 6, h - 36);
      c.strokeStyle = GOLD; c.lineWidth = 2; c.strokeRect(x, y, w, h);
      break;
    }
    case 'bookcase': {
      c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(x + 3, y + 4, w, h);
      c.fillStyle = '#3b2414'; c.fillRect(x, y, w, h);
      const rows = Math.max(1, Math.floor(h / 28));
      for (let r = 0; r < rows; r++) {
        const ry = y + 4 + r * ((h - 4) / rows), rh = (h - 4) / rows - 6;
        c.fillStyle = '#24160c'; c.fillRect(x + 4, ry, w - 8, rh);
        for (let bx = x + 6; bx < x + w - 8; bx += 7) {
          const k = ((bx * 7 + r * 13) / 7 | 0) % 7;
          c.fillStyle = ['#7a1f2b', '#1f4e7a', '#2f6b3a', GOLD, '#5b2a6e', '#e6dcc8', '#a8553a'][k];
          c.fillRect(bx, ry + (k % 3) * 2, 5, rh - (k % 3) * 2);
        }
        c.fillStyle = '#5a3418'; c.fillRect(x, ry + rh, w, 4);
      }
      break;
    }
    case 'chess':
      c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(x + 3, y + 5, w, h);
      for (let r = 0; r < 8; r++) for (let q = 0; q < 8; q++) { c.fillStyle = (r + q) % 2 ? '#3b2414' : '#f1e6cf'; c.fillRect(x + q * 7, y + r * 7, 7, 7); }
      c.fillStyle = '#111'; c.beginPath(); c.arc(x + 17, y + 10, 3, 0, Math.PI * 2); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x + 38, y + 45, 3, 0, Math.PI * 2); c.fill();
      c.strokeStyle = GOLD; c.lineWidth = 2; c.strokeRect(x, y, w, h);
      break;
    case 'beanbag':
      c.fillStyle = 'rgba(0,0,0,0.2)'; c.beginPath(); c.ellipse(x + w / 2 + 2, y + h / 2 + 4, w / 2, h / 2, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = i % 2 ? '#d14b6b' : '#e8a13a'; c.beginPath(); c.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.25)'; c.beginPath(); c.ellipse(x + w / 2 - 6, y + h / 2 - 6, 8, 5, -0.5, 0, Math.PI * 2); c.fill();
      break;
    case 'flask':
      c.fillStyle = 'rgba(220,240,255,0.7)'; c.fillRect(x + w / 2 - 2, y, 4, 6);
      c.beginPath(); c.moveTo(x + w / 2 - 2, y + 6); c.lineTo(x, y + h); c.lineTo(x + w, y + h); c.lineTo(x + w / 2 + 2, y + 6); c.closePath(); c.fill();
      c.fillStyle = ['#4fd1c5', '#f6ad55', '#9f7aea', '#68d391'][i % 4]; c.beginPath(); c.moveTo(x + 3, y + h - 6); c.lineTo(x, y + h); c.lineTo(x + w, y + h); c.lineTo(x + w - 3, y + h - 6); c.closePath(); c.fill();
      break;
    case 'periodic':
      c.fillStyle = '#f5f1e6'; c.fillRect(x, y, w, h);
      for (let r = 0; r < 5; r++) for (let q = 0; q < 18; q++) {
        if (r < 2 && q > 1 && q < 16) continue;
        c.fillStyle = ['#f6ad55', '#68d391', '#63b3ed', '#fc8181', '#b794f4'][(q + r) % 5]; c.fillRect(x + 4 + q * 9.6, y + 4 + r * 8.6, 8.4, 7.4);
      }
      break;
    case 'tape':
      c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
      for (let k = -h; k < w + h; k += 12) { c.fillStyle = (k / 12) % 2 ? '#111' : '#ffd24a'; c.beginPath(); c.moveTo(x + k, y); c.lineTo(x + k + 6, y); c.lineTo(x + k + 6 + h, y + h); c.lineTo(x + k + h, y + h); c.closePath(); c.fill(); }
      c.restore();
      c.fillStyle = '#b3263a'; rr(c, x + w / 2 - 34, y + h / 2 - 7, 68, 14, 4); c.fill();
      c.fillStyle = '#fff'; c.font = '900 8px Manrope, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ЖАҚЫНДА · СКОРО', x + w / 2, y + h / 2 + 0.5);
      break;
    case 'portrait': {
      c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(x + 3, y + 4, w, h);
      c.fillStyle = GOLD; c.fillRect(x, y, w, h); c.fillStyle = '#8a6a2a'; c.fillRect(x + 3, y + 3, w - 6, h - 6);
      c.fillStyle = '#2a2a33'; c.fillRect(x + 6, y + 6, w - 12, h - 12);
      const cx = x + w / 2;
      c.fillStyle = '#c8b89a'; c.beginPath(); c.arc(cx, y + h * 0.42, w * 0.13, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#3d3d4a'; c.beginPath(); c.ellipse(cx, y + h - 8, w * 0.28, h * 0.2, 0, Math.PI, Math.PI * 2); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.08)'; c.fillRect(x + 6, y + 6, (w - 12) / 2, h - 12);
      break;
    }
    case 'pool': {
      const g = c.createRadialGradient(x, y, 2, x, y, 90);
      g.addColorStop(0, 'rgba(255,215,140,0.22)'); g.addColorStop(1, 'rgba(255,215,140,0)');
      c.fillStyle = g; c.beginPath(); c.arc(x, y, 90, 0, Math.PI * 2); c.fill();
      break;
    }
    case 'door':
      c.fillStyle = '#4a2a17'; c.fillRect(x, y, w, h); c.fillStyle = '#5c3520'; c.fillRect(x + 4, y + 4, w / 2 - 6, h - 4); c.fillRect(x + w / 2 + 2, y + 4, w / 2 - 6, h - 4);
      c.fillStyle = GOLD_LIGHT; c.beginPath(); c.arc(x + w / 2 - 6, y + h / 2, 3, 0, Math.PI * 2); c.arc(x + w / 2 + 6, y + h / 2, 3, 0, Math.PI * 2); c.fill();
      c.strokeStyle = GOLD; c.lineWidth = 3; c.strokeRect(x, y, w, h);
      break;
  }
}

export function paintDecor(c: CanvasRenderingContext2D, layer: Decor['layer']) {
  DECOR.forEach((d, i) => { if (d.layer === layer) paint(c, d, i); });
}
