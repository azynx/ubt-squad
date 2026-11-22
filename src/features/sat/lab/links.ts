// Which animated explanation belongs to which question skill. Kept apart from the Lab so the
// practice screen does not download it up front.
import type { SkillId } from '../types';
import type { FamilyId } from './model/functions';
import type { SolidId } from './model/solids';

export type Visual =
  | { lab: 'functions'; family: FamilyId }
  | { lab: 'solids'; solid: SolidId }
  | { lab: 'trig' }
  | { lab: 'square' };

const BY_SKILL: Partial<Record<SkillId, Visual>> = {
  linear1: { lab: 'functions', family: 'linear' },
  linear2: { lab: 'functions', family: 'linear' },
  linfn: { lab: 'functions', family: 'linear' },
  systems: { lab: 'functions', family: 'linear' },
  inequalities: { lab: 'functions', family: 'linear' },
  twovar: { lab: 'functions', family: 'linear' },
  equivalent: { lab: 'square' },
  nonlinear: { lab: 'functions', family: 'quadratic' },
  nlsystems: { lab: 'functions', family: 'quadratic' },
  nlfn: { lab: 'functions', family: 'quadratic' },
  area: { lab: 'solids', solid: 'cylinder' },
  trig: { lab: 'trig' },
};

// A few templates have a closer picture than their skill's default.
const BY_TEMPLATE: Record<string, Visual> = {
  nlfn1: { lab: 'functions', family: 'exponential' },
  nlfn3: { lab: 'functions', family: 'exponential' },
  area1: { lab: 'solids', solid: 'cuboid' },
  area3: { lab: 'solids', solid: 'cube' },
};

export function visualFor(questionId: string, skill: SkillId): Visual | null {
  const template = questionId.startsWith('m.') ? questionId.split('.')[1] : '';
  return BY_TEMPLATE[template] ?? BY_SKILL[skill] ?? null;
}
