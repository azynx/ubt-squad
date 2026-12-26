// Full IELTS mock tests (Listening 40 Q + Reading 40 Q each). Every test is a separate lazy chunk,
// so the course bundle does not grow with each new test. Written for the course in the exam format.
import type { ListeningSet, ReadingSet } from '../types';

export interface MockTestDef {
  n: number;
  /** Open without the paid course. */
  free?: boolean;
  load?: () => Promise<{ reading: ReadingSet[]; listening: ListeningSet[] }>;
}

export const MOCK_TESTS: MockTestDef[] = [
  { n: 1, free: true, load: async () => ({ reading: (await import('./mockReading1')).MOCK_READING_1, listening: (await import('./mockListening1')).MOCK_LISTENING_1 }) },
  { n: 2, load: async () => ({ reading: (await import('./mockReading2')).MOCK_READING_2, listening: (await import('./mockListening2')).MOCK_LISTENING_2 }) },
  { n: 3, load: async () => { const m = await import('./mockTest3'); return { reading: m.MOCK_READING_3, listening: m.MOCK_LISTENING_3 }; } },
  { n: 4, load: async () => { const m = await import('./mockTest4'); return { reading: m.MOCK_READING_4, listening: m.MOCK_LISTENING_4 }; } },
  { n: 5, load: async () => { const m = await import('./mockTest5'); return { reading: m.MOCK_READING_5, listening: m.MOCK_LISTENING_5 }; } },
  { n: 6, load: async () => { const m = await import('./mockTest6'); return { reading: m.MOCK_READING_6, listening: m.MOCK_LISTENING_6 }; } },
  { n: 7, load: async () => { const m = await import('./mockTest7'); return { reading: m.MOCK_READING_7, listening: m.MOCK_LISTENING_7 }; } },
  { n: 8, load: async () => { const m = await import('./mockTest8'); return { reading: m.MOCK_READING_8, listening: m.MOCK_LISTENING_8 }; } },
  { n: 9, load: async () => { const m = await import('./mockTest9'); return { reading: m.MOCK_READING_9, listening: m.MOCK_LISTENING_9 }; } },
  { n: 10, load: async () => { const m = await import('./mockTest10'); return { reading: m.MOCK_READING_10, listening: m.MOCK_LISTENING_10 }; } },
];
