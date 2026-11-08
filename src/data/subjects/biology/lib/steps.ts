import type { LessonBlock, LessonStep, VideoLesson, Visual, VisualPreset } from '../../types';

// Short constructors for lesson steps, so the lesson files stay readable.
export const anim = (preset: VisualPreset, caption?: string): Visual => ({ kind: 'anim', preset, caption });
export const formula = (text: string, caption?: string): Visual => ({ kind: 'formula', text, caption });
export const table = (...rows: [string, string][]): Visual => ({ kind: 'table', rows });
export const icons = (...items: [string, string][]): Visual => ({ kind: 'icons', items: items.map(([icon, label]) => ({ icon, label })) });

export const card = (title: string, text: string, visual?: Visual): LessonStep => ({ kind: 'card', title, text, visual });
/** Single choice; the first option is the right one (the player shuffles). */
export const ch = (prompt: string, options: string[], explain?: string): LessonStep => ({ kind: 'choice', prompt, options, answer: 0, explain });
export const tf = (statement: string, answer: boolean, explain?: string): LessonStep => ({ kind: 'truefalse', statement, answer, explain });
export const match = (prompt: string, ...pairs: [string, string][]): LessonStep => ({ kind: 'match', prompt, pairs });
export const order = (prompt: string, ...items: string[]): LessonStep => ({ kind: 'order', prompt, items });
/** Fill the gap; the first option is the right word. */
export const fill = (sentence: string, options: string[]): LessonStep => ({ kind: 'fill', sentence, answer: options[0], options });
export const block = (id: string, title: string, goal: string, ...steps: LessonStep[]): LessonBlock => ({ id, title, goal, steps });
export const video = (youtubeId: string, title: string, channel: string, lang: VideoLesson['lang'] = 'kk', checkedOn = '2026-11-08'): VideoLesson => ({ youtubeId, title, channel, lang, checkedOn });
