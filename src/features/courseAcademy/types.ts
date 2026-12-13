export type CourseSubject = 'physics' | 'geography' | 'history' | 'biology';
export type CourseLang = 'kk' | 'ru';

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

export interface LocalizedParagraph {
  id: string;
  subject: CourseSubject;
  grade: number;
  lang: CourseLang;
  paragraphNum: string;
  order: number;
  title: string;
  sourceLabel: string;
  wordCount: number;
  theoryBlocks: string[];
  keyTerms: Array<{ term: string; def: string }>;
  facts: ParagraphFact[];
  flashcards: ParagraphFlashcard[];
  homework: ParagraphHomework;
}

export interface BilingualParagraph {
  id: string;
  grade: number;
  paragraphNum: string;
  order: number;
  hasBothLangs: boolean;
  kk: LocalizedParagraph;
  ru: LocalizedParagraph;
  wordCount: number;
}

export interface CourseTocItem {
  id: string;
  paragraphNum: string;
  order: number;
  titleKk: string;
  titleRu: string;
  wordCount: number;
  factsCount: number;
}

export interface CourseGradeManifest {
  grade: number;
  count: number;
  kkSource: string;
  ruSource: string;
  toc: CourseTocItem[];
}

export interface CourseManifest {
  subject: CourseSubject;
  generatedAt: string;
  totalParagraphs: number;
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
