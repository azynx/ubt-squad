import { allGrade6Lessons } from '../data/aliCourse/grade6Data';
import { allGrade10Lessons } from '../data/aliCourse/grade10Data';
import { AliQuestion, AliLesson } from '../data/aliCourse/types';
import { Question } from '../types';

export interface ParagraphOption {
  paragraphNumber: string;
  title: string;
  lessonId: string;
  grade: number;
  questionCount: number;
}

const OPTION_LETTERS = ['a', 'b', 'c', 'd', 'e'];

/**
 * Convert AliQuestion into standard Question format
 */
export function convertAliQuestionToStandard(
  aliQ: AliQuestion,
  lesson: AliLesson
): Question {
  const options = (aliQ.options || []).map((text, idx) => ({
    id: OPTION_LETTERS[idx] || `opt_${idx}`,
    text
  }));

  const correctLetter = OPTION_LETTERS[aliQ.correct] || 'a';

  return {
    id: aliQ.id || `ali_${lesson.id}_${Math.random().toString(36).substring(2, 7)}`,
    subjectId: 'history',
    topic: `${lesson.paragraphNumber} ${lesson.title}`,
    difficulty: aliQ.isBonus ? 'hard' : 'medium',
    question: aliQ.q,
    options,
    correctAnswerId: correctLetter,
    explanation: aliQ.why || `${lesson.title} тақырыбы бойынша ресми түсіндірме.`,
    xpReward: aliQ.isBonus ? 25 : 15,
    sourceTopic: lesson.paragraphNumber,
    source: `Алидың курстары (${lesson.grade}-сынып, ${lesson.paragraphNumber})`
  };
}

/**
 * Get list of available paragraphs for Grade 6 or Grade 10
 */
export function getAvailableParagraphs(grade: number): ParagraphOption[] {
  const lessons = grade === 6 ? allGrade6Lessons : allGrade10Lessons;
  return lessons.map((l) => ({
    paragraphNumber: l.paragraphNumber,
    title: l.title,
    lessonId: l.id,
    grade: l.grade,
    questionCount: l.questions?.length || 0
  }));
}

/**
 * Retrieve questions for chosen grade, paragraph and count
 */
export function getCourseQuestions(
  grade: number,
  paragraphNumber: string, // e.g. "§1–2", "§1", or "ALL"
  requestedCount: number = 20
): Question[] {
  const lessons = grade === 6 ? allGrade6Lessons : allGrade10Lessons;

  let targetLessons: AliLesson[] = [];
  if (paragraphNumber === 'ALL') {
    targetLessons = lessons;
  } else {
    // Match either exact or loose match (handling dash vs en-dash)
    const norm = (s: string) => s.replace(/[–—]/g, '-').trim().toLowerCase();
    targetLessons = lessons.filter(
      (l) => norm(l.paragraphNumber) === norm(paragraphNumber) || l.paragraphNumber === paragraphNumber
    );
    if (targetLessons.length === 0) {
      targetLessons = lessons.filter((l) => l.paragraphNumber.includes(paragraphNumber));
    }
  }

  if (targetLessons.length === 0) {
    targetLessons = [lessons[0]];
  }

  // Gather questions
  const collectedQuestions: Question[] = [];
  targetLessons.forEach((lesson) => {
    (lesson.questions || []).forEach((q) => {
      collectedQuestions.push(convertAliQuestionToStandard(q, lesson));
    });
  });

  // If collected is less than requested, backfill from other lessons in the same grade
  if (collectedQuestions.length < requestedCount) {
    lessons.forEach((lesson) => {
      if (collectedQuestions.length >= requestedCount) return;
      (lesson.questions || []).forEach((q) => {
        if (collectedQuestions.length >= requestedCount) return;
        if (!collectedQuestions.some((cq) => cq.id === q.id)) {
          collectedQuestions.push(convertAliQuestionToStandard(q, lesson));
        }
      });
    });
  }

  return collectedQuestions.slice(0, requestedCount);
}
