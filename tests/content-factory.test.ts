import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  pilotDrafts,
  PILOT_SKILLS,
} from "../server/contentFactory/pilotDrafts";
import {
  validateRequest,
  validateUnit,
  numericAnswer,
  traceAnswer,
  hubUnit,
} from "../server/contentFactory/validation";
import {
  draftUnit,
  transition,
  mergeUnits,
} from "../server/contentFactory/workflow";
import { publishedUnits } from "../server/contentFactory/provider";
import {
  generationPrompt,
  parseGenerated,
  planBatch,
} from "../server/contentFactory/generation";
import { coverageReport, skillPack } from "../server/contentFactory/report";
import { subjectHubModel } from "../src/features/subjectHub/model";
import { sessionEvidence } from "../src/features/subjectHub/sessionEvidence";
import { activeSpecification } from "../src/curriculum/catalog";
import type {
  FactoryUnit,
  FactoryRequest,
} from "../server/contentFactory/types";
import queued from "../server/contentFactory/data/pilot-drafts.json";

const at = "2026-10-09T10:00:00.000Z",
  drafts = pilotDrafts(),
  actor = { id: "test-editor", kind: "founder" as const };
const clone = <T>(x: T): T => JSON.parse(JSON.stringify(x));
const request = (u: FactoryUnit): FactoryRequest => {
  const {
    subjectId,
    specId,
    officialSectionId,
    officialTopicId,
    skillId,
    learningAction,
    recipeAction,
    proofType,
    difficulty,
    questionFormat,
    language,
    contentType,
  } = u;
  return {
    subjectId,
    specId,
    officialSectionId,
    officialTopicId,
    skillId,
    learningAction,
    recipeAction,
    proofType,
    difficulty,
    questionFormat,
    language,
    contentType,
  };
};
function command(
  all: FactoryUnit[],
  id: string,
  operation: "approve" | "publish" | "reject" | "edit" | "archive",
  extra: object = {},
) {
  const u = all.find((x) => x.id === id)!;
  return transition(
    all,
    id,
    {
      operation,
      expectedRevision: u.revision,
      note: "Test fixture editorial decision; not a production approval.",
      acknowledgedWarnings: validateUnit(u, all, at).warnings,
      ...extra,
    },
    actor,
    at,
  );
}
function release(all: FactoryUnit[], id: string) {
  all = mergeUnits(all, command(all, id, "approve"));
  return mergeUnits(all, command(all, id, "publish"));
}

