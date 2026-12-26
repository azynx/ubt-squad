import type { QuestionBankItem } from '../types';
import type { FactChunk } from './types';
import { buildDrillQuestions, chronologyEvents, type ChronoEvent } from './build';

/** Period chunks, each a separate lazily loaded file. Keys are the history section IDs. */
const CHUNKS: Record<string, () => Promise<{ facts: FactChunk }>> = {
  ancient: () => import('./facts/ancient'),
  medieval: () => import('./facts/medieval'),
  khanate: () => import('./facts/khanate'),
  modern18_19: () => import('./facts/modern18_19'),
  modern20: () => import('./facts/modern20'),
};

export const CHUNKS_BY_SECTION: Record<string, string[]> = {
  hist_ancient: ['ancient'],
  hist_medieval: ['medieval'],
  hist_khanate: ['khanate'],
  hist_modern: ['modern18_19', 'modern20'],
};

export interface DrillChunkData { questions: QuestionBankItem[]; events: ChronoEvent[] }
const cache = new Map<string, Promise<DrillChunkData>>();

function loadChunk(name: string): Promise<DrillChunkData> {
  let p = cache.get(name);
  if (!p) {
    p = CHUNKS[name]().then(({ facts }) => ({ questions: buildDrillQuestions(facts), events: chronologyEvents(facts) }));
    p.catch(() => cache.delete(name));
    cache.set(name, p);
  }
  return p;
}

/** Drill questions and dated events of the given history sections (all sections when omitted). */
export async function loadHistoryDrill(sectionIds?: string[]): Promise<DrillChunkData> {
  const names = sectionIds?.length ? sectionIds.flatMap((s) => CHUNKS_BY_SECTION[s] ?? []) : Object.keys(CHUNKS);
  const parts = await Promise.all([...new Set(names)].map(loadChunk));
  return { questions: parts.flatMap((p) => p.questions), events: parts.flatMap((p) => p.events) };
}
