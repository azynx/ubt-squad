import { AliLesson } from './types';
import { grade6Part1 } from './grade6Part1';
import { grade6Part2 } from './grade6Part2';
import { grade6Part3 } from './grade6Part3';
import { grade6Part4 } from './grade6Part4';
import { grade6Part5 } from './grade6Part5';

export const allGrade6Lessons: AliLesson[] = [
  ...grade6Part1,
  ...grade6Part2,
  ...grade6Part3,
  ...grade6Part4,
  ...grade6Part5
];

