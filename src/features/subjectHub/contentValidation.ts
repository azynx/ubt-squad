import { activeSpecification } from "../../curriculum/catalog";
import { internalSkill } from "../../curriculum/skills";
import { learningRecipe } from "../../curriculum/recipes";
import type { LearningUnit, UnitSubmission } from "./types";
import { isGeometryVisual, assessmentGeometryErrors } from "./geometry/model";
import { ancientContentErrors } from "../historySources/batchA";

export function unitErrors(unit: LearningUnit, asOf: string): string[] {
  const errors: string[] = ancientContentErrors(unit);
  const nonempty = (value: unknown) =>
    typeof value === "string" && !!value.trim();
  const spec = activeSpecification(unit.subjectId, asOf),
    skill = internalSkill(unit.skillId);
  const topic = spec?.sections
    .flatMap((s) => s.topics)
    .find((t) => t.id === unit.officialTopicId);
  if (
    !spec ||
    spec.id !== unit.specId ||
    !topic ||
    topic.sourceReview !== "verified"
  )
    errors.push("Invalid current official topic");
  if (
    !skill ||
    skill.specId !== unit.specId ||
    skill.mappingReview !== "reviewed" ||
    !skill.officialTopicIds.includes(unit.officialTopicId)
  )
    errors.push("Invalid reviewed skill");
  const step =
    skill &&
    learningRecipe(skill.learningRecipeId)?.steps.find(
      (s) => s.action === unit.recipeAction,
    );
  if (!step?.proofTypes.includes(unit.proofType))
    errors.push("Invalid recipe action/proof");
  if (
    !["kk", "ru"].includes(unit.language) ||
    !nonempty(unit.content.title) ||
    !nonempty(unit.content.body) ||
    !nonempty(unit.id)
  )
    errors.push("Incomplete unit");
  if (
    !["learn", "apply", "transfer", "recall", "challenge"].includes(
      unit.action,
    ) ||
    !["draft", "needs_review", "published", "archived"].includes(unit.status) ||
    !["ai_generated", "authored", "canonical_question"].includes(
      unit.sourceType,
    ) ||
    !Number.isFinite(Date.parse(unit.createdAt))
  )
    errors.push("Invalid unit envelope");
  if (
    ["transfer", "recall", "challenge"].includes(unit.action) &&
    unit.proofType !== unit.action
  )
    errors.push("Action/proof mismatch");
  if (!["easy", "medium", "hard"].includes(unit.difficulty))
    errors.push("Invalid difficulty");
  if (
    ["single_select", "multi_select", "code_trace", "code_debug"].includes(
      unit.contentType,
    )
  ) {
    const options = unit.content.options ?? [],
      answers = unit.content.correctAnswerIds ?? [];
    if (
      options.length < 2 ||
      options.some((o) => !nonempty(o.id) || !nonempty(o.text)) ||
      new Set(options.map((o) => o.id)).size !== options.length ||
      !nonempty(unit.content.prompt) ||
      !nonempty(unit.content.feedback) ||
      !answers.length ||
      new Set(answers).size !== answers.length ||
      answers.some((id) => !options.some((o) => o.id === id))
    )
      errors.push("Invalid assessment");
    if (unit.contentType !== "multi_select" && answers.length !== 1)
      errors.push("Single answer required");
    if (
      ["code_trace", "code_debug"].includes(unit.contentType) &&
      !nonempty(unit.content.code)
    )
      errors.push("Missing code model");
  } else if (unit.contentType === "short_answer") {
    if (
      !unit.content.acceptedAnswers?.length ||
      !unit.content.prompt ||
      !unit.content.feedback
    )
      errors.push("Invalid short answer");
  } else if (
    !["explanation", "example", "reading_text", "interactive"].includes(
      unit.contentType,
    )
  )
    errors.push("Unknown content renderer");
  if (
    unit.content.historyVisual &&
    (unit.subjectId !== "history" ||
      unit.action !== "learn" ||
      unit.officialTopicId !== "history@2026/topic/11" ||
      unit.content.historyVisual.topicId !== "khanate_foundation" ||
      ![
        "history_hero",
        "history_figure",
        "history_map",
        "history_timeline",
        "history_artifact",
        "history_event_flow",
      ].includes(unit.content.historyVisual.kind))
  )
    errors.push("Invalid history pilot renderer");
  if (unit.contentType === "interactive" && !unit.content.visual)
    errors.push("Missing interactive renderer model");
  if (unit.content.visual?.kind === "geometry" && !isGeometryVisual(unit.content.visual))
    errors.push("Invalid geometry visual");
  if (isAssessment(unit) && isGeometryVisual(unit.content.visual))
    errors.push(...assessmentGeometryErrors(unit.content.visual.diagram));
  if (
    unit.sourceType === "canonical_question" &&
    !nonempty(unit.canonicalQuestionId)
  )
    errors.push("Missing canonical question reference");
  if (
    unit.status === "published" &&
    unit.sourceType === "ai_generated" &&
    (!unit.validation?.checks.length || !nonempty(unit.validation.pipeline))
  )
    errors.push("Unvalidated generated assessment");
  return errors;
}
export const isAssessment = (unit: LearningUnit) =>
  [
    "single_select",
    "multi_select",
    "code_trace",
    "code_debug",
    "short_answer",
  ].includes(unit.contentType);
const normalize = (text: string) =>
  text.trim().replace(/\s+/g, " ").toLowerCase();
export function gradeSubmission(
  unit: LearningUnit,
  submission: UnitSubmission,
): boolean {
  if (
    !isAssessment(unit) ||
    submission.unitId !== unit.id ||
    !Number.isFinite(submission.responseTimeMs) ||
    submission.responseTimeMs < 0
  )
    throw new Error("Invalid submission");
  if (
    !submission.selected.length ||
    submission.selected.some((s) => typeof s !== "string" || !s.trim()) ||
    (unit.contentType !== "multi_select" && submission.selected.length !== 1)
  )
    throw new Error("An actual answer is required");
  if (unit.contentType === "short_answer")
    return (
      submission.selected.length === 1 &&
      (unit.content.acceptedAnswers ?? []).some(
        (a) => normalize(a) === normalize(submission.selected[0]),
      )
    );
  if (
    new Set(submission.selected).size !== submission.selected.length ||
    submission.selected.some(
      (id) => !unit.content.options?.some((o) => o.id === id),
    )
  )
    throw new Error("Unknown answer option");
  const expected = unit.content.correctAnswerIds ?? [];
  return (
    expected.length === submission.selected.length &&
    expected.every((a) => submission.selected.includes(a))
  );
}
