import { SPOTS, SPAWN, WORLD, buildSolids, roomAt, type Rect, type Spot } from './map';
import { DECOR_SOLIDS } from './decor';
import { YARD_SOLIDS } from './yard';
import { PARK_SOLIDS } from './park';

/**
 * Rules of the school with no drawing: movement with wall sliding, energy, and the nearest spot.
 * Positions are the character's feet; the body collides as a circle.
 */

export const RADIUS = 14;
const SPEED = 190; // px per second
const TIRED_SPEED = 120;
export const ENERGY_MAX = 100;
/** Below this the student is too tired to start studying. */
export const ENERGY_LOW = 12;

export interface Me {
  x: number; y: number;
  dir: 'down' | 'up' | 'left' | 'right';
  moving: boolean;
  walk: number;
  energy: number;
  room: string;
  resting: boolean;
}

export const newMe = (energy = ENERGY_MAX): Me => ({ x: SPAWN.x, y: SPAWN.y, dir: 'up', moving: false, walk: 0, energy, room: roomAt(SPAWN.x, SPAWN.y), resting: false });

const SOLIDS: Rect[] = [...buildSolids(), ...DECOR_SOLIDS, ...YARD_SOLIDS, ...PARK_SOLIDS];

/** Pushes a circle out of every rect it overlaps (one pass is enough at this speed). */
function resolve(x: number, y: number): [number, number] {
  for (const r of SOLIDS) {
    const cx = Math.max(r.x, Math.min(x, r.x + r.w));
    const cy = Math.max(r.y, Math.min(y, r.y + r.h));
    const dx = x - cx, dy = y - cy;
    const d2 = dx * dx + dy * dy;
    if (d2 >= RADIUS * RADIUS) continue;
    if (d2 > 0.0001) {
      const d = Math.sqrt(d2);
      x = cx + (dx / d) * RADIUS;
      y = cy + (dy / d) * RADIUS;
    } else {
      // The centre is inside the rect: leave by the nearest edge.
      const left = x - r.x, right = r.x + r.w - x, top = y - r.y, bottom = r.y + r.h - y;
      const m = Math.min(left, right, top, bottom);
      if (m === left) x = r.x - RADIUS; else if (m === right) x = r.x + r.w + RADIUS; else if (m === top) y = r.y - RADIUS; else y = r.y + r.h + RADIUS;
    }
  }
  return [Math.max(RADIUS, Math.min(WORLD.w - RADIUS, x)), Math.max(RADIUS, Math.min(WORLD.h - RADIUS, y))];
}

/** One fixed step. ix/iy is the input direction (-1..1, a joystick may be partial). */
export function step(me: Me, ix: number, iy: number, dt: number) {
  const len = Math.hypot(ix, iy);
  me.moving = len > 0.15;
  if (me.moving) {
    me.resting = false;
    const k = Math.min(1, len) / (len || 1);
    const speed = me.energy < ENERGY_LOW ? TIRED_SPEED : SPEED;
    // Move each axis separately so the body slides along walls instead of sticking.
    [me.x, me.y] = resolve(me.x + ix * k * speed * dt, me.y);
    [me.x, me.y] = resolve(me.x, me.y + iy * k * speed * dt);
    me.dir = Math.abs(ix) > Math.abs(iy) ? (ix > 0 ? 'right' : 'left') : iy > 0 ? 'down' : 'up';
    me.walk += dt * 9;
    me.energy = Math.max(0, me.energy - dt * 0.02); // walking tires very slowly
    me.room = roomAt(me.x, me.y);
  } else {
    me.walk = 0;
    if (me.resting) me.energy = Math.min(ENERGY_MAX, me.energy + dt * 0.8);
  }
}

/** The spot within reach, closest first; otherwise a big place (zone) you are standing in. */
export function nearestSpot(me: Me, reach = 46): Spot | null {
  let best: Spot | null = null;
  let bestD = reach * reach;
  for (const s of SPOTS) {
    const d = (s.x - me.x) ** 2 + (s.y - me.y) ** 2;
    if (d < bestD) { bestD = d; best = s; }
  }
  if (best) return best;
  for (const s of SPOTS) {
    const z = s.zone;
    if (z && me.x >= z.x && me.x <= z.x + z.w && me.y >= z.y && me.y <= z.y + z.h) return s;
  }
  return null;
}

/** Studying for `minutes` costs energy: a full bar lasts about two and a half hours. */
export const studyCost = (minutes: number) => Math.min(ENERGY_MAX, minutes * 0.65);
