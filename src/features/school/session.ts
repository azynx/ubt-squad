import { useEffect, useState } from 'react';
import { ENERGY_MAX, studyCost } from './engine';
import type { Look } from './sprites';

/**
 * The student's school save (per account, in this browser) and the study session that runs
 * while the platform is open from a school desk. Only visible time counts as study.
 */

export interface SchoolSave {
  look: Look | null;
  energy: number;
  /** When energy was last saved: away from the school it slowly comes back (sleep). */
  energyAt: number;
  day: string;
  todayMin: number;
  totalMin: number;
}

export interface StudySession { label: string; tab: string; ms: number; startedAt: number }

const today = () => new Date().toISOString().slice(0, 10);
const saveKey = (uid: string) => `squad-school:${uid}`;
const SESSION_KEY = 'squad-school-session';
/** What the last study session counted, shown once back in the school. */
export const RESULT_KEY = 'squad-school-result';
const EVENT = 'squad-school-change';
/** Energy back per hour away from the school. */
const REST_PER_HOUR = 12;

function read<T>(key: string): T | null {
  try { const v = localStorage.getItem(key); return v ? (JSON.parse(v) as T) : null; } catch { return null; }
}
function write(key: string, v: unknown) {
  try { if (v === null) localStorage.removeItem(key); else localStorage.setItem(key, JSON.stringify(v)); } catch { /* storage blocked: keep playing */ }
  window.dispatchEvent(new Event(EVENT));
}

export function loadSave(uid: string): SchoolSave {
  const s = read<SchoolSave>(saveKey(uid));
  const base: SchoolSave = { look: null, energy: ENERGY_MAX, energyAt: Date.now(), day: today(), todayMin: 0, totalMin: 0 };
  if (!s) return base;
  const hours = Math.max(0, (Date.now() - (s.energyAt || Date.now())) / 3_600_000);
  return {
    ...base, ...s,
    energy: Math.min(ENERGY_MAX, Math.max(0, Number(s.energy) || 0) + hours * REST_PER_HOUR),
    energyAt: Date.now(),
    todayMin: s.day === today() ? s.todayMin : 0,
    day: today(),
  };
}

export const storeSave = (uid: string, s: SchoolSave) => write(saveKey(uid), { ...s, energyAt: Date.now() });

export const readSession = () => read<StudySession>(SESSION_KEY);

export function startSession(label: string, tab: string) {
  write(SESSION_KEY, { label, tab, ms: 0, startedAt: Date.now() } satisfies StudySession);
}

/** Adds visible time; called by the return pill once a second. */
export function tickSession(ms: number) {
  const s = readSession();
  if (!s) return;
  try { localStorage.setItem(SESSION_KEY, JSON.stringify({ ...s, ms: Math.min(s.ms + ms, 4 * 3_600_000) })); } catch { /* ignore */ }
}

/** Ends the session: the minutes go into today's study time and cost energy. */
export function finishSession(uid: string): { minutes: number; label: string } | null {
  const s = readSession();
  if (!s) return null;
  const minutes = Math.floor(s.ms / 60_000);
  const save = loadSave(uid);
  storeSave(uid, { ...save, todayMin: save.todayMin + minutes, totalMin: save.totalMin + minutes, energy: Math.max(0, save.energy - studyCost(minutes)) });
  write(SESSION_KEY, null);
  return { minutes, label: s.label };
}

/** Re-renders when the save or the session changes, in this tab or another one. */
export function useSchoolChange() {
  const [, bump] = useState(0);
  useEffect(() => {
    const on = () => bump((n) => n + 1);
    window.addEventListener(EVENT, on);
    window.addEventListener('storage', on);
    return () => { window.removeEventListener(EVENT, on); window.removeEventListener('storage', on); };
  }, []);
}

export const fmtMinutes = (m: number, lang: 'kk' | 'ru') => {
  const h = Math.floor(m / 60), mm = Math.round(m % 60);
  return h ? `${h}${lang === 'ru' ? 'ч' : 'сағ'} ${mm}${lang === 'ru' ? 'м' : 'мин'}` : `${mm} ${lang === 'ru' ? 'мин' : 'мин'}`;
};
