import type { BookId } from '../books';
import { HISTORY_PART_1 } from './historyPart1';
import { HISTORY_PART_2 } from './historyPart2';
import { HISTORY_PART_3 } from './historyPart3';
import type { TopicContent } from './types';
import { ANCIENT_CHRONICLE, MEDIEVAL_CHRONICLE, MONGOL_CHRONICLE, type PartChronicle } from './eras';

/** Written topic pages, by book and paragraph number (§). Missing pages are still being written. */
const BOOK_CONTENT: Partial<Record<BookId, Record<number, TopicContent>>> = {
  history: { ...HISTORY_PART_1, ...HISTORY_PART_2, ...HISTORY_PART_3 },
};

const CHRONICLES: Partial<Record<BookId, PartChronicle[]>> = {
  history: [ANCIENT_CHRONICLE, MEDIEVAL_CHRONICLE, MONGOL_CHRONICLE],
};

export function topicContent(book: BookId, number?: number): TopicContent | undefined {
  return number ? BOOK_CONTENT[book]?.[number] : undefined;
}

/** The moving era map for a topic's part, when that part has one. */
export function chronicleFor(book: BookId, number?: number): PartChronicle | undefined {
  return number ? CHRONICLES[book]?.find(c => c.focus[number]) : undefined;
}
