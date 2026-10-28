import type { BookId } from '../books';
import { HISTORY_PART_1 } from './historyPart1';
import type { TopicContent } from './types';
import { ANCIENT_CHRONICLE, type PartChronicle } from './eras';

/** Written topic pages, by book and paragraph number (§). Missing pages are still being written. */
const BOOK_CONTENT: Partial<Record<BookId, Record<number, TopicContent>>> = {
  history: { ...HISTORY_PART_1 },
};

export function topicContent(book: BookId, number?: number): TopicContent | undefined {
  return number ? BOOK_CONTENT[book]?.[number] : undefined;
}

/** The moving era map for a topic's part, when that part has one. */
export function chronicleFor(book: BookId, number?: number): PartChronicle | undefined {
  return book === 'history' && number && ANCIENT_CHRONICLE.focus[number] ? ANCIENT_CHRONICLE : undefined;
}
