import { SECTION_3_KHANATE_QUESTIONS } from '../../../data/questionBank/historyQuestions/section3Khanate';
import { SECTION_4_MODERN_QUESTIONS } from '../../../data/questionBank/historyQuestions/section4Modern';
import type { Task } from './types';

/** Shared by parts IV–VIII: published ҰБТ bank questions are reused by id, the rest are written on the page. */
const LETTERS = ['A', 'B', 'C', 'D'] as const;
const BANK = new Map([...SECTION_3_KHANATE_QUESTIONS, ...SECTION_4_MODERN_QUESTIONS].filter(q => q.status === 'published').map(q => [q.id, q]));

export function bank(...ids: string[]): Task[] {
  return ids.flatMap(id => {
    const q = BANK.get(id);
    return q ? [{ question: q.questionText, options: q.options.map(o => o.text), answer: LETTERS.indexOf(q.correctAnswer), explain: q.explanation }] : [];
  });
}

export const task = (question: string, options: string[], answer: number, explain: string): Task => ({ question, options, answer, explain });

export const MUSEUM_NOTE = 'Қазіргі музей фотосы.';
export const SITE_NOTE = 'Қазіргі фото.';
export const LATER_NOTE = 'Кейін салынған сурет, нақты бейнесі емес.';
export const STAMP_NOTE = 'Қазақстан почта маркасы.';
