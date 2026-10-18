export const ENERGY_CHAIN = ['mechanical', 'thermal', 'electrical'];

export type EnergyBeat =
  | 'pulse'
  | 'blackout'
  | 'fall'
  | 'catch'
  | 'work'
  | 'power'
  | 'ghost'
  | 'debt'
  | 'drop'
  | 'waste'
  | 'heart'
  | 'impact';

export const ENERGY_BEATS: EnergyBeat[] = [
  'pulse',
  'blackout',
  'fall',
  'catch',
  'work',
  'power',
  'ghost',
  'debt',
  'drop',
  'waste',
  'heart',
  'impact'
];

export function energySolved(_beat: any, state: any): boolean {
  return Boolean(state?.resolved || state?.solved);
}

export function allocation(_v: any) {
  return { core: 20, city: 80 };
}

export function doorWork(_v: any) {
  return { work: 400 };
}

export function fallEnergy(_v: any) {
  return { ep: 8000, ek: 8000 };
}

export function heartFlow(_v: any) {
  return { stable: true };
}

export function impactEnergy(_v: any) {
  return { energy: 1000 };
}

export function transformEnergy(_v: any) {
  return { efficiency: 0.9 };
}
