import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  setDoc,
  where,
} from 'firebase/firestore';
import { auth, db, isFirestoreQuotaExceeded } from '../../../lib/firebase';
import { apiFetch } from '../../../lib/apiFetch';

/** Uses authenticated apiFetch when signed in, and allows DEV preview calls without blocking. */
export async function eduApiFetch(path: string, init?: RequestInit): Promise<Response> {
  await auth.authStateReady();
  if (auth.currentUser) {
    return apiFetch(path, init);
  }
  if (import.meta.env.DEV) {
    return fetch(path, init);
  }
  return apiFetch(path, init);
}

export type HighlightColor = 'yellow' | 'blue' | 'green' | 'orange' | 'pink' | 'purple';
export type AnnotationType = 'highlight' | 'note' | 'bookmark';

export interface LibraryAnnotation {
  id: string;
  userId: string;
  bookId: string;
  pageNumber: number;
  selectedText: string;
  type: AnnotationType;
  color: HighlightColor;
  note: string;
  createdAt: string;
}

export interface BookReadingProgress {
  bookId: string;
  userId: string;
  lastPage: number;
  totalPages: number;
  percent: number;
  saved: boolean;
  updatedAt: string;
}

export interface StudentLearningProfile {
  userId: string;
  grade: number;
  language: 'kk' | 'ru';
  profileSubjects: [string, string];
  targetScore: number;
  dailyMinutes: number;
  studyDaysPerWeek: number;
  currentLevel: 'starter' | 'intermediate' | 'advanced';
  focusChallenge: 'theory' | 'practice' | 'dates_formulas' | 'time_management';
  completedOnboarding: boolean;
  updatedAt: string;
}

export interface CustomCourseNode {
  id: string;
  subjectId: string;
  grade: number;
  moduleTitle: string;
  sectionTitle: string;
  topicTitle: string;
  lessonTitle: string;
  sourceBookId?: string;
  sourcePage?: number;
  updatedAt: string;
}

const uidOrGuest = () => auth.currentUser?.uid || null;

function readLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeLocal(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore private-mode storage limits
  }
}

/* ────────────────────── Library Annotations (Firebase + Local Cache) ────────────────────── */

export async function loadBookAnnotations(bookId: string): Promise<LibraryAnnotation[]> {
  const uid = uidOrGuest();
  const cacheKey = `ubt_edu_ann_${uid || 'guest'}_${bookId}`;
  const local = readLocal<LibraryAnnotation[]>(cacheKey, []);
  if (!uid || isFirestoreQuotaExceeded()) return local;

  try {
    const q = query(
      collection(db, 'users', uid, 'libraryAnnotations'),
      where('bookId', '==', bookId),
      orderBy('createdAt', 'desc'),
    );
    const snap = await getDocs(q);
    const remote = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<LibraryAnnotation, 'id'>) }));
    writeLocal(cacheKey, remote);
    return remote;
  } catch (err) {
    console.warn('[eduFirebase] loadBookAnnotations fallback:', err);
    // Retry without composite index requirement if index is still building
    try {
      const snap = await getDocs(collection(db, 'users', uid, 'libraryAnnotations'));
      const remote = snap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<LibraryAnnotation, 'id'>) }))
        .filter((a) => a.bookId === bookId)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      writeLocal(cacheKey, remote);
      return remote;
    } catch {
      return local;
    }
  }
}

