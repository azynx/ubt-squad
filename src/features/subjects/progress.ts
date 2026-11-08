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

export function saveBlock(subjectId: string, blockId: string, score: number) {
  const p = read();
  const k = blockKey(subjectId, blockId);
  if (!p.blocks[k] || p.blocks[k].best < score) p.blocks[k] = { best: score, at: new Date().toISOString() };
  write(p);
}

