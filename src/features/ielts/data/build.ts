// Compact constructors for course content. Text order is always [ru, kk].
import type { Bi, ChoiceExercise, GapExercise, OrderExercise, TheoryCard, Text, Tone } from '../types';

export const card = (title: Bi, body: Bi, example?: string, tone?: Tone): TheoryCard => ({ title, body, example, tone });

export const ch = (prompt: Bi, options: Text[], answer: number, why: Bi, en?: string): ChoiceExercise => ({
  kind: 'choice', prompt, options, answer, why, en,
});

export const gap = (prompt: Bi, en: string, accept: string[], why: Bi): GapExercise => ({
  kind: 'gap', prompt, en, accept, why,
});

export const ord = (prompt: Bi, parts: string[], why: Bi): OrderExercise => ({ kind: 'order', prompt, parts, why });

/** Answers are compared without case, edge punctuation or repeated spaces. */
export const normalizeAnswer = (value: string) =>
  value
    .toLowerCase()
    .replace(/[’`]/g, "'")
    .replace(/^[\s.,;:!?"']+|[\s.,;:!?"']+$/g, '')
    .replace(/\s+/g, ' ');

export const isAccepted = (value: string, accept: string[]) => {
  const given = normalizeAnswer(value);
  return given.length > 0 && accept.some((item) => normalizeAnswer(item) === given);
};
