import { INTERNAL_SKILLS } from "../../curriculum/skills";
import { learningRecipe } from "../../curriculum/recipes";
import { historyManifest } from "../historySources/registry";
import type { LearningUnit } from "./types";
const manifest = historyManifest("khanate_foundation")!;
const skill = INTERNAL_SKILLS.find(
  (s) => s.subjectId === "history" && s.legacyTopicId === "khanate_foundation",
)!;
const step = learningRecipe(skill.learningRecipeId)!.steps.find((s) =>
  s.proofTypes.includes("understand"),
)!;
/** Authored lesson views. They do not count as answer accuracy or mastery evidence. */
export const HISTORY_PILOT_UNITS: LearningUnit[] = (
  ["kk", "ru"] as const
).flatMap((language) =>
  manifest.presentation!.learnBlocks.map((block, i) => ({
    id: `history_foundation_learn_${i + 1}_${language}`,
    version: 1,
    subjectId: "history",
    specId: skill.specId,
    officialTopicId: skill.officialTopicIds[0],
    skillId: skill.skillId,
    action: "learn",
    recipeAction: step.action,
    proofType: "understand",
    language,
    contentType: "explanation",
    content: {
      title: block.title[language],
      body: block.body[language],
      historyVisual: { topicId: "khanate_foundation", kind: block.kind },
    },
    difficulty: "easy",
    sourceType: "authored",
    status: "published",
    createdAt: "2026-10-09T00:00:00Z",
    validation: {
      pipeline: "history-source-audit-v1",
      checks: [
        "e-history factual cross-check",
        "media provenance",
        "generated images pending founder approval",
      ],
    },
    evidenceTopicId: "khanate_foundation",
  })),
);
