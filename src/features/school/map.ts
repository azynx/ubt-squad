/**
 * SQUAD School: the map as plain data (no drawing, no React).
 * Seen in 3/4 view: every room shows its back (north) wall as a tall face, the building's
 * front faces the yard. Rooms are islands in a corridor; walls come from each room's sides minus doors.
 * Units are world pixels (the art is drawn at one art pixel per PIX world pixels).
 */

export type Floor = 'marble' | 'wood' | 'parquet' | 'carpet' | 'tile' | 'lab';
export type Side = 'n' | 's' | 'e' | 'w';

export interface Room {
  id: string;
  kk: string;
  ru: string;
  x: number; y: number; w: number; h: number;
  floor: Floor;
  /** Colour of the back wall above the wood panelling. */
  paper: string;
  doors: { side: Side; at: number; width: number; locked?: boolean }[];
}

export type FurnitureKind = 'shelf' | 'wallShelf' | 'longTable' | 'desk' | 'teacherDesk' | 'board' | 'sofa' | 'plant'
  | 'counter' | 'diningTable' | 'leaderboard' | 'statue' | 'fountain' | 'piano' | 'labBench';

export interface Furniture { kind: FurnitureKind; x: number; y: number; w: number; h: number; solid: boolean }

export type SpotKind = 'study' | 'eat' | 'rest' | 'board' | 'lab' | 'piano' | 'chess' | 'shop' | 'dance' | 'runner' | 'calm' | 'party';
export interface Spot {
  id: string;
  kind: SpotKind;
  x: number; y: number;
  room: string;
  /** For study spots: what the desk opens. 'pick' lets the student choose. */
  open?: 'pick' | 'history' | 'math' | 'physics';
  /** A big place (a dance floor, a garden): standing anywhere inside it is enough to start. */
  zone?: Rect;
  /** A sign floating over the place so it can be found from afar. */
  sign?: { icon: string; kk: string; ru: string; x: number; y: number };
}

/** World pixels per art pixel: the school is drawn at half resolution and scaled up crisply. */
export const PIX = 2;
export const WORLD = { w: 2400, h: 3000 };
/** The yard ends at the fence; the park lies beyond the gate. */
export const PARK_Y = 2100;
export const WALL = 16;
/** Height of a back wall's visible face. */
export const FACE = 70;
/** The building's front wall, seen from the yard, and its entrance. */
export const FACADE = { y: 1480, h: 160, doorX: 1300, doorW: 120 };
export const SPAWN = { x: 1360, y: 1960 };

export const ROOMS: Room[] = [
  { id: 'library', kk: 'Кітапхана', ru: 'Библиотека', x: 80, y: 80, w: 700, h: 600, floor: 'parquet', paper: '#2f4a3a', doors: [{ side: 's', at: 300, width: 100 }, { side: 'e', at: 420, width: 90 }] },
  { id: 'lounge', kk: 'Демалыс аймағы', ru: 'Зона отдыха', x: 80, y: 780, w: 700, h: 520, floor: 'carpet', paper: '#5a2a3a', doors: [{ side: 'n', at: 300, width: 100 }, { side: 'e', at: 300, width: 90 }] },
  { id: 'history', kk: 'Тарих кабинеті', ru: 'Кабинет истории', x: 880, y: 80, w: 300, h: 390, floor: 'wood', paper: '#d9c9a3', doors: [{ side: 's', at: 110, width: 80 }] },
  { id: 'math', kk: 'Математика кабинеті', ru: 'Кабинет математики', x: 1210, y: 80, w: 300, h: 390, floor: 'wood', paper: '#a9c4d9', doors: [{ side: 's', at: 110, width: 80 }] },
  { id: 'physics', kk: 'Физика кабинеті', ru: 'Кабинет физики', x: 1540, y: 80, w: 300, h: 390, floor: 'wood', paper: '#b9d3b0', doors: [{ side: 's', at: 110, width: 80 }] },
  { id: 'hall', kk: 'Үлкен зал', ru: 'Большой зал', x: 880, y: 570, w: 960, h: 560, floor: 'marble', paper: '#e9dcc3', doors: [{ side: 'n', at: 150, width: 100 }, { side: 's', at: 420, width: 120 }, { side: 'w', at: 230, width: 100 }, { side: 'e', at: 230, width: 100 }] },
  { id: 'lab', kk: 'Зертхана', ru: 'Лаборатория', x: 1940, y: 80, w: 380, h: 390, floor: 'lab', paper: '#8fa3b8', doors: [{ side: 's', at: 150, width: 80 }] },
  { id: 'canteen', kk: 'Асхана', ru: 'Столовая', x: 1940, y: 570, w: 380, h: 730, floor: 'tile', paper: '#f2d9a6', doors: [{ side: 'w', at: 230, width: 100 }] },
];

