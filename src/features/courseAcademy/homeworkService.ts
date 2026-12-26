import { loadStudyTasks, saveStudyTasks, type StudyTaskItem } from '../eduFoundation/services/eduFirebaseService';
import type { CourseSubject, HomeworkSubmission } from './types';

const HW_STORE_KEY = 'ubt_academy_homework_v1';

export function loadAllHomework(): Record<string, HomeworkSubmission> {
  try {
    const raw = localStorage.getItem(HW_STORE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function loadParagraphHomework(paragraphId: string): HomeworkSubmission | null {
  const all = loadAllHomework();
  return all[paragraphId] || null;
}

export function saveParagraphHomework(sub: HomeworkSubmission): void {
  const all = loadAllHomework();
  all[sub.paragraphId] = sub;
  try {
    localStorage.setItem(HW_STORE_KEY, JSON.stringify(all));
  } catch {
    /* ignore */
  }
}

export function countSubmittedHomework(subject: CourseSubject): number {
  const all = loadAllHomework();
  return Object.values(all).filter((item) => item.subject === subject && item.submitted).length;
}

/**
 * Syncs a paragraph's Homework directly into the left-rail Task (Үй тапсырмасы & To-Do) hub!
 */
export async function syncHomeworkToTaskHub(params: {
  paragraphId: string;
  subject: CourseSubject;
  grade: number;
  paragraphNum: string;
  title: string;
  done: boolean;
  lang: 'kk' | 'ru';
}): Promise<void> {
  const taskId = `academy_hw_${params.paragraphId}`;
  const tasks = await loadStudyTasks();
  const subjectName =
    params.subject === 'physics'
      ? 'Физика'
      : params.subject === 'geography'
        ? 'География'
        : params.subject === 'history'
          ? params.lang === 'ru'
            ? 'История Казахстана'
            : 'Қазақстан тарихы'
          : 'Биология';
  const label = `${subjectName} ${params.grade} кл. · §${params.paragraphNum}: ${params.title}`;

  const existingIdx = tasks.findIndex((t) => t.id === taskId);
  if (existingIdx >= 0) {
    const next = [...tasks];
    next[existingIdx] = {
      ...next[existingIdx],
      title: label,
      done: params.done,
    };
    await saveStudyTasks(next);
    return;
  }

  const newItem: StudyTaskItem = {
    id: taskId,
    title: label,
    kind: 'homework',
    subjectId: params.subject,
    dueLabel: params.done
      ? params.lang === 'ru'
        ? 'Сдано ✓'
        : 'Тапсырылды ✓'
      : params.lang === 'ru'
        ? 'Сегодня'
        : 'Бүгін',
    priority: 'high',
    done: params.done,
    createdAt: new Date().toISOString(),
  };
  await saveStudyTasks([newItem, ...tasks]);
}
