import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { specification } from "../src/curriculum/catalog";
import { INTERNAL_SKILLS, internalSkill } from "../src/curriculum/skills";
import { validateGenerationRequest } from "../src/curriculum/generation";
import { HISTORY_SKILL_DEFINITIONS, HISTORY_COURSE_SKILLS, HISTORY_PACK_PROFILES, historyPackSlots, historySkillId, validateHistoryCourse, type HistorySkillDefinition } from "../src/curriculum/historyCourse";
import { buildHistoryCoverage, historyReportFiles } from "../scripts/report-history-course";

const digest = (value: unknown) => createHash("sha256").update(JSON.stringify(value)).digest("hex");
const clone = () => structuredClone(HISTORY_SKILL_DEFINITIONS);
const invalid = (mutate: (d: HistorySkillDefinition[]) => void, expected: string) => {
  const d = clone(); mutate(d);
  assert.ok(validateHistoryCourse(d).some(e => e.includes(expected)), expected);
};

test("all 55 unchanged official topics have traceable bilingual granular scopes", () => {
  assert.deepEqual(validateHistoryCourse(), []);
  const spec = specification("history@2026")!;
  const topics = spec.sections.flatMap(s => s.topics);
  assert.equal(topics.length, 55);
  assert.equal(HISTORY_SKILL_DEFINITIONS.length, 291);
  assert.equal(new Set(HISTORY_COURSE_SKILLS.map(s => s.skillId)).size, 291);
  assert.deepEqual([...new Set(HISTORY_SKILL_DEFINITIONS.map(d => d.topic))].sort(), topics.map(t => t.officialCode));
  for (const [i, skill] of HISTORY_COURSE_SKILLS.entries()) {
    assert.equal(skill.officialTopicIds.length, 1);
    assert.equal(skill.officialTopicIds[0], "history@2026/topic/" + HISTORY_SKILL_DEFINITIONS[i].topic);
    assert.equal(skill.mappingReview, "needs_review");
    assert.equal(skill.estimatedLearningMinutes, null);
    assert.ok(skill.skillId.startsWith("history@2026/skill/"));
  }
  assert.equal(createHash("sha256").update(readFileSync("src/curriculum/specifications/2026/history.json", "utf8").replace(/\r\n/g, "\n")).digest("hex"), "4182d826200035a8585569062382c29d588741cd7c70d5c1d8001ab0d90eda67");
});

test("validator rejects orphan topics, missing coverage, untraceable scope and duplicate identities/names", () => {
  invalid(d => { d[0].topic = "99"; }, "Orphan official topic");
  invalid(d => { d.splice(0, d.length, ...d.filter(s => s.topic !== "14")); }, "Uncovered official topic: 14");
  invalid(d => { d.push(structuredClone(d[0])); }, "Duplicate skill IDs");
  invalid(d => { d[0].name.kk = ""; }, "Missing bilingual name");
  invalid(d => { d[0].name.ru = d[1].name.ru; }, "Duplicate name");
  invalid(d => { d[0].scopeAnchor = "invented curriculum clause"; }, "Untraceable official scope");
  invalid(d => { d[0].chronology.ru = ""; }, "Missing chronology");
  invalid(d => { d[0].scopeReview = "approved" as never; }, "Missing scope rationale");
});

test("prerequisite graph catches missing, duplicate, self and multi-node cycles and excessive chains", () => {
  invalid(d => { d[0].prerequisites = ["missing"]; }, "Invalid prerequisite");
  invalid(d => { d[0].prerequisites = [d[1].id, d[1].id]; }, "Invalid prerequisite");
  invalid(d => { d[0].prerequisites = [d[0].id]; }, "Prerequisite cycle");
  invalid(d => { d[0].prerequisites = [d[1].id]; d[1].prerequisites = [d[0].id]; }, "Prerequisite cycle");
  invalid(d => { d[0].prerequisites = d.slice(1, 6).map(s => s.id); }, "Invalid prerequisite");
  const khanate = HISTORY_SKILL_DEFINITIONS.find(s => s.id === "khanate_foundation")!;
  assert.deepEqual(khanate.prerequisites, ["ak_orda", "moghulistan", "abulkhair_khanate", "kazakh_ethnogenesis"]);
  assert.equal(buildHistoryCoverage().prerequisites.edges, 221);
});

