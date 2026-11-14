// What a heart rate means for a student mid-test, the saved stress-test history, and break-time memes.
import type { ShellLanguage } from '../../../components/shell/navigation';

export type PulseLevel = 'calm' | 'tense' | 'high';

/**
 * Teen resting heart rate is roughly 60–100. With a personal baseline (the stress test's rest phase)
 * the rise over it matters more than the absolute number.
 */
export function pulseLevel(bpm: number, baseline: number | null): PulseLevel {
  const ref = baseline ?? 75;
  if (bpm >= 100 || bpm - ref >= 15) return 'high';
  if (bpm >= 90 || bpm - ref >= 8) return 'tense';
  return 'calm';
}

export interface PulseLog { at: string; rest: number; task: number; restRmssd: number | null; taskRmssd: number | null }

const LOGS_KEY = 'ubt-pulse-logs';

export function loadLogs(): PulseLog[] {
  try {
    const raw = JSON.parse(localStorage.getItem(LOGS_KEY) || '[]');
    return Array.isArray(raw) ? raw.filter((l) => l && typeof l.rest === 'number' && typeof l.task === 'number') : [];
  } catch { return []; }
}

export function saveLog(log: PulseLog): PulseLog[] {
  const logs = [log, ...loadLogs()].slice(0, 12);
  try { localStorage.setItem(LOGS_KEY, JSON.stringify(logs)); } catch { /* not remembered, still shown */ }
  return logs;
}

/** Resting heart rate from the latest stress test, used to judge pulse checks during exams. */
export const loadBaseline = (): number | null => loadLogs()[0]?.rest ?? null;

/** Two-line meme captions: [top, bottom]. */
type Caption = [string, string];
export interface Meme { art: string; tone: string; text: Record<ShellLanguage, Caption> }

// Original captions in the classic two-line meme format; the art is emoji, no borrowed images.
export const MEMES: Meme[] = [
  { art: '🫀🏃', tone: '#ff5c6c', text: { kk: ['Мен: бір ғана есеп шығарамын', 'Жүрегім: марафон басталды'], ru: ['Я: решу всего одну задачу', 'Сердце: марафон начался'] } },
  { art: '🐢', tone: '#5ee38f', text: { kk: ['Пульс 100-ден асты', 'Тасбақа режимі: баяу дем ал'], ru: ['Пульс за 100', 'Режим черепахи: дыши медленно'] } },
  { art: '🧠🔥', tone: '#ff8a3d', text: { kk: ['Ми: формуланы ұмыттым', 'Бір минут демал, бәрі есіңе түседі'], ru: ['Мозг: я забыл формулу', 'Отдохни минуту, и всё вспомнится'] } },
  { art: '😎', tone: '#7cb7ff', text: { kk: ['Сабыр сақтаған оқушы', '140 балл алады. Ғылым (дерлік)'], ru: ['Спокойный ученик', 'набирает 140. Это наука (почти)'] } },
  { art: '🍵', tone: '#d7f74a', text: { kk: ['Қазақтың басты антистресі', 'Шай. Әзірге жай ғана дем ал'], ru: ['Главный казахский антистресс', 'Чай. А пока просто дыши'] } },
  { art: '🐑💤', tone: '#b89cff', text: { kk: ['Қой санама', '4 секунд дем ал, 6 секунд шығар'], ru: ['Не считай овец', 'Вдох 4 секунды, выдох 6'] } },
  { art: '📈➡️📉', tone: '#5fe0cf', text: { kk: ['Пульсің қазір', 'Бір минуттан кейін'], ru: ['Твой пульс сейчас', 'Через минуту'] } },
  { art: '🦸', tone: '#ffc800', text: { kk: ['Нағыз батыр емтиханда', 'алдымен дем алады, сосын жеңеді'], ru: ['Настоящий батыр на экзамене', 'сначала дышит, потом побеждает'] } },
];

export const pick = <T,>(list: T[], not?: T): T => {
  const pool = list.length > 1 && not !== undefined ? list.filter((x) => x !== not) : list;
  return pool[Math.floor(Math.random() * pool.length)];
};
