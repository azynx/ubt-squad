import { activeSpecification } from "../../src/curriculum/catalog";
import { internalSkill } from "../../src/curriculum/skills";
import { learningRecipe } from "../../src/curriculum/recipes";
import { draftUnit } from "./workflow";
import { PILOT_CONTENT } from "./pilotContent";
import type { FactoryUnit, FactoryRequest } from "./types";

export const PILOT_SKILLS = [
  "math@2026/skill/topic_01_reasoning",
  "math@2026/skill/topic_02_reasoning",
  "cs@2026/skill/loops",
  "cs@2026/skill/lists",
  "reading_literacy@2026/skill/topic_07_reasoning",
  "reading_literacy@2026/skill/topic_05_reasoning",
];
const actions = [
  "learn",
  "learn",
  "apply",
  "apply",
  "apply",
  "transfer",
  "transfer",
  "recall",
  "recall",
  "challenge",
] as const;
export const PILOT_GENERATED_AT = "2026-10-09T02:22:08.000Z";
export const PILOT_REVISED_AT = "2026-10-09T02:36:35.000Z";
/** Revised private drafts. A content edit is not founder approval. No external model or publication call. */
export function pilotDrafts(): FactoryUnit[] {
  return PILOT_SKILLS.flatMap((skillId, skillIndex) => {
    const skill = internalSkill(skillId)!,
      spec = activeSpecification(skill.subjectId, "2026-10-09")!,
      section = spec.sections.find((s) =>
        s.topics.some((t) => skill.officialTopicIds.includes(t.id)),
      )!,
      topic = section.topics.find((t) =>
        skill.officialTopicIds.includes(t.id),
      )!,
      recipe = learningRecipe(skill.learningRecipeId)!;
    return actions.map((action, index) => {
      const content = PILOT_CONTENT[skillIndex][index];
      const proof = action === "learn" ? "understand" : action;
      const step = recipe.steps.find((s) => s.proofTypes.includes(proof))!;
      const r: FactoryRequest = {
        subjectId: skill.subjectId,
        specId: spec.id,
        officialSectionId: section.id,
        officialTopicId: topic.id,
        skillId,
        learningAction: action,
        recipeAction: step.action,
        proofType: proof,
        difficulty:
          action === "challenge"
            ? "hard"
            : action === "apply"
              ? "easy"
              : "medium",
        questionFormat: "single_choice",
        language: "kk",
        contentType:
          action === "learn"
            ? index === 0
              ? "explanation"
              : "example"
            : skill.subjectId === "cs"
              ? "code_trace"
              : "single_select",
      };
      if (skill.subjectId === "math") {
        if (index === 1) r.recipeAction = "worked_example";
        if (index === 3) r.recipeAction = "variation";
      } else if (skill.subjectId === "cs") {
        if (action === "apply") r.recipeAction = "trace";
        if (index === 1) {
          r.recipeAction = "trace";
          r.proofType = "trace";
        }
        if (content.mechanic === "bug") r.contentType = "code_debug";
      } else {
        if (index === 0) r.contentType = "reading_text";
        if (index === 1) r.recipeAction = "main_idea";
        if (index === 4) r.recipeAction = "author_logic";
      }
      const u = draftUnit(
        r,
        {
          payload: content.payload,
          ...(content.answerModel ? { answerModel: content.answerModel } : {}),
        },
        `cf_pilot_${skillIndex + 1}_${index + 1}`,
        PILOT_GENERATED_AT,
        `pilot_request_${skillIndex + 1}_${index + 1}`,
        "controlled-original-fixtures-v1",
      );
      u.revision = 2;
      u.updatedAt = PILOT_REVISED_AT;
      u.validationResults.checkedAt = PILOT_REVISED_AT;
      return u;
    });
  });
}
