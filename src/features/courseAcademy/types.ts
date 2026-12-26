import type { FactRow, KonspektSection, LessonBlock } from '../../data/subjects/types';

export type CourseSubject =
  | 'history'
  | 'world_history'
  | 'physics'
  | 'geography'
  | 'biology'
  | 'chemistry'
  | 'math'
  | 'math_literacy'
  | 'cs'
  | 'law'
  | 'kazakh_lang'
  | 'kazakh_literature'
  | 'russian_lang'
  | 'russian_literature'
  | 'english';

export type CourseLang = 'kk' | 'ru';

export const FULL_COURSE_SUBJECTS: readonly CourseSubject[] = [
  'history',
  'world_history',
  'physics',
  'geography',
  'biology',
  'chemistry',
  'math',
  'math_literacy',
  'cs',
  'law',
  'kazakh_lang',
  'kazakh_literature',
  'russian_lang',
  'russian_literature',
  'english',
] as const;

export function isFullCourseSubject(id: string): id is CourseSubject {
  return (FULL_COURSE_SUBJECTS as readonly string[]).includes(id);
}

export interface ParagraphFact {
  no: string;
  prompt: string;
  answer: string;
  sourceRef: string;
}

export interface ParagraphFlashcard {
  id: string;
  front: string;
  back: string;
  sourceRef: string;
}

export interface ParagraphHomework {
  checklist: string[];
  textbookTasks: string[];
  untPrompt: string;
}

export interface ParagraphQuizItem {
  id: string;
  text: string;
  options: string[];
  answer: number;
  explanation: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

export interface LocalizedParagraph {
  id: string;
  subject: CourseSubject;
  grade: number;
  lang: CourseLang;
  paragraphNum: string;
  order?: number;
  title: string;
  chapterTitle?: string;
  sourceLabel?: string;
  sourceBook?: string;
  wordCount: number;
  // Rich TopicWorkspace fields (from build-ubt-full-courses.py)
  keyTakeaways?: string[];
  sections?: KonspektSection[];
  factBank?: readonly FactRow[];
  examTips?: string[];
  blocks?: LessonBlock[];
  quiz?: ParagraphQuizItem[];
  // Legacy / RAG-compatible fields
  theoryBlocks: string[];
  keyTerms?: Array<{ term: string; def: string }>;
  facts: ParagraphFact[];
  flashcards?: ParagraphFlashcard[];
  homework?: ParagraphHomework;
}

export interface BilingualParagraph {
  id: string;
  subject?: CourseSubject;
  grade: number;
  paragraphNum: string;
  order?: number;
  chapterTitleKk?: string;
  chapterTitleRu?: string;
  hasBothLangs?: boolean;
  kk: LocalizedParagraph;
  ru?: LocalizedParagraph;
  wordCount?: number;
}

export interface CourseTocItem {
  id: string;
  paragraphNum: string;
  order?: number;
  chapterTitleKk?: string;
  chapterTitleRu?: string;
  titleKk: string;
  titleRu: string;
  wordCount: number;
  factsCount?: number;
  quizCount?: number;
  hasMap?: boolean;
}

export interface CourseGradeManifest {
  grade: number;
  count?: number;
  paragraphCount?: number;
  questionCount?: number;
  kkSource?: string;
  ruSource?: string;
  sourceBookKk?: string;
  sourceBookRu?: string;
  toc: CourseTocItem[];
}

export interface CourseManifest {
  subject: CourseSubject;
  titleKk?: string;
  titleRu?: string;
  generatedAt: string;
  totalParagraphs: number;
  totalQuestions?: number;
  grades: CourseGradeManifest[];
}

export interface HomeworkSubmission {
  paragraphId: string;
  subject: CourseSubject;
  grade: number;
  paragraphNum: string;
  title: string;
  checkedSteps: number[];
  writtenAnswer: string;
  submitted: boolean;
  submittedAt?: string;
}
// ai-studio-resync: 2026-12-14
