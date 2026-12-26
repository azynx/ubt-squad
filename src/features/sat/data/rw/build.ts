// Written Reading and Writing questions. In the source the first option is always the key;
// buildRw shuffles options with a seed taken from the id, so the letter is stable and not guessable.
import { rng } from '../../rng';
import type { Choice, Difficulty, Figure, Option, Question, RwSkill } from '../../types';

export interface RwItem {
  key: string;
  level: Difficulty;
  passage?: string;
  passage2?: string;
  notes?: string[];
  figure?: Figure;
  stem?: string;
  /** The key first, then three distractors. */
  options: [string, string, string, string];
  explain: string;
}

const DEFAULT_STEM: Record<RwSkill, string> = {
  words: 'Which choice completes the text with the most logical and precise word or phrase?',
  structure: 'Which choice best states the main purpose of the text?',
  crosstext: 'Based on the texts, how would the author of Text 2 most likely respond to the claim in Text 1?',
  central: 'Which choice best states the main idea of the text?',
  evidence: 'Which finding, if true, would most directly support the claim in the text?',
  quant: 'Which choice most effectively uses data from the graphic to complete the statement?',
  inference: 'Which choice most logically completes the text?',
  boundaries: 'Which choice completes the text so that it conforms to the conventions of Standard English?',
  form: 'Which choice completes the text so that it conforms to the conventions of Standard English?',
  transitions: 'Which choice completes the text with the most logical transition?',
  synthesis: 'Which choice most effectively uses relevant information from the notes to accomplish the goal?',
};

const LETTERS: Choice[] = ['A', 'B', 'C', 'D'];

export function buildRw(skill: RwSkill, items: RwItem[]): Question[] {
  return items.map((item) => {
    const id = `r.${item.key}`;
    const order = rng(id).shuffle([0, 1, 2, 3]);
    const options: Option[] = order.map((source, i) => ({ id: LETTERS[i], text: item.options[source] }));
    return {
      id,
      section: 'rw',
      skill,
      difficulty: item.level,
      passage: item.passage,
      passage2: item.passage2,
      notes: item.notes,
      figure: item.figure,
      stem: item.stem ?? DEFAULT_STEM[skill],
      options,
      answer: LETTERS[order.indexOf(0)],
      explain: item.explain,
    };
  });
}
