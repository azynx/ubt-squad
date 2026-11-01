import type { BookId } from '../books';
import { HISTORY_PART_1 } from './historyPart1';
import { HISTORY_PART_2 } from './historyPart2';
import { HISTORY_PART_3 } from './historyPart3';
import { HISTORY_PART_4 } from './historyPart4';
import { HISTORY_PART_5 } from './historyPart5';
import { HISTORY_PART_6 } from './historyPart6';
import { HISTORY_PART_7 } from './historyPart7';
import { HISTORY_PART_8 } from './historyPart8';
import { COMIC_PART_1 } from './comicPart1';
import { COMIC_PART_2 } from './comicPart2';
import { COMIC_PART_3 } from './comicPart3';
import { COMIC_PART_4 } from './comicPart4';
import { COMIC_PART_5 } from './comicPart5';
import { COMIC_PART_6 } from './comicPart6';
import { COMIC_PART_7 } from './comicPart7';
import { COMIC_PART_8 } from './comicPart8';
import type { Comic, TopicContent } from './types';
import { ALASH_CHRONICLE, ANCIENT_CHRONICLE, COLONIAL_CHRONICLE, INDEPENDENT_CHRONICLE, KHANATE_CHRONICLE, MEDIEVAL_CHRONICLE, MONGOL_CHRONICLE, SOVIET_CHRONICLE, type PartChronicle } from './eras';

/** Written topic pages, by book and paragraph number (§). Missing pages are still being written. */
const BOOK_CONTENT: Partial<Record<BookId, Record<number, TopicContent>>> = {
  history: { ...HISTORY_PART_1, ...HISTORY_PART_2, ...HISTORY_PART_3, ...HISTORY_PART_4, ...HISTORY_PART_5, ...HISTORY_PART_6, ...HISTORY_PART_7, ...HISTORY_PART_8 },
};

const CHRONICLES: Partial<Record<BookId, PartChronicle[]>> = {
  history: [ANCIENT_CHRONICLE, MEDIEVAL_CHRONICLE, MONGOL_CHRONICLE, KHANATE_CHRONICLE, COLONIAL_CHRONICLE, ALASH_CHRONICLE, SOVIET_CHRONICLE, INDEPENDENT_CHRONICLE],
};

/** Recap comics, by book and the part they close. */
const COMICS: Partial<Record<BookId, Record<number, Comic>>> = {
  history: { 1: COMIC_PART_1, 2: COMIC_PART_2, 3: COMIC_PART_3, 4: COMIC_PART_4, 5: COMIC_PART_5, 6: COMIC_PART_6, 7: COMIC_PART_7, 8: COMIC_PART_8 },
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
