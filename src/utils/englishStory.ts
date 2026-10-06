import { ENGLISH_EP00 } from '../data/story/english/episode00';
import { ENGLISH_WORDS, type EnglishWord } from '../types/englishStory';
import type { StorySceneState } from '../types/story';
export type EnglishJournal = Record<string, StorySceneState>;
export function englishWords(journal: EnglishJournal): EnglishWord[] {
  return ENGLISH_WORDS.filter(word => ENGLISH_EP00.some(scene => scene.steps.some(step => step.words?.includes(word) && Array.isArray(journal[scene.id]?.order) && journal[scene.id].order!.includes(step.id))));
}
export function englishEvidence(journal: EnglishJournal): boolean {
  return ENGLISH_EP00.every(scene => Array.isArray(journal[scene.id]?.order) && journal[scene.id].order!.length === scene.steps.length && scene.steps.every(step => journal[scene.id].order!.includes(step.id))) && englishWords(journal).length === ENGLISH_WORDS.length;
}
export function englishSubtitle(line: string, words: readonly EnglishWord[]): { text: string; clear: boolean }[] {
  return line.split(/(\b[a-zA-Z]+\b)/).filter(Boolean).map(text => ({ text, clear: !/[a-zA-Z]/.test(text) || words.includes(text.toLowerCase() as EnglishWord) }));
}
export function englishStepIndex(sceneId: string, journal: EnglishJournal): number {
  const scene = ENGLISH_EP00.find(s => s.id === sceneId);
  if (!scene) return 0;
  const order = journal[sceneId]?.order;
  const first = scene.steps.findIndex(step => !Array.isArray(order) || !order.includes(step.id));
  return first < 0 ? scene.steps.length - 1 : first;
}
