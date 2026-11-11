import type { Bi, Cefr } from '../../types';
import { BOOK_A1 } from './a1';
import { BOOK_A2 } from './a2';
import { BOOK_B1 } from './b1';
import type { TextbookLevel } from './types';

/** Books that are written; the rest of the ladder is listed as «в работе». */
export const TEXTBOOKS: TextbookLevel[] = [BOOK_A1, BOOK_A2, BOOK_B1];

export const TEXTBOOK_PLAN: Array<{ cefr: Cefr; title: Bi; band: string }> = [
  { cefr: 'A1', title: ['Первые шаги', 'Алғашқы қадамдар'], band: '2.5–3' },
  { cefr: 'A2', title: ['Повседневный английский', 'Күнделікті ағылшын'], band: '3.5–4' },
  { cefr: 'B1', title: ['Самостоятельный уровень', 'Өз бетінше деңгей'], band: '4.5–5.5' },
  { cefr: 'B2', title: ['Уверенный английский', 'Сенімді ағылшын'], band: '5.5–6.5' },
  { cefr: 'C1', title: ['Продвинутый английский', 'Жоғары деңгей'], band: '7–8' },
  { cefr: 'C2', title: ['Мастерство', 'Шеберлік'], band: '8.5–9' },
];

export type { TextbookLevel, TextbookUnit } from './types';
