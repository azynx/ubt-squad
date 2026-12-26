// Shorthand for writing mock tests: keeps each test file compact and the shapes consistent.
import type { ListeningLine, ListeningQuestion, ListeningSet, ReadingQuestion, ReadingSet } from '../types';

const W = (ru: string, kk: string) => [ru, kk] as const;

/* Reading */
export const tf = (id: string, statement: string, answer: 'TRUE' | 'FALSE' | 'NOT GIVEN', evidence: string | undefined, ru: string, kk: string): ReadingQuestion =>
  ({ id, kind: 'tfng', statement, answer, ...(evidence ? { evidence } : {}), why: W(ru, kk) });
export const mc = (id: string, question: string, options: string[], answer: number, evidence: string, ru: string, kk: string): ReadingQuestion =>
  ({ id, kind: 'mcq', question, options, answer, evidence, why: W(ru, kk) });
export const gp = (id: string, sentence: string, accept: string[], evidence: string, ru: string, kk: string): ReadingQuestion =>
  ({ id, kind: 'gap', sentence, accept, evidence, why: W(ru, kk) });

export const passage = (test: number, n: number, title: string, paragraphs: string[], questions: ReadingQuestion[]): ReadingSet => ({
  id: `mock${test}-r${n}`, title, minutes: 20,
  topic: W(`Пробный тест ${test} · Текст ${n}`, `Сынақ тест ${test} · ${n}-мәтін`),
  paragraphs, questions,
});

/* Listening */
export const lg = (id: string, label: string, accept: string[], ru: string, kk: string): ListeningQuestion =>
  ({ id, kind: 'gap', label, accept, why: W(ru, kk) });
export const lm = (id: string, question: string, options: string[], answer: number, ru: string, kk: string): ListeningQuestion =>
  ({ id, kind: 'mcq', question, options, answer, why: W(ru, kk) });

/** Lines as "A: text", "B: text" or "N: text". */
export const script = (raw: string[]): ListeningLine[] =>
  raw.map((l) => ({ who: l[0] as ListeningLine['who'], text: l.slice(3) }));

export const part = (test: number, section: 1 | 2 | 3 | 4, title: string, ru: string, kk: string, instruction: string, lines: string[], questions: ListeningQuestion[]): ListeningSet => ({
  id: `mock${test}-l${section}`, section, title,
  context: W(`Пробный тест ${test} · Section ${section} · ${ru}`, `Сынақ тест ${test} · Section ${section} · ${kk}`),
  instruction, lines: script(lines), questions,
});