export async function saveBookAnnotation(
  input: Omit<LibraryAnnotation, 'id' | 'userId' | 'createdAt'>,
): Promise<LibraryAnnotation> {
  const uid = uidOrGuest();
  const record: LibraryAnnotation = {
    ...input,
    id: `ann_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    userId: uid || 'guest',
    createdAt: new Date().toISOString(),
  };

  const cacheKey = `ubt_edu_ann_${uid || 'guest'}_${input.bookId}`;
  const prev = readLocal<LibraryAnnotation[]>(cacheKey, []);
  writeLocal(cacheKey, [record, ...prev]);

  if (uid && !isFirestoreQuotaExceeded()) {
    try {
      await setDoc(doc(db, 'users', uid, 'libraryAnnotations', record.id), record);
    } catch (err) {
      console.warn('[eduFirebase] saveBookAnnotation Firestore write note:', err);
    }
  }
  return record;
}

export async function deleteBookAnnotation(bookId: string, annotationId: string): Promise<void> {
  const uid = uidOrGuest();
  const cacheKey = `ubt_edu_ann_${uid || 'guest'}_${bookId}`;
  const prev = readLocal<LibraryAnnotation[]>(cacheKey, []);
  writeLocal(cacheKey, prev.filter((a) => a.id !== annotationId));

  if (uid && !isFirestoreQuotaExceeded()) {
    try {
      await deleteDoc(doc(db, 'users', uid, 'libraryAnnotations', annotationId));
    } catch (err) {
      console.warn('[eduFirebase] deleteBookAnnotation note:', err);
    }
  }
}

/* ────────────────────── Reading Progress & History (Firebase) ────────────────────── */

export async function loadAllReadingProgress(): Promise<Record<string, BookReadingProgress>> {
  const uid = uidOrGuest();
  const cacheKey = `ubt_edu_prog_${uid || 'guest'}`;
  const local = readLocal<Record<string, BookReadingProgress>>(cacheKey, {});
  if (!uid || isFirestoreQuotaExceeded()) return local;

  try {
    const snap = await getDocs(collection(db, 'users', uid, 'libraryProgress'));
    const map: Record<string, BookReadingProgress> = { ...local };
    snap.docs.forEach((d) => {
      const data = d.data() as BookReadingProgress;
      map[d.id] = { ...data, bookId: d.id };
    });
    writeLocal(cacheKey, map);
    return map;
  } catch (err) {
    console.warn('[eduFirebase] loadAllReadingProgress fallback:', err);
    return local;
  }
}

export async function saveReadingProgress(
  bookId: string,
  patch: Partial<Omit<BookReadingProgress, 'bookId' | 'userId'>>,
): Promise<BookReadingProgress> {
  const uid = uidOrGuest();
  const cacheKey = `ubt_edu_prog_${uid || 'guest'}`;
  const all = readLocal<Record<string, BookReadingProgress>>(cacheKey, {});
  const existing = all[bookId];
  const lastPage = patch.lastPage ?? existing?.lastPage ?? 1;
  const totalPages = patch.totalPages ?? existing?.totalPages ?? 1;
  const percent = totalPages > 0 ? Math.min(100, Math.round((lastPage / totalPages) * 100)) : 0;

  const next: BookReadingProgress = {
    bookId,
    userId: uid || 'guest',
    lastPage,
    totalPages,
    percent,
    saved: patch.saved ?? existing?.saved ?? false,
    updatedAt: new Date().toISOString(),
  };

  all[bookId] = next;
  writeLocal(cacheKey, all);

  if (uid && !isFirestoreQuotaExceeded()) {
    try {
      await setDoc(doc(db, 'users', uid, 'libraryProgress', bookId), next, { merge: true });
    } catch (err) {
      console.warn('[eduFirebase] saveReadingProgress note:', err);
    }
  }
  return next;
}

/* ────────────────────── Subject Profile Onboarding (Firebase) ────────────────────── */

export async function loadLearningProfile(): Promise<StudentLearningProfile | null> {
  const uid = uidOrGuest();
  const cacheKey = `ubt_edu_profile_${uid || 'guest'}`;
  const local = readLocal<StudentLearningProfile | null>(cacheKey, null);
  if (!uid || isFirestoreQuotaExceeded()) return local;

  try {
    const snap = await getDoc(doc(db, 'users', uid, 'learningProfile', 'unt_goal'));
    if (snap.exists()) {
      const remote = snap.data() as StudentLearningProfile;
      writeLocal(cacheKey, remote);
      return remote;
    }
  } catch (err) {
    console.warn('[eduFirebase] loadLearningProfile fallback:', err);
  }
  return local;
}

export async function saveLearningProfile(
  input: Omit<StudentLearningProfile, 'userId' | 'updatedAt'>,
): Promise<StudentLearningProfile> {
  const uid = uidOrGuest();
  const record: StudentLearningProfile = {
    ...input,
    userId: uid || 'guest',
    updatedAt: new Date().toISOString(),
  };
  const cacheKey = `ubt_edu_profile_${uid || 'guest'}`;
  writeLocal(cacheKey, record);

  if (uid && !isFirestoreQuotaExceeded()) {
    try {
      await setDoc(doc(db, 'users', uid, 'learningProfile', 'unt_goal'), record, { merge: true });
    } catch (err) {
      console.warn('[eduFirebase] saveLearningProfile note:', err);
    }
  }
  return record;
}

/* ────────────────────── Admin Course Hierarchy Overrides ────────────────────── */

export async function loadCustomCourseNodes(subjectId: string): Promise<CustomCourseNode[]> {
  const cacheKey = `ubt_edu_course_nodes_${subjectId}`;
  const local = readLocal<CustomCourseNode[]>(cacheKey, []);
  if (!auth.currentUser || isFirestoreQuotaExceeded()) return local;
  try {
    const snap = await getDocs(collection(db, 'courseArchitecture', subjectId, 'nodes'));
    const remote = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<CustomCourseNode, 'id'>) }));
    writeLocal(cacheKey, remote);
    return remote;
  } catch {
    return local;
  }
}

export async function saveCustomCourseNode(
  input: Omit<CustomCourseNode, 'id' | 'updatedAt'>,
): Promise<CustomCourseNode> {
  const node: CustomCourseNode = {
    ...input,
    id: `node_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    updatedAt: new Date().toISOString(),
  };
  const cacheKey = `ubt_edu_course_nodes_${input.subjectId}`;
  const prev = readLocal<CustomCourseNode[]>(cacheKey, []);
  writeLocal(cacheKey, [...prev, node]);

  if (auth.currentUser && !isFirestoreQuotaExceeded()) {
    try {
      await setDoc(doc(db, 'courseArchitecture', input.subjectId, 'nodes', node.id), node);
    } catch (err) {
      console.warn('[eduFirebase] saveCustomCourseNode note:', err);
    }
  }
  return node;
}

