import type { BiText, PythonLesson } from './types';

export interface DevRank {
  id: string;
  minXp: number;
  color: string;
  icon: string;
  title: BiText;
}

export interface PythonBadge {
  id: string;
  icon: string;
  title: BiText;
  desc: BiText;
}

export interface PythonProgressState {
  completedLessons: string[];
  quizPassed: string[];
  savedCode: Record<string, string>;
  xp: number;
  streak: number;
  lastActiveDay: string;
  badges: string[];
  firstTryWins: number;
  gamesBuilt: number;
  aiModelsTrained: number;
}

export const PYTHON_PROGRESS_KEY = 'ubt_python_studio_v1';

export const DEV_RANKS: DevRank[] = [
  {
    id: 'intern',
    minXp: 0,
    color: '#38bdf8',
    icon: '💻',
    title: { kk: 'Тағылымгер · Intern', ru: 'Стажёр · Intern' },
  },
  {
    id: 'junior',
    minXp: 150,
    color: '#34d399',
    icon: '⚡',
    title: { kk: 'Junior Python Dev', ru: 'Junior Python Dev' },
  },
  {
    id: 'middle',
    minXp: 450,
    color: '#a78bfa',
    icon: '🛡️',
    title: { kk: 'Middle Pythonist', ru: 'Middle Pythonist' },
  },
  {
    id: 'senior',
    minXp: 900,
    color: '#fbbf24',
    icon: '🚀',
    title: { kk: 'Senior Engineer', ru: 'Senior Engineer' },
  },
  {
    id: 'architect',
    minXp: 1450,
    color: '#f472b6',
    icon: '🧠',
    title: { kk: 'AI Architect', ru: 'AI Architect' },
  },
];

export const PYTHON_BADGES: PythonBadge[] = [
  {
    id: 'hello_world',
    icon: '👋',
    title: { kk: 'Алғашқы код', ru: 'Hello, Python!' },
    desc: { kk: 'Алғашқы сабақты сәтті аяқта', ru: 'Успешно пройди первый урок' },
  },
  {
    id: 'logic_gate',
    icon: '🔐',
    title: { kk: 'Логика шебері', ru: 'Повелитель условий' },
    desc: { kk: 'Алғашқы 2 тегін сабақты толық бітір', ru: 'Пройди оба бесплатных урока (1 и 2)' },
  },
  {
    id: 'loop_master',
    icon: '🌀',
    title: { kk: 'Цикл генераторы', ru: 'Мастер циклов' },
    desc: { kk: 'for және while сабақтарын меңгер', ru: 'Освой циклы for и while' },
  },
  {
    id: 'first_try',
    icon: '🎯',
    title: { kk: 'Бірінші талпыныстан', ru: 'С первой попытки' },
    desc: { kk: 'Көмексіз бірінші тексеруде тапсыр', ru: 'Реши задачу с первого запуска тестов' },
  },
  {
    id: 'unt_140',
    icon: '🏛️',
    title: { kk: 'ҰБТ Алгоритмист', ru: 'Алгоритмист ЕНТ' },
    desc: { kk: 'ҰБТ Информатика алгоритмдерін шеш', ru: 'Пройди модуль алгоритмов ЕНТ' },
  },
  {
    id: 'game_creator',
    icon: '🎮',
    title: { kk: 'GameDev жасаушы', ru: 'Создатель игр' },
    desc: { kk: 'Python-да өз мини-ойыныңды іске қос', ru: 'Собери и запусти мини-игру на Python' },
  },
  {
    id: 'ai_pioneer',
    icon: '🤖',
    title: { kk: 'AI Зерттеуші', ru: 'ИИ-Пионер' },
    desc: { kk: 'ML моделін оқыт немесе NLP бот жаса', ru: 'Обучи ML-модель или NLP-бота' },
  },
  {
    id: 'python_architect',
    icon: '👑',
    title: { kk: 'Python Архитекторы', ru: 'Архитектор Python' },
    desc: { kk: 'Барлық 15 сабақ пен Финалдық Боссты жең', ru: 'Пройди все 15 уроков и Финального Босса' },
  },
];

export function defaultPythonProgress(): PythonProgressState {
  return {
    completedLessons: [],
    quizPassed: [],
    savedCode: {},
    xp: 0,
    streak: 0,
    lastActiveDay: '',
    badges: [],
    firstTryWins: 0,
    gamesBuilt: 0,
    aiModelsTrained: 0,
  };
}

