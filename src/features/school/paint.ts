import { FURNITURE, ROOMS, WALL, WORLD, type Floor, type Furniture, type Room } from './map';

/**
 * Paints the whole school once into an offscreen canvas. Each frame then copies only the
 * visible part, so the floor, walls and furniture cost one drawImage instead of hundreds of shapes.
 */

const GOLD = '#c9a24a';
const GOLD_LIGHT = '#e8c97a';
const NAVY = '#101a35';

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
  if (kind === 'marble' || kind === 'corridor') {
    const s = kind === 'marble' ? 80 : 60;
    for (let y = r.y; y < r.y + r.h; y += s) for (let x = r.x; x < r.x + r.w; x += s) {
      const odd = ((x - r.x) / s + (y - r.y) / s) % 2 === 1;
      c.fillStyle = kind === 'marble' ? (odd ? '#d9d1c1' : '#f1ece2') : (odd ? '#1d2234' : '#232a40');
      c.fillRect(x, y, s, s);
    }
    // Marble veins.
    c.strokeStyle = kind === 'marble' ? 'rgba(120,110,95,0.18)' : 'rgba(180,190,220,0.06)';
    c.lineWidth = 1.2;
    for (let i = 0; i < (r.w * r.h) / 9000; i++) {
      let x = r.x + rand() * r.w, y = r.y + rand() * r.h;
      c.beginPath(); c.moveTo(x, y);
      for (let k = 0; k < 4; k++) { x += (rand() - 0.5) * 70; y += (rand() - 0.5) * 70; c.lineTo(x, y); }
      c.stroke();
    }
    if (kind === 'marble') {
      c.strokeStyle = 'rgba(201,162,74,0.55)'; c.lineWidth = 2;
      for (let y = r.y; y < r.y + r.h; y += s) { c.beginPath(); c.moveTo(r.x, y); c.lineTo(r.x + r.w, y); c.stroke(); }
      for (let x = r.x; x < r.x + r.w; x += s) { c.beginPath(); c.moveTo(x, r.y); c.lineTo(x, r.y + r.h); c.stroke(); }
    }
  } else if (kind === 'parquet' || kind === 'wood') {
    const pw = kind === 'parquet' ? 26 : 22, ph = kind === 'parquet' ? 90 : 120;
    for (let x = r.x, col = 0; x < r.x + r.w; x += pw, col++) {
      for (let y = r.y - (col % 2) * (ph / 2); y < r.y + r.h; y += ph) {
        const v = rand() * 14;
        c.fillStyle = kind === 'parquet' ? `rgb(${92 + v},${58 + v * 0.6},${34 + v * 0.4})` : `rgb(${150 + v},${108 + v * 0.7},${70 + v * 0.5})`;
        c.fillRect(x, y, pw - 1.5, ph - 1.5);
      }
    }
  } else if (kind === 'carpet') {
    c.fillStyle = '#163a40'; c.fillRect(r.x, r.y, r.w, r.h);
    c.strokeStyle = 'rgba(232,201,122,0.16)'; c.lineWidth = 2;
    for (let y = r.y + 30; y < r.y + r.h; y += 60) for (let x = r.x + 30; x < r.x + r.w; x += 60) {
      c.beginPath(); c.moveTo(x, y - 12); c.lineTo(x + 12, y); c.lineTo(x, y + 12); c.lineTo(x - 12, y); c.closePath(); c.stroke();
    }
  } else if (kind === 'tile') {
    for (let y = r.y; y < r.y + r.h; y += 30) for (let x = r.x; x < r.x + r.w; x += 30) {
      c.fillStyle = ((x + y) / 30) % 2 ? '#e6eef5' : '#cfdbe6'; c.fillRect(x, y, 29, 29);
    }
  } else {
    for (let y = r.y; y < r.y + r.h; y += 40) for (let x = r.x; x < r.x + r.w; x += 40) {
      c.fillStyle = ((x + y) / 40) % 2 ? '#3a4150' : '#434b5c'; c.fillRect(x, y, 39, 39);
    }
  }
  c.restore();
}

