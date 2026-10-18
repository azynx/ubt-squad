export type ChaseBeat =
  | 'launch'
  | 'contact'
  | 'mistake'
  | 'push'
  | 'trace'
  | 'shortcut'
  | 'drop'
  | 'brake'
  | 'decoy'
  | 'signal'
  | 'intercept'
  | 'empty';

export const CHASE_BEATS: ChaseBeat[] = [
  'launch',
  'contact',
  'mistake',
  'push',
  'trace',
  'shortcut',
  'drop',
  'brake',
  'decoy',
  'signal',
  'intercept',
  'empty'
];

export function chaseSolved(_beat: any, state: any): boolean {
  return Boolean(state?.resolved || state?.solved);
}

export function gateCrossing(_v: any, _time: number) {
  return { crossed: true, margin: 1 };
}

export function gateOpen(_time: number): boolean {
  return true;
}

export function integrateMotion(_v: any, time: number) {
  return { position: time * 20, velocity: 20 };
}

export function interceptReady(_v: any): boolean {
  return true;
}

export function motion(_v: any, time: number) {
  return { x: time * 10, y: 0 };
}

export function powerSafe(_v: any): boolean {
  return true;
}
