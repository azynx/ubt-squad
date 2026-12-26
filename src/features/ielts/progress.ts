// Learner progress for the IELTS course: instant in localStorage, mirrored to
// users/{uid}/ielts_course/progress when signed in. Saving never blocks the UI.
import { useCallback, useEffect, useRef, useState } from 'react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import type { IeltsProgress } from './types';

export const emptyProgress = (): IeltsProgress => ({
  v: 1,
  updatedAt: '',
  lessons: {},
  reading: {},
  listening: {},
  writing: [],
  speaking: [],
  vocab: {},
  shadowing: {},
  mocks: {},
  vaultSaved: [],
  streak: { last: '', days: 0 },
  xp: 0,
});

const storageKey = (uid: string) => `ielts_progress_v1_${uid || 'guest'}`;

/** Local calendar day, YYYY-MM-DD. */
export const today = (date = new Date()) => {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};

export const addDays = (day: string, count: number) => {
  const [y, m, d] = day.split('-').map(Number);
  return today(new Date(y, m - 1, d + count));
};

/** Anything read from storage is untrusted: rebuild it on top of a clean shape. */
export function normalizeProgress(raw: unknown): IeltsProgress {
  const base = emptyProgress();
  if (!raw || typeof raw !== 'object') return base;
  const data = raw as Partial<IeltsProgress>;
  const record = <T,>(value: unknown): Record<string, T> =>
    value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, T>) : {};
  return {
    v: 1,
    updatedAt: typeof data.updatedAt === 'string' ? data.updatedAt : '',
    diagnostic: data.diagnostic && typeof data.diagnostic === 'object' && typeof data.diagnostic.estimate === 'number'
      ? data.diagnostic
      : undefined,
    lessons: record(data.lessons),
    reading: record(data.reading),
    listening: record(data.listening),
    writing: Array.isArray(data.writing) ? data.writing.slice(-30) : [],
    speaking: Array.isArray(data.speaking) ? data.speaking.slice(-30) : [],
    vocab: record(data.vocab),
    shadowing: record(data.shadowing),
    mocks: record(data.mocks),
    vaultSaved: Array.isArray(data.vaultSaved) ? data.vaultSaved.filter((x): x is string => typeof x === 'string').slice(0, 200) : [],
    streak: data.streak && typeof data.streak.days === 'number' && typeof data.streak.last === 'string'
      ? data.streak
      : base.streak,
    xp: typeof data.xp === 'number' && Number.isFinite(data.xp) ? data.xp : 0,
  };
}

function readLocal(uid: string): IeltsProgress {
  try {
    return normalizeProgress(JSON.parse(localStorage.getItem(storageKey(uid)) || 'null'));
  } catch {
    return emptyProgress();
  }
}

function writeLocal(uid: string, progress: IeltsProgress) {
  try {
    localStorage.setItem(storageKey(uid), JSON.stringify(progress));
  } catch {
    // Private mode or full storage: the session still works from memory.
  }
}

/** Counts a study day once; a missed day restarts the streak. */
export function touchStreak(progress: IeltsProgress, day = today()): IeltsProgress['streak'] {
  const { last, days } = progress.streak;
  if (last === day) return progress.streak;
  return { last: day, days: last === addDays(day, -1) ? days + 1 : 1 };
}

/** Firestore rejects `undefined`; JSON round-trip drops it. */
const clean = <T,>(value: T): T => JSON.parse(JSON.stringify(value));

export type UpdateProgress = (change: (current: IeltsProgress) => IeltsProgress, activity?: boolean) => void;

export function useIeltsProgress(uid: string | null) {
  const key = uid || '';
  const [progress, setProgress] = useState<IeltsProgress>(() => readLocal(key));
  const [ready, setReady] = useState(false);
  const latest = useRef(progress);
  const timer = useRef<number | undefined>(undefined);
  latest.current = progress;

  useEffect(() => {
    let alive = true;
    const local = readLocal(key);
    setProgress(local);
    setReady(false);
    if (!uid) {
      setReady(true);
      return;
    }
    getDoc(doc(db, 'users', uid, 'ielts_course', 'progress'))
      .then((snap) => {
        if (!alive || !snap.exists()) return;
        const remote = normalizeProgress(snap.data());
        // Whichever device studied last wins as a whole.
        if (remote.updatedAt > latest.current.updatedAt) {
          setProgress(remote);
          writeLocal(key, remote);
        }
      })
      .catch(() => {})
      .finally(() => alive && setReady(true));
    return () => {
      alive = false;
    };
  }, [uid, key]);

  // Cloud save is debounced; leaving the course flushes whatever is pending.
  // The owner is passed in explicitly so a pending save can never land in
  // another account's document after a sign-out / sign-in.
  const flush = useCallback((owner: string | null) => {
    if (timer.current === undefined) return;
    window.clearTimeout(timer.current);
    timer.current = undefined;
    if (owner) setDoc(doc(db, 'users', owner, 'ielts_course', 'progress'), clean(latest.current)).catch(() => {});
  }, []);
  useEffect(() => () => flush(uid), [uid, flush]);

  const update = useCallback<UpdateProgress>(
    (change, activity = true) => {
      setProgress((current) => {
        const changed = change(current);
        const next: IeltsProgress = {
          ...changed,
          streak: activity ? touchStreak(changed) : changed.streak,
          updatedAt: new Date().toISOString(),
        };
        writeLocal(key, next);
        if (uid) {
          window.clearTimeout(timer.current);
          timer.current = window.setTimeout(() => flush(uid), 1200);
        }
        return next;
      });
    },
    [uid, key, flush],
  );

  return { progress, update, ready };
}
