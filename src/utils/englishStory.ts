export type EnglishJournal = Record<string, any>;

export function englishEvidence(sceneStates: Record<string, any>): boolean {
  if (!sceneStates || typeof sceneStates !== 'object') return false;
  return Object.values(sceneStates).some(s => s?.resolved || s?.answer !== undefined);
}

export function englishStepIndex(_sceneId: string, _journal: EnglishJournal): number {
  return 0;
}

export function englishSubtitle(line?: string): string {
  return line || '';
}

export function englishWords(_journal: EnglishJournal): string[] {
  return [];
}
