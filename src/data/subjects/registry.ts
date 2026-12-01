import type {
  KonspektModule,
  KonspektTopic,
  QuestionModule,
  SubjectContent,
  SubjectQuestion,
  TextbookGradeModule,
  TextbookGradePack,
} from './types';

export { SUBJECTS, subjectMeta, type SubjectMeta } from './meta';


// Vite splits every subject and every question file into its own lazily loaded chunk.
const contentLoaders = import.meta.glob<{ content: SubjectContent }>('./*/index.ts');
const questionLoaders = import.meta.glob<QuestionModule>('./*/questions/*.ts');

const contentCache = new Map<string, Promise<SubjectContent>>();
export function loadSubjectContent(subjectId: string): Promise<SubjectContent> {
  let p = contentCache.get(subjectId);
  if (!p) {
    const loader = contentLoaders[`./${subjectId}/index.ts`];
    p = loader ? loader().then((m) => m.content) : Promise.resolve({ subjectId, textbooks: [], topics: {} });
    p.catch(() => contentCache.delete(subjectId));
    contentCache.set(subjectId, p);
  }
  return p;
}

const questionCache = new Map<string, Promise<SubjectQuestion[]>>();
/** All test questions of a subject (every file in <subject>/questions). */
export function loadSubjectQuestions(subjectId: string): Promise<SubjectQuestion[]> {
  let p = questionCache.get(subjectId);
  if (!p) {
    const files = Object.entries(questionLoaders).filter(([path]) => path.startsWith(`./${subjectId}/questions/`));
    p = Promise.all(files.map(([, load]) => load())).then((mods) => mods.flatMap((m) => m.questions));
    p.catch(() => questionCache.delete(subjectId));
    questionCache.set(subjectId, p);
  }
  return p;
}

const konspektLoaders = import.meta.glob<KonspektModule>('./*/konspekt/*.ts');
const konspektCache = new Map<string, Promise<Record<string, KonspektTopic>>>();
/** The written notes of a subject, keyed by official topic id (empty until notes are added). */
export function loadSubjectKonspekt(subjectId: string): Promise<Record<string, KonspektTopic>> {
  let p = konspektCache.get(subjectId);
  if (!p) {
    const files = Object.entries(konspektLoaders).filter(([path]) => path.startsWith(`./${subjectId}/konspekt/`));
    p = Promise.all(files.map(([, load]) => load())).then((mods) =>
      Object.fromEntries(mods.flatMap((m) => m.konspekt ?? []).map((t) => [t.topicId, t])));
    p.catch(() => konspektCache.delete(subjectId));
    konspektCache.set(subjectId, p);
  }
  return p;
}

const gradeLoaders = import.meta.glob<TextbookGradeModule>('./*/grades/*.ts');
const gradeCache = new Map<string, Promise<TextbookGradePack[]>>();
/** Grade 5–11 school-textbook packs (chapters & § lessons) for a subject, sorted ascending by grade. */
export function loadSubjectGrades(subjectId: string): Promise<TextbookGradePack[]> {
  let p = gradeCache.get(subjectId);
  if (!p) {
    const files = Object.entries(gradeLoaders)
      .filter(([path]) => path.startsWith(`./${subjectId}/grades/`))
      .sort(([a], [b]) => a.localeCompare(b));
    p = Promise.all(files.map(([, load]) => load())).then((mods) => {
      const byGrade = new Map<number, TextbookGradePack>();
      for (const mod of mods) {
        for (const pack of mod.gradePacks ?? []) {
          const existing = byGrade.get(pack.grade);
          if (existing) existing.chapters.push(...pack.chapters);
          else {
            byGrade.set(pack.grade, {
              ...pack,
              chapters: [...pack.chapters],
            });
          }
        }
      }
      return [...byGrade.values()].sort((a, b) => a.grade - b.grade);
    });
    p.catch(() => gradeCache.delete(subjectId));
    gradeCache.set(subjectId, p);
  }
  return p;
}
