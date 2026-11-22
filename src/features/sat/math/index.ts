import { rng } from '../rng';
import type { Choice, Option, Question } from '../types';
import { ADVANCED } from './advanced';
import { ALGEBRA } from './algebra';
import { DATA } from './data';
import { GEOMETRY } from './geometry';
import { num, type Template } from './kit';

export const TEMPLATES: Template[] = [...ALGEBRA, ...ADVANCED, ...DATA, ...GEOMETRY];
export const TEMPLATE_BY_ID = new Map(TEMPLATES.map((template) => [template.id, template]));

const LETTERS: Choice[] = ['A', 'B', 'C', 'D'];
/** Seeds stay short so ids are readable and bounded. */
export const SEEDS = 100_000;

export const mathId = (template: Template, seed: number, typed: boolean) =>
  `m.${template.id}.${seed}${typed && template.spr ? '.x' : ''}`;

/** A value fits the answer box: 5 characters, 6 with a minus. */
export const fitsBox = (value: string) =>
  /^-?(\d+|\d*\.\d+|\d+\/\d+)$/.test(value) && value.length <= (value.startsWith('-') ? 6 : 5);

/** "5/3" renders as a stacked fraction. */
export const asMath = (text: string) => {
  if (text.includes('`')) return text;
  const fraction = /^(-?)(\d+)\/(\d+)$/.exec(text);
  if (fraction) return `\`${fraction[1]}\\f{${fraction[2]}}{${fraction[3]}}\``;
  return /^-?\d+(\.\d+)?$/.test(text) ? `\`${num(Number(text))}\`` : text;
};

export function buildMath(id: string): Question | null {
  const parts = /^m\.([a-z0-9]{3,24})\.(\d{1,5})(\.x)?$/.exec(id);
  if (!parts) return null;
  const template = TEMPLATE_BY_ID.get(parts[1]);
  const seed = Number(parts[2]);
  if (!template || seed >= SEEDS || (parts[3] && !template.spr)) return null;

  const random = rng(`${template.id}:${seed}`);
  const draft = template.make(random);
  const base = {
    id,
    section: 'math' as const,
    skill: template.skill,
    difficulty: template.level,
    stem: draft.stem,
    figure: draft.figure,
    explain: draft.explain,
  };
  // A key that does not fit the answer box stays multiple choice.
  if (parts[3] && fitsBox(draft.answer)) return { ...base, answer: draft.answer };

  const all: Array<Omit<Option, 'id'>> = [{ text: asMath(draft.answer) }, ...draft.wrong.map(([text, why]) => ({ text: asMath(text), why }))];
  const order = random.shuffle(all.map((_, i) => i));
  return {
    ...base,
    options: order.map((source, i) => ({ id: LETTERS[i], ...all[source] })),
    answer: LETTERS[order.indexOf(0)],
  };
}
