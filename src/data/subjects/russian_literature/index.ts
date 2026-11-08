import type { SubjectContent, TopicContent } from '../types';
import { TEXTBOOKS } from '../russian_lang/textbooks';
import { part1 } from './topics/s1';
import { part2 } from './topics/s2';
import { part3 } from './topics/s3';
import { videos } from './topics/videos';

// Topics are keyed by the official topic id from src/curriculum/specifications/2026/russian_literature.json.
// The official НЦТ textbook list for this subject links to the same file as Орыс тілі.
const topics: Record<string, TopicContent> = { ...part1, ...part2, ...part3 };
for (const [id, t] of Object.entries(topics)) t.videos = videos[id.slice(-2)] ?? [];

export const content: SubjectContent = {
  subjectId: 'russian_literature',
  textbooks: TEXTBOOKS,
  textbookListUrl: 'https://testcenter.kz/wp-content/uploads/2025/06/Русский-язык-с-казахским-языком-обучения.pdf',
  topics,
};
