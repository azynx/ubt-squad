import definitions from "./mathSkillDefinitions.json";
import type { InternalSkill } from "./types";
import { specification } from "./catalog";
import { reviewedGeometryScope } from "./mathGeometryScope";

export type MathVisualRequirement = "root_tiles" | "angle" | "triangle" | "circle" | "coordinate" | "vector" | "solid";
export interface MathSkillDefinition {
  id: string;
  topic: string;
  name: { kk: string; ru: string };
  prerequisites: string[];
  visualRequirements: MathVisualRequirement[];
  scopeReview: "topic_alignment_proposed" | "textbook_alignment_required";
  track: "algebra" | "analysis" | "planimetry" | "stereometry" | "vectors_3d";
}
export const MATH_SKILL_DEFINITIONS = definitions as MathSkillDefinition[];
export const mathSkillId = (slug: string) => `math@2026/skill/${slug}`;
/** Proposed pedagogy. Neither taxonomy validation nor generated content is founder approval. */
export const MATH_COURSE_SKILLS: readonly InternalSkill[] = MATH_SKILL_DEFINITIONS.map((d) => ({
  kind: "internal_skill",
  skillId: mathSkillId(d.id),
  subjectId: "math",
  specId: "math@2026",
  officialTopicIds: [`math@2026/topic/${d.topic}`],
  name: d.name,
  description: `SQUAD granular teaching skill: ${d.id}. Proposed internal alignment, not an official NTC subtopic claim.`,
  prerequisiteSkillIds: d.prerequisites.map(mathSkillId),
  prerequisiteOrigin: "squad_pedagogy",
  learningRecipeId: "mathematics",
  supportedProofTypes: ["understand", "apply", "transfer", "recall", "challenge"],
  estimatedLearningMinutes: null,
  // The user's production directive accepts the merged map as source of truth for
  // unambiguous Batches A–C scope. D/E additionally require the pinned, per-skill
  // geometry/textbook review ledger. Content approval remains separate in Factory.
  mappingReview: Number(d.topic) <= 13 || reviewedGeometryScope(d.id,d.topic) ? "reviewed" : "needs_review",
}));

/** A quality budget per language, not generated material or a promise of mastery.
 * Recall describes an authored task; delayed recall proof remains Twin's responsibility. */
export const MATH_PACK_SLOTS = [
  { action: "learn", recipeAction: "concept", proofType: "understand", difficulty: "easy", purpose: "Concept with conditions and a misconception" },
  { action: "learn", recipeAction: "worked_example", proofType: "understand", difficulty: "medium", purpose: "Worked example explaining each choice" },
  { action: "apply", recipeAction: "solve", proofType: "apply", difficulty: "easy", purpose: "Direct application" },
  { action: "apply", recipeAction: "error_diagnosis", proofType: "apply", difficulty: "medium", purpose: "Diagnose a plausible incorrect method" },
  { action: "apply", recipeAction: "variation", proofType: "apply", difficulty: "medium", purpose: "Change a condition or representation" },
  { action: "transfer", recipeAction: "transfer", proofType: "transfer", difficulty: "medium", purpose: "Unfamiliar context" },
  { action: "transfer", recipeAction: "transfer", proofType: "transfer", difficulty: "hard", purpose: "Select a model across representations" },
  { action: "recall", recipeAction: "recall", proofType: "recall", difficulty: "easy", purpose: "Unaided reconstruction with varied givens" },
  { action: "recall", recipeAction: "recall", proofType: "recall", difficulty: "medium", purpose: "Retrieve conditions or a relation" },
  { action: "challenge", recipeAction: "exam_mix", proofType: "challenge", difficulty: "hard", purpose: "Multi-step exam-style discrimination" },
] as const;

export const MATH_BATCHES = [
  { id: "A", topicCodes: ["01", "02", "03", "04"] },
  { id: "B", topicCodes: ["05", "06", "07", "08", "09"] },
  { id: "C", topicCodes: ["10", "11", "12", "13"] },
  { id: "D", topicCodes: ["14", "15"] },
  { id: "E", topicCodes: ["16", "17", "18"] },
] as const;

