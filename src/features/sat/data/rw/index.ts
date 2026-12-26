import type { Question } from '../../types';
import { BOUNDARIES, FORM } from './conventions';
import { CROSSTEXT, STRUCTURE } from './craft';
import { SYNTHESIS, TRANSITIONS } from './expression';
import { CENTRAL, EVIDENCE, INFERENCE } from './ideas';
import { QUANT } from './quant';
import { WORDS } from './words';

export const RW_BANK: Question[] = [
  ...WORDS, ...STRUCTURE, ...CROSSTEXT,
  ...CENTRAL, ...EVIDENCE, ...QUANT, ...INFERENCE,
  ...BOUNDARIES, ...FORM,
  ...TRANSITIONS, ...SYNTHESIS,
];

export const RW_BY_ID = new Map(RW_BANK.map((question) => [question.id, question]));
