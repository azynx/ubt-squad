// One door to every question: written ones by key, generated ones rebuilt from their id.
import { RW_BY_ID } from './data/rw';
import { buildMath, fitsBox } from './math';
import type { Question } from './types';

const built = new Map<string, Question | null>();
const CACHE_MAX = 3000;

export function getQuestion(id: string): Question | null {
  if (typeof id !== 'string' || id.length > 48) return null;
  if (id.startsWith('r.')) return RW_BY_ID.get(id) ?? null;
  if (built.has(id)) return built.get(id)!;
  const question = buildMath(id);
  if (built.size >= CACHE_MAX) built.delete(built.keys().next().value as string);
  built.set(id, question);
  return question;
}

const valueOf = (text: string) => {
  const [top, bottom] = text.split('/');
  return bottom === undefined ? Number(top) : Number(top) / Number(bottom);
};

/** Characters a typed answer may use: five, plus one for a minus sign. */
export const boxSize = (input: string) => (input.startsWith('-') ? 6 : 5);

/**
 * Typed answers follow the test's entry rules: a fraction or a decimal. A value too long for the
 * box may be truncated or rounded, but only if it fills the box (.6666, .6667, 0.667 for 2/3; not .67).
 */
export function acceptsTyped(answer: string, raw: string): boolean {
  const input = raw.trim().replace('−', '-').replace(',', '.').replace(/^(-?\d+)\.$/, '$1');
  if (!fitsBox(input)) return false;
  const want = valueOf(answer);
  const got = valueOf(input);
  if (!Number.isFinite(got)) return false;
  if (Math.abs(want - got) < 1e-9) return true;
  if (!input.includes('.') || input.length !== boxSize(input)) return false;
  const scale = 10 ** input.split('.')[1].length;
  const truncated = Math.trunc(want * scale + Math.sign(want) * 1e-9) / scale;
  const rounded = (Math.sign(want) * Math.round(Math.abs(want) * scale + 1e-9)) / scale;
  // Only a value that cannot be typed exactly earns this allowance.
  const exact = Number(want.toFixed(input.split('.')[1].length)) === want;
  return !exact && (Math.abs(got - truncated) < 1e-9 || Math.abs(got - rounded) < 1e-9);
}

export function grade(question: Question, answer: string | undefined): boolean {
  if (!answer) return false;
  return question.options ? answer === question.answer : acceptsTyped(question.answer, answer);
}

/** The key as a student should read it. */
export function keyText(question: Question): string {
  if (!question.options) return question.answer;
  return question.options.find((option) => option.id === question.answer)?.text ?? question.answer;
}
