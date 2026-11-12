// Which parts of the IELTS course are paid, and what of a paid item stays in the browser.
// Shared by the Vite plugin (scripts/vitePaidContent.ts strips paid bodies out of the client
// bundle at build time) and the server (server/paidContent.ts serves the full item after an
// access check). Keep this file free of imports of the course data itself.

/** Textbook: the first units of every level are free. */
export const FREE_UNITS = 2;
/** Graded reader: the first chapters are free. */
export const FREE_CHAPTERS = 2;

export interface PaidEntry { item: any; free: boolean }

export interface PaidCollection {
  /** Name in /api/content/ielts/:pack/:id. */
  pack: string;
  /** Items of this collection inside a module's exports, with their free flag. */
  entries: (exports: Record<string, any>) => PaidEntry[];
  /** Fields that only paid learners receive. Lists keep their length (and item ids) so counts still work. */
  body: string[];
}

export interface PaidModule {
  /** Path from the repository root. */
  file: string;
  collections: PaidCollection[];
}

const byFlag = (list: any[]): PaidEntry[] => list.map((item) => ({ item, free: item.free === true }));

const lessons = (file: string, name: string): PaidModule => ({
  file: `src/features/ielts/data/${file}.ts`,
  collections: [{ pack: 'lessons', entries: (m) => byFlag(m[name]), body: ['cards', 'practice', 'takeaway'] }],
});

export const IELTS_PAID: PaidModule[] = [
  lessons('lessonsA', 'LESSONS_A'),
  lessons('lessonsB', 'LESSONS_B'),
  lessons('lessonsC', 'LESSONS_C'),
  lessons('lessonsF', 'LESSONS_F'),
  {
    file: 'src/features/ielts/data/reading.ts',
    collections: [{ pack: 'reading', entries: (m) => byFlag(m.READING_SETS), body: ['paragraphs', 'questions'] }],
  },
  {
    file: 'src/features/ielts/data/listening.ts',
    collections: [{ pack: 'listening', entries: (m) => byFlag(m.LISTENING_SETS), body: ['lines', 'questions'] }],
  },
  {
    file: 'src/features/ielts/data/writing.ts',
    collections: [{ pack: 'writing', entries: (m) => byFlag(m.WRITING_TASKS), body: ['plan', 'starters', 'model', 'modelNote'] }],
  },
  {
    file: 'src/features/ielts/data/speaking.ts',
    collections: [{ pack: 'speaking', entries: (m) => byFlag(m.SPEAKING_TOPICS), body: ['questions', 'cue', 'sample', 'phrases'] }],
  },
  {
    file: 'src/features/ielts/data/vocab.ts',
    collections: [{ pack: 'vocab', entries: (m) => byFlag(m.VOCAB_DECKS), body: ['cards'] }],
  },
  {
    file: 'src/features/ielts/data/book.ts',
    collections: [{
      pack: 'book',
      entries: (m) => m.BOOK.chapters.map((item: any, i: number) => ({ item, free: i < FREE_CHAPTERS })),
      body: ['paragraphs', 'glossary', 'questions'],
    }],
  },
  {
    file: 'src/features/ielts/data/textbook/index.ts',
    collections: [{
      pack: 'textbook',
      entries: (m) => m.TEXTBOOKS.flatMap((book: any) => book.units.map((item: any, i: number) => ({ item, free: i < FREE_UNITS }))),
      body: ['text', 'words', 'grammar', 'exercises', 'canDo'],
    }],
  },
];

/** Marker on an item whose body was left on the server. */
export const PAID_MARK = '__paid';

/** Empties a field in place: list items keep only their id (or become null), anything else is removed.
 * In place, so other references to the same objects (e.g. a Map of cards) are emptied too. */
function hollow(owner: Record<string, any>, field: string) {
  const value = owner[field];
  if (!Array.isArray(value)) { delete owner[field]; return; }
  value.forEach((element, index) => {
    if (element && typeof element === 'object' && !Array.isArray(element)) {
      for (const key of Object.keys(element)) if (key !== 'id') delete element[key];
    } else value[index] = null;
  });
}

/** Removes paid bodies from a deep copy of a module's exports (used only at build time). */
export function stripPaid(exports: Record<string, any>, spec: PaidModule): Record<string, any> {
  for (const collection of spec.collections) {
    for (const { item, free } of collection.entries(exports)) {
      if (free) continue;
      for (const field of collection.body) hollow(item, field);
      item[PAID_MARK] = true;
    }
  }
  return exports;
}
