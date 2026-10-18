import { ALL_QUESTION_BANK_TOPICS } from "../data/questionBank/topicStructure";
import { HISTORY_SKILL_DEFINITIONS, HISTORY_COURSE_SKILLS, historySkillId } from "./historyCourse";
import { batchASkillId } from "./historyBatchA";
import type { InternalSkill } from "./types";

export const HISTORY_BATCH_B_DEFINITIONS = HISTORY_SKILL_DEFINITIONS.filter(d => d.batch === "B");
export const HISTORY_BATCH_C_DEFINITIONS = HISTORY_SKILL_DEFINITIONS.filter(d => d.batch === "C");
const definitions = [...HISTORY_BATCH_B_DEFINITIONS, ...HISTORY_BATCH_C_DEFINITIONS];
const legacy = new Set(ALL_QUESTION_BANK_TOPICS.filter(t => t.subjectId === "history").map(t => t.id));
/** Even a same-topic legacy survey is broader than these focused packs. Its evidence stays on its original ID. */
export function historyBCSkillId(slug: string) {
  const d = definitions.find(d => d.id === slug);
  if (!d) return batchASkillId(slug);
  return historySkillId(legacy.has(slug) ? `${slug}_${d.batch.toLowerCase()}1` : slug);
}
const register = (batch: "B" | "C"): readonly InternalSkill[] => definitions.filter(d => d.batch === batch).map(d => ({
  ...HISTORY_COURSE_SKILLS.find(s => s.skillId === historySkillId(d.id))!,
  skillId: historyBCSkillId(d.id), prerequisiteSkillIds: d.prerequisites.map(historyBCSkillId),
  mappingReview: "reviewed",
  description: `${d.scopeNote} Batch ${batch} topic/identity compatibility reviewed; content editorial audit is a separate gate. No legacy evidence transfer.`,
}));
export const HISTORY_BATCH_B_SKILLS = register("B");
export const HISTORY_BATCH_C_SKILLS = register("C");
export const historyBCDefinition = (id: string) => definitions.find(d => historyBCSkillId(d.id) === id);
export const HISTORY_BC_COMPATIBILITY = definitions.map(d => ({
  plannedSkillId: historySkillId(d.id), activeSkillId: historyBCSkillId(d.id),
  primaryOfficialTopicId: `history@2026/topic/${d.topic}`, batch: d.batch,
  decision: legacy.has(d.id) ? "new_scope_version_preserve_legacy" : "new_id_no_legacy_evidence",
  legacyEvidenceTransfer: false, questionRemapping: false, oldUnitReparenting: false,
  reason: legacy.has(d.id) ? "Preserve the broader legacy survey and its mappings; focused pack receives a separate versioned identity."
    : "Register a new focused identity without assigning related topic-wide answers to it.",
}));
