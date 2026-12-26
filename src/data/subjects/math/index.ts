import type { SubjectContent } from '../types';
import { COURSE } from './course';
import { equations } from './lessons/equations';
import { geometry } from './lessons/geometry';
import { numbers } from './lessons/numbers';
import { systems } from './lessons/systems';
import { TEXTBOOKS } from './textbooks';
import { VIDEOS } from './videos';

// Topics are keyed by the official topic id from src/curriculum/specifications/2026/math.json.
const topics = { ...numbers, ...equations, ...systems, ...geometry };
for (const [id, v] of Object.entries(VIDEOS)) if (topics[id]) topics[id] = { ...topics[id], videos: v };

export const content: SubjectContent = {
  subjectId: 'math',
  textbooks: TEXTBOOKS,
  textbookListUrl: 'https://testcenter.kz/wp-content/uploads/2025/06/Математикалық-сауаттылық-және-математика.pdf',
  topics,
};

for (const [id, c] of Object.entries(COURSE)) {
  const old = content.topics[id];
  content.topics[id] = {
    ...old,
    sources: [...c.sources, ...(old?.sources ?? [])],
    blocks: [...c.blocks, ...(old?.blocks ?? [])],
  };
}

