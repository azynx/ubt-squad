import { ExamBlueprint, ExamAttempt, QuestionBankItem, ExamScoreSummary, SourceMaterial, ExamVariant, MockSubjectId } from '../types/mockUnt';
import { DEFAULT_EXAM_BLUEPRINT } from '../data/mockUnt/defaultBlueprint';
import { INITIAL_QUESTION_BANK } from '../data/mockUnt/initialQuestionBank';

export async function getActiveBlueprint(): Promise<ExamBlueprint> {
  return DEFAULT_EXAM_BLUEPRINT;
}

export async function getUserExamHistory(userId: string): Promise<ExamAttempt[]> {
  try {
    const raw = localStorage.getItem(`mock_unt_history_${userId}`);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export async function assembleExamVariant(
  blueprint: ExamBlueprint,
  _profileSubject1?: MockSubjectId,
  _profileSubject2?: MockSubjectId
): Promise<ExamAttempt> {
  const questions = INITIAL_QUESTION_BANK.slice(0, 40);
  return {
    id: `attempt_${Date.now()}`,
    userId: 'guest',
    blueprintId: blueprint.id,
    title: blueprint.title,
    createdAt: new Date().toISOString(),
    timeLimitMinutes: blueprint.timeLimitMinutes,
    remainingSeconds: blueprint.timeLimitMinutes * 60,
    status: 'in_progress',
    questions,
    answers: {},
    markedQuestions: {},
  };
}

export async function finishExamAttempt(
  attempt: ExamAttempt,
  answers: Record<string, { selectedOption: string }>,
  timeSpentSeconds: number
): Promise<ExamScoreSummary> {
  let correct = 0;
  for (const q of attempt.questions) {
    if (answers[q.id]?.selectedOption === q.correctAnswer) {
      correct++;
    }
  }
  const summary: ExamScoreSummary = {
    attemptId: attempt.id,
    totalScore: correct,
    maxScore: attempt.questions.length,
    percentage: Math.round((correct / (attempt.questions.length || 1)) * 100),
    passedThreshold: correct >= (attempt.questions.length * 0.5),
    subjectScores: {},
    completedAt: new Date().toISOString(),
    timeSpentSeconds
  };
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
