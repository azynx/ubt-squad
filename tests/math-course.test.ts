import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  MATH_SKILL_DEFINITIONS,
  MATH_COURSE_SKILLS,
  MATH_PACK_SLOTS,
  MATH_BATCHES,
  MATH_PILOT_REUSE_CANDIDATES,
  validateMathCourse,
  mathSkillId,
} from "../src/curriculum/mathCourse";
import { reviewedGeometryScope } from "../src/curriculum/mathGeometryScope";
import { internalSkill } from "../src/curriculum/skills";
import {
  curriculumDataset,
  validateCurriculum,
} from "../src/curriculum/validation";
import { validateGenerationRequest } from "../src/curriculum/generation";
import { specification } from "../src/curriculum/catalog";
import { learningRecipe } from "../src/curriculum/recipes";
import { skillProofPassport } from "../src/curriculum/proof";
import pilot from "../server/contentFactory/data/pilot-drafts.json";
import preflight from "../docs/content-factory/pilot-release-preflight.json";
import {
  contentDigest,
  hubUnit,
  validateUnit,
} from "../server/contentFactory/validation";
import { draftUnit } from "../server/contentFactory/workflow";
import type {
  FactoryUnit,
  FactoryRequest,
} from "../server/contentFactory/types";
import {
  geometryErrors,
  isGeometryVisual,
  assessmentGeometryErrors,
  circlePoint,
  projectVector,
  projectVectorPair,
  type GeometryDiagram,
} from "../src/features/subjectHub/geometry/model";
import {
  unitErrors,
  gradeSubmission,
} from "../src/features/subjectHub/contentValidation";

const at = "2026-10-09T00:00:00Z";
import { GEOMETRY_FIXTURES } from "./fixtures/math-geometry";

test("all 18 official topics have granular bilingual skills with valid acyclic scope and recipes", () => {
  assert.deepEqual(validateMathCourse(), []);
  assert.deepEqual(validateCurriculum(curriculumDataset(), "2026-10-09"), []);
  assert.equal(
    new Set(MATH_COURSE_SKILLS.map((s) => s.officialTopicIds[0])).size,
    18,
  );
  for (const skill of MATH_COURSE_SKILLS) {
    assert.equal(internalSkill(skill.skillId), skill);
    assert.ok(skill.name.kk && skill.name.ru);
    assert.equal(
      skill.mappingReview,
      Number(skill.officialTopicIds[0].split("/").at(-1)!) <= 13 || reviewedGeometryScope(skill.skillId.split("/").at(-1)!,skill.officialTopicIds[0].split("/").at(-1)!)
        ? "reviewed"
        : "needs_review",
    );
    for (const slot of MATH_PACK_SLOTS)
      assert.ok(
        learningRecipe(skill.learningRecipeId)!
          .steps.find((s) => s.action === slot.recipeAction)
          ?.proofTypes.includes(slot.proofType),
      );
  }
  assert.deepEqual(
    MATH_PACK_SLOTS.reduce(
      (a, s) => ({ ...a, [s.action]: (a[s.action] ?? 0) + 1 }),
      {} as Record<string, number>,
    ),
    { learn: 2, apply: 3, transfer: 2, recall: 2, challenge: 1 },
  );
  assert.equal(
    new Set(MATH_BATCHES.flatMap((b) => [...b.topicCodes])).size,
    18,
  );
});

test("invalid taxonomy rejects orphan IDs, duplicate IDs, prerequisite cycles and geometry under algebra", () => {
  const copy = () => structuredClone(MATH_SKILL_DEFINITIONS);
  let d = copy();
  d[0].topic = "99";
  assert.match(validateMathCourse(d).join(), /Orphan official topic/);
  d = copy();
  d[0].prerequisites = ["missing"];
  assert.match(validateMathCourse(d).join(), /Orphan\/duplicate prerequisite/);
  d = copy();
  d.push(d[0]);
  assert.match(validateMathCourse(d).join(), /Duplicate skill IDs/);
  d = copy();
  d[0].prerequisites = [d[1].id];
  assert.match(validateMathCourse(d).join(), /Prerequisite cycle/);
  d = copy();
  const g = d.find((s) => s.track === "planimetry")!;
  g.topic = "01";
  assert.match(validateMathCourse(d).join(), /Invalid track\/topic alignment/);
  d = copy();
  d.find((s) => s.track === "stereometry")!.visualRequirements = [];
  assert.match(validateMathCourse(d).join(), /Missing geometry visual/);
});

