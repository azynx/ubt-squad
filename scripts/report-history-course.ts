import { createHash } from "node:crypto";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { specification } from "../src/curriculum/catalog";
import { INTERNAL_SKILLS } from "../src/curriculum/skills";
import { CANONICAL_QUESTION_METADATA, QUESTION_CURRICULUM } from "../src/curriculum/questionMappings";
import { HISTORY_SKILL_DEFINITIONS, HISTORY_COURSE_SKILLS, HISTORY_BATCHES, HISTORY_PRODUCTION_ORDER, HISTORY_PACK_PROFILES, historySkillId, historyPackSlots, isHistoryVisualHeavy, validateHistoryCourse } from "../src/curriculum/historyCourse";
import { HISTORY_PILOT_UNITS } from "../src/features/subjectHub/historyPilot";
import { SEED_LEARNING_UNITS } from "../src/features/subjectHub/seedContent";
import { historyManifests } from "../src/features/historySources/registry";
import { manifestAssets, canRenderHistoryAsset } from "../src/features/historySources/policy";
import factory from "../server/contentFactory/data/pilot-drafts.json";

const sha = (value: string | Buffer) => createHash("sha256").update(value).digest("hex");
const recordDigest = (value: unknown) => sha(JSON.stringify(value));
export const HISTORY_BASE_MAIN = "cfcbba1ad70fd97060ffd0c7603a636701411ae6";
const auditedFiles = [
  "src/curriculum/specifications/2026/history.json", "src/curriculum/skills.ts", "src/curriculum/questionMappings.ts",
  "src/features/subjectHub/historyPilot.ts", "src/features/subjectHub/seedContent.ts", "src/features/subjectHub/SubjectHubMain.tsx",
  "src/features/historySources/historyAssets/khanate_foundation.json", "src/features/historySources/policy.ts",
  "server/contentFactory/data/pilot-drafts.json", "src/curriculum/generation.ts",
];

