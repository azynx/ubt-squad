import type { LessonBlock, LessonStep, MoleculeName, PlotParam, SolidShape, Visual, VisualPreset } from '../../types';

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

// Interactive visuals (rendered by src/features/subjects/visual/RichVisual.tsx).
/** Rotatable 3D solid: sd('cone', { r: 3, h: 4 }, ['r = 3', 'h = 4'], 'Конус'). */
export const sd = (shape: SolidShape, dims?: Record<string, number>, labels?: string[], caption?: string): Visual => ({ kind: 'solid', shape, dims, labels, caption });
/** Rotatable molecule: mo('H2O'). */
export const mo = (name: MoleculeName, caption?: string): Visual => ({ kind: 'molecule', name, caption });
/** Graph of y(x) with sliders: pl('k*x + b', { params: [{ name: 'k', min: -3, max: 3, value: 1 }] }). */
export const pl = (fn: string | string[], opts: { params?: PlotParam[]; x?: [number, number]; y?: [number, number]; points?: [number, number][]; caption?: string } = {}): Visual => ({ kind: 'plot', fn, ...opts });
/** Chart: chr('bar', [['Дс', 5], ['Сс', 8]], '%', 'Сатылым'). */
export const chr = (chart: 'bar' | 'pie' | 'line', data: [string, number][], unit?: string, caption?: string): Visual => ({ kind: 'chart', chart, data, unit, caption });
/** Solution revealed step by step: st('2x + 3 = 11', '2x = 8', 'x = 4'). */
export const st = (...frames: string[]): Visual => ({ kind: 'steps', frames });
/** Timeline: tl(['1465', 'Қазақ хандығы'], ['1991', 'Тәуелсіздік']). */
export const tl = (...events: [string, string][]): Visual => ({ kind: 'timeline', events });
/** Venn diagram: vn('A', 'B', { onlyA: [...], both: [...], onlyB: [...] }). */
export const vn = (a: string, b: string, parts: { onlyA?: string[]; both?: string[]; onlyB?: string[] } = {}, caption?: string): Visual => ({ kind: 'venn', a, b, ...parts, caption });
