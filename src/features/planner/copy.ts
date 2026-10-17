export interface PlannerCopy {
  minutes: string;
  hours: string;
  diagnostic: string;
  pending: string;
  hours50: string;
  timeEvidence: string;
  mock: string;
  score100: string;
  score120: string;
  finalWeek: string;
  calendarEvidence: string;
  unt: string;
  [key: string]: string;
}

export const PLANNER_COPY_KK: PlannerCopy = {
  minutes: 'мин',
  hours: 'сағ',
  diagnostic: 'Диагностика',
  pending: 'Күтілуде',
  hours50: '50 сағат оқу',
  timeEvidence: 'Уақыт дерегі',
  mock: 'Байқау сынағы',
  score100: '100+ балл',
  score120: '120+ балл',
  finalWeek: 'Соңғы апта',
  calendarEvidence: 'Күнтізбе дерегі',
  unt: 'ҰБТ күні'
};

export const PLANNER_COPY_RU: PlannerCopy = {
  minutes: 'мин',
  hours: 'ч',
  diagnostic: 'Диагностика',
  pending: 'Ожидается',
  hours50: '50 часов учёбы',
  timeEvidence: 'Данные времени',
  mock: 'Пробный тест',
  score100: '100+ баллов',
  score120: '120+ баллов',
  finalWeek: 'Последняя неделя',
  calendarEvidence: 'Данные календаря',
  unt: 'День ЕНТ'
};

export function plannerDate(dateStr: string, t: PlannerCopy): string {
  return dateStr;
}