/** Explicit reuse candidates. Never rewrite an approved version's skillId or digest.
 * An editor must confirm fit for a granular slot before crediting any new pack. */
export const MATH_PILOT_REUSE_CANDIDATES: Record<string, string> = {
  cf_pilot_1_1_v1: "principal_square_root",
  cf_pilot_1_2_v1: "radical_operations",
  cf_pilot_1_3_v1: "principal_square_root",
  cf_pilot_1_4_v1: "radical_operations",
  cf_pilot_1_5_v1: "root_properties",
  cf_pilot_1_6_v1: "principal_square_root",
  cf_pilot_1_7_v1: "radical_operations",
  cf_pilot_1_8_v1: "root_properties",
  cf_pilot_1_9_v1: "root_properties",
  cf_pilot_1_10_v1: "radical_operations",
  cf_pilot_2_1_v1: "integer_powers",
  cf_pilot_2_2_v1: "exponent_laws",
  cf_pilot_2_3_v1: "exponent_laws",
  cf_pilot_2_4_v1: "exponent_laws",
  cf_pilot_2_5_v1: "exponent_laws",
  cf_pilot_2_6_v1: "exponent_laws",
  cf_pilot_2_7_v1: "exponent_laws",
  cf_pilot_2_8_v1: "integer_powers",
  cf_pilot_2_9_v1: "exponent_laws",
  cf_pilot_2_10_v1: "exponent_laws",
};

/** Validate proposed scope against the pinned official map, without approving pedagogy. */
export function validateMathCourse(input: readonly MathSkillDefinition[] = MATH_SKILL_DEFINITIONS): string[] {
  const errors: string[] = [];
  const topics = new Set(specification("math@2026")!.sections.flatMap(s => s.topics.map(t => t.officialCode)));
  const byId = new Map(input.map(d => [d.id, d]));
  const allowed: Record<MathSkillDefinition["track"], string[]> = {
    algebra: Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, "0")),
    analysis: ["13"], planimetry: ["14", "15"], stereometry: ["16", "17"], vectors_3d: ["18"],
  };
  for (const d of input) {
    if (!/^[a-z][a-z0-9_]+$/.test(d.id) || !d.name.kk.trim() || !d.name.ru.trim()) errors.push("Invalid skill identity: " + d.id);
    if (!topics.has(d.topic)) errors.push("Orphan official topic: " + d.id);
    if (!allowed[d.track]?.includes(d.topic)) errors.push("Invalid track/topic alignment: " + d.id);
    if (d.track !== "algebra" && d.track !== "analysis" && !d.visualRequirements.length) errors.push("Missing geometry visual: " + d.id);
    if (d.visualRequirements.some(v => !["root_tiles", "triangle", "angle", "circle", "coordinate", "vector", "solid"].includes(v))) errors.push("Unknown visual: " + d.id);
    if (!["topic_alignment_proposed", "textbook_alignment_required"].includes(d.scopeReview)) errors.push("Missing scope review: " + d.id);
    if (d.prerequisites.some(p => !byId.has(p)) || new Set(d.prerequisites).size !== d.prerequisites.length) errors.push("Orphan/duplicate prerequisite: " + d.id);
  }
  if (byId.size !== input.length) errors.push("Duplicate skill IDs");
  for (const topic of topics) if (!input.some(d => d.topic === topic)) errors.push("Uncovered official topic: " + topic);
  const visited = new Set<string>(), visiting = new Set<string>();
  const visit = (id: string) => {
    if (visiting.has(id)) { errors.push("Prerequisite cycle: " + id); return; }
    if (visited.has(id)) return;
    visiting.add(id);
    for (const p of byId.get(id)?.prerequisites ?? []) visit(p);
    visiting.delete(id); visited.add(id);
  };
  for (const id of byId.keys()) visit(id);
  return errors;
}