function walls(c: CanvasRenderingContext2D, r: Room) {
  c.fillStyle = NAVY;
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
        c.fillStyle = NAVY;
        if (horizontal) c.fillRect(x + from, y, d.at - from, h); else c.fillRect(x, y + from, w, d.at - from);
        c.fillStyle = GOLD;
        if (horizontal) c.fillRect(x + from, side === 'n' ? y + h - 3 : y, d.at - from, 3); else c.fillRect(side === 'w' ? x + w - 3 : x, y + from, 3, d.at - from);
      }
      if (d.width && d.locked) {
        c.fillStyle = '#4a2a17';
        if (horizontal) c.fillRect(x + d.at, y - 2, d.width, h + 4); else c.fillRect(x - 2, y + d.at, w + 4, d.width);
        c.fillStyle = GOLD_LIGHT;
        const lx = horizontal ? x + d.at + d.width / 2 : x + w / 2, ly = horizontal ? y + h / 2 : y + d.at + d.width / 2;
        c.beginPath(); c.arc(lx, ly, 4, 0, Math.PI * 2); c.fill();
      }
      from = d.at + d.width;
    }
  }
  // Windows on walls that face the outside, with a soft beam of daylight.
  if (r.y <= 80) {
    for (let x = r.x + 40; x < r.x + r.w - 80; x += 120) {
      c.fillStyle = '#9fd3ff'; c.fillRect(x, r.y + 3, 60, 8);
      const g = c.createLinearGradient(0, r.y, 0, r.y + 170);
      g.addColorStop(0, 'rgba(190,225,255,0.22)'); g.addColorStop(1, 'rgba(190,225,255,0)');
      c.fillStyle = g;
      c.beginPath(); c.moveTo(x, r.y + WALL); c.lineTo(x + 60, r.y + WALL); c.lineTo(x + 110, r.y + 180); c.lineTo(x + 30, r.y + 180); c.closePath(); c.fill();
    }
  }
}

const BOOKS = ['#7a1f2b', '#1f4e7a', '#2f6b3a', '#c9a24a', '#5b2a6e', '#a8553a', '#e6dcc8', '#24324f'];

