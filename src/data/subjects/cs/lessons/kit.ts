import type { LessonStep, Visual, VisualPreset } from '../../types';

// Short constructors for lesson steps, so lesson files stay readable.
export const anim = (preset: VisualPreset, caption?: string): Visual => ({ kind: 'anim', preset, caption });
export const formula = (text: string, caption?: string): Visual => ({ kind: 'formula', text, caption });
export const table = (...rows: [string, string][]): Visual => ({ kind: 'table', rows });
export const icons = (...items: [string, string][]): Visual => ({ kind: 'icons', items: items.map(([icon, label]) => ({ icon, label })) });

export const card = (title: string, text: string, visual?: Visual): LessonStep => ({ kind: 'card', title, text, visual });
export const choice = (prompt: string, options: string[], explain?: string, answer = 0): LessonStep => ({ kind: 'choice', prompt, options, answer, explain });
export const tf = (statement: string, answer: boolean, explain?: string): LessonStep => ({ kind: 'truefalse', statement, answer, explain });
export const match = (prompt: string, ...pairs: [string, string][]): LessonStep => ({ kind: 'match', prompt, pairs });
export const order = (prompt: string, ...items: string[]): LessonStep => ({ kind: 'order', prompt, items });
/** The first option is the answer; the player shuffles options. */
export const fill = (sentence: string, ...options: string[]): LessonStep => ({ kind: 'fill', sentence, answer: options[0], options });
