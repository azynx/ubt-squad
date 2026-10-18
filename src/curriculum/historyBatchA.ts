import { HISTORY_COURSE_SKILLS, HISTORY_SKILL_DEFINITIONS, historySkillId } from "./historyCourse";
import type { InternalSkill } from "./types";

export const HISTORY_BATCH_A_DEFINITIONS = HISTORY_SKILL_DEFINITIONS.filter(d => d.batch === "A");
/** Old IDs include archaeology/culture or a full-period survey. Preserve them, rather
 * than assigning their historical answers to narrower political/social skills. */
export const HISTORY_BATCH_A_VERSIONED_SLUGS = ["bronze_age", "sarmatians", "saka_tribes", "xiongnu_huns"] as const;
export const batchASkillId = (slug: string) => historySkillId(
  (HISTORY_BATCH_A_VERSIONED_SLUGS as readonly string[]).includes(slug) ? slug + "_a1" : slug,
);
export const HISTORY_BATCH_A_SKILLS: readonly InternalSkill[] = HISTORY_BATCH_A_DEFINITIONS.map(d => {
  const proposal = HISTORY_COURSE_SKILLS.find(s => s.skillId === historySkillId(d.id))!;
  return {
    ...proposal, skillId: batchASkillId(d.id), prerequisiteSkillIds: d.prerequisites.map(batchASkillId),
    // Scope/compatibility review is separate from founder approval of generated content.
    // Source claims and disputed dates are reviewed in the Batch A factual audit.
    mappingReview: "reviewed",
    description: proposal.description + " Batch A scope reviewed against the pinned topic and cited school/institutional sources. Original evidence is not inherited.",
  };
});
export const isHistoryBatchASkill = (id: string) => HISTORY_BATCH_A_SKILLS.some(s => s.skillId === id);
export const historyBatchADefinition = (id: string) => HISTORY_BATCH_A_DEFINITIONS.find(d => batchASkillId(d.id) === id);
export const HISTORY_BATCH_A_COMPATIBILITY = HISTORY_BATCH_A_DEFINITIONS.map(d => ({
  plannedSkillId: historySkillId(d.id), activeSkillId: batchASkillId(d.id), primaryOfficialTopicId: `history@2026/topic/${d.topic}`,
  decision: (HISTORY_BATCH_A_VERSIONED_SLUGS as readonly string[]).includes(d.id) ? "new_scope_version_preserve_legacy" : "new_id_no_legacy_evidence",
  legacyEvidenceTransfer: false, questionRemapping: false, oldUnitReparenting: false,
  reason: d.id === "bronze_age" ? "Legacy Bronze Age covers Andronovo/Begazy and broad economy; the proposed skill is focused social/economic change. Separate a1 identity prevents broad receipts becoming narrow proof."
    : ["sarmatians", "saka_tribes"].includes(d.id) ? "Legacy scope spans political topic 02 and cultural topic 48. New topic-02 political focus needs its own identity and evidence."
    : d.id === "xiongnu_huns" ? "Legacy scope spans political/cultural history and migrations. New focused migration/context scope uses a separate a1 identity; no equivalence of all Xiongnu/European Hun cases is assumed."
    : "No live same-ID legacy skill. Register only this source-grounded focus; topic-wide or related bank answers do not constitute skill evidence.",
}));
