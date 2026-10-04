import { AliLesson } from './types';
import { lessonsPart1 } from './lessonsPart1';
import { lessonsPart2 } from './lessonsPart2';
import { lessonsPart3 } from './lessonsPart3';
import { lessonsPart4 } from './lessonsPart4';
import { lessonsPart5_a } from './lessonsPart5_a';
import { lessonsPart5_b } from './lessonsPart5_b';
import { lessonsPart6_a } from './lessonsPart6_a';
import { lessonsPart6_b } from './lessonsPart6_b';
import { lessonsPart7_a } from './lessonsPart7_a';
import { lessonsPart7_b } from './lessonsPart7_b';
import { lessonsPart8_a } from './lessonsPart8_a';
import { lessonsPart8_b } from './lessonsPart8_b';

export const allGrade10Lessons: AliLesson[] = [
  ...lessonsPart1,
  ...lessonsPart2,
  ...lessonsPart3,
  ...lessonsPart4,
  ...lessonsPart5_a,
  ...lessonsPart5_b,
  ...lessonsPart6_a,
  ...lessonsPart6_b,
  ...lessonsPart7_a,
  ...lessonsPart7_b,
  ...lessonsPart8_a,
  ...lessonsPart8_b
];

export const getLessonById = (id: string): AliLesson | undefined => {
  return allGrade10Lessons.find((lesson) => lesson.id === id);
};

export const getLessonByParagraph = (pNum: string): AliLesson | undefined => {
  return allGrade10Lessons.find((lesson) => lesson.paragraphNumber === pNum);
};