export function buildHistoryCoverage() {
  const errors = validateHistoryCourse();
  if (errors.length) throw new Error(errors.join("\n"));
  const spec = specification("history@2026")!;
  const topics = spec.sections.flatMap(s => s.topics);
  const proposals = HISTORY_SKILL_DEFINITIONS;
  const legacy = INTERNAL_SKILLS.filter(s => s.subjectId === "history" && s.legacyTopicId);
  const questions = CANONICAL_QUESTION_METADATA.filter(q => q.subjectId === "history");
  const mappings = QUESTION_CURRICULUM.mappings.filter(q => q.subjectId === "history");
  const queue = QUESTION_CURRICULUM.reviewQueue.filter(q => q.subjectId === "history");
  const assets = historyManifests.flatMap(manifestAssets);
  const units = HISTORY_PILOT_UNITS;
  const skills = proposals.map((d, i) => ({
    ...HISTORY_COURSE_SKILLS[i], ...d, primaryOfficialTopicId: topics.find(t => t.officialCode === d.topic)!.id,
    plannedLanguage: "kk", plannedUnitCount: historyPackSlots(d).length,
    estimatedVisualUnits: historyPackSlots(d).filter(s => s.requiresVisual).length,
    packProfileReference: "packProfiles/" + d.packProfile, visualHeavy: isHistoryVisualHeavy(d),
    currentContentCoverage: {
      newAssignedUnits: 0, completedPack: false,
      legacySameId: legacy.find(s => s.skillId === historySkillId(d.id))?.skillId ?? null,
      legacyTopicCandidates: legacy.filter(s => s.officialTopicIds.includes(topics.find(t => t.officialCode === d.topic)!.id)).map(s => s.skillId),
      pilotUnitCandidates: d.id === "khanate_foundation" ? units.map(u => u.id) : [],
      pilotAssetCandidates: ["khanate_foundation", "kerei_janibek", "early_khanate_territory_population"].includes(d.id) ? assets.map(a => a.id) : [],
      candidatePolicy: "Compatibility shortlist only: editor must inspect each question/unit/asset and slot. No remapping, ownership change, evidence transfer or pack credit.",
    },
  }));
  const budget = (items: typeof skills) => ({
    skillCount: items.length, plannedUnitsKK: items.reduce((n, s) => n + s.plannedUnitCount, 0),
    estimatedVisualUnits: items.reduce((n, s) => n + s.estimatedVisualUnits, 0),
    visualHeavySkills: items.filter(s => s.visualHeavy).length,
    visualRequirements: Object.fromEntries([...new Set(items.flatMap(s => s.visualRequirements))].sort().map(v => [v, items.filter(s => s.visualRequirements.includes(v)).length])),
  });
  const batches = HISTORY_BATCHES.map(b => ({ ...b, ...budget(skills.filter(s => s.batch === b.id)),
    skills: skills.filter(s => s.batch === b.id).map(s => s.skillId), state: "planning_only",
    maxSkillsPerProductionRun: 2, maxUnitsPerProductionRun: 20, stopForEditorialReviewAfterRun: true,
  }));
  const topicCoverage = topics.map(t => ({ ...t, ...budget(skills.filter(s => s.topic === t.officialCode)),
    skillIds: skills.filter(s => s.topic === t.officialCode).map(s => s.skillId),
    scopeAnchors: skills.filter(s => s.topic === t.officialCode).map(s => ({ skillId: s.skillId, anchor: s.scopeAnchor, scopeReview: s.scopeReview })),
    reviewState: "All official containers covered structurally; anchors demonstrate traceability, not automatic semantic/source approval",
  }));
  const legacyCandidates = legacy.map(s => ({
    originalSkill: s, originalRecordSha256: recordDigest(s),
    proposedSameId: skills.some(p => p.skillId === s.skillId) ? s.skillId : null,
    topicCompatibilityCandidates: skills.filter(p => s.officialTopicIds.includes(p.primaryOfficialTopicId)).map(p => p.skillId),
    originalQuestionIds: questions.filter(q => q.topicId === s.legacyTopicId).map(q => q.id),
    originalMappedQuestionIds: mappings.filter(m => m.internalSkillIds.includes(s.skillId)).map(m => m.questionId),
    state: "candidate_only; inspect each item; broad legacy mapping does not prove granular alignment",
  }));
  const mediaFiles = [...new Set(assets.flatMap(a => [a.localFilename, ...(a.renditions ?? []).map(r => r.filename)]).filter((f): f is string => !!f))];
  return {
    schemaVersion: 1, baseMainCommit: HISTORY_BASE_MAIN, specId: spec.id, sourceUrl: spec.sourceUrl, sourceSha256: spec.sourceSha256,
    stage: "complete_proposed_taxonomy; no_course_generation_or_publication",
    officialSections: spec.sections.length, officialTopics: topics.length, granularSkills: skills.length,
    ...budget(skills), plannedUnitsRU: null,
    visualUnitDefinition: "Sum of planned slots explicitly requiring a visual. Includes explanation, MAP/VISUAL, source transfer and causal/comparative representations; not distinct asset count or completed units.",
    visualHeavyDefinition: "At least one requirement beyond timeline/comparison/cause_effect: a sourced image/object/map, spatial or substantive cultural diagram.",
    prerequisites: { edges: skills.reduce((n, s) => n + s.prerequisites.length, 0), validation: "PASS", missing: 0, duplicates: 0, cycles: 0, accessGates: false },
    conceptGroups: [...new Set(skills.filter(s => s.relatedConcepts.length).map(s => s.conceptKey))].map(key => ({ key, skills: skills.filter(s => s.conceptKey === key).map(s => ({ skillId: s.skillId, differentiation: s.differentiation })) })),
    scopePending: skills.filter(s => s.scopeReview !== "topic_alignment_proposed").map(s => ({ skillId: s.skillId, review: s.scopeReview, reason: s.scopeNote, chronology: s.chronology })),
    allMappingsAwaitEditorialReview: true,
    inventory: {
      productionFirestore: "not_queried; no production completion/publication claim",
      liveLegacySkills: legacy.length,
      liveFoundationSkills: INTERNAL_SKILLS.filter(s => s.subjectId === "history" && !s.legacyTopicId).length,
      canonicalQuestions: questions.length,
      canonicalQuestionStatuses: Object.fromEntries(["published", "draft", "needs_review", "archived"].map(status => [status, questions.filter(q => q.status === status).length])),
      reviewedLegacyQuestionMappings: mappings.length, questionMappingReviewQueue: queue.length,
      canonicalMetadataSha256: recordDigest(questions), questionMappingsSha256: recordDigest(mappings), questionReviewQueueSha256: recordDigest(queue),
      questionIds: questions.map(q => q.id),
      seedHistoryUnits: SEED_LEARNING_UNITS.filter(u => u.subjectId === "history").length,
      factoryRepositoryHistoryUnits: factory.filter(u => u.subjectId === "history").length,
      existingAuthoredPilotUnits: units.length, existingAuthoredPilotUnitsKK: units.filter(u => u.language === "kk").length,
      existingAuthoredPilotUnitsRU: units.filter(u => u.language === "ru").length,
      existingRepositoryPublishedUnitRecords: units.filter(u => u.status === "published").length,
      existingReusableAssetCandidates: assets.length, productionEligibleExistingAssets: assets.filter(canRenderHistoryAsset).length,
      existingAssetFiles: mediaFiles.length, existingAssetsAwaitingEditorialApproval: assets.filter(a => !canRenderHistoryAsset(a)).length,
      newUnitsGenerated: 0, newUnitsApproved: 0, newUnitsPublished: 0, newAssetsDownloaded: 0,
      completeGranularSkillPacks: 0,
      unitCandidates: units.map(u => ({ unitId: u.id, originalSkillId: u.skillId, language: u.language, action: u.action, version: u.version, status: u.status, wholeRecordSha256: recordDigest(u), candidateSkillId: historySkillId("khanate_foundation"), state: "reuse_candidate_only; LEARN views are not learner evidence or a complete pack" })),
      assetCandidates: assets.map(a => ({ assetId: a.id, assetType: a.assetType, depictionKind: a.depictionKind, sourcePage: a.sourcePage, creator: a.creator, license: a.license, licenseUrl: a.licenseUrl, reviewStatus: a.reviewStatus, productionEligible: canRenderHistoryAsset(a), wholeRecordSha256: recordDigest(a), localFilename: a.localFilename, candidateSkillIds: ["khanate_foundation", "kerei_janibek", "early_khanate_territory_population"].map(historySkillId), state: "topic-compatible shortlist; choose only relevant objects/locations, preserve original provenance" })),
      legacyCandidates,
      textDigestPolicy: "UTF-8 text with CRLF normalized to LF, matching current-main Git blobs; binary media digests use exact bytes",
      preservedFileDigests: Object.fromEntries(auditedFiles.map(file => [file, sha(readFileSync(file, "utf8").replace(/\r\n/g, "\n"))])),
      preservedMediaDigests: Object.fromEntries(mediaFiles.map(file => [file, sha(readFileSync("public" + file))])),
    },
    packProfiles: HISTORY_PACK_PROFILES, productionOrder: HISTORY_PRODUCTION_ORDER,
    topicCoverage, batches, skills,
  };
}

