/**
 * Content format of the «Пәндер» section.
 *
 * subject → official topic (key = topic id from src/curriculum/specifications/2026/<subject>.json)
 *   → blocks: one-minute micro-lessons, each a short run of steps
 *   → videos: free YouTube lessons that were checked to exist
 *   → questions: the topic test bank (separate lazily loaded files)
 *
 * Nothing here may be invented: facts follow the official textbook list and specification
 * (see sources), videos are real checked IDs, and every question has one keyed answer.
 */

/** Animated illustration presets drawn in CSS/SVG (no video files, keeps the app small). */
export type VisualPreset =
  | 'motion' | 'fall' | 'circle' | 'wave' | 'pendulum' | 'orbit' | 'atom' | 'molecule'
  | 'cell' | 'dna' | 'globe' | 'layers' | 'timeline' | 'scales' | 'graph' | 'book' | 'chat' | 'code';

export type Visual =
  | { kind: 'anim'; preset: VisualPreset; caption?: string }
  /** A formula or rule shown large, e.g. "v = s / t". Plain Unicode, no TeX. */
  | { kind: 'formula'; text: string; caption?: string }
  /** Up to six big symbols or emoji with labels, e.g. a mini diagram. */
  | { kind: 'icons'; items: { icon: string; label: string }[] }
  /** A small key/value table. */
  | { kind: 'table'; rows: [string, string][] };

export type LessonStep =
  /** Explanation card: 1–3 short sentences, optional visual. */
  | { kind: 'card'; title?: string; text: string; visual?: Visual }
  /** Quick check with one right option (index into options). */
  | { kind: 'choice'; prompt: string; options: string[]; answer: number; explain?: string }
  | { kind: 'truefalse'; statement: string; answer: boolean; explain?: string }
  /** Tap pairs: left[i] belongs with right[i]; the player shuffles the right column. */
  | { kind: 'match'; prompt: string; pairs: [string, string][] }
  /** Put items in order; items are listed in the correct order, the player shuffles them. */
  | { kind: 'order'; prompt: string; items: string[] }
  /** Fill the gap "___" in the sentence by tapping one of the words. */
  | { kind: 'fill'; sentence: string; answer: string; options: string[] };

export interface LessonBlock {
  /** Stable id, unique inside the subject, e.g. "kinematics-uniform". */
  id: string;
  title: string;
  /** One line shown on the path node. */
  goal: string;
  steps: LessonStep[];
}

export interface VideoLesson {
  /** The 11-character YouTube id, checked with youtube.com/oembed before adding. */
  youtubeId: string;
  title: string;
  channel: string;
  lang: 'kk' | 'ru' | 'en';
  /** Optional start second when only part of a long video fits the topic. */
  start?: number;
  checkedOn: string;
}

export interface TopicContent {
  blocks: LessonBlock[];
  videos?: VideoLesson[];
  /** Textbook references or official URLs this topic's lessons follow. */
  sources: string[];
}

export interface Textbook {
  title: string;
  grade?: string;
  authors?: string;
  publisher?: string;
  year?: string;
}

export interface SubjectContent {
  subjectId: string;
  /** Books from the official «оқулықтар тізбесі» for this subject. */
  textbooks: Textbook[];
  textbookListUrl?: string;
  topics: Record<string, TopicContent>;
}

/** A test question. Lives in src/data/subjects/<subject>/questions/*.ts, loaded lazily. */
export interface SubjectQuestion {
  /** Globally unique, e.g. "physics_kin_0001". */
  id: string;
  /** Official topic id, e.g. "physics@2026/topic/01". */
  topicId: string;
  text: string;
  /** 4 or 5 options (multiple-choice items may have up to 6). */
  options: string[];
  /** Index of the right option; an array for multiple-answer items. */
  answer: number | number[];
  explanation: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

export interface QuestionModule {
  questions: SubjectQuestion[];
}
