import { removeUndefined } from '../utils/firestorePayload';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit
} from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import {
  ExamBlueprint,
  QuestionBankItem,
  SourceMaterial,
  ExamVariant,
  ExamAttempt,
  ExamScoreSummary,
  MockSubjectId,
  ExamSubjectScore,
  WeakTopicItem
} from '../types/mockUnt';
import { DEFAULT_EXAM_BLUEPRINT } from '../data/mockUnt/defaultBlueprint';
import { INITIAL_QUESTION_BANK } from '../data/mockUnt/initialQuestionBank';
import { ALL_EXAM_SUBJECTS } from '../data/mockUnt/subjectsConfig';
import { recordQuestionAttempt } from './learningEventService';

const ACTIVE_ATTEMPT_KEY = 'active_mock_unt_attempt';
const historyKey = (userId: string) => `mock_unt_history_${userId}`;

const keyOf = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || '';
const isRight = (q: QuestionBankItem, answer?: string) =>
  !!answer && answer.trim().toUpperCase() === keyOf(q.correctAnswer).trim().toUpperCase();

function shuffle<T>(list: T[]): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Firestore items first, then seeded questions whose id is not in Firestore. */
function mergeWithSeed(items: QuestionBankItem[], seed: QuestionBankItem[]): QuestionBankItem[] {
  const ids = new Set(items.map((q) => q.id));
  return [...items, ...seed.filter((q) => !ids.has(q.id))];
}

/**
 * 1. BLUEPRINT MANAGEMENT
 */
export async function getActiveBlueprint(): Promise<ExamBlueprint> {
  try {
    const blueprintDoc = await getDoc(doc(db, 'examBlueprints', 'active_blueprint'));
    if (blueprintDoc.exists()) {
      return blueprintDoc.data() as ExamBlueprint;
    }
  } catch (err) {
    console.warn('Firestore active_blueprint load fallback:', err);
  }

  // Fallback to local default blueprint
  return DEFAULT_EXAM_BLUEPRINT;
}

/**
 * 2. QUESTION BANK MANAGEMENT
 */
const isPublished = (q: QuestionBankItem) => !q.status || q.status === 'published' || q.status === 'reviewed';

/** Published (or reviewed) questions from Firestore, topped up with the seeded mock bank. */
export async function getPublishedQuestions(subjectId?: MockSubjectId): Promise<QuestionBankItem[]> {
  const seed = INITIAL_QUESTION_BANK.filter(
    (q) => isPublished(q) && (!subjectId || q.subjectId === subjectId)
  );
  try {
    const qbRef = collection(db, 'questionBank');
    const q = subjectId
      ? query(qbRef, where('subjectId', '==', subjectId), where('status', 'in', ['published', 'reviewed']))
      : query(qbRef, where('status', 'in', ['published', 'reviewed']));
    const snap = await getDocs(q);
    const items: QuestionBankItem[] = [];
    snap.forEach((d) => items.push({ ...(d.data() as QuestionBankItem), id: d.id }));
    return mergeWithSeed(items, seed);
  } catch (err) {
    console.warn('Firestore getPublishedQuestions fallback to memory bank:', err);
    return seed;
  }
}

export async function getAllQuestionsAdmin(): Promise<QuestionBankItem[]> {
  try {
    const snap = await getDocs(collection(db, 'questionBank'));
    const items: QuestionBankItem[] = [];
    snap.forEach((d) => items.push({ ...(d.data() as QuestionBankItem), id: d.id }));
    return mergeWithSeed(items, INITIAL_QUESTION_BANK);
  } catch (err) {
    console.warn('Firestore getAllQuestionsAdmin note:', err);
    return INITIAL_QUESTION_BANK;
  }
}