test("repeated historical contexts require explicit reciprocal distinctions", () => {
  invalid(d => { d[0].conceptKey = d[1].conceptKey; }, "Unexplained duplicate concept");
  invalid(d => { d.find(s => s.id === "saka_tribes")!.differentiation = ""; }, "Unexplained duplicate concept");
  invalid(d => { d[0].relatedConcepts = ["missing"]; }, "Invalid concept relation");
  const r = buildHistoryCoverage();
  assert.ok(r.conceptGroups.some(g => g.key === "saka_context"));
  assert.ok(r.conceptGroups.some(g => g.key === "baitursynov"));
  assert.ok(r.conceptGroups.some(g => g.key === "famine_comparison"));
  for (const s of r.skills.filter(s => s.relatedConcepts.length)) {
    assert.ok(s.differentiation.includes("This focus:"));
    assert.ok(s.relatedConcepts.every(id => r.skills.find(p => p.id === id)?.relatedConcepts.includes(s.id)));
  }
});

test("visual and era validation rejects inappropriate categories and ambiguous culture routing", () => {
  invalid(d => { d[0].visualRequirements = []; }, "Invalid visual requirements");
  invalid(d => { d[0].visualRequirements = ["real_medieval_photo" as never]; }, "Invalid visual requirements");
  invalid(d => { d[0].visualRequirements.push(d[0].visualRequirements[0]); }, "Invalid visual requirements");
  invalid(d => { d[0].batch = "G"; }, "Invalid era/topic alignment");
  invalid(d => { d.find(s => s.id === "contemporary_cultural_continuity")!.batch = "F"; }, "Invalid culture era");
  assert.ok(HISTORY_SKILL_DEFINITIONS.filter(s => ["A", "B", "C"].includes(s.batch)).every(s => !s.visualRequirements.includes("historical_photo")));
});

test("KK budgets derive from realistic 8–10-slot profiles and visual slots, not a target total", () => {
  assert.deepEqual(Object.values(HISTORY_PACK_PROFILES).map(p => p.slots.length), [9, 8, 8, 10]);
  invalid(d => { d[0].packProfile = "filler" as never; }, "Invalid KK unit budget");
  const r = buildHistoryCoverage();
  assert.equal(r.plannedUnitsKK, HISTORY_SKILL_DEFINITIONS.reduce((n, d) => n + historyPackSlots(d).length, 0));
  assert.equal(r.plannedUnitsKK, 2573);
  assert.equal(r.estimatedVisualUnits, 1118);
  assert.equal(r.visualHeavySkills, 283);
  assert.equal(r.topicCoverage.reduce((n, t) => n + t.skillCount, 0), r.granularSkills);
  assert.equal(r.batches.reduce((n, b) => n + b.plannedUnitsKK, 0), r.plannedUnitsKK);
  assert.equal(r.batches.reduce((n, b) => n + b.skillCount, 0), r.granularSkills);
  assert.equal(new Set(r.batches.flatMap(b => b.skills)).size, r.granularSkills);
  for (const d of HISTORY_SKILL_DEFINITIONS) {
    const slots = historyPackSlots(d);
    assert.equal(slots.filter(s => s.stage === "LEARN").length, 2);
    assert.equal(slots.filter(s => s.stage === "APPLY").length, 2);
    assert.equal(slots.filter(s => s.stage === "MAP/VISUAL").length, 1);
  }
  assert.equal(r.plannedUnitsRU, null);
});

test("new review catalog does not activate unreviewed skills or reinterpret existing evidence", () => {
  const fresh = HISTORY_COURSE_SKILLS.find(s => s.skillId === historySkillId("early_18_political_context"))!;
  assert.equal(internalSkill(fresh.skillId), undefined);
  assert.throws(() => validateGenerationRequest({ subjectId: "history", specId: "history@2026", officialSectionId: "history@2026/section/01", officialTopicId: "history@2026/topic/01", skillId: fresh.skillId, learningAction: "timeline", proofType: "understand", difficulty: "easy", questionFormat: "single_choice", language: "kk" }, "2026-10-09"), /Unknown or unreviewed/);
  const live = internalSkill(historySkillId("khanate_foundation"))!;
  assert.equal(live.mappingReview, "reviewed");
  assert.equal(HISTORY_COURSE_SKILLS.find(s => s.skillId === live.skillId)!.mappingReview, "needs_review");
  assert.equal(INTERNAL_SKILLS.filter(s => s.subjectId === "history").length, 195);
});

