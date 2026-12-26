import type { SubjectContent } from '../types';
import { TEXTBOOKS } from '../math/textbooks';
import { lessons } from './lessons';
import { VIDEOS } from './videos';

// Topics are keyed by the official topic id from src/curriculum/specifications/2026/math_literacy.json.
const topics = { ...lessons };
for (const [id, v] of Object.entries(VIDEOS)) if (topics[id]) topics[id] = { ...topics[id], videos: v };

export const content: SubjectContent = {
  subjectId: 'math_literacy',
  textbooks: TEXTBOOKS,
  textbookListUrl: 'https://testcenter.kz/wp-content/uploads/2025/06/Математикалық-сауаттылық-және-математика.pdf',
  topics,
};
