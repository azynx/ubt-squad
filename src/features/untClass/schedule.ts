import { useCallback, useState } from 'react';
import { lessonsFor } from './lessons';
import type { BoardLesson, UntSubjectId } from './types';

export const BREAK_MIN = 5;

export interface TimetableSettings {
  /** Today's first bell as HH:MM, or null until the student sets it. */
  start: string | null;
  lessonMin: 10 | 15;
  order: UntSubjectId[];
}

export interface DoneRecord {
  at: string;
  right: number;
  total: number;
}

export interface Slot {
  index: number;
  subject: UntSubjectId;
  lesson: BoardLesson;
  startAt: number;
  endAt: number;
}

export type Phase =
  | { kind: 'unset' }
  | { kind: 'before'; next: Slot }
  | { kind: 'lesson'; slot: Slot }
  | { kind: 'break'; next: Slot; endsAt: number }
  | { kind: 'after' };

const DEFAULT_SETTINGS: TimetableSettings = { start: null, lessonMin: 15, order: ['math_literacy', 'math', 'history'] };

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? { ...fallback, ...JSON.parse(raw) } : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Private mode: the timetable still works for this visit.
  }
}

export function useStored<T extends object>(key: string, fallback: T) {
  const [value, setValue] = useState<T>(() => readJson(key, fallback));
  const update = useCallback(
    (next: T | ((prev: T) => T)) =>
      setValue(prev => {
        const resolved = typeof next === 'function' ? (next as (prev: T) => T)(prev) : next;
        writeJson(key, resolved);
        return resolved;
      }),
    [key],
  );
  return [value, update] as const;
}

export const useTimetable = () => useStored<TimetableSettings>('uc_timetable', DEFAULT_SETTINGS);
export const useDone = () => useStored<Record<string, DoneRecord>>('uc_done', {});

/** The first lesson of a subject the student has not finished, else the one done longest ago. */
export function nextLesson(subject: UntSubjectId, done: Record<string, DoneRecord>) {
  const lessons = lessonsFor(subject);
  return lessons.find(lesson => !done[lesson.id]) ?? [...lessons].sort((a, b) => done[a.id].at.localeCompare(done[b.id].at))[0];
}

export function buildSlots(settings: TimetableSettings, done: Record<string, DoneRecord>, today = new Date()): Slot[] {
  if (!settings.start) return [];
  const [h, m] = settings.start.split(':').map(Number);
  const base = new Date(today);
  base.setHours(h, m, 0, 0);
  const step = (settings.lessonMin + BREAK_MIN) * 60_000;
  return settings.order
    .filter(subject => lessonsFor(subject).length > 0)
    .map((subject, index) => {
      const startAt = base.getTime() + index * step;
      return { index, subject, lesson: nextLesson(subject, done), startAt, endAt: startAt + settings.lessonMin * 60_000 };
    });
}

export function phaseAt(now: number, slots: Slot[]): Phase {
  if (slots.length === 0) return { kind: 'unset' };
  if (now < slots[0].startAt) return { kind: 'before', next: slots[0] };
  for (let i = 0; i < slots.length; i++) {
    const slot = slots[i];
    if (now < slot.endAt) return { kind: 'lesson', slot };
    const next = slots[i + 1];
    if (next && now < next.startAt) return { kind: 'break', next, endsAt: next.startAt };
  }
  return { kind: 'after' };
}

/** Changes only when a bell would ring: a lesson starts or ends. */
export const phaseKey = (phase: Phase) =>
  phase.kind === 'lesson' ? `lesson-${phase.slot.index}` : phase.kind === 'break' ? `break-${phase.next.index}` : phase.kind === 'before' ? 'before' : phase.kind;

export const clock = (ms: number) => new Date(ms).toLocaleTimeString('kk-KZ', { hour: '2-digit', minute: '2-digit', hour12: false });

export function countdown(ms: number) {
  const total = Math.max(0, Math.round(ms / 1000));
  const min = Math.floor(total / 60);
  const sec = total % 60;
  return `${min}:${String(sec).padStart(2, '0')}`;
}

export const nowHHMM = () => {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};
