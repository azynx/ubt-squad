import type { Goal, PlannerEvent, PlannerInputs, PlannerState } from './types';

export function addDays(dateStr: string, days: number): string {
  const d = new Date(dateStr);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export function civilDate(d: Date = new Date()): string {
  return d.toISOString().slice(0, 10);
}

export function clock(minute: number): string {
  const h = Math.floor(minute / 60) % 24;
  const m = minute % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function clockMinute(clockStr: string): number {
  const [h, m] = clockStr.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

export function validDate(str: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(str);
}

export function weekDates(referenceDate: string): string[] {
  const d = new Date(referenceDate);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  const monday = new Date(d.setDate(diff));
  return Array.from({ length: 7 }, (_, i) => {
    const next = new Date(monday);
    next.setDate(monday.getDate() + i);
    return next.toISOString().slice(0, 10);
  });
}

export function validEvent(event: Partial<PlannerEvent>): boolean {
  return Boolean(event && event.title && event.date && typeof event.startMinute === 'number');
}

export function validGoal(goal: Partial<Goal>): boolean {
  return Boolean(goal && typeof goal.targetScore === 'number');
}

export function questStates(state: PlannerState, input: PlannerInputs, today: string) {
  return {
    diagnostic: false,
    hours50: false,
    trackedSeconds: 0,
    mock: false,
    score100: false,
    score120: false,
    finalWeek: false,
    examToday: false
  };
}
