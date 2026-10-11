import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import records from "../server/contentFactory/data/math-batch-a-drafts.json";
import pilot from "../server/contentFactory/data/pilot-drafts.json";
import batchB from "../server/contentFactory/data/math-batch-b-drafts.json";
import batchC from "../server/contentFactory/data/math-batch-c-drafts.json";
import batchD from "../server/contentFactory/data/math-batch-d-drafts.json";
import batchE from "../server/contentFactory/data/math-batch-e-drafts.json";
import historyRecords from "../server/contentFactory/data/history-batch-a.json";
import { FirestoreFactoryStore } from "../server/contentFactory/store";
import {
  validateUnit,
  buildDuplicateIndex,
  contentDigest,
  hubUnit,
} from "../server/contentFactory/validation";
import { publishedUnits } from "../server/contentFactory/provider";
import { transition, mergeUnits } from "../server/contentFactory/workflow";
import type { FactoryUnit } from "../server/contentFactory/types";
import { MATH_PACK_SLOTS } from "../src/curriculum/mathCourse";
import { gradeSubmission } from "../src/features/subjectHub/contentValidation";
import { FeedbackPanel } from "../src/features/subjectHub/StudioPresentation";
import production from "../src/curriculum/mathProductionStatus.json";

const units = records as unknown as FactoryUnit[],
  at = "2026-10-09T20:00:00Z";
test("270 actual private Factory units fill 27 exact ten-slot packs with correct immutable scope", () => {
  assert.equal(units.length, 270);
  assert.equal(new Set(units.map((u) => u.skillId)).size, 27);
  const catalog = [...(pilot as unknown as FactoryUnit[]), ...units],
    index = buildDuplicateIndex(catalog);
  for (const u of units) {
    const validation = validateUnit(u, catalog, at, index);
    assert.deepEqual(validation.errors, [], u.id);
    assert.deepEqual(validation.duplicateIds, [], u.id);
    assert.deepEqual(validation.nearDuplicateIds, [], u.id);
    assert.equal(u.status, "needs_review");
    assert.ok(
      u.reviewMetadata.every(
        (r) => r.operation === "edit" && r.actorKind === "agent_editor",
      ),
    );
    assert.equal(u.language, "kk");
    assert.equal(u.version, 1);
    assert.ok(u.revision >= 1);
    assert.equal(u.revision, 1 + u.reviewMetadata.length);
    if (u.learningAction !== "learn") {
      for (const option of u.payload.options!) {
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
  }
  for (const skillId of new Set(units.map((u) => u.skillId))) {
    const own = units.filter((u) => u.skillId === skillId);
    assert.equal(own.length, 10);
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
  }
});
test("run packets are digest-pinned and caps are enforced; independent audit verifies all 216 assessment keys", () => {
  let total = 0;
  for (let run = 1; run <= 14; run++) {
    const report = JSON.parse(
      readFileSync(
        `docs/math-course/batch-a-review/run-${String(run).padStart(2, "0")}.json`,
        "utf8",
      ),
    );
    assert.ok(report.units <= 20 && report.skills.length <= 2);
    assert.equal(report.status, "needs_review");
    for (const row of report.digests)
      assert.equal(
        contentDigest(units.find((u) => u.id === row.id)!),
        row.contentDigest,
      );
    total += report.units;
  }
  assert.equal(total, 270);
  const audit = JSON.parse(
    readFileSync(
      "docs/math-course/batch-a-review/independent-audit.json",
      "utf8",
    ),
  );
  assert.equal(audit.assessmentsChecked, 216);
  assert.deepEqual(audit.errors, []);
  assert.equal(
    audit.factoryFileSha256,
    createHash("sha256")
      .update(
        readFileSync(
          "server/contentFactory/data/math-batch-a-drafts.json",
          "utf8",
        ).replace(/\r\n/g, "\n"),
      )
      .digest("hex"),
  );
  assert.equal(production.batches.A.generated, 270);
  assert.equal(production.batches.A.validated, 270);
  assert.equal(production.approved, 0);
  assert.equal(production.published, 0);
});
test("private/approved-only/forged published content never reaches students; existing explicit founder workflow still gates release", () => {
  assert.deepEqual(publishedUnits(units, "math", "kk", at), []);
  let isolated = structuredClone(units);
  const first = isolated[0];
  isolated = mergeUnits(
    isolated,
    transition(
      isolated,
      first.id,
      {
        operation: "approve",
        expectedRevision: first.revision,
        note: "TEST ONLY: explicit fixture editorial action; not production approval.",
        acknowledgedWarnings: first.validationResults.warnings,
      },
      { id: "fixture-founder", kind: "founder" },
      at,
    ),
  );
  assert.deepEqual(publishedUnits(isolated, "math", "kk", at), []);
  assert.deepEqual(
    publishedUnits(
      units.map((u) => ({ ...u, status: "published" })),
      "math",
      "kk",
      at,
    ),
    [],
  );
  assert.throws(
    () =>
      transition(
        units,
        units[0].id,
        {
          operation: "approve",
          expectedRevision: 1,
          note: "An agent cannot approve its own output.",
          acknowledgedWarnings: [],
        },
        { id: "codex", kind: "agent_editor" },
        at,
      ),
    /verified founder/,
  );
});
test("production store integrates drafts into founder queue and never substitutes them for student published storage", async () => {
  const fakeDb = {
    collection: () => ({
      limit: () => ({ get: async () => ({ size: 0, docs: [] }) }),
      where() {
        return this;
      },
      get: async () => ({ size: 0, docs: [] }),
    }),
  };
  const store = new FirestoreFactoryStore(fakeDb as any);
  const queue = await store.read();
  assert.equal(queue.filter((u) => u.id.startsWith("cf_math_a_")).length, 270);
  assert.equal(
    queue.length,
    pilot.length +
      records.length +
      batchB.length +
      batchC.length +
      batchD.length + batchE.length +
      historyRecords.length,
  );
  assert.equal(new Set(queue.map((u) => u.id)).size, queue.length);
  for (const record of [...records, ...batchB, ...batchC, ...batchD, ...batchE, ...historyRecords]) {
    assert.deepEqual(
      queue.find((u) => u.id === record.id),
      record,
    );
  }
  assert.deepEqual(await store.readPublished("math", "kk"), []);
  assert.deepEqual(await store.readPublished("history", "kk"), []);
  const failing = new FirestoreFactoryStore({
    collection: () => ({
      limit: () => ({
        get: async () => {
          throw Error("storage unavailable");
        },
      }),
    }),
  } as any);
  await assert.rejects(failing.read(), /storage unavailable/);
});
test("numeric audit notation renders semantic roots/powers after feedback without raw sqrt source", () => {
  const u = units.find(
    (u) => u.id === "cf_math_a_principal_square_root_03_v1",
  )!;
  const markup = renderToStaticMarkup(
    React.createElement(FeedbackPanel, {
      correct: true,
      feedback: u.payload.feedback,
      mathReference: u.payload.evidenceReference,
      language: "kk",
    }),
  );
  assert.ok(markup.includes("<msqrt>"));
  assert.ok(!markup.includes("sqrt(121)"));
});
