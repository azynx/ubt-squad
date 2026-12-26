import type { CourseModule, Lesson } from '../types';
import { LESSONS_A } from './lessonsA';
import { LESSONS_B } from './lessonsB';
import { LESSONS_F } from './lessonsF';
import { LESSONS_C } from './lessonsC';

export const MODULES: CourseModule[] = [
  {
    id: 'start', tone: 'yellow',
    title: ['Старт', 'Старт'],
    blurb: ['Как устроен экзамен и как готовиться', 'Емтихан қалай құрылған және қалай дайындалу керек'],
  },
  {
    id: 'foundation', tone: 'green',
    title: ['Английский с нуля', 'Ағылшын тілі нөлден'],
    blurb: ['A1–A2: первые предложения, времена, артикли', 'A1–A2: алғашқы сөйлемдер, шақтар, артикльдер'],
  },
  {
    id: 'grammar', tone: 'blue',
    title: ['Грамматика', 'Грамматика'],
    blurb: ['От B1 до C2: времена, сложные предложения, стиль', 'B1-ден C2-ге дейін: шақтар, күрделі сөйлемдер, стиль'],
  },
  {
    id: 'listening', tone: 'pink', skill: 'listening',
    title: ['Listening', 'Listening'],
    blurb: ['Предсказание ответа, ловушки, лекции', 'Жауапты болжау, тұзақтар, лекциялар'],
  },
  {
    id: 'reading', tone: 'orange', skill: 'reading',
    title: ['Reading', 'Reading'],
    blurb: ['Время, True/False/Not Given, заголовки, парафраз', 'Уақыт, True/False/Not Given, тақырыптар, парафраз'],
  },
  {
    id: 'writing1', tone: 'green', skill: 'writing',
    title: ['Writing Task 1', 'Writing Task 1'],
    blurb: ['Отчёт по графику: структура и язык трендов', 'График бойынша есеп: құрылым және трендтер тілі'],
  },
  {
    id: 'writing2', tone: 'yellow', skill: 'writing',
    title: ['Writing Task 2', 'Writing Task 2'],
    blurb: ['Эссе: от разбора вопроса до band 8–9', 'Эссе: сұрақты талдаудан band 8–9-ға дейін'],
  },
  {
    id: 'speaking', tone: 'pink', skill: 'speaking',
    title: ['Speaking', 'Speaking'],
    blurb: ['Три части интервью и естественная речь', 'Сұхбаттың үш бөлімі және табиғи сөйлеу'],
  },
];

const ORDER = MODULES.map((m) => m.id);
const RUNGS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

/** Every lesson of the course, grouped by module and sorted from A1 to C2 inside it. */
export const LESSONS: Lesson[] = [...LESSONS_A, ...LESSONS_F, ...LESSONS_B, ...LESSONS_C]
  .map((lesson, index) => ({ lesson, index }))
  .sort(
    (a, b) =>
      ORDER.indexOf(a.lesson.module) - ORDER.indexOf(b.lesson.module) ||
      RUNGS.indexOf(a.lesson.cefr) - RUNGS.indexOf(b.lesson.cefr) ||
      a.index - b.index,
  )
  .map((entry) => entry.lesson);

export const LESSON_BY_ID = new Map(LESSONS.map((lesson) => [lesson.id, lesson]));

export const lessonsOf = (module: CourseModule['id']) => LESSONS.filter((lesson) => lesson.module === module);
