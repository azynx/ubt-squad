import type { BoardLesson, UntSubjectId } from '../types';
import { HISTORY_LESSONS } from './history';
import { MATH_LESSONS } from './math';
import { MATH_LITERACY_LESSONS } from './mathLiteracy';

export const BOARD_LESSONS: BoardLesson[] = [...MATH_LITERACY_LESSONS, ...MATH_LESSONS, ...HISTORY_LESSONS];

export const lessonsFor = (subject: UntSubjectId) => BOARD_LESSONS.filter(lesson => lesson.subject === subject);

export const lessonById = (id: string) => BOARD_LESSONS.find(lesson => lesson.id === id);