export const roomName = (id: string, lang: 'kk' | 'ru') => {
  const r = ROOMS.find((x) => x.id === id);
  if (r) return r[lang];
  if (id === 'yard') return lang === 'ru' ? 'Школьный двор' : 'Мектеп ауласы';
  if (id === 'park') return lang === 'ru' ? 'Парк' : 'Саябақ';
  return lang === 'ru' ? 'Коридор' : 'Дәліз';
};

const F = (kind: FurnitureKind, x: number, y: number, w: number, h: number, solid = true): Furniture => ({ kind, x, y, w, h, solid });

/** Desk rows in a classroom start here; a desk's seat (spot) is 52 px below its top. */
export const DESK_Y = 236;
export const DESK_STEP = 70;

function classroom(rx: number): Furniture[] {
  // The board hangs on the back wall face (the face itself is solid).
  const out: Furniture[] = [F('board', rx + 50, 102, 200, 54, false), F('teacherDesk', rx + 105, 178, 90, 36)];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) out.push(F('desk', rx + 40 + c * 140, DESK_Y + r * DESK_STEP, 80, 34));
  out.push(F('plant', rx + 252, 176, 30, 30));
  return out;
}

export const FURNITURE: Furniture[] = [
  // Library: tall bookcases against the back wall and the sides, three long reading tables.
  F('wallShelf', 100, 98, 260, 68, false), F('wallShelf', 500, 98, 260, 68, false),
  F('shelf', 96, 190, 36, 340), F('shelf', 728, 190, 36, 200),
  F('longTable', 220, 210, 360, 54), F('longTable', 220, 340, 360, 54), F('longTable', 220, 470, 360, 54),
  F('plant', 100, 620, 34, 34), F('plant', 726, 620, 34, 34),
  // Lounge: sofas, a piano, plants.
  F('sofa', 130, 885, 200, 60), F('sofa', 470, 885, 200, 60), F('sofa', 130, 1120, 200, 60), F('sofa', 470, 1120, 200, 60),
  F('piano', 330, 1000, 120, 70), F('plant', 96, 1250, 34, 34), F('plant', 730, 1250, 34, 34),
  // Classrooms.
  ...classroom(880), ...classroom(1210), ...classroom(1540),
  // Hall: the leaderboard on the back wall, busts, the fountain, plants.
  F('leaderboard', 1180, 594, 360, 58, false), F('fountain', 1300, 790, 120, 120),
  F('statue', 960, 680, 50, 50), F('statue', 1730, 680, 50, 50),
  F('plant', 900, 1080, 34, 34), F('plant', 1786, 1080, 34, 34),
  // Lab: two benches for experiments.
  F('labBench', 1980, 196, 300, 44), F('labBench', 1980, 316, 300, 44),
  // Canteen: counter and tables.
  F('counter', 1990, 670, 280, 50),
  F('diningTable', 1990, 800, 110, 70), F('diningTable', 2160, 800, 110, 70), F('diningTable', 1990, 950, 110, 70),
  F('diningTable', 2160, 950, 110, 70), F('diningTable', 1990, 1100, 110, 70), F('diningTable', 2160, 1100, 110, 70),
];

function deskSpots(room: Room, open: Spot['open']): Spot[] {
  const out: Spot[] = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) out.push({ id: `${room.id}-d${r}${c}`, kind: 'study', room: room.id, open, x: room.x + 80 + c * 140, y: DESK_Y + 52 + r * DESK_STEP });
  return out;
}

