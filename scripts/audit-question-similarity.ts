import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { ALL_COMBINED_STARTER_QUESTIONS as questions } from '../src/data/questionBank';
import { normalizeQuestionText, type QuestionBankItem } from '../src/data/questionBank/types';

/** Heuristic review candidates only; no claim of semantic equivalence. */
export function findSimilarityCandidates(items: QuestionBankItem[]) {
  const words = (q: QuestionBankItem) => new Set(normalizeQuestionText(q.questionText.normalize('NFKC'))
    .replace(/\d+(?:[,.]\d+)?/g, '#').split(/\s+/).filter(word => word.length > 2 && !['қандай','қайсы','қанша','неше','болса','бар','үшін'].includes(word)));
  const sets = items.map(words);
  const candidates: { left: string; right: string; kind: string; overlap: number; leftQuestion: string; rightQuestion: string }[] = [];
  for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) {
    if (items[i].subjectId !== items[j].subjectId || Math.min(sets[i].size, sets[j].size) < 4) continue;
    const shared = [...sets[i]].filter(word => sets[j].has(word)).length;
    const overlap = shared / (sets[i].size + sets[j].size - shared);
    if (overlap < .72) continue;
    candidates.push({ left: items[i].id, right: items[j].id,
      kind: [items[i], items[j]].some(q => q.id.startsWith('qb_expand_')) ? 'involves_expansion' : 'baseline_only',
      overlap: Number(overlap.toFixed(3)), leftQuestion: items[i].questionText, rightQuestion: items[j].questionText });
  }
  return candidates.sort((a, b) => b.overlap - a.overlap);
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  console.log(JSON.stringify(findSimilarityCandidates(questions), null, 2));
}
