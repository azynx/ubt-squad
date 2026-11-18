import type { StorySceneState } from '../types/story';

export type ChaseBeat = 'launch' | 'contact' | 'mistake' | 'push' | 'trace' | 'shortcut' | 'drop' | 'brake' | 'decoy' | 'signal' | 'intercept' | 'empty';
export const CHASE_BEATS: ChaseBeat[] = ['launch','contact','mistake','push','trace','shortcut','drop','brake','decoy','signal','intercept','empty'];
export function motion(v0: number, a: number, t: number) {
  if (![v0,a,t].every(Number.isFinite) || v0 < 0 || t < 0) throw new Error('Invalid motion');
  // Braking stops at zero: the interceptor never reverses by accident.
  const movingTime = a < 0 ? Math.min(t, v0 / -a) : t;
  return { position: v0 * movingTime + a * movingTime ** 2 / 2, speed: Math.max(0, v0 + a * t) };
}
export function gateCrossing(v0: number, a: number, distance: number): number {
  if (![v0,a,distance].every(Number.isFinite) || v0 < 0 || distance < 0) return Infinity;
  if (distance === 0) return 0;
  if (Math.abs(a) < 1e-9) return v0 > 0 ? distance / v0 : Infinity;
  const discriminant = v0 ** 2 + 2 * a * distance;
  return discriminant >= 0 ? 2 * distance / (v0 + Math.sqrt(discriminant)) : Infinity;
}
export function integrateMotion(x: number, v: number, a: number, dt: number) {
  const next = motion(v,a,dt); return { position: x + next.position, speed: next.speed };
}
export const gateOpen = (t: number) => Number.isFinite(t) && t >= 3 - 1e-6 && t <= 3.2 + 1e-6;
export function powerSafe(drive: number, stability: number, cooling: number) {
  return [drive,stability,cooling].every(Number.isFinite) && drive+stability+cooling === 100 && drive >= 55 && drive <= 65 && stability >= 20 && cooling >= 15;
}
export function interceptReady(a: number, t: number) {
  return Number.isFinite(a) && Number.isFinite(t) && a >= 0 && t >= 0 && Math.abs(motion(16,a,t).position-80) <= .5 && Math.abs(30*t-120) <= .5 && motion(16,a,t).speed <= 25;
}
export function chaseSolved(beat: ChaseBeat, state: StorySceneState): boolean {
  const v = state.values || {};
  switch(beat) {
    case 'launch': return v.launched === 1;
    case 'contact': return v.watched === 1 && state.answer === 'B';
    case 'mistake': return v.watched === 1;
    case 'push': return v.tested === 1 && powerSafe(v.drive,v.stability,v.cooling);
    case 'trace': return v.watched === 1 && state.answer === '34';
    case 'shortcut': return v.tested === 1 && v.mode === 3;
    case 'drop': return v.crossed === 1 && gateOpen(v.crossTime) && v.crossSpeed > 0 && v.crossSpeed <= 40;
    case 'brake': return v.tested === 1 && v.braking === -5;
    case 'decoy': return v.watched === 1 && v.selectedAt >= 0 && v.selectedAt <= 4 && state.answer === 'right';
    case 'signal': return v.predicted === 1 && Number.isFinite(v.marker) && Math.abs(v.marker-motion(20,2,4).position)<=3;
    case 'intercept': return v.executed === 1 && interceptReady(v.interceptA,v.interceptTime);
    case 'empty': return v.transmitter === 1 && v.fragment === 1 && v.cliffhanger === 1;
  }
}
