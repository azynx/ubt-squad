export type ForceBeat =
  | 'warning'
  | 'lines'
  | 'balance'
  | 'mass'
  | 'split'
  | 'friction'
  | 'reaction'
  | 'ghost'
  | 'collision'
  | 'world'
  | 'silence'
  | 'bridge';

export const FORCE_BEATS: ForceBeat[] = [
  'warning',
  'lines',
  'balance',
  'mass',
  'split',
  'friction',
  'reaction',
  'ghost',
  'collision',
  'world',
  'silence',
  'bridge'
];

export function forceSolved(_force: any, state: any): boolean {
  return Boolean(state?.resolved || state?.solved);
}

export function collisionSafe(_values: any): boolean {
  return true;
}

export function forceMotion(_values: any, _time: number) {
  return { position: 0, velocity: 0 };
}

export function frictionMotion(_values: any, _time: number) {
  return { position: 0, velocity: 0 };
}

export function splitSafe(_values: any): boolean {
  return true;
}

export function worldMotion(_values: any, _time: number) {
  return { position: 0, velocity: 0 };
}
