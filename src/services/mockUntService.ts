import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  serverTimestamp
} from 'firebase/firestore';
import { db } from '../lib/firebase';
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

export async function saveBlueprint(blueprint: ExamBlueprint): Promise<void> {
  await setDoc(
    doc(db, 'examBlueprints', 'active_blueprint'),
    {
      ...blueprint,
      updatedAt: new Date().toISOString()
    },
    { merge: true }
  );
}

/**
 * 2. QUESTION BANK MANAGEMENT
 */
export async function getPublishedQuestions(subjectId?: MockSubjectId): Promise<QuestionBankItem[]> {
  try {
    const qbRef = collection(db, 'questionBank');
    let q = query(qbRef, where('status', 'in', ['published', 'reviewed']));
    if (subjectId) {
      q = query(qbRef, where('subjectId', '==', subjectId), where('status', 'in', ['published', 'reviewed']));
    }
    const snap = await getDocs(q);
    const items: QuestionBankItem[] = [];
    snap.forEach((d) => items.push(d.data() as QuestionBankItem));

    if (items.length > 0) {
      return items;
    }
  } catch (err) {
    console.warn('Firestore getPublishedQuestions fallback to memory bank:', err);
  }

  // Memory fallback with seeded questions
  if (subjectId) {
    return INITIAL_QUESTION_BANK.filter((q) => q.subjectId === subjectId);
  }
  return INITIAL_QUESTION_BANK;
}

export async function getAllQuestionsAdmin(): Promise<QuestionBankItem[]> {
  try {
    const qbRef = collection(db, 'questionBank');
    const snap = await getDocs(qbRef);
    const items: QuestionBankItem[] = [];
    snap.forEach((d) => items.push(d.data() as QuestionBankItem));

    if (items.length > 0) {
      return items;
    }
  } catch (err) {
    console.warn('Firestore getAllQuestionsAdmin note:', err);
  }

  return INITIAL_QUESTION_BANK;
}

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

  try {
    await setDoc(doc(db, 'questionBank', id), cleanItem, { merge: true });
  } catch (err) {
    console.warn('Firestore question save error:', err);
  }

  return id;
}

export async function deleteQuestionFromBank(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'questionBank', id));
  } catch (err) {
    console.warn('Firestore question delete error:', err);
  }
}

/**
 * 3. SOURCE MATERIALS MANAGEMENT
 */
export async function getSourceMaterials(): Promise<SourceMaterial[]> {
  try {
    const ref = collection(db, 'sourceMaterials');
    const snap = await getDocs(query(ref, orderBy('createdAt', 'desc'), limit(50)));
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
    await setDoc(doc(db, 'sourceMaterials', material.id), material, { merge: true });
  } catch (err) {
    console.warn('saveSourceMaterial error:', err);
  }
}

/**
 * 4. EXAM VARIANT GENERATION (Assemble from Question Bank)
 */
