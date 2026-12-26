import type { OmniReplyPayload } from './types';

export interface ParsedOmniStream {
  thought: string;
  thoughtDone: boolean;
  text: string;
  meta: Omit<OmniReplyPayload, 'reply'> | null;
}

const VALID_TABS = new Set([
  'dashboard', 'courses', 'python_course', 'squad_radio', 'legends_gacha',
  'ielts_course', 'sat_prep', 'idioms', 'mock_unt', 'unt_class', 'trainer',
  'subjects', 'history', 'math', 'mistakes', 'feynman', 'library',
  'squad_planner', 'progress', 'school', 'clans', 'battle', 'study', 'flow', 'subscription',
]);

/**
 * Separates a streaming Gemini Omni output into:
 * 1) optional `<think>...</think>` collapsible reasoning,
 * 2) clean user-facing Markdown text (never showing partial `<<<OMNI_META>>>` tags),
 * 3) optional trailing `<<<OMNI_META>>>{...}` navigation/visual/drill JSON.
 */
export function splitStreamAndMeta(raw: string): ParsedOmniStream {
  let working = raw;
  let thought = '';
  let thoughtDone = false;

  const thinkStart = working.indexOf('<think>');
  if (thinkStart >= 0) {
    const afterStart = working.slice(thinkStart + 7);
    const thinkEnd = afterStart.indexOf('</think>');
    if (thinkEnd >= 0) {
      thought = afterStart.slice(0, thinkEnd).trim();
      thoughtDone = true;
      working = working.slice(0, thinkStart) + afterStart.slice(thinkEnd + 8);
    } else {
      thought = afterStart.trim();
      thoughtDone = false;
      working = working.slice(0, thinkStart);
    }
  }

  let meta: Omit<OmniReplyPayload, 'reply'> | null = null;
  const metaMarker = '<<<OMNI_META>>>';
  const metaIdx = working.indexOf(metaMarker);
  if (metaIdx >= 0) {
    const jsonPart = working.slice(metaIdx + metaMarker.length).trim();
    working = working.slice(0, metaIdx);
    try {
      const cleanedJson = jsonPart.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
      const parsed = JSON.parse(cleanedJson);
      const nav = typeof parsed?.navigateTo === 'string' && VALID_TABS.has(parsed.navigateTo) ? parsed.navigateTo : null;
      const drill = Array.isArray(parsed?.drill)
        ? parsed.drill
            .filter(
              (q: any) =>
                typeof q?.question === 'string' &&
                Array.isArray(q?.options) &&
                q.options.length >= 2 &&
                typeof q?.answerIndex === 'number',
            )
            .slice(0, 2)
        : [];
      meta = {
        navigateTo: nav,
        visual: parsed?.visual && typeof parsed.visual === 'object' ? parsed.visual : null,
        drill,
        spokenShort: typeof parsed?.spokenShort === 'string' ? parsed.spokenShort : undefined,
      };
    } catch {
      // Partial JSON chunk still arriving over SSE — keep text clean while buffering meta
    }
  } else {
    // Also hide partially streamed marker prefix like "<<<OMNI_" at tail of chunk
    const partialIdx = working.lastIndexOf('<<<');
    if (partialIdx >= 0 && working.length - partialIdx < 20) {
      working = working.slice(0, partialIdx);
    }
  }

  return {
    thought,
    thoughtDone,
    text: working.trimStart(),
    meta,
  };
}
