import { ExamBlueprint, ExamAttempt, QuestionBankItem, ExamScoreSummary, SourceMaterial, ExamVariant, MockSubjectId } from '../types/mockUnt';
import { DEFAULT_EXAM_BLUEPRINT } from '../data/mockUnt/defaultBlueprint';
import { INITIAL_QUESTION_BANK } from '../data/mockUnt/initialQuestionBank';
import { ALL_EXAM_SUBJECTS } from '../data/mockUnt/subjectsConfig';

const historyKey = (userId: string) => `mock_unt_history_${userId}`;

export async function getActiveBlueprint(): Promise<ExamBlueprint> {
  return DEFAULT_EXAM_BLUEPRINT;
}

/** Completed attempts, newest first (saved by finishExamAttempt). */
export async function getUserExamHistory(userId: string): Promise<ExamAttempt[]> {
  try {
    const raw = localStorage.getItem(historyKey(userId));
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function shuffle<T>(list: T[]) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export interface AssembleOptions {
  blueprint: ExamBlueprint;
  profileSlot1?: MockSubjectId;
  profileSlot2?: MockSubjectId;
  variantNumber?: number;
  createdBy?: string;
}

/**
 * Builds a variant section by section from the published question bank. The
 * two profile sections take the chosen pair. When the bank has fewer questions
 * than the blueprint asks for, the variant uses what exists and says so.
 */
export async function assembleExamVariant(
  options: AssembleOptions,
): Promise<{ variant: ExamVariant; questions: QuestionBankItem[]; warnings: string[] }> {
  const { blueprint, profileSlot1, profileSlot2, variantNumber, createdBy } = options;
  const bank = INITIAL_QUESTION_BANK.filter((q) => q.status === 'published' || !q.status);
  const profiles = [profileSlot1, profileSlot2];
  let profileIndex = 0;
  const questions: QuestionBankItem[] = [];
  const warnings: string[] = [];

  for (const section of [...blueprint.sections].sort((a, b) => a.order - b.order)) {
    const subjectId = section.isProfile ? profiles[profileIndex++] || section.subjectId : section.subjectId;
    const pool = shuffle(bank.filter((q) => q.subjectId === subjectId));
    const picked = pool.slice(0, section.questionCount);
    questions.push(...picked);
    if (picked.length < section.questionCount) {
      const name = ALL_EXAM_SUBJECTS[subjectId]?.name || subjectId;
      warnings.push(`${name}: банкте ${picked.length} сұрақ бар (керегі ${section.questionCount}).`);
    }
  }

  const variant: ExamVariant = {
    id: `variant-${Date.now()}`,
    // Named by what it really contains, not by the full 120-question blueprint.
    title: `Пробный ҰБТ${variantNumber ? ` №${variantNumber}` : ''} · ${questions.length} сұрақ`,
    createdAt: new Date().toISOString(),
    questions,
    ...(createdBy ? { createdBy } : {}),
  } as ExamVariant;

  return { variant, questions, warnings };
}

const keyOf = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || '';
const isRight = (q: QuestionBankItem, answer?: string) =>
  !!answer && answer.trim().toUpperCase() === keyOf(q.correctAnswer).trim().toUpperCase();

const TOPIC_TABS: Partial<Record<MockSubjectId, string>> = {
  history: 'history',
  math_literacy: 'math',
  math: 'math',
};

/** Scores an attempt (1 point per correct answer), records it in the local history and clears the in-progress copy. */
export async function finishExamAttempt(
  attempt: ExamAttempt,
  answers: Record<string, { selectedOption: string }>,
  timeSpentSeconds: number,
): Promise<ExamScoreSummary> {
  const questions = attempt.questions || [];
  const bySubject: Record<string, { score: number; maxScore: number; correctCount: number; totalCount: number }> = {};
  const byTopic: Record<string, { topicName: string; subjectId: MockSubjectId; total: number; wrong: number }> = {};
  let correct = 0;

  for (const q of questions) {
    const right = isRight(q, answers[q.id]?.selectedOption);
    if (right) correct++;
    const s = (bySubject[q.subjectId] ||= { score: 0, maxScore: 0, correctCount: 0, totalCount: 0 });
    s.maxScore++;
    s.totalCount++;
    if (right) {
      s.score++;
      s.correctCount++;
    }
    const topicName = q.topicName || 'Жалпы';
    const t = (byTopic[`${q.subjectId}:${topicName}`] ||= { topicName, subjectId: q.subjectId, total: 0, wrong: 0 });
    t.total++;
    if (!right) t.wrong++;
  }

  const subjectScores = Object.fromEntries(
    Object.entries(bySubject).map(([id, s]) => [
      id,
      {
        ...s,
        subjectName: ALL_EXAM_SUBJECTS[id as MockSubjectId]?.name || id,
        percentage: s.maxScore ? Math.round((s.score / s.maxScore) * 100) : 0,
      },
    ]),
  );

  const weakTopics = Object.values(byTopic)
    .filter((t) => t.wrong > 0)
    .map((t) => ({
      topicName: t.topicName,
      subjectName: ALL_EXAM_SUBJECTS[t.subjectId]?.name || t.subjectId,
      accuracyPercentage: Math.round(((t.total - t.wrong) / t.total) * 100),
      wrongCount: t.wrong,
      courseTabLink: TOPIC_TABS[t.subjectId],
    }))
    .sort((a, b) => a.accuracyPercentage - b.accuracyPercentage || b.wrongCount - a.wrongCount);

  const summary = {
    attemptId: attempt.id,
    totalScore: correct,
    maxScore: questions.length,
    percentage: Math.round((correct / (questions.length || 1)) * 100),
    passedThreshold: correct >= questions.length * 0.5,
    subjectScores,
    weakTopics,
    completedAt: new Date().toISOString(),
    timeSpentSeconds,
  } as ExamScoreSummary;

  try {
    const userId = attempt.userId || 'guest';
    const done = { ...attempt, answers, isCompleted: true, completedAt: summary.completedAt, scoreSummary: summary, score: summary };
    const previous = JSON.parse(localStorage.getItem(historyKey(userId)) || '[]');
    localStorage.setItem(historyKey(userId), JSON.stringify([done, ...previous].slice(0, 30)));
    localStorage.removeItem('active_mock_unt_attempt');
  } catch {
    /* storage unavailable: the result is still shown */
  }

  return summary;
}

export async function getAllQuestionsAdmin(): Promise<QuestionBankItem[]> {
  return INITIAL_QUESTION_BANK;
}

export async function saveQuestionToBank(_question: QuestionBankItem): Promise<void> {}
export async function deleteQuestionFromBank(_id: string): Promise<void> {}
export async function getSourceMaterials(): Promise<SourceMaterial[]> { return []; }
export async function saveSourceMaterial(_material: any): Promise<void> {}
export async function getSavedVariants(): Promise<ExamVariant[]> { return []; }