test("generation rejects unknown/cross-scope/blocked nodes and extra status/official claims fields", () => {
  const r = request(drafts[2]);
  validateRequest(r, at);
  for (const invalid of [
    { ...r, subjectId: "invented" },
    { ...r, specId: "math@2099" },
    { ...r, officialTopicId: "missing" },
    { ...r, skillId: "cs@2026/skill/loops" },
    { ...r, learningAction: "challenge", proofType: "apply" },
    { ...r, status: "published" },
    { ...r, questionFormat: "invented" },
    { ...r, language: "en" },
  ])
    assert.throws(() => validateRequest(invalid, at));
  const spec = activeSpecification("math", at.slice(0, 10))!,
    topic = spec.sections[0].topics[0],
    previous = topic.sourceReview;
  try {
    topic.sourceReview = "unresolved";
    assert.throws(() => validateRequest(r, at), /unresolved/);
  } finally {
    topic.sourceReview = previous;
  }
});
test("generator output cannot supply publication, IDs or review; accepted drafts always need review", () => {
  const u = drafts[2],
    generated = { payload: u.payload, answerModel: u.answerModel },
    created = draftUnit(
      request(u),
      generated,
      "cf_test_draft",
      at,
      "test-request",
      "test-fixture",
    );
  assert.equal(created.status, "needs_review");
  assert.deepEqual(created.reviewMetadata, []);
  assert.throws(() =>
    parseGenerated(JSON.stringify({ ...generated, status: "published" })),
  );
  assert.throws(() =>
    draftUnit(
      request(u),
      { ...generated, status: "published" } as any,
      "cf_test_draft",
      at,
      "test",
      "test",
    ),
  );
  assert.throws(() => parseGenerated("not json"));
});
test("bounded Math evaluator obeys precedence and rejects code, unbounded and nonfinite expressions", () => {
  assert.equal(numericAnswer("(sqrt(225)-sqrt(81))^2"), 36);
  assert.equal(numericAnswer("2^3^2"), 512);
  assert.equal(numericAnswer("-2^2"), -4);
  assert.equal(numericAnswer("2^-2"), 0.25);
  assert.equal(numericAnswer("(-2)^2"), 4);
  for (const expr of [
    "process.exit()",
    "1/0",
    "sqrt(-1)",
    "Infinity",
    "2**3",
    "(2+3",
    "2;alert(1)",
    "9^999",
    "(".repeat(25) + "1" + ")".repeat(25),
  ])
    assert.throws(() => numericAnswer(expr));
  const wrong = clone(drafts[2]);
  wrong.payload.options!.find((o) => o.id === "correct")!.text = "8";
  assert.ok(
    validateUnit(wrong, drafts, at).errors.includes(
      "Numeric answer inconsistent",
    ),
  );
});
test("CS fixtures verify actual code correspondence; arbitrary code, overflow and invalid indices fail", () => {
  assert.equal(
    traceAnswer({
      kind: "trace",
      initial: 0,
      values: [3, 8, 2],
      operation: "add",
      factor: 2,
    }),
    26,
  );
  const loop = clone(drafts[22]);
  loop.payload.code = 'import os\nos.system("x")';
  assert.ok(
    validateUnit(loop, drafts, at).errors.includes(
      "Code does not match closed trace fixture",
    ),
  );
  const index = clone(drafts[32]);
  (index.answerModel as any).indices = [99];
  assert.ok(
    validateUnit(index, drafts, at).errors.includes("Invalid index fixture"),
  );
  assert.throws(() =>
    traceAnswer({
      kind: "trace",
      initial: 1,
      values: [10000, 10000, 10000, 10000],
      operation: "multiply",
      factor: 10000,
    }),
  );
});
test("validation rejects invalid answer keys, duplicate choices, missing text, unsafe claims/models/visuals", () => {
  for (const mutate of [
    (u: FactoryUnit) => (u.payload.correctAnswerIds = ["unknown"]),
    (u: FactoryUnit) =>
      (u.payload.options![1].text = u.payload.options![0].text),
    (u: FactoryUnit) => (u.payload.body = ""),
    (u: FactoryUnit) => (u.payload.body = "UNT always guarantees 90 percent"),
    (u: FactoryUnit) => (u.answerModel = { kind: "eval", code: "x" } as any),
    (u: FactoryUnit) =>
      (u.payload.visual = { kind: "root_tiles", area: Infinity }),
  ]) {
    const u = clone(drafts[2]);
    mutate(u);
    assert.ok(validateUnit(u, drafts, at).errors.length);
  }
  const reading = clone(drafts[42]);
  reading.answerModel = { kind: "quote", quotation: "not in source" };
  assert.ok(
    validateUnit(reading, drafts, at).errors.includes(
      "Quoted evidence answer inconsistent",
    ),
  );
  const malformed = clone(drafts[2]);
  malformed.payload.options = "bad" as any;
  assert.ok(
    validateUnit(malformed, drafts, at).errors.includes(
      "Malformed content payload",
    ),
  );
});
test("fingerprints ignore option IDs/order but flag numeric near-duplicates; exact duplicates cannot approve", () => {
  const u = clone(drafts[2]);
  u.id = "cf_duplicate_v1";
  u.logicalId = "cf_duplicate";
  u.payload.options!.reverse();
  u.payload.options!.forEach((o) => {
    if (o.id === "correct") {
      o.id = "new-key";
      u.payload.correctAnswerIds = ["new-key"];
    }
  });
  assert.ok(validateUnit(u, drafts, at).duplicateIds.includes(drafts[2].id));
  assert.throws(
    () => command([...drafts, u], u.id, "approve"),
    /Exact duplicates/,
  );
  const near = clone(drafts[2]);
  near.id = "cf_near_v1";
  near.logicalId = "cf_near";
  near.payload.prompt = near.payload.prompt!.replace("49", "64");
  near.payload.feedback = near.payload
    .feedback!.replace("49", "64")
    .replace("7", "8");
  near.payload.evidenceReference = "sqrt(64)";
  near.answerModel = { kind: "numeric", expression: "sqrt(64)" };
  near.payload.options!.forEach(
    (o) => (o.text = o.text.replace(/\d+/g, (n) => String(Number(n) + 1))),
  );
  assert.ok(
    validateUnit(near, drafts, at).nearDuplicateIds.includes(drafts[2].id),
  );
});
test("review is deliberate; warnings, failed validation, missing notes and stale revision block", () => {
  const u = drafts[2];
  assert.throws(
    () =>
      transition(
        [u],
        u.id,
        {
          operation: "approve",
          expectedRevision: u.revision,
          note: "Agent technical verification cannot approve",
          acknowledgedWarnings: u.validationResults.warnings,
        },
        { id: "codex", kind: "agent_editor" },
        at,
      ),
    /founder/,
  );
  assert.throws(() => command([u], u.id, "publish"), /transition/);
  assert.throws(
    () =>
      transition(
        [u],
        u.id,
        {
          operation: "approve",
          expectedRevision: u.revision,
          note: "Educational review complete",
          acknowledgedWarnings: [],
        },
        actor,
        at,
      ),
    /warning/,
  );
  assert.throws(
    () =>
      transition(
        [u],
        u.id,
        {
          operation: "approve",
          expectedRevision: u.revision,
          note: "ok",
          acknowledgedWarnings: [],
        },
        actor,
        at,
      ),
    /note/,
  );
  const approved = mergeUnits([u], command([u], u.id, "approve"));
  assert.equal(approved[0].status, "approved");
  assert.equal(publishedUnits(approved, "math", "kk", at).length, 0);
  assert.throws(
    () =>
      transition(
        approved,
        u.id,
        {
          operation: "reject",
          expectedRevision: 1,
          note: "Late conflicting review decision",
          acknowledgedWarnings: [],
        },
        actor,
        at,
      ),
    /conflict/,
  );
  assert.equal(publishedUnits(release([u], u.id), "math", "kk", at).length, 1);
  const bad = clone(u);
  bad.payload.correctAnswerIds = ["bad"];
  assert.throws(() => command([bad], bad.id, "approve"), /Validation errors/);
});
test("rejected, approved, draft, tampered or forged-published units never reach student provider", () => {
  const u = drafts[2],
    rejected = mergeUnits([u], command([u], u.id, "reject"));
  assert.equal(publishedUnits(rejected, "math", "kk", at).length, 0);
  const fake = clone(u);
  fake.status = "published";
  assert.equal(publishedUnits([fake], "math", "kk", at).length, 0);
  const real = release([u], u.id);
  assert.equal(publishedUnits(real, "cs", "kk", at).length, 0);
  assert.equal(publishedUnits(real, "math", "ru", at).length, 0);
  real[0].payload.body += " changed without review";
  assert.equal(publishedUnits(real, "math", "kk", at).length, 0);
});
test("published edit creates a new draft; old question/evidence remains immutable until atomic replacement", () => {
  const u = drafts[2];
  let all = release([u], u.id);
  const original = clone(all[0]),
    beforeEvents = sessionEvidence(
      "student",
      {
        sessionId: "factory_session_123",
        unitIds: [u.id],
        submissions: [
          { unitId: u.id, selected: ["correct"], responseTimeMs: 123 },
        ],
      },
      [hubUnit(all[0])],
      at,
    );
  const payload = clone(u.payload);
  payload.body += " Тексеруді квадраттау арқылы орында.";
  const edits = command(all, u.id, "edit", {
    payload,
    answerModel: u.answerModel,
  });
  all = mergeUnits(all, edits);
  const v2 = edits[0];
  assert.equal(v2.version, 2);
  assert.equal(v2.status, "needs_review");
  assert.deepEqual(
    all.find((x) => x.id === u.id),
    original,
  );
  assert.equal(publishedUnits(all, "math", "kk", at)[0].id, u.id);
  all = release(all, v2.id);
  assert.equal(all.find((x) => x.id === u.id)!.status, "archived");
  assert.deepEqual(all.find((x) => x.id === u.id)!.payload, original.payload);
  assert.deepEqual(
    publishedUnits(all, "math", "kk", at).map((x) => x.id),
    [v2.id],
  );
  assert.equal(beforeEvents[0].questionId, u.id);
  assert.equal(beforeEvents[0].metadata!.unitVersion, 1);
  assert.equal(beforeEvents[0].metadata!.logicalUnitId, u.logicalId);
  assert.equal(
    all.find((x) => x.id === u.id)!.reviewMetadata.at(-1)!.operation,
    "archive",
  );
});
test("published provider discovers reviewed content in the existing generic Hub without a new component", () => {
  const u = drafts[12],
    evidence = {
      status: "ready" as const,
      userId: "student",
      events: [],
      questions: [],
      partial: false,
    };
  const before = subjectHubModel("math", at, "kk", evidence, [])!;
  assert.equal(before.topicsWithContent, 0);
  const published = publishedUnits(release([u], u.id), "math", "kk", at),
    after = subjectHubModel("math", at, "kk", evidence, published)!;
  assert.equal(after.topicsWithContent, 1);
  assert.ok(
    after.topics
      .find((t) => t.topic.id === u.officialTopicId)!
      .units.some((x) => x.id === u.id),
  );
  assert.equal(after.summary, null);
  const publicPayload = published[0] as any;
  assert.equal(publicPayload.reviewMetadata, undefined);
  assert.equal(publicPayload.generationMetadata, undefined);
});
test("recipe prompts differ, batch is bounded and queued work is not regenerated", () => {
  const math = generationPrompt(request(drafts[2]), at),
    cs = generationPrompt(request(drafts[22]), at),
    reading = generationPrompt(request(drafts[42]), at);
  assert.ok(math.includes("square") || math.includes("numeric expression"));
  assert.ok(cs.includes("predict-output"));
  assert.ok(reading.includes("ORIGINAL text"));
  assert.notEqual(math, cs);
  const o = {
      subjectId: "cs",
      language: "kk" as const,
      maxSkills: 2,
      maxUnits: 3,
      learningActions: [
        "learn",
        "apply",
        "challenge",
      ] as FactoryRequest["learningAction"][],
    },
    planned = planBatch(o, [], at);
  assert.ok(planned.length <= 3);
  planned.forEach((r) => validateRequest(r, at));
  assert.ok(
    planBatch(o, drafts, at).every((r) => !PILOT_SKILLS.includes(r.skillId)),
  );
  for (const bad of [
    { ...o, maxUnits: 1000 },
    { ...o, maxSkills: 0 },
    { ...o, officialSectionId: "unknown" },
    { ...o, subjectId: "unknown" },
    { ...o, language: "en" },
  ])
    assert.throws(() => planBatch(bad as any, [], at));
});
test("committed pilot remains 60 private drafts; coverage is per language, full pack is count target not mastery", () => {
  const units = queued as unknown as FactoryUnit[];
  assert.equal(units.length, 60);
  assert.deepEqual(
    units,
    pilotDrafts().map((u) => ({
      ...u,
      validationResults: validateUnit(
        u,
        pilotDrafts(),
        u.validationResults.checkedAt,
      ),
    })),
  );
  assert.ok(
    units.every(
      (u) =>
        u.status === "needs_review" &&
        u.reviewMetadata.length === 0 &&
        u.validationResults.errors.length === 0,
    ),
  );
  const report = coverageReport(units, at);
  assert.equal(
    report.reduce((s, r) => s + r.officialTopics, 0),
    370,
  );
  assert.equal(
    report.reduce((s, r) => s + r.needsReviewUnits, 0),
    60,
  );
  assert.equal(
    report.reduce((s, r) => s + r.publishedUnits, 0),
    0,
  );
  let local = clone(units.filter((u) => u.skillId === PILOT_SKILLS[0]));
  for (const u of [...local]) local = release(local, u.id);
  assert.equal(skillPack(local, PILOT_SKILLS[0], "kk").state, "full");
  assert.equal(skillPack(local, PILOT_SKILLS[0], "ru").state, "empty");
  const rules = readFileSync("firestore.rules", "utf8");
  assert.match(
    rules,
    /match \/contentFactoryUnits\/\{unitId\} \{ allow read, write: if false; \}/,
  );
  assert.match(
    rules,
    /match \/contentFactoryControl\/\{controlId\} \{ allow read, write: if false; \}/,
  );
});
