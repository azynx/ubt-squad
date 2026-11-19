/**
 * SQUAD School: the map as plain data (no drawing, no React).
 * Rooms are islands inside a marble corridor; walls are generated from each room's sides minus its doors.
 * Units are world pixels.
 */

export type Floor = 'marble' | 'wood' | 'parquet' | 'carpet' | 'tile' | 'lab';
export type Side = 'n' | 's' | 'e' | 'w';

export interface Room {
  id: string;
  kk: string;
  ru: string;
  x: number; y: number; w: number; h: number;
  floor: Floor;
  doors: { side: Side; at: number; width: number; locked?: boolean }[];
}

export type FurnitureKind = 'shelf' | 'longTable' | 'desk' | 'teacherDesk' | 'board' | 'sofa' | 'plant'
  | 'counter' | 'diningTable' | 'leaderboard' | 'statue' | 'fountain' | 'piano' | 'labBench';

export interface Furniture { kind: FurnitureKind; x: number; y: number; w: number; h: number; solid: boolean }

export type SpotKind = 'study' | 'eat' | 'rest' | 'board' | 'lab';
export interface Spot {
  id: string;
  kind: SpotKind;
  x: number; y: number;
  room: string;
  /** For study spots: what the desk opens. 'pick' lets the student choose. */
  open?: 'pick' | 'history' | 'math' | 'physics';
}

export const WORLD = { w: 2400, h: 1500 };
export const WALL = 16;
export const SPAWN = { x: 1340, y: 1400 };

export const ROOMS: Room[] = [
  { id: 'library', kk: 'Кітапхана', ru: 'Библиотека', x: 80, y: 80, w: 700, h: 600, floor: 'parquet', doors: [{ side: 's', at: 300, width: 100 }, { side: 'e', at: 420, width: 90 }] },
  { id: 'lounge', kk: 'Демалыс аймағы', ru: 'Зона отдыха', x: 80, y: 780, w: 700, h: 520, floor: 'carpet', doors: [{ side: 'n', at: 300, width: 100 }, { side: 'e', at: 300, width: 90 }] },
  { id: 'history', kk: 'Тарих кабинеті', ru: 'Кабинет истории', x: 880, y: 80, w: 300, h: 390, floor: 'wood', doors: [{ side: 's', at: 110, width: 80 }] },
  { id: 'math', kk: 'Математика кабинеті', ru: 'Кабинет математики', x: 1210, y: 80, w: 300, h: 390, floor: 'wood', doors: [{ side: 's', at: 110, width: 80 }] },
  { id: 'physics', kk: 'Физика кабинеті', ru: 'Кабинет физики', x: 1540, y: 80, w: 300, h: 390, floor: 'wood', doors: [{ side: 's', at: 110, width: 80 }] },
  { id: 'hall', kk: 'Үлкен зал', ru: 'Большой зал', x: 880, y: 570, w: 960, h: 560, floor: 'marble', doors: [{ side: 'n', at: 430, width: 100 }, { side: 's', at: 420, width: 120 }, { side: 'w', at: 230, width: 100 }, { side: 'e', at: 230, width: 100 }] },
  { id: 'lab', kk: 'Зертхана', ru: 'Лаборатория', x: 1940, y: 80, w: 380, h: 390, floor: 'lab', doors: [{ side: 's', at: 150, width: 80, locked: true }] },
  { id: 'canteen', kk: 'Асхана', ru: 'Столовая', x: 1940, y: 570, w: 380, h: 730, floor: 'tile', doors: [{ side: 'w', at: 230, width: 100 }] },
];

export const roomName = (id: string, lang: 'kk' | 'ru') => {
  const r = ROOMS.find((x) => x.id === id);
  return r ? r[lang] : lang === 'ru' ? 'Коридор' : 'Дәліз';
};

const F = (kind: FurnitureKind, x: number, y: number, w: number, h: number, solid = true): Furniture => ({ kind, x, y, w, h, solid });

function classroom(rx: number): Furniture[] {
  const out: Furniture[] = [F('board', rx + 50, 92, 200, 18), F('teacherDesk', rx + 105, 130, 90, 36)];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) out.push(F('desk', rx + 40 + c * 140, 210 + r * 76, 80, 34));
  out.push(F('plant', rx + 252, 96, 30, 30));
  return out;
}