test("unreviewed granular skills cannot generate content or inherit coarse skill proof", () => {
  const skill = MATH_COURSE_SKILLS[0],
    topic = specification("math@2026")!
      .sections.flatMap((s) => s.topics)
      .find((t) => t.id === skill.officialTopicIds[0])!;
  const priorReview=skill.mappingReview;
  skill.mappingReview="needs_review";
  try {
  assert.throws(
    () =>
      validateGenerationRequest(
        {
          subjectId: "math",
          specId: "math@2026",
          officialSectionId: topic.sectionId,
          officialTopicId: topic.id,
          skillId: skill.skillId,
          learningAction: "concept",
          proofType: "understand",
          difficulty: "easy",
          questionFormat: "single_choice",
          language: "kk",
        },
        "2026-10-09",
      ),
    /unreviewed internal skill/,
  );
  } finally { skill.mappingReview=priorReview; }
  assert.equal(
    skillProofPassport(skill, undefined).origin,
    "no_skill_evidence",
  );
  assert.ok(
    Object.values(skillProofPassport(skill, undefined).proofs).every(
      (p) => p.state === "unsupported" && p.eventIds.length === 0,
    ),
  );
});

test("all 20 founder-reviewed math pilot revisions, IDs, skillIds and digests remain exact", () => {
  const math = (pilot as unknown as FactoryUnit[]).filter(
    (u) => u.subjectId === "math",
  );
  assert.equal(math.length, 20);
  for (const u of math) {
    const pin = preflight.units.find((p) => p.id === u.id)!;
    assert.ok(pin);
    assert.equal(u.version, pin.version);
    assert.equal(u.revision, pin.expectedDraftRevision);
    assert.equal(u.skillId, pin.skillId);
    assert.equal(contentDigest(u), pin.contentDigest);
    assert.equal(u.status, "needs_review");
    const candidate = internalSkill(
      mathSkillId(MATH_PILOT_REUSE_CANDIDATES[u.id]),
    )!;
    assert.ok(candidate.officialTopicIds.includes(u.officialTopicId));
  }
  assert.ok(internalSkill("math@2026/skill/topic_18_reasoning"));
});

test("coverage artifact counts repository records separately from production and credits no fake packs", () => {
  const coverage = JSON.parse(
    readFileSync("docs/math-course/coverage.json", "utf8"),
  );
  assert.equal(coverage.granularSkills, MATH_COURSE_SKILLS.length);
  assert.equal(
    coverage.plannedUnitsKK,
    MATH_COURSE_SKILLS.length * MATH_PACK_SLOTS.length,
  );
  assert.equal(coverage.inventory.factoryRepositoryMathUnits, 1470);
  assert.equal(coverage.inventory.factoryRepositoryStatuses.published, 0);
  assert.equal(coverage.inventory.newUnitsGenerated, 1450);
  assert.equal(coverage.inventory.granularPacksReady, 0);
  assert.equal(
    coverage.inventory.missingGranularPacks.length,
    MATH_COURSE_SKILLS.length,
  );
  assert.match(coverage.inventory.productionFirestore, /unknown/);
  for (const s of coverage.skills) {
    assert.equal(
      s.currentContentCoverage.directlyAssignedUnits.length,
      10,
    );
    assert.equal(s.currentContentCoverage.packReady, false);
    if (["planimetry", "stereometry", "vectors_3d"].includes(s.track))
      assert.ok(s.visualRequirements.length);
  }
});

test("six diagram families validate; hostile, degenerate and unbounded models fail closed", () => {
  GEOMETRY_FIXTURES.forEach((d) => assert.deepEqual(geometryErrors(d), []));
  const invalid: unknown[] = [
    null,
    { type: "svg", html: "<script/>" },
    { ...GEOMETRY_FIXTURES[0], onLoad: "javascript:alert(1)" },
    {
      ...GEOMETRY_FIXTURES[0],
      points: [
        [0, 0],
        [1, 1],
        [2, 2],
      ],
    },
    { ...GEOMETRY_FIXTURES[1], degrees: NaN },
    { ...GEOMETRY_FIXTURES[1], degrees: 360 },
    { ...GEOMETRY_FIXTURES[2], radius: 0 },
    { ...GEOMETRY_FIXTURES[2], chord: [30] },
    {
      ...GEOMETRY_FIXTURES[3],
      segments: [{ id: "bad", from: [NaN, 0], to: [1, 0] }],
    },
    {
      ...GEOMETRY_FIXTURES[3],
      points: Array(41).fill({ id: "X", at: [0, 0] }),
    },
    { ...GEOMETRY_FIXTURES[4], to: [0, 0, 0] },
    { ...GEOMETRY_FIXTURES[4], to: [1, 2] },
    { ...GEOMETRY_FIXTURES[5], dimensions: [4, 2, Infinity] },
    { ...GEOMETRY_FIXTURES[5], kind: "external_mesh" },
  ];
  invalid.forEach((d) => assert.ok(geometryErrors(d).length > 0));
  assert.equal(
    isGeometryVisual({
      kind: "geometry",
      diagram: GEOMETRY_FIXTURES[0],
      url: "https://example.com",
    }),
    false,
  );
});

