import type { LearningEvent } from "../../types/learningEvent";
import { activeSpecification } from "../../curriculum/catalog";
import { gradeSubmission, isAssessment, unitErrors } from "./contentValidation";
import type { LearningSessionResult, LearningUnit } from "./types";

/** Derive answers from reviewed content, not a UI-supplied correct/mastery field. */
export function sessionEvidence(
  uid: string,
  result: LearningSessionResult,
  units: readonly LearningUnit[],
  asOf: string,
): LearningEvent[] {
  if (
    !uid ||
    !/^[a-zA-Z0-9_-]{8,100}$/.test(result.sessionId) ||
    !result.unitIds.length ||
    result.unitIds.length > 50 ||
    new Set(result.unitIds).size !== result.unitIds.length
  )
    throw new Error("Invalid learning session");
  const selected = result.unitIds.map((id) => units.find((u) => u.id === id));
  if (
    selected.some(
      (u) =>
        !u ||
        u.status !== "published" ||
        unitErrors(u, asOf.slice(0, 10)).length,
    )
  )
    throw new Error("Session contains unavailable content");
  const checked = selected as LearningUnit[],
    subjectId = checked[0].subjectId;
  if (
    checked.some(
      (u) =>
        u.subjectId !== subjectId ||
        u.officialTopicId !== checked[0].officialTopicId ||
        u.skillId !== checked[0].skillId,
    )
  )
    throw new Error("Session scope mismatch");
  if (
    new Set(result.submissions.map((s) => s.unitId)).size !==
      result.submissions.length ||
    result.submissions.some(
      (s) => !checked.some((u) => u.id === s.unitId && isAssessment(u)),
    )
  )
    throw new Error("Invalid submission scope");
  const spec = activeSpecification(subjectId, asOf.slice(0, 10))!;
  return checked.map((unit, index) => {
    const submission = result.submissions.find((s) => s.unitId === unit.id),
      assessment = isAssessment(unit);
    if (assessment && !submission)
      throw new Error("Every assessment requires a submitted answer");
    const correct = submission ? gradeSubmission(unit, submission) : undefined;
    const section = spec.sections.find((s) =>
      s.topics.some((t) => t.id === unit.officialTopicId),
    )!;
    return {
      id: `hub_${result.sessionId}_${index}`,
      userId: uid,
      subjectId,
      sectionId: unit.evidenceSectionId ?? section.id,
      topicId: unit.evidenceTopicId ?? unit.officialTopicId,
      skillIds: [unit.skillId],
      ...(assessment
        ? {
            questionId:
              unit.canonicalQuestionId ?? unit.id.replace(/_(kk|ru)$/, ""),
            correct,
            selectedAnswer: submission!.selected.join(","),
            responseTimeMs: Math.round(submission!.responseTimeMs),
          }
        : {}),
      eventType: assessment ? "question_answer" : "explanation",
      source: "course",
      createdAt: asOf,
      metadata: {
        hubSessionId: result.sessionId,
        hubSessionFinished: index === checked.length - 1,
        unitId: unit.id,
        ...(unit.version
          ? { unitVersion: unit.version, logicalUnitId: unit.logicalId }
          : {}),
        specId: unit.specId,
        officialTopicId: unit.officialTopicId,
        officialSectionId: section.id,
        action: unit.action,
        recipeAction: unit.recipeAction,
        proofType: unit.proofType,
        difficulty: unit.difficulty,
        language: unit.language,
        contentType: unit.contentType,
      },
    } satisfies LearningEvent;
  });
}