/* ────────────────────── Student Homework Tasks & To-Do List (Firebase) ────────────────────── */

export interface StudyTaskItem {
  id: string;
  title: string;
  kind: 'homework' | 'todo';
  subjectId: string;
  dueLabel: string;
  priority: 'high' | 'medium' | 'normal';
  done: boolean;
  createdAt: string;
}

export interface StudyPlanSlot {
  id: string;
  dayIndex: number; // 0 = Mon .. 6 = Sun
  subjectId: string;
  title: string;
  minutes: number;
  done: boolean;
}

export async function loadStudyTasks(): Promise<StudyTaskItem[]> {
  const uid = uidOrGuest();
  const cacheKey = `ubt_edu_tasks_${uid || 'guest'}`;
  const local = readLocal<StudyTaskItem[]>(cacheKey, []);
  if (!uid || isFirestoreQuotaExceeded()) return local;
  try {
    const snap = await getDoc(doc(db, 'users', uid, 'learningProfile', 'study_tasks'));
    if (snap.exists() && Array.isArray(snap.data()?.items)) {
      const remote = snap.data().items as StudyTaskItem[];
      writeLocal(cacheKey, remote);
      return remote;
    }
  } catch (err) {
    console.warn('[eduFirebase] loadStudyTasks fallback:', err);
  }
  return local;
}

export async function saveStudyTasks(items: StudyTaskItem[]): Promise<void> {
  const uid = uidOrGuest();
  const cacheKey = `ubt_edu_tasks_${uid || 'guest'}`;
  writeLocal(cacheKey, items);
  if (uid && !isFirestoreQuotaExceeded()) {
    try {
      await setDoc(
        doc(db, 'users', uid, 'learningProfile', 'study_tasks'),
        { items, updatedAt: new Date().toISOString() },
        { merge: true },
      );
    } catch (err) {
      console.warn('[eduFirebase] saveStudyTasks note:', err);
    }
  }
}

export async function loadStudyPlanSlots(): Promise<StudyPlanSlot[]> {
  const uid = uidOrGuest();
  const cacheKey = `ubt_edu_plan_${uid || 'guest'}`;
  const local = readLocal<StudyPlanSlot[]>(cacheKey, []);
  if (!uid || isFirestoreQuotaExceeded()) return local;
  try {
    const snap = await getDoc(doc(db, 'users', uid, 'learningProfile', 'study_plan'));
    if (snap.exists() && Array.isArray(snap.data()?.slots)) {
      const remote = snap.data().slots as StudyPlanSlot[];
      writeLocal(cacheKey, remote);
      return remote;
    }
  } catch (err) {
    console.warn('[eduFirebase] loadStudyPlanSlots fallback:', err);
  }
  return local;
}

export async function saveStudyPlanSlots(slots: StudyPlanSlot[]): Promise<void> {
  const uid = uidOrGuest();
  const cacheKey = `ubt_edu_plan_${uid || 'guest'}`;
  writeLocal(cacheKey, slots);
  if (uid && !isFirestoreQuotaExceeded()) {
    try {
      await setDoc(
        doc(db, 'users', uid, 'learningProfile', 'study_plan'),
        { slots, updatedAt: new Date().toISOString() },
        { merge: true },
      );
    } catch (err) {
      console.warn('[eduFirebase] saveStudyPlanSlots note:', err);
    }
  }
}
