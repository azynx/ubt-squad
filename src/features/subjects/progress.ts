// Per-viewer progress of the «Пәндер» section, kept in this browser.
const KEY = 'ubt-subjects-progress-v1';

interface Progress {
  blocks: Record<string, { best: number; at: string }>;
}

function read(): Progress {
  try {
    const raw = localStorage.getItem(KEY);
    const p = raw ? JSON.parse(raw) : null;
    return { blocks: p?.blocks ?? {} };
  } catch {
    return { blocks: {} };
  }
}
function write(p: Progress) {
  try {
    localStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    /* storage unavailable: progress is not remembered */
  }
}

export const blockKey = (subjectId: string, blockId: string) => `${subjectId}/${blockId}`;
export const isBlockDone = (subjectId: string, blockId: string) => !!read().blocks[blockKey(subjectId, blockId)];
export const doneBlocks = (subjectId: string) =>
  new Set(Object.keys(read().blocks).filter((k) => k.startsWith(`${subjectId}/`)).map((k) => k.slice(subjectId.length + 1)));

/** Best score (0–100) of every finished block of a subject, keyed by block id. */
export function blockScores(subjectId: string): Map<string, number> {
  const out = new Map<string, number>();
  for (const [k, v] of Object.entries(read().blocks)) if (k.startsWith(`${subjectId}/`)) out.set(k.slice(subjectId.length + 1), v.best);
  return out;
}

export function saveBlock(subjectId: string, blockId: string, score: number) {
  const p = read();
  const k = blockKey(subjectId, blockId);
  if (!p.blocks[k] || p.blocks[k].best < score) p.blocks[k] = { best: score, at: new Date().toISOString() };
  write(p);
}


/** Every finished lesson block of every subject, keyed "subject/block". */
export const allBlocks = (): Progress['blocks'] => read().blocks;

// Right/wrong answers to test questions, per official topic id (topic tests, section tests, mock ҰБТ).
// The knowledge map reads them to tell strong topics from weak ones. Newest answer last.
const ANSWERS_KEY = 'ubt-topic-answers-v1';
const KEEP_ANSWERS = 20;

export interface TopicAnswers { recent: number[]; at: string }

export function topicAnswers(): Record<string, TopicAnswers> {
  try {
    const raw = localStorage.getItem(ANSWERS_KEY);
    const p = raw ? JSON.parse(raw) : null;
    return p && typeof p === 'object' ? p : {};
  } catch {
    return {};
  }
}

const BOOKMARKS_KEY = 'ubt-topic-bookmarks-v1';

export function bookmarkedTopics(): Set<string> {
  try {
    const raw = localStorage.getItem(BOOKMARKS_KEY);
    return new Set(raw ? (JSON.parse(raw) as string[]) : []);
  } catch {
    return new Set();
  }
}

export function toggleBookmark(topicId: string): boolean {
  const set = bookmarkedTopics();
  const added = !set.has(topicId);
  if (added) set.add(topicId);
  else set.delete(topicId);
  try {
    localStorage.setItem(BOOKMARKS_KEY, JSON.stringify([...set].slice(-1000)));
  } catch {
    /* storage unavailable */
  }
  return added;
}

export function recordTopicAnswers(items: { topicId: string; ok: boolean }[]) {
  if (!items.length) return;
  const all = topicAnswers();
  const at = new Date().toISOString();
  for (const { topicId, ok } of items) {
    if (!topicId) continue;
    const prev = Array.isArray(all[topicId]?.recent) ? all[topicId].recent : [];
    all[topicId] = { recent: [...prev, ok ? 1 : 0].slice(-KEEP_ANSWERS), at };
  }
  try {
    localStorage.setItem(ANSWERS_KEY, JSON.stringify(all));
  } catch {
    /* storage unavailable: answers are not remembered */
  }
}
