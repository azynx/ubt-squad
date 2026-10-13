import { writeFileSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { specification } from "../src/curriculum/catalog";
import {
  MATH_SKILL_DEFINITIONS,
  MATH_COURSE_SKILLS,
  MATH_PACK_SLOTS,
  MATH_BATCHES,
  MATH_PILOT_REUSE_CANDIDATES,
  mathSkillId,
  validateMathCourse,
} from "../src/curriculum/mathCourse";
import { SEED_LEARNING_UNITS } from "../src/features/subjectHub/seedContent";
import pilot from "../server/contentFactory/data/pilot-drafts.json";
import batchA from "../server/contentFactory/data/math-batch-a-drafts.json";
import batchB from "../server/contentFactory/data/math-batch-b-drafts.json";
import batchC from "../server/contentFactory/data/math-batch-c-drafts.json";
import { BATCH_CATALOG } from "../server/contentFactory/batchCatalog.generated";
import { MATH_GEOMETRY_SCOPE } from "../src/curriculum/mathGeometryScope";
const production = BATCH_CATALOG.filter(b=>b.manifest.subjectId==="math").flatMap(b=>b.seeds);
import preflight from "../docs/content-factory/pilot-release-preflight.json";
import { contentDigest } from "../server/contentFactory/validation";
import type { FactoryUnit } from "../server/contentFactory/types";

const errors = validateMathCourse();
if (errors.length) throw new Error(errors.join("\n"));
const spec = specification("math@2026")!;
const units = (pilot as unknown as FactoryUnit[]).filter(
  (u) => u.subjectId === "math",
);
const produced = production as unknown as FactoryUnit[];
const allMathUnits = [...units, ...produced];
const stagedSkillIds = new Set(produced.map((u) => u.skillId));
const seeds = SEED_LEARNING_UNITS.filter((u) => u.subjectId === "math");
const inventory = units.map((u) => ({
  unitId: u.id,
  version: u.version,
  revision: u.revision,
  skillId: u.skillId,
  language: u.language,
  action: u.learningAction,
  status: u.status,
  contentDigest: contentDigest(u),
  wholeRecordSha256: createHash("sha256")
    .update(JSON.stringify(u))
    .digest("hex"),
  candidateSkillId: mathSkillId(MATH_PILOT_REUSE_CANDIDATES[u.id]),
  reuseState:
    "candidate_only; editorial_slot_mapping_required; original_identity_preserved",
}));
if (
  inventory.length !== 20 ||
  inventory.some((u) => !MATH_PILOT_REUSE_CANDIDATES[u.unitId])
)
  throw new Error("Unexpected math pilot inventory");
const skills = MATH_COURSE_SKILLS.map((s, i) => ({
  ...s,
  track: MATH_SKILL_DEFINITIONS[i].track,
  scopeReview: MATH_SKILL_DEFINITIONS[i].scopeReview,
  officialTopic: spec.sections
    .flatMap((s) => s.topics)
    .find((t) => t.id === s.officialTopicIds[0])!,
  recipe: MATH_PACK_SLOTS,
  plannedUnitCount: MATH_PACK_SLOTS.length,
  visualRequirements: MATH_SKILL_DEFINITIONS[i].visualRequirements,
  currentContentCoverage: {
    // Candidates do not count as a complete/reparented pack.
    directlyAssignedUnits: allMathUnits
      .filter((u) => u.skillId === s.skillId)
      .map((u) => u.id),
    seedUnits: seeds.filter((u) => u.skillId === s.skillId).map((u) => u.id),
    reuseCandidates: inventory
      .filter((u) => u.candidateSkillId === s.skillId)
      .map((u) => u.unitId),
    packReady: false,
    generatedPackComplete:
      produced.filter((u) => u.skillId === s.skillId).length ===
      MATH_PACK_SLOTS.length,
  },
}));
const batches = MATH_BATCHES.map((b) => {
  const relevant = skills.filter((s) =>
    (b.topicCodes as readonly string[]).includes(s.officialTopic.officialCode),
  );
  return {
    ...b,
    skills: relevant.map((s) => s.skillId),
    skillCount: relevant.length,
    plannedUnitsKK: relevant.length * MATH_PACK_SLOTS.length,
    state: ["A", "B", "C", "D", "E"].includes(b.id)
      ? "ready_for_founder_approval"
      : "plan_only",
    maxSkillsPerProductionRun: 2,
    maxUnitsPerProductionRun: 20,
    stopAfterEachReviewPacket: false,
    stopForBatchEditorialPublication: true,
  };
});
const scopePending = skills
  .filter((s) => s.scopeReview === "textbook_alignment_required" && !MATH_GEOMETRY_SCOPE[s.skillId.split("/").at(-1)!]?.textbookResolution)
  .map((s) => s.skillId);
const report = {
  schemaVersion: 1,
  baseMainCommit: "9c92130718a179aaf6d4823f4883176ee1423045",
  specId: spec.id,
  sourceUrl: spec.sourceUrl,
  sourceSha256: spec.sourceSha256,
  stage: "batches_abcde_content_production; private_needs_review",
  officialSections: spec.sections.length,
  officialTopics: spec.sections.flatMap((s) => s.topics).length,
  granularSkills: skills.length,
  geometrySkills: skills.filter((s) =>
    ["planimetry", "stereometry", "vectors_3d"].includes(s.track),
  ).length,
  plannedUnitsKK: skills.length * MATH_PACK_SLOTS.length,
  plannedUnitsRU: null,
  scopePending,
  difficultyPolicy:
    "Pedagogical pack mix; official 50/30/20 applies to exam assembly, not every teaching pack.",
  inventory: {
    productionFirestore: "not_queried; publication status unknown",
    factoryRepositoryMathUnits: allMathUnits.length,
    factoryRepositoryStatuses: Object.fromEntries(
      ["draft", "needs_review", "approved", "published", "archived"].map(
        (s) => [s, allMathUnits.filter((u) => u.status === s).length],
      ),
    ),
    pilotEditorialDecision: preflight.founderEditorialDecision,
    pilotStoredPublicationOperationsInManifest:
      preflight.storedPublicationOperationsPerformed,
    mathSeedUnits: seeds.map((u) => ({
      id: u.id,
      language: u.language,
      status: u.status,
      skillId: u.skillId,
    })),
    newUnitsGenerated: produced.length,
    newUnitsValidated: produced.filter(
      (u) => !u.validationResults.errors.length,
    ).length,
    newUnitsReviewed: 0,
    newUnitsApproved: 0,
    newUnitsPublished: 0,
    granularPacksReady: 0,
    generatedPacksAwaitingReview: stagedSkillIds.size,
    missingGranularPacks: skills.map((s) => s.skillId),
    skillsAwaitingGeneration: skills
      .filter((s) => !stagedSkillIds.has(s.skillId))
      .map((s) => s.skillId),
    geometryLearningUnits: produced.filter(
      (u) => u.payload.visual?.kind === "geometry",
    ).length,
    visualLearningUnits: produced.filter((u) => u.payload.visual).length,
    geometryVisuals: "Real A-E Math Visual Engine configurations; D/E per-unit geometric checks and explicit textbook scope resolutions are pinned in batches-de-scope-review.json.",
    pilotUnits: inventory,
  },
  batches,
  skills,
};
const output = "docs/math-course";
mkdirSync(output, { recursive: true });
writeFileSync(
  output + "/coverage.json",
  JSON.stringify(report, null, 2) + "\n",
);
const lines = [
  "# Mathematics granular skill map — production coverage",
  "",
  "Base main: `" + report.baseMainCommit + "`. Specification: `math@2026`.",
  "",
  `**${skills.length} skills, ${report.plannedUnitsKK} planned KK units. Batches A�C: ${produced.length} generated units, ${stagedSkillIds.size} staged packs, 0 new approvals/publications.**`,
  "",
  "Official IDs and KK wording below are read from the unchanged pinned specification. KK/RU skill names, prerequisites, pack recipes and proposed scopes are SQUAD pedagogy. Batches A–C use the merged topic/skill mapping authorized for production; D/E retain their review gates. Content approval is separate and all new units remain needs_review. Prerequisites guide teaching, never unlock gates.",
  "",
  "## Pack budget",
  "",
  "10 units per skill: LEARN 2 (concept/worked example), APPLY 3 (solve/error diagnosis/variation), TRANSFER 2 (new context/model choice), RECALL 2 (varied unaided retrieval), CHALLENGE 1 (multi-step exam-style task). This is a quality budget, not a filler quota. See coverage.json for exact recipe/proof/difficulty slots. Delayed recall and mastery remain exclusively Twin decisions.",
  "",
  "KK first. RU names are provided; RU course-unit production is not included in the KK total. Official exam difficulty proportions do not prescribe the teaching-pack mix.",
  "",
  "## Review-sensitive scope",
  "",
  "The official analysis topic is broad; it does not explicitly enumerate derivatives, integrals or optimization. Topic-13 choices, infinite geometric sums and cross-sections retain their proposed textbook-alignment metadata. The user authorized production using the merged internal taxonomy for A–C. These are SQUAD teaching scopes, not additional official NTC topics or claims of externally verified textbook alignment.",
  "",
  ...scopePending.map((id) => "- `" + id + "`"),
  "",
  "## Existing pilot and coverage",
  "",
  "20 Mathematics revision-2 pilot units have a prior founder editorial APPROVE decision in the pinned preflight manifest, while the repository Factory records remain needs_review. This report does not infer production Firestore publication. IDs, versions, skillIds and content digests are preserved. Proposed reuse references below are not remappings, duplicated content, or credited complete granular packs. An editor must confirm each fit; changing an approved payload requires a new reviewed revision.",
  "",
  `${stagedSkillIds.size} granular skills have 10 private directly assigned units each; ${skills.length - stagedSkillIds.size} have no generated pack. There are 0 published complete granular packs. 20 pilot reuse candidates and existing Hub seed slices stay accessible under their original foundation skill IDs. No foundation or legacy ID is removed.`,
  "",
  "## Batches",
  "",
  "| Batch | Official topics | Skills | Planned KK units |",
  "| --- | --- | ---: | ---: |",
  ...batches.map(
    (b) =>
      `| ${b.id} | ${b.topicCodes.join(", ")} | ${b.skillCount} | ${b.plannedUnitsKK} |`,
  ),
  "",
  "Inside a batch: at most 2 skills / 20 units per production run, deterministic validation, private needs_review review packet, then continue to the next run; stop once the batch is ready for founder editorial publication review. Never batch approve/publish automatically. Existing immutable pilot packs are reused through their original IDs until an explicit reviewed reassignment/version strategy is chosen.",
  "",
];
for (const section of spec.sections) {
  lines.push("## " + section.officialCode + " " + section.officialName, "");
  for (const topic of section.topics) {
    lines.push(
      "### " + topic.officialCode + " — " + topic.officialName,
      "",
      "Official topic: `" + topic.id + "`",
      "",
      "| skillId | KK / RU name | Prerequisites (math@2026/skill/ prefix) | Recipe / count | Visual requirement | Current coverage |",
      "| --- | --- | --- | --- | --- | --- |",
    );
    for (const s of skills.filter((s) => s.officialTopic.id === topic.id)) {
      const current = s.currentContentCoverage.reuseCandidates;
      lines.push(
        `| ${s.skillId} | ${s.name.kk}<br>${s.name.ru} | ${s.prerequisiteSkillIds.map((id) => id.split("/").at(-1)).join(", ") || "—"} | mathematics / 10 | ${s.visualRequirements.join(", ") || "No required diagram"} | ${s.currentContentCoverage.directlyAssignedUnits.length} private assigned; ${current.length ? "reuse candidates: " + current.join(", ") : "no candidates"} |`,
      );
    }
    lines.push("");
  }
}
lines.push(
  "## Validation and source",
  "",
  "Run `npm run report:math-course` to regenerate this map and coverage.json deterministically. `npm run test:math-course` verifies scope, graph, recipe alignment, immutable pilot identities/digests and fail-closed diagram models. The report makes no completion or mastery claim.",
  "",
  "[Pinned official NTC specification](" +
    spec.sourceUrl +
    "); SHA-256 `" +
    spec.sourceSha256 +
    "`. The official files are byte-for-byte unchanged.",
  "",
);
writeFileSync(output + "/skill-map.md", lines.join("\n"));
console.log(
  JSON.stringify({
    officialTopics: report.officialTopics,
    granularSkills: report.granularSkills,
    geometrySkills: report.geometrySkills,
    plannedUnitsKK: report.plannedUnitsKK,
    batches: batches.map(({ id, skillCount, plannedUnitsKK }) => ({
      id,
      skillCount,
      plannedUnitsKK,
    })),
    newUnitsGenerated: produced.length,
  }),
);
