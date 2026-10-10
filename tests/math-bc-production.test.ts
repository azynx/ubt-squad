import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import a from "../server/contentFactory/data/math-batch-a-drafts.json";
import b from "../server/contentFactory/data/math-batch-b-drafts.json";
import c from "../server/contentFactory/data/math-batch-c-drafts.json";
import pilot from "../server/contentFactory/data/pilot-drafts.json";
import {
  validateUnit,
  buildDuplicateIndex,
  contentDigest,
  hubUnit,
} from "../server/contentFactory/validation";
import { publishedUnits } from "../server/contentFactory/provider";
import { gradeSubmission } from "../src/features/subjectHub/contentValidation";
import { MATH_PACK_SLOTS } from "../src/curriculum/mathCourse";
import type { FactoryUnit } from "../server/contentFactory/types";
const records = [...a, ...b, ...c] as unknown as FactoryUnit[];
const catalog = [...pilot, ...records] as unknown as FactoryUnit[];
const at = "2026-10-10T00:00:00Z";
test("all 870 private units remain valid without cross-batch/pilot duplicates or release receipts", () => {
  const index = buildDuplicateIndex(catalog);
  assert.equal(records.length, 870);
  assert.equal(new Set(records.map((u) => u.skillId)).size, 87);
  assert.deepEqual(publishedUnits(records, "math", "kk", at), []);
  for (const u of records) {
    const result = validateUnit(u, catalog, at, index);
    assert.deepEqual(result.errors, [], u.id);
    assert.deepEqual(result.duplicateIds, [], u.id);
    assert.deepEqual(result.nearDuplicateIds, [], u.id);
    assert.equal(u.status, "needs_review");
    assert.equal(u.language, "kk");
    assert.equal(u.version, 1);
    assert.equal(u.revision, 1 + u.reviewMetadata.length);
    assert.ok(
      u.reviewMetadata.every(
        (r) => r.operation === "edit" && r.actorKind === "agent_editor",
      ),
    );
    if (u.learningAction !== "learn") {
      for (const option of u.payload.options!)
        assert.equal(
          gradeSubmission(hubUnit(u), {
            unitId: u.id,
            selected: [option.id],
            responseTimeMs: 1000,
          }),
          u.payload.correctAnswerIds!.includes(option.id),
          u.id,
        );
    }
  }
});
test("B/C have 60 distinct ten-slot packs scoped to topics 05–13", () => {
  for (const [batch, units, size, min, max] of [
    ["b", b, 28, 5, 9],
    ["c", c, 32, 10, 13],
  ] as const) {
    assert.equal(units.length, size * 10);
    const ids = new Set(units.map((u) => u.skillId));
    assert.equal(ids.size, size);
    for (const id of ids) {
      const own = units.filter((u) => u.skillId === id);
      assert.equal(new Set(own.map((u) => u.payload.body)).size, 10);
      assert.deepEqual(
        own.map((u) => [
          u.learningAction,
          u.recipeAction,
          u.proofType,
          u.difficulty,
        ]),
        MATH_PACK_SLOTS.map((s) => [
          s.action,
          s.recipeAction,
          s.proofType,
          s.difficulty,
        ]),
      );
      for (const u of own) {
        assert.ok(u.id.startsWith(`cf_math_${batch}_`));
        const topic = Number(u.officialTopicId.split("/").at(-1));
        assert.ok(topic >= min && topic <= max);
      }
    }
  }
});
test("B/C editorial and independent reference audits bind every current revision to its exact content", () => {
  const semantic = JSON.parse(
    readFileSync("docs/math-course/batches-abc-semantic-audit.json", "utf8"),
  );
  assert.equal(semantic.assessments, 480);
  assert.deepEqual(semantic.errors, []);
  for (const batch of ["b", "c"]) {
    const file = `server/contentFactory/data/math-batch-${batch}-drafts.json`;
    const units = JSON.parse(readFileSync(file, "utf8")) as FactoryUnit[];
    const hash = createHash("sha256")
      .update(readFileSync(file, "utf8").replace(/\r\n/g, "\n"))
      .digest("hex");
    assert.equal(semantic.factoryFileSha256[batch], hash);
    const audit = JSON.parse(
      readFileSync(
        `docs/math-course/batch-${batch}-review/editorial-audit.json`,
        "utf8",
      ),
    );
    assert.equal(audit.editoriallyAudited, units.length);
    assert.equal(audit.factoryFileSha256, hash);
    assert.equal(audit.approved, 0);
    assert.equal(audit.published, 0);
    for (const u of units) {
      const row = audit.units.find((r: any) => r.id === u.id);
      assert.equal(row.contentDigest, contentDigest(u), u.id);
      assert.equal(row.revision, u.revision);
      if (u.learningAction === "learn") continue;
      const key = u.payload.options!.find((o) =>
        u.payload.correctAnswerIds!.includes(o.id),
      )!.text;
      const [n, d = "1"] = key.split("/");
      const reference = semantic.checks.find((r: any) => r.id === u.id);
      assert.ok(
        Math.abs(Number(n) / Number(d) - reference.answer) < 1e-9,
        u.id,
      );
    }
  }
});
test("visual ledger covers every B/C skill; circle computed readouts never occur in assessments", () => {
  for (const [batch, units, count] of [
    ["b", b, 6],
    ["c", c, 24],
  ] as const) {
    const audit = JSON.parse(
      readFileSync(
        `docs/math-course/batch-${batch}-review/editorial-audit.json`,
        "utf8",
      ),
    );
    assert.equal(
      audit.visualRequirements.length,
      new Set(units.map((u) => u.skillId)).size,
    );
    assert.equal(units.filter((u) => "visual" in u.payload).length, count);
    for (const unit of units as unknown as FactoryUnit[])
      if (
        unit.payload.visual?.kind === "geometry" &&
        unit.payload.visual.diagram.type === "unit_circle"
      )
        assert.equal(unit.learningAction, "learn");
  }
});
test("official-claim guard recognizes whole exam tokens without treating coefficients as ЕНТ", () => {
  const base = records.find((u) => u.id === "cf_math_b_vieta_01_v1")!;
  const ordinary = structuredClone(base);
  ordinary.payload.body =
    "Коэффициенттер үшін нақты түбірлерді пайдалану міндетті түрде анықталу облысын ескеруді қажет етеді.";
  const misleading = structuredClone(base);
  misleading.payload.body = "ҰБТ міндетті түрде осы сұрақты қамтиды.";
  assert.ok(
    !validateUnit(ordinary, [], at).errors.some((e) =>
      /official|claim|unsupported/i.test(e),
    ),
  );
  assert.ok(
    validateUnit(misleading, [], at).errors.length >
      validateUnit(ordinary, [], at).errors.length,
  );
});