export async function assembleExamVariant(params: {
  blueprint: ExamBlueprint;
  profileSlot1: MockSubjectId;
  profileSlot2: MockSubjectId;
  variantNumber?: number;
  userExcludedQuestionIds?: string[];
  createdBy?: string;
}): Promise<{
  variant: ExamVariant;
  questions: QuestionBankItem[];
  warnings?: string[];
}> {
  const { blueprint, profileSlot1, profileSlot2, userExcludedQuestionIds = [] } = params;
  const warnings: string[] = [];
  const selectedQuestions: QuestionBankItem[] = [];

  // Load all available published questions
  const allBank = await getPublishedQuestions();

  // Helper to safely shuffle array
  const shuffle = <T>(array: T[]): T[] => {
    const copy = [...array];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };

  // Sections to fulfill
  const sectionsToProcess: Array<{
    subjectId: MockSubjectId;
    questionCount: number;
    name: string;
  }> = [];

  // Mandatory 1: History
  sectionsToProcess.push({ subjectId: 'history', questionCount: 20, name: 'Қазақстан тарихы' });
  // Mandatory 2: Math Literacy
  sectionsToProcess.push({ subjectId: 'math_literacy', questionCount: 10, name: 'Математикалық сауаттылық' });
  // Mandatory 3: Reading Literacy
  sectionsToProcess.push({ subjectId: 'reading_literacy', questionCount: 10, name: 'Оқу сауаттылығы' });
  // Profile 1
  sectionsToProcess.push({
    subjectId: profileSlot1,
    questionCount: 40,
    name: ALL_EXAM_SUBJECTS[profileSlot1]?.name || '1-ші Профильдік пән'
  });
  // Profile 2
  sectionsToProcess.push({
    subjectId: profileSlot2,
    questionCount: 40,
    name: ALL_EXAM_SUBJECTS[profileSlot2]?.name || '2-ші Профильдік пән'
  });

  for (const sec of sectionsToProcess) {
    const subjectQuestions = allBank.filter((q) => q.subjectId === sec.subjectId);

    // Prioritize questions not yet taken by user to avoid repetition
    const unpicked = subjectQuestions.filter((q) => !userExcludedQuestionIds.includes(q.id));
    let chosen: QuestionBankItem[] = [];

    if (unpicked.length >= sec.questionCount) {
      chosen = shuffle(unpicked).slice(0, sec.questionCount);
    } else {
      // If not enough unique, take all unpicked plus fill with least-used picked questions
      chosen = [...unpicked];
      const remainingNeeded = sec.questionCount - chosen.length;
      const alreadyPicked = subjectQuestions.filter((q) => userExcludedQuestionIds.includes(q.id));
      const sortedByUsage = [...alreadyPicked].sort((a, b) => (a.usageCount || 0) - (b.usageCount || 0));
      chosen = chosen.concat(sortedByUsage.slice(0, remainingNeeded));

      if (chosen.length < sec.questionCount) {
        warnings.push(
          `⚠️ ${sec.name} бойынша сұрақтар саны (${chosen.length}/${sec.questionCount}) нұсқаны толық қайталанусыз жасауға жеткіліксіз.`
        );
      }
    }

    // Safely randomize answer options for each chosen question while preserving correct answer
    const randomizedQuestions = chosen.map((q) => {
      const originalOptions = q.options || [];
      const correctOpt = originalOptions.find((o) => o.id === q.correctAnswer);
      if (!correctOpt) return q;

      // Safe option shuffle
      const shuffledOptions = shuffle([...originalOptions]);
      const newOptions = shuffledOptions.map((opt, idx) => ({
        id: (['A', 'B', 'C', 'D'][idx] || 'A') as 'A' | 'B' | 'C' | 'D',
        text: opt.text
      }));

      // Find where correct answer moved
      const newCorrectOpt = newOptions.find((o) => o.text === correctOpt.text);
      return {
        ...q,
        options: newOptions,
        correctAnswer: newCorrectOpt ? newCorrectOpt.id : q.correctAnswer
      };
    });

    selectedQuestions.push(...randomizedQuestions);
  }

  const variantNumber = params.variantNumber || Math.floor(Math.random() * 900) + 10;
  const p1Name = ALL_EXAM_SUBJECTS[profileSlot1]?.shortName || profileSlot1;
  const p2Name = ALL_EXAM_SUBJECTS[profileSlot2]?.shortName || profileSlot2;

  const variant: ExamVariant = {
    id: `variant-${Date.now()}-${variantNumber}`,
    variantNumber,
    title: `Пробный ҰБТ №${variantNumber} (${p1Name} + ${p2Name})`,
    blueprintId: blueprint.id,
    blueprintVersion: blueprint.version,
    profileCombinationKey: `${profileSlot1}_${profileSlot2}`,
    profileSubjectNames: `${p1Name} + ${p2Name}`,
    totalQuestions: selectedQuestions.length,
    maxScore: blueprint.maxScore,
    timeLimitMinutes: blueprint.timeLimitMinutes,
    questionIds: selectedQuestions.map((q) => q.id),
    createdAt: new Date().toISOString(),
    createdBy: params.createdBy || 'system',
    usageCount: 0,
    isPublished: true
  };

  // Save variant to Firestore
  try {
    await setDoc(doc(db, 'examVariants', variant.id), variant);
  } catch (err) {
    console.warn('saveVariant error:', err);
  }

  return { variant, questions: selectedQuestions, warnings };
}

