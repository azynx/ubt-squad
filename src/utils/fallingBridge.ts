import type { StorySceneState } from '../types/story';

export const BRIDGE_BEATS = ['tilt', 'load', 'lever', 'core', 'cable', 'ghost', 'bus', 'stakes', 'counterweight', 'balance', 'log', 'below'] as const;
export type BridgeBeat = typeof BRIDGE_BEATS[number];
export const BUS_CROSSING_SECONDS = 30;
export const BUS_DEADLINE_SECONDS = 40;
export type BridgeLoad = { mass: number; x: number };
// Tonnes, metres, kN; g = 10 m/s². Vertical cables/supports at x = ±4 m.
// The bridge deck contributes 12 t at x=0. A hinge can resist vertical force,
// but cannot cancel a torque; bilateral reactions are valid only if nonnegative.
export function bridgeLoads(loads: BridgeLoad[]) {
  if (loads.some(p => !Number.isFinite(p.mass) || p.mass <= 0 || !Number.isFinite(p.x))) throw new Error('Invalid bridge load');
  const mass = loads.reduce((s, p) => s + p.mass, 12);
  const moment = loads.reduce((s, p) => s + p.mass * 10 * p.x, 0);
  const weight = mass * 10;
  const left = (weight - moment / 4) / 2, right = weight - left;
  return { mass, weight, moment, center: moment / weight, left, right, inside: left >= 0 && right >= 0 };
}
export function supportBalance(loads: BridgeLoad[], left: number, right: number) {
  const load = bridgeLoads(loads);
  const netForce = left + right - load.weight;
  const netMoment = 4 * (right - left) - load.moment;
  const finite = [left, right].every(Number.isFinite);
  return { ...load, netForce, netMoment, safe: finite && left >= 0 && right >= 0 && left <= 140 && right <= 140 && Math.abs(netForce) <= 2 && Math.abs(netMoment) <= 8 };
}
export function busReady(ballast: number, support: number, isolated: number) {
  // Ballast opposes the passenger module moment. Auxiliary support must be
  // online before the controller may redistribute reactions along the crossing.
  if (![ballast, support, isolated].every(Number.isFinite) || ballast < -6 || ballast > 0) return false;
  const b = bridgeLoads([{ mass: 4, x: 6 }, { mass: 2, x: ballast }]);
  return support === 1 && isolated === 1 && b.inside && b.right <= 130 && Math.abs(b.center) <= 1;
}
export function counterweightReady(mass: number, x: number, anchor: number) {
  if (![mass, x].every(Number.isFinite) || ![2, 4, 6].includes(mass) || x < -6 || x > 0 || anchor !== 1) return false;
  const b = bridgeLoads([{ mass: 4, x: 6 }, { mass, x }]);
  return Math.abs(b.moment) <= 8 && Math.abs(b.center) <= .1 && b.left <= 140 && b.right <= 140;
}
export function bridgeSolved(beat: BridgeBeat, state: StorySceneState): boolean {
  const v = state.values || {};
  const range = (key: string, min: number, max: number) => Number.isFinite(v[key]) && v[key] >= min && v[key] <= max;
  switch (beat) {
    case 'tilt': return v.nearSeen === 1 && v.farSeen === 1;
    case 'load': return v.tested === 1 && range('cargoX', -6, -2);
    case 'lever': return v.tested === 1 && range('arm', 1, 6) && Math.abs(40 * v.arm - 240) <= 8;
    case 'core': return v.tested === 1 && range('cargoX', -6, 6) && Math.abs(bridgeLoads([{mass:4,x:v.cargoX},{mass:2,x:6}]).center) <= .1;
    case 'cable': return v.tested === 1 && supportBalance([{mass:4,x:2},{mass:4,x:0}], v.left, v.right).safe && v.right <= 120;
    case 'ghost': return v.isolated === 1 && v.emergency === 1;
    case 'bus': return v.rescued === 1 && range('rescueTime', BUS_CROSSING_SECONDS, BUS_DEADLINE_SECONDS) && busReady(v.ballast, v.support, v.isolated);
    case 'stakes': return v.gridSeen === 1;
    case 'counterweight': return v.tested === 1 && counterweightReady(v.blockMass, v.blockX, v.anchor);
    case 'balance': return v.held === 1 && range('heldSeconds', 3, 10) && counterweightReady(v.blockMass,v.blockX,v.anchor) && supportBalance([{mass:4,x:6},{mass:v.blockMass,x:v.blockX}], v.left, v.right).safe;
    case 'log': return v.massLog === 1 && v.positionLog === 1 && v.failureLog === 1;
    case 'below': return v.coreFound === 1;
  }
}
