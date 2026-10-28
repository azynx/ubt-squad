import type { BookId } from '../books';
import { HISTORY_PART_1 } from './historyPart1';
import type { TopicContent } from './types';

/** Written topic pages, by book and paragraph number (§). Missing pages are still being written. */
const BOOK_CONTENT: Partial<Record<BookId, Record<number, TopicContent>>> = {
  history: { ...HISTORY_PART_1 },
};

export function topicContent(book: BookId, number?: number): TopicContent | undefined {
  return number ? BOOK_CONTENT[book]?.[number] : undefined;
}
