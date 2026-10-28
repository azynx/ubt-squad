import { useCallback, useState } from 'react';
import type { BookId } from './books';

export type SelfLevel = 'unsure' | 'basic' | 'middle' | 'high';
export const LEVELS: { id: SelfLevel; label: string }[] = [
  { id: 'unsure', label: 'Әлі сенімсізбін' },
  { id: 'basic', label: 'Бастапқы' },
  { id: 'middle', label: 'Орташа' },
  { id: 'high', label: 'Жоғары' },
];

export const WEEK_DAYS = ['Дс', 'Сс', 'Ср', 'Бс', 'Жм', 'Сб', 'Жс'];
export const WEEK_DAY_NAMES = ['дүйсенбі', 'сейсенбі', 'сәрсенбі', 'бейсенбі', 'жұма', 'сенбі', 'жексенбі'];

/** The student's own answers from the first visit. No test: only what they told us. */
export interface LibraryPlan {
  mainBook: BookId;
  minutes: number;
  /** Indexes into WEEK_DAYS, Monday = 0. Empty means no rest days. */
  restDays: number[];
  levels: Partial<Record<BookId, SelfLevel>>;
  savedAt: string;
}

// Kept on this device until the plan moves to the student's profile.
const PLAN_KEY = 'ubt_library_plan_v1';
const SKIP_KEY = 'ubt_library_onboarding_skipped';

function read<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export function useLibraryPlan() {
  const [plan, setPlanState] = useState<LibraryPlan | null>(() => read<LibraryPlan>(PLAN_KEY));
  const [skipped, setSkippedState] = useState<boolean>(() => read<boolean>(SKIP_KEY) === true);

  const savePlan = useCallback((next: LibraryPlan) => {
    setPlanState(next);
    try {
      localStorage.setItem(PLAN_KEY, JSON.stringify(next));
    } catch {}
  }, []);

  const skip = useCallback(() => {
    setSkippedState(true);
    try {
      localStorage.setItem(SKIP_KEY, 'true');
    } catch {}
  }, []);

  return { plan, skipped, savePlan, skip };
}

export function restDaysLabel(days: number[]) {
  if (!days.length) return 'демалыссыз';
  return 'демалыс: ' + days.map(d => WEEK_DAY_NAMES[d]).join(', ');
}
