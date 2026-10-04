import type { ChronicleInteraction } from '../types/chronicle';
import type { StorySceneState } from '../types/story';
export function evaluateChronicle(task: ChronicleInteraction, state: StorySceneState): boolean {
  return Array.isArray(state.order) && state.order.length === task.answer.length &&
    task.answer.every((id, i) => state.order![i] === id);
}
export function placeChronicleItem(order: string[], slot: number, id: string, length: number): string[] {
  const next = Array.from({ length }, (_, i) => order[i] || '');
  const previous = next.indexOf(id);
  if (previous >= 0 && previous !== slot) next[previous] = next[slot];
  next[slot] = id;
  return next;
}
