import type {
  KonspektSection,
  KonspektTopic,
  LessonBlock,
  SubjectQuestion,
  TopicContent,
} from '../../data/subjects/types';
import type { BilingualParagraph, CourseLang, CourseManifest, CourseSubject } from './types';

const manifestCache = new Map<string, Promise<CourseManifest | null>>();
const gradeCache = new Map<string, Promise<BilingualParagraph[]>>();

export function loadFullCourseManifest(subjectId: string): Promise<CourseManifest | null> {
  let p = manifestCache.get(subjectId);
  if (!p) {
    p = fetch(`/courses/${subjectId}/manifest.json`)
      .then((r) => (r.ok ? (r.json() as Promise<CourseManifest>) : null))
      .catch(() => null);
    manifestCache.set(subjectId, p);
  }
  return p;
}

export function loadFullCourseGrade(subjectId: string, grade: number): Promise<BilingualParagraph[]> {
  const key = `${subjectId}:${grade}`;
  let p = gradeCache.get(key);
  if (!p) {
    p = fetch(`/courses/${subjectId}/grade-${grade}.json`)
      .then((r) => (r.ok ? (r.json() as Promise<BilingualParagraph[]>) : []))
      .catch(() => []);
    gradeCache.set(key, p);
  }
  return p;
}

/**
 * Converts a `public/courses/<subject>/grade-<N>.json` § paragraph directly into the exact
 * `KonspektTopic`, `TopicContent`, and `SubjectQuestion[]` props consumed by the beloved
 * «ДӘПТЕР · Оқулық Студиясы» (`TopicWorkspace.tsx`)!
 */
