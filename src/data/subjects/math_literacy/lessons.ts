import type { TopicContent } from '../types';
import { t01 } from './lessons/t01';
import { t02 } from './lessons/t02';
import { t03 } from './lessons/t03';
import { t04 } from './lessons/t04';
import { t05 } from './lessons/t05';
import { t06 } from './lessons/t06';
import { t07 } from './lessons/t07';
import { t08 } from './lessons/t08';
import { t09 } from './lessons/t09';
import { t10 } from './lessons/t10';

const T = (n: number) => `math_literacy@2026/topic/${String(n).padStart(2, '0')}`;

// Lessons for the 10 official topics of «Математикалық сауаттылық».
export const lessons: Record<string, TopicContent> = {
  [T(1)]: t01,
  [T(2)]: t02,
  [T(3)]: t03,
  [T(4)]: t04,
  [T(5)]: t05,
  [T(6)]: t06,
  [T(7)]: t07,
  [T(8)]: t08,
  [T(9)]: t09,
  [T(10)]: t10,
};
