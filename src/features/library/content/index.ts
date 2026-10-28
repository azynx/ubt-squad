import type { BookId } from '../books';
import { HISTORY_PART_1 } from './historyPart1';
import { HISTORY_PART_2 } from './historyPart2';
import { HISTORY_PART_3 } from './historyPart3';
import { COMIC_PART_1 } from './comicPart1';
import { COMIC_PART_2 } from './comicPart2';
import type { Comic, TopicContent } from './types';
import { ANCIENT_CHRONICLE, MEDIEVAL_CHRONICLE, MONGOL_CHRONICLE, type PartChronicle } from './eras';

/** Written topic pages, by book and paragraph number (§). Missing pages are still being written. */
const BOOK_CONTENT: Partial<Record<BookId, Record<number, TopicContent>>> = {
  history: { ...HISTORY_PART_1, ...HISTORY_PART_2, ...HISTORY_PART_3 },
};

const CHRONICLES: Partial<Record<BookId, PartChronicle[]>> = {
  history: [ANCIENT_CHRONICLE, MEDIEVAL_CHRONICLE, MONGOL_CHRONICLE],
};

/** Recap comics, by book and the part they close. */
const COMICS: Partial<Record<BookId, Record<number, Comic>>> = {
  history: { 1: COMIC_PART_1, 2: COMIC_PART_2 },
};

export function comicFor(book: BookId, part?: number): Comic | undefined {
  return part ? COMICS[book]?.[part] : undefined;
}

export function topicContent(book: BookId, number?: number): TopicContent | undefined {
  return number ? BOOK_CONTENT[book]?.[number] : undefined;
}

/** What is written so far across all books: shown on the checkout. */
export function libraryStats() {
  const topics = Object.values(BOOK_CONTENT).flatMap(book => Object.values(book ?? {}));
  return {
    topics: topics.length,
    comics: Object.values(COMICS).reduce((n, book) => n + Object.keys(book ?? {}).length, 0),
    tasks: topics.reduce((n, t) => n + t.tasks.A.length + t.tasks.B.length + t.tasks.C.length, 0),
  };
}

/** The moving era map for a topic's part, when that part has one. */
export function chronicleFor(book: BookId, number?: number): PartChronicle | undefined {
  return number ? CHRONICLES[book]?.find(c => c.focus[number]) : undefined;
}