/**
 * 5. GET SAVED VARIANTS
 */
export async function getSavedVariants(): Promise<ExamVariant[]> {
  try {
    const ref = collection(db, 'examVariants');
    const snap = await getDocs(query(ref, orderBy('createdAt', 'desc'), limit(30)));
    const list: ExamVariant[] = [];
    snap.forEach((d) => list.push(d.data() as ExamVariant));
    return list;
  } catch (err) {
    console.warn('getSavedVariants note:', err);
    return [];
  }
}

/**
 * 6. SUBMISSION & SCORING CALCULATION
 */
export function calculateExamScore(
  questions: QuestionBankItem[],
  answers: Record<string, { selectedOption: string }>,
  profileSlot1: MockSubjectId,
  profileSlot2: MockSubjectId
): ExamScoreSummary {
  const subjectScores: Record<string, ExamSubjectScore> = {};
  const topicStats: Record<string, { subjectId: MockSubjectId; topicName: string; total: number; wrong: number }> = {};

  let totalScore = 0;
  const maxScore = 140; // 20 + 10 + 10 + 50 + 50

  // Initialize subject tracking
  const allInvolvedSubjects: MockSubjectId[] = ['history', 'math_literacy', 'reading_literacy', profileSlot1, profileSlot2];
  for (const sId of allInvolvedSubjects) {
    const isProfile = sId === profileSlot1 || sId === profileSlot2;
    const subMax = sId === 'history' ? 20 : sId === 'math_literacy' || sId === 'reading_literacy' ? 10 : 50;
    subjectScores[sId] = {
      subjectId: sId,
      subjectName: ALL_EXAM_SUBJECTS[sId]?.name || sId,
      score: 0,
      maxScore: subMax,
      correctCount: 0,
      totalCount: 0,
      percentage: 0
    };
  }

  for (const q of questions) {
    const ans = answers[q.id]?.selectedOption;
    const isCorrect = ans && ans.toUpperCase() === q.correctAnswer.toUpperCase();
    const sId = q.subjectId;

    if (!subjectScores[sId]) {
      subjectScores[sId] = {
        subjectId: sId,
        subjectName: ALL_EXAM_SUBJECTS[sId]?.name || sId,
        score: 0,
        maxScore: 40,
        correctCount: 0,
        totalCount: 0,
        percentage: 0
      };
    }

    subjectScores[sId].totalCount += 1;

    // Track topic performance
    const topicKey = `${sId}_${q.topicName || q.topicId}`;
    if (!topicStats[topicKey]) {
      topicStats[topicKey] = {
        subjectId: sId,
        topicName: q.topicName || 'Жалпы тақырып',
        total: 0,
        wrong: 0
      };
    }
    topicStats[topicKey].total += 1;

    if (isCorrect) {
      subjectScores[sId].correctCount += 1;
      // Single choice = 1 pt. In profile subjects, multiple choice can award up to 2 points, but 1 pt base
      subjectScores[sId].score += 1;
      totalScore += 1;
    } else {
      topicStats[topicKey].wrong += 1;
    }
  }

  // Calculate percentages
  for (const sId of Object.keys(subjectScores)) {
    const sub = subjectScores[sId];
    sub.percentage = sub.totalCount > 0 ? Math.round((sub.correctCount / sub.totalCount) * 100) : 0;
  }

  // Detect weak topics (accuracy < 60% or wrong > 0)
  const weakTopics: WeakTopicItem[] = Object.values(topicStats)
    .filter((t) => t.wrong > 0)
    .map((t) => {
      const accuracy = Math.round(((t.total - t.wrong) / t.total) * 100);
      return {
        topicName: t.topicName,
        subjectId: t.subjectId,
        subjectName: ALL_EXAM_SUBJECTS[t.subjectId]?.name || t.subjectId,
        totalQuestions: t.total,
        wrongCount: t.wrong,
        accuracyPercentage: accuracy,
        courseTabLink: t.subjectId === 'history' ? 'history' : t.subjectId === 'math' ? 'math' : 'content'
      };
    })
    .sort((a, b) => a.accuracyPercentage - b.accuracyPercentage);

  const percentage = Math.round((totalScore / maxScore) * 100);

  return {
    totalScore,
    maxScore,
    percentage,
    passedThreshold: totalScore >= 50, // 50 points is standard UNT passing threshold
    subjectScores,
    weakTopics
  };
}

