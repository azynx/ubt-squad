import type { LessonBlock, LessonStep, Visual, VisualPreset } from '../../types';

// Short builders for lesson steps, shared by math and math_literacy lessons.
export const fo = (text: string, caption?: string): Visual => ({ kind: 'formula', text, caption });
export const tb = (...rows: [string, string][]): Visual => ({ kind: 'table', rows });
export const ic = (...items: [string, string][]): Visual => ({ kind: 'icons', items: items.map(([icon, label]) => ({ icon, label })) });
export const an = (preset: VisualPreset, caption?: string): Visual => ({ kind: 'anim', preset, caption });

export const card = (title: string, text: string, visual?: Visual): LessonStep => ({ kind: 'card', title, text, visual });
export const ch = (prompt: string, options: string[], answer: number, explain?: string): LessonStep => ({ kind: 'choice', prompt, options, answer, explain });
export const tf = (statement: string, answer: boolean, explain?: string): LessonStep => ({ kind: 'truefalse', statement, answer, explain });
export const mt = (prompt: string, ...pairs: [string, string][]): LessonStep => ({ kind: 'match', prompt, pairs });
export const od = (prompt: string, ...items: string[]): LessonStep => ({ kind: 'order', prompt, items });
export const fl = (sentence: string, answer: string, options: string[]): LessonStep => ({ kind: 'fill', sentence, answer, options });
export const block = (id: string, title: string, goal: string, ...steps: LessonStep[]): LessonBlock => ({ id, title, goal, steps });
