import type { LessonBlock, LessonStep, TopicContent, VideoLesson, Visual, VisualPreset } from '../../types';

// Short builders for lesson steps, so the lesson files stay readable. In `choice` and `fill`
// the first option is the right one; the player shuffles options before showing them.
export const anim = (preset: VisualPreset, caption?: string): Visual => ({ kind: 'anim', preset, caption });
export const formula = (text: string, caption?: string): Visual => ({ kind: 'formula', text, caption });
export const icons = (...items: [string, string][]): Visual => ({ kind: 'icons', items: items.map(([icon, label]) => ({ icon, label })) });
export const table = (...rows: [string, string][]): Visual => ({ kind: 'table', rows });

export const card = (title: string, text: string, visual?: Visual): LessonStep => ({ kind: 'card', title, text, visual });
export const choice = (prompt: string, options: string[], explain?: string): LessonStep => ({ kind: 'choice', prompt, options, answer: 0, explain });
export const tf = (statement: string, answer: boolean, explain?: string): LessonStep => ({ kind: 'truefalse', statement, answer, explain });
export const match = (prompt: string, ...pairs: [string, string][]): LessonStep => ({ kind: 'match', prompt, pairs });
export const order = (prompt: string, ...items: string[]): LessonStep => ({ kind: 'order', prompt, items });
export const fill = (sentence: string, answer: string, ...others: string[]): LessonStep => ({ kind: 'fill', sentence, answer, options: [answer, ...others] });

export const block = (id: string, title: string, goal: string, ...steps: LessonStep[]): LessonBlock => ({ id, title, goal, steps });
export const topic = (sources: string[], ...blocks: LessonBlock[]): TopicContent => ({ sources, blocks });

/** Adds checked videos to topics (kept in a separate file so lessons and video checks stay apart). */
export function withVideos(topics: Record<string, TopicContent>, videos: Record<string, VideoLesson[]>) {
  for (const [id, vs] of Object.entries(videos)) if (topics[id] && vs.length) topics[id].videos = vs;
  return topics;
}
