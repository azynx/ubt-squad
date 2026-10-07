import { canonicalStudySubject } from "../data/study/subjectCatalog";
import type { AttemptEvidence, RealMockScore } from "../types/study";

export function isoTimestamp(value: any): string {
  const candidate = value?.toDate ? value.toDate() : value;
  if (typeof candidate !== "string" && !(candidate instanceof Date)) return "";
  const time = new Date(candidate);
  return Number.isFinite(time.getTime()) ? time.toISOString() : "";
}
/** Completed exams are an existing attempt source, not synthetic practice records. */
export function adaptStudyEvidence(
  uid: string,
  rawEvents: any[],
  rawExams: any[],
): { events: AttemptEvidence[]; mockScores: RealMockScore[] } {
  const covered = new Set<string>(),
    seen = new Set<string>();
  const events: AttemptEvidence[] = [];
  for (const raw of rawEvents) {
    // resolveMistake records correct:true on a "reviewed" click without a new answer.
    // Such engagement events cannot establish accuracy or topic knowledge.
    if (
      raw.userId !== uid ||
      raw.eventType !== "question_answer" ||
      typeof raw.correct !== "boolean" ||
      !raw.id ||
      seen.has(raw.id)
    )
      continue;
    const subjectId = canonicalStudySubject(raw.subjectId, raw.source);
    if (!subjectId) continue;
    seen.add(raw.id);
    const examId = raw.metadata?.examAttemptId;
    if (examId && raw.questionId) {
      const key = `${examId}:${raw.questionId}`;
      if (covered.has(key)) continue;
      covered.add(key);
    }
    events.push({
      id: raw.id,
      userId: uid,
      subjectId,
      questionId:
        typeof raw.questionId === "string" ? raw.questionId : undefined,
      topicId: typeof raw.topicId === "string" ? raw.topicId : undefined,
      topicName: raw.metadata?.topicName || raw.topicId,
      correct: raw.correct,
      createdAt: isoTimestamp(raw.createdAt),
      responseTimeMs:
        typeof raw.responseTimeMs === "number" &&
        raw.responseTimeMs > 0 &&
        Number.isFinite(raw.responseTimeMs)
          ? raw.responseTimeMs
          : undefined,
      source: raw.source,
    });
  }
  const mockScores: RealMockScore[] = [];
  for (const exam of rawExams) {
    if (
      exam.userId !== uid ||
      exam.isCompleted !== true ||
      !exam.id ||
      !Array.isArray(exam.questions)
    )
      continue;
    const completedAt = isoTimestamp(exam.completedAt);
    if (!completedAt) continue;
    const subjects = new Set<string>();
    for (const question of exam.questions) {
      const subjectId = canonicalStudySubject(question.subjectId, "mock_unt");
      if (!subjectId) continue;
      subjects.add(subjectId);
      const answer = exam.answers?.[question.id]?.selectedOption;
      // An unanswered item is not a recorded answer attempt. Exam score still includes it.
      if (
        typeof answer !== "string" ||
        !answer ||
        typeof question.correctAnswer !== "string" ||
        covered.has(`${exam.id}:${question.id}`)
      )
        continue;
      covered.add(`${exam.id}:${question.id}`);
      events.push({
        id: `exam:${exam.id}:${question.id}`,
        userId: uid,
        subjectId,
        questionId: question.id,
        topicId: question.topicId || question.topicName,
        topicName: question.topicName || question.topicId,
        correct: answer.toUpperCase() === question.correctAnswer.toUpperCase(),
        createdAt:
          isoTimestamp(exam.answers[question.id].answeredAt) || completedAt,
        source: "mock_unt",
      });
    }
    if (
      typeof exam.score?.totalScore === "number" &&
      typeof exam.score?.maxScore === "number"
    )
      mockScores.push({
        id: exam.id,
        completedAt,
        score: exam.score.totalScore,
        maxScore: exam.score.maxScore,
        subjectIds: [...subjects],
      });
  }
  return { events, mockScores };
}