test("legacy, question mappings, Khanate units/assets and media retain pinned original identities and digests", () => {
  const i = buildHistoryCoverage().inventory;
  assert.equal(i.liveLegacySkills, 31);
  assert.equal(i.canonicalQuestions, 909);
  assert.equal(i.reviewedLegacyQuestionMappings, 364);
  assert.equal(i.questionMappingReviewQueue, 545);
  assert.equal(i.canonicalMetadataSha256, "18ef764a3bf4b6c4c73cf737df1d2596764cf0428f2b7bdcf11c35a5f1448eed");
  assert.equal(i.questionMappingsSha256, "95e405b32fdfbd9d2bce80aa29bebfb756f37fd64c98d7921b0bf3d9ac168d3e");
  assert.equal(i.questionReviewQueueSha256, "26c02fed85482697829a286c7b9edb2d7044e7883fe95dd1c0b0281634a7f714");
  assert.equal(digest(i.legacyCandidates.map(x => ({ skill: x.originalSkill, digest: x.originalRecordSha256 }))), "9b496dced5254d93de928b06aae146bd6af1480b1b476efd21ed1517700bb44b");
  assert.equal(digest(i.unitCandidates), "ad8619123b603f9cc7e8cd94c234d193c26e4f308f681e5b28230f8dca37499e");
  assert.equal(digest(i.assetCandidates), "cb742525af1d97a885f4f1d5b41d40c6f7b805ec683fe55e5f1d21c1a6d83881");
  assert.equal(digest(i.preservedMediaDigests), "e4ef101b196b21e50cc8df28574ea19732676059a320828d5ae43075e167485e");
  assert.equal(i.existingAuthoredPilotUnits, 12);
  assert.equal(i.productionEligibleExistingAssets, 4);
  assert.equal(i.existingAssetsAwaitingEditorialApproval, 3);
  assert.equal(i.existingAssetFiles, 12);
});

test("planned slots and reuse candidates cannot be reported as completed or newly published content", () => {
  const r = buildHistoryCoverage();
  assert.equal(r.inventory.newUnitsGenerated, 0);
  assert.equal(r.inventory.newUnitsApproved, 0);
  assert.equal(r.inventory.newUnitsPublished, 0);
  assert.equal(r.inventory.completeGranularSkillPacks, 0);
  assert.equal(r.inventory.newAssetsDownloaded, 0);
  assert.ok(r.skills.every(s => s.currentContentCoverage.completedPack === false && s.currentContentCoverage.newAssignedUnits === 0));
  assert.equal(r.inventory.existingRepositoryPublishedUnitRecords, 12);
  assert.ok(r.inventory.productionFirestore.startsWith("not_queried"));
  assert.equal(r.inventory.legacyCandidates.filter(s => s.proposedSameId).length, 7);
  assert.ok(r.scopePending.some(s => s.review === "current_period_review_required"));
  assert.ok(r.scopePending.some(s => s.skillId === historySkillId("camp_system_comparison")));
});

test("immutable PR37 planning snapshot retains its complete bilingual taxonomy", () => {
  const snapshot=JSON.parse(readFileSync("docs/history-course/coverage.json","utf8"));
  const current=buildHistoryCoverage();
  for (const key of ["granularSkills","plannedUnitsKK","estimatedVisualUnits","visualHeavySkills","topicCoverage","batches","prerequisites","conceptGroups"] as const) assert.deepEqual(snapshot[key],current[key],key);
  const markdown = readFileSync("docs/history-course/skill-map.md","utf8");
  for (const d of HISTORY_SKILL_DEFINITIONS) {
    assert.ok(markdown.includes(d.name.kk));
    assert.ok(markdown.includes(d.name.ru));
    assert.ok(markdown.includes(d.scopeAnchor));
  }
  const readme = readFileSync("docs/history-course/README.md", "utf8");
  for (const count of ["291", "2,573", "283", "1,118"]) assert.ok(readme.includes(count));
});
