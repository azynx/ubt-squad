/** Level, hunter-style rank and a hero class for each subject. All of it is derived from existing XP. */

export interface RankInfo {
  level: number;
  letter: 'E' | 'D' | 'C' | 'B' | 'A' | 'S';
  title: string;
  /** Share of the way to the next level, 0–1. */
  progress: number;
  xpToNext: number;
}

const RANKS: { from: number; letter: RankInfo['letter']; title: string }[] = [
  { from: 50, letter: 'S', title: 'Аңыз' },
  { from: 35, letter: 'A', title: 'Батыр' },
  { from: 20, letter: 'B', title: 'Шебер' },
  { from: 10, letter: 'C', title: 'Жауынгер' },
  { from: 5, letter: 'D', title: 'Шәкірт' },
  { from: 1, letter: 'E', title: 'Жаңа бастаушы' },
];

/** XP needed to reach a level: 50 × (level − 1)², so early levels come fast. */
const xpFor = (level: number) => 50 * (level - 1) ** 2;

export function rankFor(xp = 0): RankInfo {
  const safe = Math.max(0, xp);
  const level = Math.floor(Math.sqrt(safe / 50)) + 1;
  const rank = RANKS.find((r) => level >= r.from) ?? RANKS[RANKS.length - 1];
  const start = xpFor(level);
  const end = xpFor(level + 1);
  return {
    level,
    letter: rank.letter,
    title: rank.title,
    progress: (safe - start) / (end - start),
    xpToNext: end - safe,
  };
}

export interface HeroClass {
  name: string;
  icon: string;
  from: string;
  to: string;
}

const CLASSES: { test: RegExp; hero: HeroClass }[] = [
  { test: /тарих/i, hero: { name: 'Дала сақшысы', icon: '⚔️', from: '#b3261e', to: '#f6b73c' } },
  { test: /математ/i, hero: { name: 'Сан шебері', icon: '🧮', from: '#2536a8', to: '#35c2ff' } },
  { test: /физика/i, hero: { name: 'Найзағай ұстасы', icon: '⚡', from: '#4a1fb8', to: '#ffd400' } },
  { test: /химия/i, hero: { name: 'Алхимик', icon: '⚗️', from: '#0c7a5a', to: '#a8f04a' } },
  { test: /биолог/i, hero: { name: 'Тіршілік сақшысы', icon: '🌿', from: '#176b3a', to: '#5fe08f' } },
  { test: /географ/i, hero: { name: 'Жер кезуші', icon: '🧭', from: '#0f6a8c', to: '#57e0c4' } },
  { test: /информат/i, hero: { name: 'Код самурайы', icon: '💻', from: '#141a2e', to: '#00e0a4' } },
  { test: /ағылшын|шет тіл/i, hero: { name: 'Сөз сиқыршысы', icon: '🪄', from: '#8a1f7a', to: '#ff7ac6' } },
  { test: /оқу сауат|әдебиет|қазақ тіл/i, hero: { name: 'Мәтін ниндзясы', icon: '🥷', from: '#3a2a6e', to: '#c79bff' } },
];

const DEFAULT_CLASS: HeroClass = { name: 'Squad жауынгері', icon: '🛡️', from: '#5b2bd6', to: '#ff4fa3' };

export const classFor = (subject = ''): HeroClass =>
  CLASSES.find((c) => c.test.test(subject))?.hero ?? DEFAULT_CLASS;