function piece(c: CanvasRenderingContext2D, f: Furniture, rand: () => number) {
  const { x, y, w, h } = f;
  const shadow = () => { c.fillStyle = 'rgba(0,0,0,0.22)'; c.fillRect(x + 4, y + 6, w, h); };
  switch (f.kind) {
    case 'shelf': {
      shadow(); c.fillStyle = '#3b2414'; c.fillRect(x, y, w, h);
      const horizontal = w > h;
      for (let i = 4; i < (horizontal ? w : h) - 4; i += 7) {
        c.fillStyle = BOOKS[Math.floor(rand() * BOOKS.length)];
        if (horizontal) c.fillRect(x + i, y + 4, 5, h - 8); else c.fillRect(x + 4, y + i, w - 8, 5);
      }
      break;
    }
    case 'longTable': case 'desk': case 'teacherDesk': case 'diningTable': case 'labBench': {
      shadow();
      c.fillStyle = f.kind === 'longTable' ? '#4a2b16' : f.kind === 'labBench' ? '#d9dde3' : f.kind === 'diningTable' ? '#f4efe6' : f.kind === 'teacherDesk' ? '#5a3418' : '#b98a5a';
      c.beginPath(); c.roundRect(x, y, w, h, 6); c.fill();
      c.strokeStyle = f.kind === 'longTable' || f.kind === 'teacherDesk' ? GOLD : 'rgba(0,0,0,0.18)'; c.lineWidth = 2; c.stroke();
      if (f.kind === 'longTable') {
        for (let lx = x + 60; lx < x + w - 30; lx += 120) {
          const g = c.createRadialGradient(lx, y + h / 2, 2, lx, y + h / 2, 70);
          g.addColorStop(0, 'rgba(255,230,150,0.35)'); g.addColorStop(1, 'rgba(255,230,150,0)');
          c.fillStyle = g; c.beginPath(); c.arc(lx, y + h / 2, 70, 0, Math.PI * 2); c.fill();
          c.fillStyle = '#1f6b45'; c.beginPath(); c.ellipse(lx, y + h / 2, 12, 7, 0, 0, Math.PI * 2); c.fill();
          c.fillStyle = GOLD; c.fillRect(lx - 1, y + h / 2 - 1, 2, 2);
        }
      }
      if (f.kind === 'labBench') for (let fx = x + 30; fx < x + w; fx += 60) { c.fillStyle = ['#4fd1c5', '#f6ad55', '#9f7aea'][Math.floor(rand() * 3)]; c.beginPath(); c.arc(fx, y + h / 2, 7, 0, Math.PI * 2); c.fill(); }
      if (f.kind === 'diningTable') { c.fillStyle = '#c9a24a'; c.beginPath(); c.arc(x + w / 2, y + h / 2, 6, 0, Math.PI * 2); c.fill(); }
      break;
    }
    case 'board': c.fillStyle = '#2f4a3a'; c.fillRect(x, y, w, h); c.strokeStyle = '#8a6240'; c.lineWidth = 4; c.strokeRect(x, y, w, h); break;
    case 'sofa': {
      shadow(); c.fillStyle = '#6e1a2a'; c.beginPath(); c.roundRect(x, y, w, h, 14); c.fill();
      c.fillStyle = '#8a2436'; c.beginPath(); c.roundRect(x + 10, y + 10, w - 20, h - 22, 10); c.fill();
      c.strokeStyle = GOLD; c.lineWidth = 2; c.beginPath(); c.roundRect(x, y, w, h, 14); c.stroke();
      break;
    }
    case 'plant':
      c.fillStyle = '#7a4b2a'; c.beginPath(); c.arc(x + w / 2, y + h / 2, w / 2, 0, Math.PI * 2); c.fill();
      for (let i = 0; i < 7; i++) { c.fillStyle = i % 2 ? '#2f7d4a' : '#3f9a5c'; c.beginPath(); c.arc(x + w / 2 + Math.cos(i) * 9, y + h / 2 + Math.sin(i * 1.7) * 9, 9, 0, Math.PI * 2); c.fill(); }
      break;
    case 'counter': {
      shadow(); c.fillStyle = '#9aa6b2'; c.beginPath(); c.roundRect(x, y, w, h, 8); c.fill();
      const food = ['#e8b04a', '#c0612f', '#f5e6c8', '#7cc46b', '#d14b4b'];
      for (let i = 0; i < 5; i++) { c.fillStyle = food[i]; c.beginPath(); c.arc(x + 30 + i * 55, y + h / 2, 11, 0, Math.PI * 2); c.fill(); }
      break;
    }
    case 'leaderboard': {
      c.fillStyle = '#0b1226'; c.fillRect(x, y, w, h); c.strokeStyle = GOLD; c.lineWidth = 3; c.strokeRect(x, y, w, h);
      c.fillStyle = GOLD_LIGHT; c.font = '900 12px Manrope, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('★ LEADERBOARD ★', x + w / 2, y + 12);
      break;
    }
    case 'fountain': {
      const cx = x + w / 2, cy = y + h / 2;
      c.fillStyle = '#cfc6b4'; c.beginPath(); c.arc(cx, cy, w / 2, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#5fb3d9'; c.beginPath(); c.arc(cx, cy, w / 2 - 10, 0, Math.PI * 2); c.fill();
      c.strokeStyle = GOLD; c.lineWidth = 3; c.beginPath(); c.arc(cx, cy, w / 2, 0, Math.PI * 2); c.stroke();
      c.fillStyle = '#e9e3d6'; c.beginPath(); c.arc(cx, cy, 14, 0, Math.PI * 2); c.fill();
      break;
    }
    case 'statue':
      c.fillStyle = '#b8b2a6'; c.fillRect(x, y, w, h); c.fillStyle = '#e4ded2'; c.beginPath(); c.arc(x + w / 2, y + h / 2, w / 3, 0, Math.PI * 2); c.fill();
      c.strokeStyle = GOLD; c.lineWidth = 2; c.strokeRect(x, y, w, h); break;
    case 'piano':
      shadow(); c.fillStyle = '#121212'; c.beginPath(); c.roundRect(x, y, w, h, 10); c.fill();
      c.fillStyle = '#f2f2f2'; c.fillRect(x + 10, y + h - 18, w - 20, 10); break;
  }
}

function plaque(c: CanvasRenderingContext2D, r: Room) {
  const label = r.kk.toUpperCase();
  c.font = '800 13px Manrope, sans-serif';
  const w = c.measureText(label).width + 22;
  const door = r.doors[0];
  let x = r.x + r.w / 2, y = r.y + r.h + 18;
  if (door.side === 's') { x = r.x + door.at + door.width / 2; y = r.y + r.h + 18; }
  if (door.side === 'n') { x = r.x + door.at + door.width / 2; y = r.y - 14; }
  if (door.side === 'w') { x = r.x - w / 2 - 6; y = r.y + door.at - 14; }
  c.fillStyle = 'rgba(11,18,38,0.88)'; c.beginPath(); c.roundRect(x - w / 2, y - 11, w, 22, 6); c.fill();
  c.strokeStyle = GOLD; c.lineWidth = 1.5; c.stroke();
  c.fillStyle = GOLD_LIGHT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(label, x, y + 1);
}

export function paintWorld(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = WORLD.w; canvas.height = WORLD.h;
  const c = canvas.getContext('2d')!;
  floor(c, { x: 0, y: 0, w: WORLD.w, h: WORLD.h }, 'corridor');
  // Red carpet from the entrance to the hall.
  c.fillStyle = '#7a1426'; c.fillRect(1300, 1120, 120, WORLD.h - 1120);
  c.fillStyle = GOLD; c.fillRect(1300, 1120, 4, WORLD.h - 1120); c.fillRect(1416, 1120, 4, WORLD.h - 1120);
  for (const r of ROOMS) floor(c, r, r.floor);
  // Carpet runner inside the hall up to the leaderboard.
  c.fillStyle = '#7a1426'; c.fillRect(1310, 612, 100, 518);
  c.fillStyle = GOLD; c.fillRect(1310, 612, 3, 518); c.fillRect(1407, 612, 3, 518);
  // Chandeliers: warm pools of light in the hall.
  for (const [lx, ly] of [[1080, 760], [1640, 760], [1080, 980], [1640, 980]]) {
    const g = c.createRadialGradient(lx, ly, 4, lx, ly, 150);
    g.addColorStop(0, 'rgba(255,225,150,0.38)'); g.addColorStop(1, 'rgba(255,225,150,0)');
    c.fillStyle = g; c.beginPath(); c.arc(lx, ly, 150, 0, Math.PI * 2); c.fill();
  }
  const rand = rng(42);
  for (const f of FURNITURE) piece(c, f, rand);
  for (const r of ROOMS) walls(c, r);
  for (const r of ROOMS) plaque(c, r);
  // The school crest at the entrance.
  c.font = '900 30px Unbounded, Manrope, sans-serif'; c.textAlign = 'center'; c.fillStyle = GOLD_LIGHT;
  c.fillText('SQUAD ACADEMY', 1360, 1240);
  c.font = '700 14px Manrope, sans-serif'; c.fillStyle = 'rgba(232,201,122,0.75)';
  c.fillText('ҰБТ · IELTS · OLYMPIAD', 1360, 1266);
  return canvas;
}