export const FURNITURE: Furniture[] = [
  // Library: shelves along the walls, four long reading tables.
  F('shelf', 96, 96, 300, 36), F('shelf', 470, 96, 290, 36), F('shelf', 96, 150, 36, 380), F('shelf', 728, 150, 36, 240),
  F('longTable', 220, 210, 360, 54), F('longTable', 220, 340, 360, 54), F('longTable', 220, 470, 360, 54),
  F('plant', 100, 620, 34, 34), F('plant', 726, 620, 34, 34),
  // Lounge: sofas, a piano, plants.
  F('sofa', 130, 860, 200, 60), F('sofa', 470, 860, 200, 60), F('sofa', 130, 1120, 200, 60), F('sofa', 470, 1120, 200, 60),
  F('piano', 330, 990, 120, 70), F('plant', 96, 1250, 34, 34), F('plant', 730, 1250, 34, 34),
  // Classrooms.
  ...classroom(880), ...classroom(1210), ...classroom(1540),
  // Hall: leaderboard wall, statue, fountain, plants.
  F('leaderboard', 1180, 586, 360, 40), F('fountain', 1300, 790, 120, 120), F('statue', 960, 640, 50, 50), F('statue', 1730, 640, 50, 50),
  F('plant', 900, 1080, 34, 34), F('plant', 1786, 1080, 34, 34),
  // Lab (closed for now): benches.
  F('labBench', 1980, 170, 300, 44), F('labBench', 1980, 290, 300, 44),
  // Canteen: counter and tables.
  F('counter', 1990, 600, 280, 50),
  F('diningTable', 1990, 760, 110, 70), F('diningTable', 2160, 760, 110, 70), F('diningTable', 1990, 920, 110, 70),
  F('diningTable', 2160, 920, 110, 70), F('diningTable', 1990, 1080, 110, 70), F('diningTable', 2160, 1080, 110, 70),
];

function deskSpots(room: Room, open: Spot['open']): Spot[] {
  const out: Spot[] = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) out.push({ id: `${room.id}-d${r}${c}`, kind: 'study', room: room.id, open, x: room.x + 80 + c * 140, y: 262 + r * 76 });
  return out;
}

export const SPOTS: Spot[] = [
  // Library seats: both sides of every table.
  ...[210, 340, 470].flatMap((ty, t) => [0, 1, 2].flatMap((i) => [
    { id: `lib-${t}-${i}n`, kind: 'study' as const, room: 'library', open: 'pick' as const, x: 270 + i * 130, y: ty - 18 },
    { id: `lib-${t}-${i}s`, kind: 'study' as const, room: 'library', open: 'pick' as const, x: 270 + i * 130, y: ty + 72 },
  ])),
  ...deskSpots(ROOMS[2], 'history'), ...deskSpots(ROOMS[3], 'math'), ...deskSpots(ROOMS[4], 'physics'),
  { id: 'sofa-1', kind: 'rest', room: 'lounge', x: 230, y: 940 }, { id: 'sofa-2', kind: 'rest', room: 'lounge', x: 570, y: 940 },
  { id: 'sofa-3', kind: 'rest', room: 'lounge', x: 230, y: 1100 }, { id: 'sofa-4', kind: 'rest', room: 'lounge', x: 570, y: 1100 },
  { id: 'board', kind: 'board', room: 'hall', x: 1360, y: 640 },
  { id: 'counter', kind: 'eat', room: 'canteen', x: 2130, y: 680 },
  { id: 'lab-door', kind: 'lab', room: 'lab', x: 2130, y: 500 },
];

export interface Rect { x: number; y: number; w: number; h: number }

/** Walls of every room (sides minus doors, locked doors stay solid), the world edge, and solid furniture. */
export function buildSolids(): Rect[] {
  const out: Rect[] = [];
  for (const r of ROOMS) {
    const sides: [Side, number, number, number][] = [['n', r.x, r.y, r.w], ['s', r.x, r.y + r.h - WALL, r.w], ['w', r.x, r.y, r.h], ['e', r.x + r.w - WALL, r.y, r.h]];
    for (const [side, sx, sy, len] of sides) {
      const gaps = r.doors.filter((d) => d.side === side && !d.locked).map((d) => [d.at, d.at + d.width] as const).sort((a, b) => a[0] - b[0]);
      let from = 0;
      for (const [a, b] of [...gaps, [len, len] as const]) {
        if (a > from) out.push(side === 'n' || side === 's' ? { x: sx + from, y: sy, w: a - from, h: WALL } : { x: sx, y: sy + from, w: WALL, h: a - from });
        from = b;
      }
    }
  }
  out.push({ x: 0, y: 0, w: WORLD.w, h: 20 }, { x: 0, y: WORLD.h - 20, w: WORLD.w, h: 20 }, { x: 0, y: 0, w: 20, h: WORLD.h }, { x: WORLD.w - 20, y: 0, w: 20, h: WORLD.h });
  for (const f of FURNITURE) if (f.solid) out.push({ x: f.x, y: f.y, w: f.w, h: f.h });
  return out;
}

export function roomAt(x: number, y: number): string {
  const r = ROOMS.find((q) => x >= q.x && x <= q.x + q.w && y >= q.y && y <= q.y + q.h);
  return r ? r.id : 'corridor';
}