test("circle tangent basis is orthogonal and projection is deterministic", () => {
  for (const angle of [0, 30, 90, 170, 270]) {
    const radius = circlePoint(angle, 2),
      tangent = circlePoint(angle + 90, 1);
    assert.ok(
      Math.abs(radius[0] * tangent[0] + radius[1] * tangent[1]) < 1e-10,
    );
  }
  assert.deepEqual(projectVector([3, 4, 2]), [2, 3.3]);
  const [a, b] = projectVectorPair([0, 0, 0], [0.5, 0.35, 1]);
  assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1]) > 0);
});

test("Factory-to-Hub geometry uses existing types and grading, rejects malformed diagrams", () => {
  const topic = specification("math@2026")!
    .sections.flatMap((s) => s.topics)
    .find((t) => t.officialCode === "14")!;
  const request: FactoryRequest = {
    subjectId: "math",
    specId: "math@2026",
    officialSectionId: topic.sectionId,
    officialTopicId: topic.id,
    skillId: "math@2026/skill/topic_14_reasoning",
    learningAction: "apply",
    recipeAction: "solve",
    proofType: "apply",
    difficulty: "easy",
    questionFormat: "single_choice",
    language: "kk",
    contentType: "single_select",
  };
  // Isolated transport/schema fixture, not an approved course unit.
  const draft = draftUnit(
    request,
    {
      payload: {
        title: "Geometry fixture",
        body: "Read the authored diagram.",
        prompt: "Choose a side label.",
        options: [
          { id: "a", text: "4" },
          { id: "b", text: "3" },
        ],
        correctAnswerIds: ["a"],
        feedback: "Use the authored AB label.",
        visual: { kind: "geometry", diagram: GEOMETRY_FIXTURES[0] },
      },
    },
    "cf_geometry_fixture",
    at,
    "fixture",
    "test",
  );
  assert.deepEqual(validateUnit(draft, [], at).errors, []);
  const student = hubUnit(draft);
  assert.equal(student.status, "needs_review");
  assert.deepEqual(unitErrors(student, "2026-10-09"), []);
  assert.equal(
    gradeSubmission(student, {
      unitId: student.id,
      selected: ["a"],
      responseTimeMs: 1200,
    }),
    true,
  );
  assert.equal(
    gradeSubmission(student, {
      unitId: student.id,
      selected: ["b"],
      responseTimeMs: 1200,
    }),
    false,
  );
  draft.payload.visual = {
    kind: "geometry",
    diagram: { ...GEOMETRY_FIXTURES[1], degrees: Infinity } as GeometryDiagram,
  };
  assert.ok(
    validateUnit(draft, [], at).errors.includes("Invalid teaching visual"),
  );
  assert.ok(
    unitErrors(hubUnit(draft), "2026-10-09").includes(
      "Invalid geometry visual",
    ),
  );
});

test("computed worked-solution visuals and schematic section placeholders are rejected for assessments", () => {
  const base = {
    version: 1 as const,
    title: "Fixture",
    description: "Isolated geometry fixture",
  };
  for (const d of [
    { ...base, type: "vector", a: [3, 4], b: [1, 2], operation: "dot" },
    {
      ...base,
      type: "coordinate_plane",
      xRange: [-5, 5],
      yRange: [-5, 5],
      distance: [
        [0, 0],
        [3, 4],
      ],
    },
    { ...base, type: "solid", kind: "pyramid", section: true },
    { ...base, type: "unit_circle", degrees: 45, tangent: true },
  ] as GeometryDiagram[]) {
    assert.deepEqual(geometryErrors(d), []);
    assert.equal(assessmentGeometryErrors(d).length, 1);
  }
  GEOMETRY_FIXTURES.forEach((d) =>
    assert.deepEqual(assessmentGeometryErrors(d), []),
  );
});
