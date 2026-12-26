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

/** 3D solids the learner can rotate with a finger. */
export type SolidShape =
  | 'cube' | 'cuboid' | 'prism3' | 'prism6' | 'pyramid4' | 'pyramid3' | 'tetra'
  | 'cylinder' | 'cone' | 'frustum' | 'sphere';

/** Ball-and-stick molecule models the learner can rotate. */
export type MoleculeName =
  | 'H2' | 'O2' | 'N2' | 'HCl' | 'H2O' | 'CO2' | 'NH3' | 'CH4' | 'C2H6' | 'C2H4' | 'C2H2' | 'C6H6' | 'NaCl';

/** A slider for a graph parameter, e.g. { name: 'k', min: -3, max: 3, value: 1 }. */
export interface PlotParam { name: string; min: number; max: number; value: number; step?: number }

export type Visual =
  | { kind: 'anim'; preset: VisualPreset; caption?: string }
  /** A formula or rule shown large, e.g. "v = s / t". Plain Unicode, no TeX. */
  | { kind: 'formula'; text: string; caption?: string }
  /** Up to six big symbols or emoji with labels, e.g. a mini diagram. */
  | { kind: 'icons'; items: { icon: string; label: string }[] }
  /** A compact comparison or key/value table (2+ columns per row). */
  | { kind: 'table'; rows: string[][] }
  /** Rotatable 3D solid. dims: a, b, c (box), r, h, r2 (frustum top). labels: short marks shown beside it, e.g. ['r = 3', 'h = 5']. */
  | { kind: 'solid'; shape: SolidShape; dims?: Record<string, number>; labels?: string[]; caption?: string }
  /** Rotatable 3D molecule model. */
  | { kind: 'molecule'; name: MoleculeName; caption?: string }
  /** Graph of one or more functions of x, e.g. 'k*x + b' or 'x^2 - 4', with sliders for parameters. */
  | { kind: 'plot'; fn: string | string[]; params?: PlotParam[]; x?: [number, number]; y?: [number, number]; points?: [number, number][]; caption?: string }
  /** Bar, pie or line chart: data = [label, value][]. */
  | { kind: 'chart'; chart: 'bar' | 'pie' | 'line'; data: [string, number][]; unit?: string; caption?: string }
  /** A solution shown step by step: the learner taps «Келесі» to reveal the next line. */
  | { kind: 'steps'; frames: string[]; caption?: string }
  /** A timeline: events = [year or date, what happened][] in time order. */
  | { kind: 'timeline'; events: [string, string][]; caption?: string }
  /** Two-set Venn diagram with the items in each part. */
  | { kind: 'venn'; a: string; b: string; onlyA?: string[]; onlyB?: string[]; both?: string[]; caption?: string }
  /** Interactive geographic or historical map (Kazakhstan or World) with clickable pins and optional routes. */
  | {
      kind: 'map';
      region: 'kazakhstan' | 'world';
      markers: { label: string; x: number; y: number; note: string; tag?: string }[];
      routes?: [number, number][][];
      caption?: string;
    };

export type LessonStep =
  /** Explanation card: 1–3 short sentences, optional visual. */
  | { kind: 'card'; title?: string; text: string; visual?: Visual }
  /** Quick check with one right option (index into options). */
  | { kind: 'choice'; prompt: string; options: string[]; answer: number; explain?: string }
  /** Multiple-answer UNT check (two or more right indices into options). */
  | { kind: 'multi'; prompt: string; options: string[]; answers: number[]; explain?: string }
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

/* ------------------------------------------------------------------------------------------
 * Конспект: the full reading notes of a topic, written from the official textbooks.
 * Lives in src/data/subjects/<subject>/konspekt/*.ts (any file names), each file exporting
 * `export const konspekt: KonspektTopic[] = [...]`. Format and the AI Studio brief: docs/konspekt.md
 * ------------------------------------------------------------------------------------------ */

export type SchoolGrade = 5 | 6 | 7 | 8 | 9 | 10 | 11;

