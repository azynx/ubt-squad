import { AliLesson } from './types';
import { grade78Part1 } from './grade78Part1';
import { grade78Part2 } from './grade78Part2';
import { grade78Part3 } from './grade78Part3';
import { grade78Part4 } from './grade78Part4';
import { grade78Part5 } from './grade78Part5';
import { grade78Part6 } from './grade78Part6';
import { grade78Part7 } from './grade78Part7';
import { grade78Part8 } from './grade78Part8';
import { grade78Part9 } from './grade78Part9';

export const allGrade78Lessons: AliLesson[] = [
  ...grade78Part1,
  ...grade78Part2,
  ...grade78Part3,
  ...grade78Part4,
  ...grade78Part5,
  ...grade78Part6,
  ...grade78Part7,
  ...grade78Part8,
  ...grade78Part9
];

export const getGrade78LessonById = (id: string): AliLesson | undefined => {
  return allGrade78Lessons.find((lesson) => lesson.id === id);
};

export const getGrade78LessonByParagraph = (pNum: string): AliLesson | undefined => {
  return allGrade78Lessons.find((lesson) => lesson.paragraphNumber === pNum);
};