export function loadPythonProgress(): PythonProgressState {
  try {
    const raw = localStorage.getItem(PYTHON_PROGRESS_KEY);
    if (!raw) return defaultPythonProgress();
    const parsed = JSON.parse(raw) as Partial<PythonProgressState>;
    return {
      ...defaultPythonProgress(),
      ...parsed,
      completedLessons: Array.isArray(parsed.completedLessons) ? parsed.completedLessons : [],
      quizPassed: Array.isArray(parsed.quizPassed) ? parsed.quizPassed : [],
      savedCode: parsed.savedCode && typeof parsed.savedCode === 'object' ? parsed.savedCode : {},
      badges: Array.isArray(parsed.badges) ? parsed.badges : [],
    };
  } catch {
    return defaultPythonProgress();
  }
}

export function savePythonProgress(state: PythonProgressState): void {
  try {
    localStorage.setItem(PYTHON_PROGRESS_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}

export function getDevRank(xp: number): { current: DevRank; next: DevRank | null; progressPct: number } {
  let current = DEV_RANKS[0];
  let next: DevRank | null = DEV_RANKS[1] ?? null;
  for (let i = 0; i < DEV_RANKS.length; i++) {
    if (xp >= DEV_RANKS[i].minXp) {
      current = DEV_RANKS[i];
      next = DEV_RANKS[i + 1] ?? null;
    }
  }
  if (!next) return { current, next: null, progressPct: 100 };
  const span = Math.max(1, next.minXp - current.minXp);
  const pct = Math.min(100, Math.max(0, Math.round(((xp - current.minXp) / span) * 100)));
  return { current, next, progressPct: pct };
}

function todayIso(now = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function yesterdayIso(now = new Date()): string {
  const d = new Date(now);
  d.setDate(d.getDate() - 1);
  return todayIso(d);
}

export function recordLessonCompletion(
  prev: PythonProgressState,
  lesson: PythonLesson,
  options: { firstTry?: boolean; hasGame?: boolean; hasAi?: boolean; now?: Date } = {},
): { next: PythonProgressState; earnedXp: number; newBadges: string[] } {
  const alreadyCompleted = prev.completedLessons.includes(lesson.id);
  const completedLessons = alreadyCompleted ? prev.completedLessons : [...prev.completedLessons, lesson.id];

  const today = todayIso(options.now);
  const yest = yesterdayIso(options.now);
  let streak = prev.streak;
  if (prev.lastActiveDay !== today) {
    streak = prev.lastActiveDay === yest ? prev.streak + 1 : 1;
  }

  const comboBonus = !alreadyCompleted && options.firstTry ? 15 : 0;
  const earnedXp = alreadyCompleted ? 0 : lesson.xp + comboBonus;
  const firstTryWins = prev.firstTryWins + (!alreadyCompleted && options.firstTry ? 1 : 0);
  const gamesBuilt = prev.gamesBuilt + (options.hasGame || lesson.sphere === 'gamedev' ? 1 : 0);
  const aiModelsTrained = prev.aiModelsTrained + (options.hasAi || lesson.sphere === 'ai' ? 1 : 0);

  const badgeSet = new Set(prev.badges);
  const newBadges: string[] = [];
  const grant = (id: string) => {
    if (!badgeSet.has(id)) {
      badgeSet.add(id);
      newBadges.push(id);
    }
  };

  if (completedLessons.length >= 1) grant('hello_world');
  if (completedLessons.includes('py-01-hello') && completedLessons.includes('py-02-logic')) grant('logic_gate');
  if (completedLessons.includes('py-03-for') && completedLessons.includes('py-04-while')) grant('loop_master');
  if (firstTryWins >= 1) grant('first_try');
  if (completedLessons.includes('py-09-unt-algos') && completedLessons.includes('py-10-cipher')) grant('unt_140');
  if (gamesBuilt >= 1) grant('game_creator');
  if (aiModelsTrained >= 1) grant('ai_pioneer');
  if (completedLessons.length >= 15 || lesson.isBoss) {
    if (completedLessons.length >= 15) grant('python_architect');
  }

  const next: PythonProgressState = {
    ...prev,
    completedLessons,
    xp: prev.xp + earnedXp,
    streak,
    lastActiveDay: today,
    badges: Array.from(badgeSet),
    firstTryWins,
    gamesBuilt,
    aiModelsTrained,
  };

  return { next, earnedXp, newBadges };
}
