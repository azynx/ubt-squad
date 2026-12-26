import { activeSpecification } from "../../src/curriculum/catalog";
import { FactoryError as Error } from "./errors";
import { internalSkill, INTERNAL_SKILLS } from "../../src/curriculum/skills";
import { learningRecipe } from "../../src/curriculum/recipes";
import { validateRequest } from "./validation";
import type { FactoryRequest, FactoryUnit, GeneratedDraft } from "./types";
import { skillPack } from "./report";

const familyInstructions: Record<string, string> = {
  mathematics:
    "Use a concise concept, worked example, solve/error diagnosis/variation, genuine context transfer, later recall and mixed challenge. For numeric assessments supply a bounded numeric expression using literals/operators/sqrt; set evidenceReference to that exact expression and show it verbatim in prompt/body/feedback. Do not label trivial repeats hard.",
  informatics:
    "Use predict-output, trace, debug, complete-code and algorithm-building recipe steps. A verified trace is a CLOSED fixture: initial, values (max 30), add/multiply, factor, and exactly matching total/for/print code. Never execute arbitrary submitted Python. Other code requires manual semantic review.",
  reading:
    "Use an ORIGINAL text, main idea, verbatim evidence, inference, author logic and new-text application. Do not invent historical/source facts. Quote verification only proves a quotation exists; interpretation still requires editorial review.",
};
export function generationPrompt(r: FactoryRequest, at: string) {
  validateRequest(r, at);
  const skill = internalSkill(r.skillId)!,
    spec = activeSpecification(r.subjectId, at.slice(0, 10))!,
    topic = spec.sections
      .flatMap((s) => s.topics)
      .find((t) => t.id === r.officialTopicId)!,
    recipe = learningRecipe(skill.learningRecipeId)!;
  return [
    "Create ONE original SQUAD educational DRAFT. Return JSON only with exactly payload and optional answerModel. Never include id/status/review/official claims.",
    "No invented official subjects/topics, UNT frequency/rules, prerequisite links, guarantees or copied exam/media text. Output language " +
      r.language +
      ". No URLs, HTML, API secrets. Curriculum source is scope, not a claim that your lesson is official.",
    JSON.stringify({
      request: r,
      topicName: topic.officialName,
      skillName: skill.name,
      recipe,
    }),
    familyInstructions[recipe.family] ??
      `Use the ${recipe.family} recipe and exact requested step; remain needs_review. Do not fabricate unsupported facts.`,
    'payload: {title,body,prompt?,code?,options?:[{id,text}],correctAnswerIds?:[id],acceptedAnswers?:[text],feedback?,evidenceReference?}. Assessment answer must exist. Explanation/example have no answer. answerModel: {kind:"numeric",expression} OR {kind:"trace",initial,values,operation:"add"|"multiply",factor} OR {kind:"index",values,indices} OR {kind:"quote",quotation}. Trace code format: total = INITIAL\\nfor n in [VALUES comma-space separated]:\\n    total += n * FACTOR\\nprint(total); use *= for multiply. Index code: values = [VALUES]\\nprint(values[I] + values[J]); indices must be in range. No other fields. These checks do not establish educational quality.',
  ].join("\n\n");
}
export function parseGenerated(text: string): GeneratedDraft {
  if (typeof text !== "string" || text.length > 40000)
    throw new Error("Generation output exceeds limit");
  const value = JSON.parse(
    text.replace(/^```(?:json)?\s*/, "").replace(/\s*```$/, ""),
  );
  if (
    !value ||
    typeof value !== "object" ||
    Array.isArray(value) ||
    !value.payload ||
    Object.keys(value).some((k) => !["payload", "answerModel"].includes(k))
  )
    throw new Error(
      "Generator output must be a draft payload, never a published unit",
    );
  return value;
}
export interface BatchOptions {
  subjectId: string;
  officialSectionId?: string;
  language: "kk" | "ru";
  maxSkills: number;
  maxUnits: number;
  learningActions: FactoryRequest["learningAction"][];
}
/** Planning only: hard limits apply before any costly generation call. */
export function planBatch(
  o: BatchOptions,
  all: readonly FactoryUnit[],
  at: string,
): FactoryRequest[] {
  if (
    !o ||
    Object.keys(o).some(
      (k) =>
        ![
          "subjectId",
          "officialSectionId",
          "language",
          "maxSkills",
          "maxUnits",
          "learningActions",
        ].includes(k),
    ) ||
    !Number.isInteger(o.maxSkills) ||
    o.maxSkills < 1 ||
    o.maxSkills > 10 ||
    !Number.isInteger(o.maxUnits) ||
    o.maxUnits < 1 ||
    o.maxUnits > 50 ||
    !["kk", "ru"].includes(o.language) ||
    !o.learningActions?.length ||
    o.learningActions.some(
      (a) => !["learn", "apply", "transfer", "recall", "challenge"].includes(a),
    ) ||
    new Set(o.learningActions).size !== o.learningActions.length
  )
    throw new Error("Invalid bounded batch options");
  const spec = activeSpecification(o.subjectId, at.slice(0, 10));
  if (
    !spec ||
    (o.officialSectionId &&
      !spec.sections.some((s) => s.id === o.officialSectionId))
  )
    throw new Error("Invalid batch scope");
  const requests: FactoryRequest[] = [];
  let count = 0;
  for (const skill of INTERNAL_SKILLS.filter(
    (s) => s.specId === spec.id && s.mappingReview === "reviewed",
  )) {
    const section = spec.sections.find(
      (s) =>
        (!o.officialSectionId || s.id === o.officialSectionId) &&
        s.topics.some((t) => skill.officialTopicIds.includes(t.id)),
    );
    if (!section) continue;
    const recipe = learningRecipe(skill.learningRecipeId)!,
      pack = skillPack(all, skill.skillId, o.language);
    const missing = o.learningActions.filter(
      (a) =>
        pack.counts[a] === 0 &&
        !all.some(
          (u) =>
            u.skillId === skill.skillId &&
            u.language === o.language &&
            u.learningAction === a &&
            ["draft", "needs_review", "approved"].includes(u.status),
        ),
    );
    if (!missing.length) continue;
    if (count++ >= o.maxSkills) break;
    for (const a of missing) {
      const proof = a === "learn" ? "understand" : a,
        step = recipe.steps.find((s) => s.proofTypes.includes(proof));
      if (!step) continue;
      const r: FactoryRequest = {
        subjectId: o.subjectId,
        specId: spec.id,
        officialSectionId: section.id,
        officialTopicId: section.topics.find((t) =>
          skill.officialTopicIds.includes(t.id),
        )!.id,
        skillId: skill.skillId,
        learningAction: a,
        recipeAction: step.action,
        proofType: proof,
        difficulty: a === "challenge" ? "hard" : "easy",
        questionFormat: spec.questionFormats[0].format,
        language: o.language,
        contentType: a === "learn" ? "explanation" : "single_select",
      };
      validateRequest(r, at);
      requests.push(r);
      if (requests.length >= o.maxUnits) return requests;
    }
  }
  return requests;
}