/** Writes a question to `questionBank` (founder only by rules); throws when the write fails. */
export async function saveQuestionToBank(item: Partial<QuestionBankItem>): Promise<string> {
  const id = item.id || `qb-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
  const cleanItem: QuestionBankItem = {
    id,
    questionText: item.questionText || '',
    options: item.options || [
      { id: 'A', text: '' },
      { id: 'B', text: '' },
      { id: 'C', text: '' },
      { id: 'D', text: '' }
    ],
    correctAnswer: item.correctAnswer || 'A',
    explanation: item.explanation || 'Түсіндірме берілмеген',
    subjectId: item.subjectId || 'history',
    topicId: item.topicId || 'general',
    topicName: item.topicName || 'Жалпы тақырып',
    difficulty: item.difficulty || 'medium',
    questionType: item.questionType || 'single',
    sourceType: item.sourceType || 'ai_generated',
    sourceReference: item.sourceReference || 'ҰБТ форматына бейімделген пробный нұсқа',
    status: item.status || 'published',
    reviewNote: item.reviewNote || '',
    createdAt: item.createdAt || new Date().toISOString(),
    createdBy: item.createdBy || 'admin',
    usageCount: item.usageCount || 0
  };

  await setDoc(doc(db, 'questionBank', id), removeUndefined(cleanItem), { merge: true });
  return id;
}

export async function deleteQuestionFromBank(id: string): Promise<void> {
  await deleteDoc(doc(db, 'questionBank', id));
}

/**
 * 3. SOURCE MATERIALS MANAGEMENT
 */
export async function getSourceMaterials(): Promise<SourceMaterial[]> {
  try {
    const snap = await getDocs(query(collection(db, 'sourceMaterials'), orderBy('createdAt', 'desc'), limit(50)));
    const list: SourceMaterial[] = [];
    snap.forEach((d) => list.push(d.data() as SourceMaterial));
    return list;
  } catch (err) {
    console.warn('getSourceMaterials note:', err);
    return [];
  }
}

export async function saveSourceMaterial(material: SourceMaterial): Promise<void> {
  try {
    await setDoc(doc(db, 'sourceMaterials', material.id), removeUndefined(material), { merge: true });
  } catch (err) {
    console.warn('saveSourceMaterial error:', err);
  }
}

/**
 * 4. EXAM VARIANT GENERATION (Assemble from Question Bank)
 */
export interface AssembleOptions {
  blueprint: ExamBlueprint;
  profileSlot1?: MockSubjectId;
  profileSlot2?: MockSubjectId;
  variantNumber?: number;
  /** Questions the student has already seen; used last. */
  userExcludedQuestionIds?: string[];
  createdBy?: string;
}

/** Shuffles the answer options of a question and moves the correct letter with its text. */
function shuffleOptions(q: QuestionBankItem): QuestionBankItem {
  const originalOptions = q.options || [];
  const correctOpt = originalOptions.find((o) => o.id === keyOf(q.correctAnswer));
  if (!correctOpt) return q;
  const letters = ['A', 'B', 'C', 'D', 'E'] as const;
  const newOptions = shuffle(originalOptions).map((opt, idx) => ({ id: letters[idx] || 'A', text: opt.text }));
  const newCorrect = newOptions.find((o) => o.text === correctOpt.text);
  return { ...q, options: newOptions, correctAnswer: newCorrect ? newCorrect.id : q.correctAnswer };
}

/**
 * Builds a variant section by section from the published question bank. The two
 * profile sections take the chosen pair. Unseen questions are preferred, then the
 * least used seen ones. When the bank has fewer questions than the blueprint asks
 * for, the variant uses what exists and says so in `warnings`.
 */
export async function assembleExamVariant(
  options: AssembleOptions
): Promise<{ variant: ExamVariant; questions: QuestionBankItem[]; warnings: string[] }> {
  const { blueprint, profileSlot1, profileSlot2, createdBy, userExcludedQuestionIds = [] } = options;
  const excluded = new Set(userExcludedQuestionIds);
  const bank = await getPublishedQuestions();
  const sections = [...blueprint.sections].sort((a, b) => a.order - b.order);
  const profileFor = (slot: 1 | 2 | undefined, index: number) =>
    (slot === 2 ? profileSlot2 : slot === 1 ? profileSlot1 : index === 0 ? profileSlot1 : profileSlot2);

  const questions: QuestionBankItem[] = [];
  const warnings: string[] = [];
  const profileSubjects: MockSubjectId[] = [];
  let profileIndex = 0;

  for (const section of sections) {
    const subjectId = section.isProfile
      ? profileFor(section.profileSlot, profileIndex++) || section.subjectId
      : section.subjectId;
    if (section.isProfile) profileSubjects.push(subjectId);

    const subjectQuestions = bank.filter((q) => q.subjectId === subjectId);
    const unseen = shuffle(subjectQuestions.filter((q) => !excluded.has(q.id)));
    const seen = subjectQuestions
      .filter((q) => excluded.has(q.id))
      .sort((a, b) => (a.usageCount || 0) - (b.usageCount || 0));
    const picked = [...unseen, ...seen].slice(0, section.questionCount);

    questions.push(...picked.map(shuffleOptions));
    if (picked.length < section.questionCount) {
      const name = ALL_EXAM_SUBJECTS[subjectId]?.name || section.subjectName || subjectId;
      warnings.push(`${name}: банкте ${picked.length} сұрақ бар (керегі ${section.questionCount}).`);
    }
  }

  const variantNumber = options.variantNumber || Math.floor(Math.random() * 900) + 10;
  const [p1, p2] = profileSubjects;
  const p1Name = p1 ? ALL_EXAM_SUBJECTS[p1]?.shortName || p1 : '';
  const p2Name = p2 ? ALL_EXAM_SUBJECTS[p2]?.shortName || p2 : '';
  const profileSubjectNames = [p1Name, p2Name].filter(Boolean).join(' + ');

  const variant: ExamVariant = {
    id: `variant-${Date.now()}-${variantNumber}`,
    variantNumber,
    // Named by what it really contains, not by the full 120-question blueprint.
    title: `Пробный ҰБТ №${variantNumber}${profileSubjectNames ? ` (${profileSubjectNames})` : ''} · ${questions.length} сұрақ`,
    blueprintId: blueprint.id,
    blueprintVersion: blueprint.version,
    profileCombinationKey: [p1, p2].filter(Boolean).join('_'),
    profileSubjectNames,
    totalQuestions: questions.length,
    maxScore: questions.length,
    timeLimitMinutes: blueprint.timeLimitMinutes,
    questionIds: questions.map((q) => q.id),
    createdAt: new Date().toISOString(),
    createdBy: createdBy || 'system',
    usageCount: 0,
    isPublished: true
  };

  // Saved variants are founder-managed (Firestore rules); a student's write is refused and skipped.
  try {
    await setDoc(doc(db, 'examVariants', variant.id), removeUndefined(variant));
  } catch (err) {
    console.debug('[mock-unt] variant not saved:', err);
  }

  return { variant, questions, warnings };
}

/**
 * 5. GET SAVED VARIANTS
 */
export async function getSavedVariants(): Promise<ExamVariant[]> {
  try {
    const snap = await getDocs(query(collection(db, 'examVariants'), orderBy('createdAt', 'desc'), limit(30)));
    const list: ExamVariant[] = [];
    snap.forEach((d) => list.push(d.data() as ExamVariant));
    return list;
  } catch (err) {
    console.warn('getSavedVariants note:', err);
    return [];
  }
}

/**
 * 6. SCORING: one point per correct answer, out of the questions the variant really has.
 */
const TOPIC_TABS: Partial<Record<MockSubjectId, string>> = {
  history: 'history',
  math_literacy: 'math',
  math: 'math'
};

export function calculateExamScore(
  questions: QuestionBankItem[],
  answers: Record<string, { selectedOption: string }>
): ExamScoreSummary {
  const subjectScores: Record<string, ExamSubjectScore> = {};
  const topicStats: Record<string, { subjectId: MockSubjectId; topicName: string; total: number; wrong: number }> = {};
  let totalScore = 0;

  for (const q of questions) {
    const right = isRight(q, answers[q.id]?.selectedOption);
    const sId = q.subjectId;
    const s = (subjectScores[sId] ||= {
      subjectId: sId,
      subjectName: ALL_EXAM_SUBJECTS[sId]?.name || sId,
      score: 0,
      maxScore: 0,
      correctCount: 0,
      totalCount: 0,
      percentage: 0
    });
    s.maxScore += 1;
    s.totalCount += 1;

    const topicName = q.topicName || 'Жалпы тақырып';
    const t = (topicStats[`${sId}:${topicName}`] ||= { subjectId: sId, topicName, total: 0, wrong: 0 });
    t.total += 1;

    if (right) {
      s.score += 1;
      s.correctCount += 1;
      totalScore += 1;
    } else {
      t.wrong += 1;
    }
  }

  for (const sub of Object.values(subjectScores)) {
    sub.percentage = sub.totalCount > 0 ? Math.round((sub.correctCount / sub.totalCount) * 100) : 0;
  }

  const weakTopics: WeakTopicItem[] = Object.values(topicStats)
    .filter((t) => t.wrong > 0)
    .map((t) => ({
      topicName: t.topicName,
      subjectId: t.subjectId,
      subjectName: ALL_EXAM_SUBJECTS[t.subjectId]?.name || t.subjectId,
      totalQuestions: t.total,
      wrongCount: t.wrong,
      accuracyPercentage: Math.round(((t.total - t.wrong) / t.total) * 100),
      courseTabLink: TOPIC_TABS[t.subjectId] || 'content'
    }))
    .sort((a, b) => a.accuracyPercentage - b.accuracyPercentage || b.wrongCount - a.wrongCount);

  const maxScore = questions.length;
  return {
    totalScore,
    maxScore,
    percentage: Math.round((totalScore / (maxScore || 1)) * 100),
    passedThreshold: maxScore > 0 && totalScore >= maxScore * 0.5,
    subjectScores,
    weakTopics
  };
}

/**
 * 7. COMPLETE EXAM ATTEMPT & RECORD MISTAKES
 *
 * Scores the attempt, saves it to `examAttempts` (signed-in users), writes each wrong
 * answer to the Mistake Bank, records learning events, keeps a local history copy
 * and clears the in-progress copy.
 */
export async function finishExamAttempt(
  attempt: ExamAttempt,
  answers: ExamAttempt['answers'] = attempt.answers || {},
  timeSpentSeconds?: number
): Promise<ExamScoreSummary> {
  const questions = attempt.questions || [];
  const score = calculateExamScore(questions, answers);
  const uid = auth.currentUser?.uid;
  const userId = uid || attempt.userId || 'guest';

  const completedAttempt: ExamAttempt = {
    ...attempt,
    userId,
    answers,
    isCompleted: true,
    completedAt: new Date().toISOString(),
    remainingSeconds: 0,
    score,
    ...(timeSpentSeconds !== undefined ? { timeSpentSeconds } : {})
  };

  // 1. Local history copy (guests, offline, and an instant history list)
  try {
    const previous: ExamAttempt[] = JSON.parse(localStorage.getItem(historyKey(userId)) || '[]');
    const rest = previous.filter((a) => a.id !== completedAttempt.id);
    localStorage.setItem(historyKey(userId), JSON.stringify([completedAttempt, ...rest].slice(0, 30)));
  } catch {
    /* storage unavailable: the result is still shown */
  }

  if (uid) {
    // 2. Save attempt record in Firestore
    try {
      await setDoc(doc(db, 'examAttempts', attempt.id), removeUndefined(completedAttempt), { merge: true });
    } catch (err) {
      console.warn('Save completed attempt error:', err);
    }

    // 3. Learning events for every answered question, Mistake Bank entries for wrong ones
    const writes: Promise<unknown>[] = [];
    for (const q of questions) {
      const userAns = answers[q.id]?.selectedOption;
      if (!userAns) continue;
      const correct = isRight(q, userAns);
      const correctAnswer = keyOf(q.correctAnswer);

      writes.push(
        recordQuestionAttempt({
          questionId: q.id,
          subjectId: q.subjectId,
          topicId: q.topicName,
          source: 'mock_unt',
          correct,
          selectedAnswer: userAns,
          correctAnswer,
          metadata: { examAttemptId: attempt.id, variantId: attempt.variantId }
        }).catch((err) => console.debug('[LearningEventEngine] Mock UNT event error:', err))
      );

      if (!correct) {
        const mistakeDocId = `mistake_${attempt.id}_${q.id}`;
        writes.push(
          setDoc(
            doc(db, 'users', uid, 'mistakes', mistakeDocId),
            removeUndefined({
              id: mistakeDocId,
              userId: uid,
              questionId: q.id,
              subjectId: q.subjectId,
              topic: q.topicName,
              questionText: q.questionText,
              options: q.options,
              userAnswerId: userAns,
              correctAnswerId: correctAnswer,
              explanation: q.explanation,
              timestamp: new Date().toISOString(),
              resolved: false,
              mistakeCount: 1,
              sourceReference: 'Пробный ҰБТ'
            }),
            { merge: true }
          ).catch((e) => console.warn('Record mistake error:', e))
        );
      }
    }
    await Promise.all(writes);
  }

  // 4. Clear local storage active attempt
  try {
    localStorage.removeItem(ACTIVE_ATTEMPT_KEY);
  } catch {
    /* ignore */
  }

  return score;
}

/**
 * 8. GET USER EXAM ATTEMPTS HISTORY (Firestore for the signed-in user, plus the local copy), newest first.
 */
export async function getUserExamHistory(userId: string): Promise<ExamAttempt[]> {
  const byId = new Map<string, ExamAttempt>();

  try {
    const local: ExamAttempt[] = JSON.parse(localStorage.getItem(historyKey(userId)) || '[]');
    local.forEach((a) => a?.id && byId.set(a.id, a));
  } catch {
    /* storage unavailable */
  }

  const uid = auth.currentUser?.uid;
  if (uid && uid === userId) {
    try {
      // Single-field query (no composite index needed); completed filter and order are applied here.
      const snap = await getDocs(query(collection(db, 'examAttempts'), where('userId', '==', uid), limit(50)));
      snap.forEach((d) => {
        const data = d.data() as ExamAttempt;
        if (data.isCompleted) byId.set(d.id, { ...data, id: d.id });
      });
    } catch (err) {
      console.warn('getUserExamHistory note:', err);
    }
  }

  return Array.from(byId.values())
    .filter((a) => a.isCompleted)
    .sort((a, b) => String(b.completedAt || '').localeCompare(String(a.completedAt || '')))
    .slice(0, 25);
}
