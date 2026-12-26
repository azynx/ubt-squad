import type { PlannerAdapter, PlannerInputs, SelectedSubject } from './types';
/** Real profile labels only. No synthetic tasks, scores, weak topics or engine writes. */
export function profilePlannerAdapter(subjectNames: string[]): PlannerAdapter {
  const selectedSubjects: SelectedSubject[] = [...new Set(subjectNames.filter(Boolean))].map(name=>({id:name,name}));
  return { read:async ownerId=>({ownerId,selectedSubjects}) };
}
export function scopedInputs(ownerId: string, input: PlannerInputs): PlannerInputs {
  if (input.ownerId!==ownerId) throw new Error('Planner adapter account mismatch');
  return input;
}
