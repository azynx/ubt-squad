import type { SubjectContent, TopicContent } from '../types';
import { TEXTBOOKS } from './textbooks';
import { orthography } from './topics/s1-orthography';
import { lexis, stylistics } from './topics/s2-lexis';
import { morphology } from './topics/s3-morphology';
import { simpleSyntax } from './topics/s4-simple-syntax';
import { complexSyntax } from './topics/s5-complex-syntax';
import { textWork } from './topics/s6-text';
import { videos } from './topics/videos';

// Topics are keyed by the official topic id from src/curriculum/specifications/2026/russian_lang.json.
const topics: Record<string, TopicContent> = { ...orthography, ...lexis, ...stylistics, ...morphology, ...simpleSyntax, ...complexSyntax, ...textWork };
for (const [id, t] of Object.entries(topics)) t.videos = videos[id.slice(-2)] ?? [];

export const content: SubjectContent = {
  subjectId: 'russian_lang',
  textbooks: TEXTBOOKS,
  textbookListUrl: 'https://testcenter.kz/wp-content/uploads/2025/06/Русский-язык-с-казахским-языком-обучения.pdf',
  topics,
};
