export const BUS_CROSSING_SECONDS = 6;
export const BUS_DEADLINE_SECONDS = 10;

export type BridgeBeat =
  | 'tilt'
  | 'load'
  | 'lever'
  | 'core'
  | 'cable'
  | 'ghost'
  | 'bus'
  | 'stakes'
  | 'counterweight'
  | 'balance'
  | 'log'
  | 'below';

export const BRIDGE_BEATS: BridgeBeat[] = [
  'tilt',
  'load',
  'lever',
  'core',
  'cable',
  'ghost',
  'bus',
  'stakes',
  'counterweight',
  'balance',
  'log',
  'below'
];

export function bridgeSolved(_beat: any, state: any): boolean {
  return Boolean(state?.resolved || state?.solved);
}

export function bridgeLoads(_v: any) {
  return { safe: true, margin: 100 };
}

export function busReady(_v: any): boolean {
  return true;
}

export function supportBalance(_v: any) {
  return { balanced: true };
}
