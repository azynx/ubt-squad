// The level textbook: one book per CEFR level, each unit = text → words → grammar → practice.
import type { Bi, Cefr, Exercise, Tone } from '../../types';

export interface TextbookUnit {
  id: string;
  /** English title of the unit text. */
  title: string;
  topic: Bi;
  /** The unit text in English, paragraph by paragraph. */
  text: string[];
  /** Words from the text: English, Russian, Kazakh. */
  words: Array<[en: string, ru: string, kk: string]>;
  grammar: {
    title: Bi;
    /** Rich text: lines, "• " bullets, {curly} English. */
    body: Bi;
    /** Optional pattern table: left = form, right = example. */
    table?: Array<[string, string]>;
    /** Common mistakes: wrong → right. */
    mistakes?: Array<[wrong: string, right: string]>;
  };
  exercises: Exercise[];
  /** What the learner can now do, one sentence. */
  canDo: Bi;
}

export interface TextbookLevel {
  cefr: Cefr;
  tone: Tone;
  title: Bi;
  /** What this book takes the learner to. */
  goal: Bi;
  /** Approximate IELTS band reached at the end of the level. */
  band: string;
  units: TextbookUnit[];
  /** End-of-book check: «am I really at this level?». Each item names the unit to review. */
  finalTest?: { passPct: number; items: Array<{ unit: string; exercise: Exercise }> };
}
