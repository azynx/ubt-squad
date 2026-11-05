import type { QuestionBankItem } from '../../data/questionBank/types';
import type { ChronoEvent } from '../../data/questionBank/historyDrill/build';
import { getQuestionsBySubject } from '../../services/questionRepository';

export type TrainerSubject = 'history' | 'math';

export interface Pool {
  questions: QuestionBankItem[];
  events: ChronoEvent[];
}

/** Whole question pool of a subject. History adds the lazily loaded drill bank. */
export async function loadPool(subject: TrainerSubject): Promise<Pool> {
  const base = getQuestionsBySubject(subject) as QuestionBankItem[];
  if (subject === 'math') return { questions: base, events: [] };
  const { loadHistoryDrill } = await import('../../data/questionBank/historyDrill');
  const drill = await loadHistoryDrill();
  return { questions: [...base, ...drill.questions], events: drill.events };
}

export function shuffle<T>(items: readonly T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const drillKind = (q: QuestionBankItem) =>
  q.tags?.find((t) => t.startsWith('drill:') && t !== 'drill:2026-11')?.slice(6);

// Per-viewer conveniences. Signed-in mistakes also live in Firestore through answerQuestion.
const MISTAKES_KEY = 'ubt-trainer-mistakes-v1';
const BEST_KEY = 'ubt-trainer-best-v1';

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable: progress just isn't remembered locally */
  }
}

export function localMistakes(subject: TrainerSubject): string[] {
  return read<Record<string, string[]>>(MISTAKES_KEY, {})[subject] ?? [];
}
export function markAnswer(subject: TrainerSubject, id: string, correct: boolean) {
  const all = read<Record<string, string[]>>(MISTAKES_KEY, {});
  const set = new Set(all[subject] ?? []);
  if (correct) set.delete(id);
  else set.add(id);
  all[subject] = [...set].slice(-500);
  write(MISTAKES_KEY, all);
}

export function bestScore(key: string): number {
  return read<Record<string, number>>(BEST_KEY, {})[key] ?? 0;
}
/** Saves the score if it beats the old one; returns true for a new record. */
export function saveBest(key: string, score: number): boolean {
  const all = read<Record<string, number>>(BEST_KEY, {});
  if (score <= (all[key] ?? 0)) return false;
  all[key] = score;
  write(BEST_KEY, all);
  return true;
}