export function renderHistoryMap(report: ReturnType<typeof buildHistoryCoverage>) {
  const lines = ["# Kazakhstan History — complete proposed granular skill map v1", "",
    `Base main: \`${report.baseMainCommit}\`. **${report.officialTopics} official topics → ${report.granularSkills} proposed skills → ${report.plannedUnitsKK} planned KK units.**`, "",
    "Official containers below retain exact IDs, section order, KK wording and provenance from the pinned specification. Granular names, scopes, prerequisites, batches and recipes are internal proposals. They are not new official NTC subtopics, completed lessons or learner evidence. RU names are translations of proposed skill names; unit budget is KK only.", "",
    "## Budgets and batches", "",
    "source_object / source_method: 8 slots; cause_event: 9; comparative: 10. All include two LEARN, two APPLY, one MAP/VISUAL, TRANSFER, RECALL and CHALLENGE. Event packs add CAUSE-EFFECT; comparative packs add a second TRANSFER. Slots specify existing recipe actions/proofs in coverage.json. They require responses; visual viewing grants no mastery.", "",
    `Visual-heavy skills: **${report.visualHeavySkills}**. Estimated visual-bearing units: **${report.estimatedVisualUnits}**. These count planned representations, not files or finished material.`, "",
    "| Batch | Scope | Official codes | Skills | KK units | Visual units |", "| --- | --- | --- | ---: | ---: | ---: |",
    ...report.batches.map(b => `| ${b.id} | ${b.name} | ${b.topicCodes.join(", ")} | ${b.skillCount} | ${b.plannedUnitsKK} | ${b.estimatedVisualUnits} |`), "",
    "Culture topics 48–52 are assigned by their actual chronology, rather than the position of the culture section. Topic 52 spans F/G: each skill is counted once. Context methods H are foundational and reinforce later eras; they do not duplicate factual biographies. Suggested order: H → A → B → C → D → E → F → G, with the existing Khanate pilot reviewed as an early calibration packet. Dependencies guide teaching, not access gates.", "",
    "## Per official topic", "", "| Code | Skills | KK units | Visual-heavy |", "| --- | ---: | ---: | ---: |",
    ...report.topicCoverage.map(t => `| ${t.officialCode} | ${t.skillCount} | ${t.plannedUnitsKK} | ${t.visualHeavySkills} |`), "",
    "## Reuse and compatibility", "",
    `${report.inventory.liveLegacySkills} legacy skills and ${report.inventory.liveFoundationSkills} coarse foundation skills remain live. ${report.inventory.reviewedLegacyQuestionMappings} question mappings and ${report.inventory.questionMappingReviewQueue} review entries are preserved; none is assigned to a new granular target automatically. Same-ID candidates retain original live meaning until explicit editorial compatibility review.`, "",
    `${report.inventory.existingAuthoredPilotUnits} existing Khanate LEARN units (${report.inventory.existingAuthoredPilotUnitsKK} KK / ${report.inventory.existingAuthoredPilotUnitsRU} RU), ${report.inventory.existingReusableAssetCandidates} asset candidates, ${report.inventory.productionEligibleExistingAssets} production-eligible assets, ${report.inventory.existingAssetsAwaitingEditorialApproval} awaiting approval. Original IDs, payload digests and media hashes are recorded in coverage.json. These are reuse candidates, not complete new packs. 0 new generated/approved/published units; 0 complete granular packs. Repository published status is distinct from unknown production Firestore state.`, "",
    "## Scope and chronology review", "",
    `All ${report.granularSkills} mappings require editorial acceptance. The following additionally require textbook, period or context-method review. Exact substring anchors establish traceability, not automatic factual completeness. The founder should review each official wording alongside its proposed scopes, especially the wide independence/culture topics. No historical fact, current statistic or asset permission is invented here.`, "",
    ...report.scopePending.map(s => `- \`${s.skillId}\` — ${s.review}: ${s.reason}`), "",
  ];
  for (const section of specification("history@2026")!.sections) {
    lines.push("## " + section.officialCode + " — " + section.officialName, "");
    for (const topic of section.topics) {
      lines.push(`### ${topic.officialCode} — \`${topic.id}\``, "", topic.officialName, "",
        `Provenance: [NTC specification](${topic.provenance.sourceUrl}), page ${topic.provenance.page}; checked ${topic.provenance.checkedOn}; SHA-256 \`${topic.provenance.sourceSha256}\`.`, "",
        "| Skill slug (history@2026/skill/) | KK / RU | Type; era | Prerequisite slugs | Pack / KK count | Visual needs |", "| --- | --- | --- | --- | --- | --- |");
      for (const s of report.skills.filter(s => s.topic === topic.officialCode)) {
        lines.push(`| ${s.id} | ${s.name.kk}<br>${s.name.ru} | ${s.skillType}; ${s.batch} | ${s.prerequisites.join(", ") || "—"} | ${s.packProfile} / ${s.plannedUnitCount} | ${s.visualRequirements.join(", ")} |`);
      }
      lines.push("");
      for (const s of report.skills.filter(s => s.topic === topic.officialCode)) {
        lines.push(`- **${s.id}** — source anchor: «${s.scopeAnchor}». Period: ${s.chronology.kk} / ${s.chronology.ru}. Scope: ${s.scopeNote}${s.differentiation ? " Distinction: " + s.differentiation : ""}`);
      }
      lines.push("");
    }
  }
  lines.push("## Validation", "", `PASS: all 55 containers covered; unique IDs/names; no orphans; ${report.prerequisites.edges} prerequisite edges; zero missing, duplicate or cyclic prerequisites. Explicit concept groups distinguish reused historical contexts. Structural validation does not replace historian/founder review.`, "",
    "Regenerate with `npm run report:history-course`; check with `npm run validate:history-course`. See visual-architecture.md for depiction/provenance policy and README.md for activation boundaries. No production content is created by these commands.", "");
  return lines.join("\n");
}

export function historyReportFiles() {
  const report = buildHistoryCoverage();
  return { "docs/history-course/coverage.json": JSON.stringify(report, null, 2) + "\n", "docs/history-course/skill-map.md": renderHistoryMap(report) };
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const check = process.argv.includes("--check");
  for (const [file, expected] of Object.entries(historyReportFiles())) {
    if (check) {
      if (readFileSync(file, "utf8").replace(/\r\n/g, "\n") !== expected) throw new Error("Stale history report: " + file);
    } else {
      mkdirSync("docs/history-course", { recursive: true });
      writeFileSync(file, expected);
    }
  }
  const r = buildHistoryCoverage();
  console.log(JSON.stringify({ officialTopics: r.officialTopics, skills: r.granularSkills, plannedUnitsKK: r.plannedUnitsKK, visualHeavy: r.visualHeavySkills, estimatedVisualUnits: r.estimatedVisualUnits, prerequisites: r.prerequisites, batches: r.batches.map(({id,skillCount,plannedUnitsKK}) => ({id,skillCount,plannedUnitsKK})), newGenerated: 0, completePacks: 0 }));
}