/**
 * 7. COMPLETE EXAM ATTEMPT & RECORD MISTAKES
 */
export async function finishExamAttempt(params: {
  attempt: ExamAttempt;
  user: any;
}): Promise<ExamScoreSummary> {
  const { attempt, user } = params;
  const score = calculateExamScore(
    attempt.questions,
    attempt.answers,
    attempt.profileSubjects.slot1,
    attempt.profileSubjects.slot2
  );

  const completedAttempt: ExamAttempt = {
    ...attempt,
    isCompleted: true,
    completedAt: new Date().toISOString(),
    remainingSeconds: 0,
    score
  };

  // 1. Save attempt record in Firestore
  try {
    await setDoc(doc(db, 'examAttempts', attempt.id), completedAttempt, { merge: true });
  } catch (err) {
    console.warn('Save completed attempt error:', err);
  }

  // 2. Automatically log each wrong answer into the user's Mistake Bank (users/{uid}/mistakes)
  // and record standardized LearningEvents into unified learningEvents collection
  if (user?.id) {
    for (const q of attempt.questions) {
      const userAns = attempt.answers[q.id]?.selectedOption;
      if (userAns) {
        const isCorrect = userAns.toUpperCase() === q.correctAnswer.toUpperCase();
        recordQuestionAttempt({
          questionId: q.id,
          subjectId: q.subjectId,
          topicId: q.topicName,
          source: 'mock_unt',
          correct: isCorrect,
          selectedAnswer: userAns,
          correctAnswer: q.correctAnswer,
          metadata: {
            examAttemptId: attempt.id,
            variantId: attempt.variantId
          }
        }).catch((err) => {
          console.debug('[LearningEventEngine] Mock UNT event error:', err);
        });
      }

      if (userAns && userAns.toUpperCase() !== q.correctAnswer.toUpperCase()) {
        const mistakeDocId = `mistake_${attempt.id}_${q.id}`;
        try {
          await setDoc(
            doc(db, 'users', user.id, 'mistakes', mistakeDocId),
            {
              id: mistakeDocId,
              userId: user.id,
              questionId: q.id,
              subjectId: q.subjectId,
              topic: q.topicName,
              questionText: q.questionText,
              userAnswerId: userAns,
              correctAnswerId: q.correctAnswer,
              explanation: q.explanation,
              timestamp: new Date().toISOString(),
              resolved: false,
              mistakeCount: 1,
              sourceReference: 'Пробный ҰБТ'
            },
            { merge: true }
          );
        } catch (e) {
          console.warn('Record mistake error:', e);
        }
      }
    }
  }

  // 3. Clear local storage active attempt
  localStorage.removeItem('active_mock_unt_attempt');

  return score;
}

/**
 * 8. GET USER EXAM ATTEMPTS HISTORY
 */
export async function getUserExamHistory(userId: string): Promise<ExamAttempt[]> {
  try {
    const q = query(
      collection(db, 'examAttempts'),
      where('userId', '==', userId),
      where('isCompleted', '==', true),
      orderBy('completedAt', 'desc'),
      limit(25)
    );
    const snap = await getDocs(q);
    const list: ExamAttempt[] = [];
    snap.forEach((d) => list.push(d.data() as ExamAttempt));
    return list;
  } catch (err) {
    console.warn('getUserExamHistory note:', err);
    return [];
  }
}
