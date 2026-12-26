import { decodePlanner, emptyPlanner } from './domain';
import type { PlannerState } from './types';
export interface PlannerStorage { getItem(key: string): string | null; setItem(key: string, value: string): void }
export const plannerKey = (ownerId: string) => `ubt-squad:planner:v1:${encodeURIComponent(ownerId)}`;
export function loadPlanner(storage: PlannerStorage, ownerId: string) {
  try {
    const raw = storage.getItem(plannerKey(ownerId));
    if (!raw) return {state:emptyPlanner(),status:'saved' as const};
    const state = decodePlanner(raw);
    return state ? {state,status:'saved' as const} : {state:emptyPlanner(),status:'corrupt' as const};
  } catch { return {state:emptyPlanner(),status:'unavailable' as const}; }
}
export function persistPlanner(storage: PlannerStorage, ownerId: string, state: PlannerState): boolean {
  try { storage.setItem(plannerKey(ownerId),JSON.stringify(state)); return true; } catch { return false; }
}