export const SPOTS: Spot[] = [
  // Library seats: both sides of every table.
  ...[210, 340, 470].flatMap((ty, t) => [0, 1, 2].flatMap((i) => [
    { id: `lib-${t}-${i}n`, kind: 'study' as const, room: 'library', open: 'pick' as const, x: 270 + i * 130, y: ty - 18 },
    { id: `lib-${t}-${i}s`, kind: 'study' as const, room: 'library', open: 'pick' as const, x: 270 + i * 130, y: ty + 72 },
  ])),
  ...deskSpots(ROOMS[2], 'history'), ...deskSpots(ROOMS[3], 'math'), ...deskSpots(ROOMS[4], 'physics'),
  { id: 'sofa-1', kind: 'rest', room: 'lounge', x: 230, y: 965 }, { id: 'sofa-2', kind: 'rest', room: 'lounge', x: 570, y: 965 },
  { id: 'sofa-3', kind: 'rest', room: 'lounge', x: 230, y: 1100 }, { id: 'sofa-4', kind: 'rest', room: 'lounge', x: 570, y: 1100 },
  { id: 'piano', kind: 'piano', room: 'lounge', x: 390, y: 1112 }, { id: 'chess', kind: 'chess', room: 'lounge', x: 616, y: 1028 },
  { id: 'board', kind: 'board', room: 'hall', x: 1360, y: 690 },
  { id: 'counter', kind: 'eat', room: 'canteen', x: 2130, y: 740 },
  { id: 'lab-1', kind: 'lab', room: 'lab', x: 2060, y: 272, zone: { x: 1956, y: 166, w: 348, h: 288 }, sign: { icon: '🔬', kk: 'Зертхана ашық', ru: 'Лаборатория открыта', x: 2130, y: 520 } }, { id: 'lab-2', kind: 'lab', room: 'lab', x: 2200, y: 272 },
  { id: 'lab-3', kind: 'lab', room: 'lab', x: 2060, y: 392 }, { id: 'lab-4', kind: 'lab', room: 'lab', x: 2200, y: 392 },
  // The yard: benches to rest, a drinks machine, the notice board with the leaders.
  { id: 'bench-y1', kind: 'rest', room: 'yard', x: 1850, y: 1790 }, { id: 'bench-y2', kind: 'rest', room: 'yard', x: 2090, y: 1790 },
  { id: 'vending-y', kind: 'eat', room: 'yard', x: 1600, y: 1720 },
  { id: 'notice-y', kind: 'board', room: 'yard', x: 1110, y: 1720 },
  // The park: a shop, an open-air disco, the running track, a quiet garden and a games table.
  { id: 'shop', kind: 'shop', room: 'park', x: 1920, y: 2372, zone: { x: 1740, y: 2330, w: 360, h: 110 }, sign: { icon: '🛒', kk: 'Дүкен', ru: 'Магазин', x: 1920, y: 2112 } },
  { id: 'disco', kind: 'dance', room: 'park', x: 520, y: 2420, zone: { x: 250, y: 2215, w: 540, h: 375 }, sign: { icon: '🪩', kk: 'Дискотека', ru: 'Дискотека', x: 520, y: 2118 } },
  { id: 'run', kind: 'runner', room: 'park', x: 680, y: 2700, zone: { x: 210, y: 2640, w: 940, h: 150 }, sign: { icon: '🏃', kk: 'SQUAD Run', ru: 'SQUAD Run', x: 680, y: 2580 } },
  { id: 'calm', kind: 'calm', room: 'park', x: 2200, y: 2800, zone: { x: 2030, y: 2660, w: 340, h: 260 }, sign: { icon: '🌿', kk: 'Антистресс', ru: 'Антистресс', x: 2200, y: 2690 } },
  { id: 'party', kind: 'party', room: 'park', x: 1910, y: 2612, zone: { x: 1790, y: 2450, w: 240, h: 220 }, sign: { icon: '🎲', kk: 'Сынып ойындары', ru: 'Игры для класса', x: 1910, y: 2455 } },
  { id: 'bench-p1', kind: 'rest', room: 'park', x: 1180, y: 2338 }, { id: 'bench-p2', kind: 'rest', room: 'park', x: 1540, y: 2338 },
];

export interface Rect { x: number; y: number; w: number; h: number }

/** Walls of every room (back walls include their face), the building front, the world edge, solid furniture. */
export function buildSolids(): Rect[] {
  const out: Rect[] = [];
  for (const r of ROOMS) {
    const sides: [Side, number, number, number][] = [['n', r.x, r.y, r.w], ['s', r.x, r.y + r.h - WALL, r.w], ['w', r.x, r.y, r.h], ['e', r.x + r.w - WALL, r.y, r.h]];
    for (const [side, sx, sy, len] of sides) {
      const gaps = r.doors.filter((d) => d.side === side && !d.locked).map((d) => [d.at, d.at + d.width] as const).sort((a, b) => a[0] - b[0]);
      let from = 0;
      const depth = side === 'n' ? WALL + FACE : WALL;
      for (const [a, b] of [...gaps, [len, len] as const]) {
        if (a > from) out.push(side === 'n' || side === 's' ? { x: sx + from, y: sy, w: a - from, h: depth } : { x: sx, y: sy + from, w: WALL, h: a - from });
        from = b;
      }
    }
  }
  // The building front: solid except the entrance.
  out.push({ x: 0, y: FACADE.y, w: FACADE.doorX, h: FACADE.h }, { x: FACADE.doorX + FACADE.doorW, y: FACADE.y, w: WORLD.w - FACADE.doorX - FACADE.doorW, h: FACADE.h });
  out.push({ x: 0, y: 0, w: WORLD.w, h: 20 }, { x: 0, y: WORLD.h - 30, w: WORLD.w, h: 30 }, { x: 0, y: 0, w: 20, h: WORLD.h }, { x: WORLD.w - 20, y: 0, w: 20, h: WORLD.h });
  for (const f of FURNITURE) if (f.solid) out.push({ x: f.x, y: f.y, w: f.w, h: f.h });
  return out;
}

export function roomAt(x: number, y: number): string {
  if (y > PARK_Y) return 'park';
  if (y > FACADE.y + FACADE.h) return 'yard';
  const r = ROOMS.find((q) => x >= q.x && x <= q.x + q.w && y >= q.y && y <= q.y + q.h);
  return r ? r.id : 'corridor';
}