export function buildTopicWorkspaceDataFromParagraph(
  pair: BilingualParagraph,
  lang: CourseLang,
  subjectId: CourseSubject,
  subjectBank: SubjectQuestion[],
): {
  title: string;
  chapterTitle: string;
  paragraphLabel: string;
  konspekt: KonspektTopic;
  topic: TopicContent;
  questions: SubjectQuestion[];
} {
  const loc = (lang === 'ru' ? pair.ru : pair.kk) || pair.kk || pair.ru;
  const sourceLabel = loc.sourceBook || loc.sourceLabel || `${pair.grade} ${lang === 'ru' ? 'класс' : 'сынып'} · ҰБТ КІТАП`;

  // Use rich prebuilt sections if available; gracefully fallback for legacy JSONs
  const sections: KonspektSection[] =
    loc.sections && loc.sections.length > 0
      ? loc.sections
      : (loc.theoryBlocks || []).map((tb, idx) => ({
          heading: idx === 0 ? loc.title : `${lang === 'ru' ? 'Раздел' : 'Бөлім'} ${idx + 1}`,
          text: tb,
          sourceRef: `${sourceLabel}, §${loc.paragraphNum}`,
        }));

  const factBank =
    loc.factBank && loc.factBank.length > 0
      ? loc.factBank
      : (loc.facts || []).map((f) => [f.prompt, `**${f.answer}**`] as const);

  const keyTakeaways =
    loc.keyTakeaways && loc.keyTakeaways.length > 0
      ? loc.keyTakeaways
      : (loc.facts || []).slice(0, 4).map((f) => `**${f.answer}**`);

  const konspekt: KonspektTopic = {
    topicId: pair.id,
    keyTakeaways,
    factBank,
    sections,
    examTips: loc.examTips || [],
    sources: [sourceLabel],
    updatedAt: lang === 'ru' ? 'ҰБТ КІТАП · Официальный учебник' : 'ҰБТ КІТАП · Ресми оқулық',
  };

  // Merge paragraph's own verified textbook-grounded MCQs + keyword-matched questions from subjectBank
  const paraQuiz: SubjectQuestion[] = (loc.quiz || []).map((q) => ({
    id: q.id,
    topicId: pair.id,
    text: q.text,
    options: q.options,
    answer: q.answer,
    explanation: q.explanation,
    difficulty: q.difficulty || 'medium',
  }));

  const titleWords = loc.title
    .toLowerCase()
    .replace(/[^а-яәғқңөұүһіёa-z0-9\s]/gi, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 4);

  const bankMatches: SubjectQuestion[] = [];
  if (subjectBank.length > 0 && titleWords.length > 0) {
    const scored = subjectBank
      .map((q) => {
        const hay = `${q.text} ${q.explanation || ''}`.toLowerCase();
        let score = 0;
        for (const w of titleWords) {
          if (hay.includes(w)) score += 1;
        }
        return { q, score };
      })
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score);
    for (const item of scored.slice(0, 7)) {
      bankMatches.push(item.q);
    }
  }
  if (paraQuiz.length + bankMatches.length < 8 && subjectBank.length > 0) {
    // Deterministically pick extra verified questions from the subject bank so every § has 8–15 questions!
    const usedIds = new Set(bankMatches.map((q) => q.id));
    let hash = 0;
    for (let i = 0; i < pair.id.length; i++) hash = (hash * 31 + pair.id.charCodeAt(i)) >>> 0;
    const start = hash % subjectBank.length;
    for (let k = 0; k < subjectBank.length && paraQuiz.length + bankMatches.length < 10; k++) {
      const q = subjectBank[(start + k) % subjectBank.length];
      if (!usedIds.has(q.id)) {
        usedIds.add(q.id);
        bankMatches.push(q);
      }
    }
  }

  const questions = [...paraQuiz, ...bankMatches].slice(0, 15);

  // Interactive Duolingo trainer blocks (generated cleanly in 0.1ms from paragraph sections, terms/dates & quiz!)
  const blocks: LessonBlock[] =
    loc.blocks && loc.blocks.length > 0
      ? loc.blocks
      : (() => {
          const steps: LessonBlock['steps'] = [
            {
              kind: 'card',
              title: `§${loc.paragraphNum}. ${loc.title}`,
              text: (keyTakeaways[0] || loc.title).replace(/\*\*/g, '').slice(0, 260),
              visual: sections[0]?.visual,
            },
          ];
          for (const q of questions.slice(0, 3)) {
            steps.push(
              Array.isArray(q.answer)
                ? { kind: 'multi', prompt: q.text, options: q.options, answers: q.answer, explain: q.explanation }
                : { kind: 'choice', prompt: q.text, options: q.options, answer: q.answer, explain: q.explanation },
            );
          }
          if (keyTakeaways.length > 1) {
            steps.push({
              kind: 'truefalse',
              statement: keyTakeaways[1].replace(/\*\*/g, '').slice(0, 190),
              answer: true,
              explain: `${sourceLabel}, §${loc.paragraphNum}.`,
            });
          }
          const terms = sections.flatMap((s) => s.terms || []);
          const dates = sections.flatMap((s) => s.dates || []);
          if (terms.length >= 3) {
            steps.push({
              kind: 'match',
              prompt: lang === 'ru' ? 'Сопоставь понятия и определения:' : 'Терминдер мен мағыналарын сәйкестендір:',
              pairs: terms.slice(0, 4).map(([a, b]) => [a, b.slice(0, 72)] as [string, string]),
            });
          } else if (dates.length >= 3) {
            steps.push({
              kind: 'match',
              prompt: lang === 'ru' ? 'Сопоставь даты и события:' : 'Даталар мен оқиғаларды сәйкестендір:',
              pairs: dates.slice(0, 4).map(([a, b]) => [a, b.slice(0, 72)] as [string, string]),
            });
          }
          return [
            {
              id: `ubt-${pair.id}-${lang}-b1`,
              title: `§${loc.paragraphNum} · ${lang === 'ru' ? 'Интерактивный тренажёр' : 'Бекіту тренажері'}`,
              goal: loc.title,
              steps,
            },
          ];
        })();

  return {
    title: loc.title,
    chapterTitle:
      loc.chapterTitle ||
      (lang === 'ru' ? pair.chapterTitleRu : pair.chapterTitleKk) ||
      `${pair.grade} ${lang === 'ru' ? 'класс' : 'сынып'} · ${subjectId}`,
    paragraphLabel: `§${pair.paragraphNum}`,
    konspekt,
    topic: { blocks, sources: [sourceLabel] },
    questions,
  };
}