/** Exam stem / prompt on the left, exact bold textbook answer on the right (JUZ40 style 01..N). */
export type FactRow = readonly [prompt: string, answer: string];

export interface KonspektTable {
  headers: string[];
  rows: string[][];
  caption?: string;
}

export interface KonspektSection {
  /** Short heading of this part of the topic. */
  heading: string;
  /** Optional subheading displayed under the numbered section header. */
  subheading?: string;
  /** The explanation. Paragraphs are separated by an empty line; a line starting with "- " is a bullet. Supports **bold**. */
  text: string;
  /** Structured comparison / reference table inside the textbook section. */
  table?: KonspektTable;
  /** Short textbook citation shown on the 📖 pin (e.g. "Атамұра, 7-сынып, §1–2"). */
  sourceRef?: string;
  /** «Есте сақта»: the facts of this part a student must know for ҰБТ. */
  remember?: string[];
  /** Term and its meaning. */
  terms?: [string, string][];
  /** Year or date and what happened, in time order. */
  dates?: [string, string][];
  /** Formulas or rules in plain Unicode, e.g. "v = s / t". */
  formulas?: string[];
  /** A worked example: the task and its solution. */
  example?: { problem: string; solution: string };
  visual?: Visual;
}

export interface KonspektTopic {
  /** Official topic id from src/curriculum/specifications/2026/<subject>.json, e.g. "history@2026/topic/01". */
  topicId: string;
  /** «Ең бастысы»: high-yield bullet takeaways at the top of the lesson. */
  keyTakeaways?: string[];
  /** Numbered 01..N ҰБТ Q&A fact rows. */
  factBank?: readonly FactRow[];
  /** Optional update date badge label (e.g. "2026 оқу бағдарламасы"). */
  updatedAt?: string;
  /** «ҰБТ-да жиі сұралады»: what the exam asks most often on this topic. */
  examTips?: string[];
  sections: KonspektSection[];
  /** Textbook, grade, publisher, year and pages the notes follow. */
  sources: string[];
}

export interface KonspektModule {
  konspekt: KonspektTopic[];
}

export interface TextbookLesson {
  /** Unique id inside the subject, e.g. "math-g08-alg-01". */
  id: string;
  grade: SchoolGrade;
  /** Stream or sub-course label (e.g. "Алгебра", "Геометрия", "Жалпы тарих"). */
  stream?: string;
  chapterId: string;
  chapterTitle: string;
  /** Paragraph label from the school book, e.g. "§1–2". */
  paragraph: string;
  title: string;
  /** Links to official 2026 spec topic id to inherit ЕНТ question bank & videos. */
  officialTopicId: string;
  /** Optional secondary official topic ids whose questions also match this paragraph. */
  secondaryTopicIds?: string[];
  /** Optional keywords to prioritize matching questions inside officialTopicId. */
  questionKeywords?: string[];
  /** High-yield «Ең бастысы» takeaways (minimum 4). */
  keyTakeaways: string[];
  sections: KonspektSection[];
  /** Numbered 01..N textbook ЕНТ fact rows (minimum 10). */
  factBank: readonly FactRow[];
  /** Interactive micro-lesson / trainer blocks for this paragraph (minimum 1). */
  blocks: LessonBlock[];
  examTips?: string[];
  sources: string[];
  updatedAt?: string;
}

export interface TextbookChapter {
  id: string;
  grade: SchoolGrade;
  stream?: string;
  /** Chapter number / roman code, e.g. "I тарау" or "1-бөлім". */
  code: string;
  title: string;
  /** Official textbook citation for the chapter card. */
  textbook: string;
  lessons: TextbookLesson[];
}

export interface TextbookGradePack {
  subjectId: string;
  grade: SchoolGrade;
  label: string;
  chapters: TextbookChapter[];
}

export interface TextbookGradeModule {
  gradePacks: TextbookGradePack[];
}
// ai-studio-resync: 2026-12-14
