import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import data from "../server/contentFactory/data/math-batch-a-drafts.json";
import type { FactoryUnit } from "../server/contentFactory/types";
import {
  contentDigest,
  numericOptionValue,
  validateUnit,
} from "../server/contentFactory/validation";
const units = data as unknown as FactoryUnit[];
const unit = (short: string) =>
  units.find((u) => u.id === `cf_math_a_${short}_v1`)!;
const key = (short: string) => {
  const u = unit(short);
  return numericOptionValue(
    u.payload.options!.find((o) => u.payload.correctAnswerIds!.includes(o.id))!
      .text,
  );
};
const near = (actual: number, expected: number) =>
  assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} != ${expected}`);

test("editorial ledger pins all 270 units, 20 representative cases, and every revision without founder impersonation", () => {
  const report = JSON.parse(
    readFileSync(
      "docs/math-course/batch-a-review/editorial-audit.json",
      "utf8",
    ),
  );
  assert.equal(report.audited, 270);
  assert.equal(report.changed, 35);
  assert.equal(report.unchanged, 235);
  assert.equal(report.examples.length, 20);
  assert.equal(report.storedApprovals, 0);
  assert.equal(report.storedPublications, 0);
  for (const row of report.units) {
    const u = units.find((x) => x.id === row.id)!;
    assert.equal(row.contentDigest, contentDigest(u));
    assert.equal(row.revision, u.revision);
    assert.equal(u.status, "needs_review");
    assert.ok(
      u.reviewMetadata.every(
        (r) => r.operation === "edit" && r.actorKind === "agent_editor",
      ),
    );
    assert.ok(row.checks.length >= 6);
  }
});
test("corrected domains, axis boundaries, starting direction and C visual cannot regress", () => {
  assert.match(unit("factorization_identities_02").payload.body, /3\|x\|/);
  // A negative input is the counterexample to the original incorrect sqrt(9x²)=3x claim.
  assert.equal(Math.sqrt(9 * (-2) ** 2), 3 * Math.abs(-2));
  assert.notEqual(Math.sqrt(9 * (-2) ** 2), 3 * -2);
  assert.match(unit("rationalizing_denominator_01").payload.body, /a = b > 0/);
  assert.match(unit("exponent_laws_01").payload.body, /бүтін/);
  assert.match(unit("unit_circle_values_08").payload.title, /Ось/);
  assert.doesNotMatch(unit("unit_circle_values_08").payload.title, /IV/);
  assert.match(
    unit("trig_reduction_07").payload.body,
    /\(6; 0\).*сағат тіліне қарсы/s,
  );
  near(key("trig_reduction_07"), 6 * Math.sin((750 * Math.PI) / 180));
  const visual = unit("trig_ratios_09").payload.visual;
  assert.ok(visual?.kind === "geometry");
  assert.match(visual.diagram.description!, /C бұрышына/);
  near(key("trig_ratios_09"), 3 / 5);
});
test("revised transfer/challenge keys derive from the actual contexts, not simply the stored checking expression", () => {
  // Area ratio 4:1 and side sum 30 determine sides 20,10, then perimeter and price.
  near(key("root_properties_10"), 4 * ((30 * 2) / 3) * 250);
  // Roots must satisfy the original polynomial; dividing by x+2 loses one.
  const roots = [-2, 2 / 3];
  for (const x of roots) near(3 * x * (x + 2) - 2 * (x + 2), 0);
  near(
    key("common_factor_10"),
    roots.reduce((a, b) => a + b, 0),
  );
  const distinct = [-1, 3 / 2];
  for (const x of distinct) near((x + 1) * (4 * x * x - 12 * x + 9), 0);
  near(
    key("factorization_identities_10"),
    distinct.reduce((a, b) => a + b, 0),
  );
  near(key("algebraic_fractions_06"), (1 / 6) * 1 + (2 / 6) * 0.5);
  assert.notEqual(key("algebraic_fractions_06"), key("algebraic_fractions_05"));
  near(
    key("trig_sum_double_angle_07"),
    (8 * Math.sin(((45 + 30) * Math.PI) / 180)) / (Math.sqrt(6) + Math.sqrt(2)),
  );
  near(key("fraction_power_07"), 4 * Math.cbrt(27) ** 2);
});
test("exact rational choices are bounded, accurate and cannot create a second correct answer", () => {
  near(numericOptionValue("-4/3"), -4 / 3);
  for (const hostile of [
    "1/0",
    "1/0.5",
    "1 / 2",
    "1/2/3",
    "sqrt(4)",
    "1/2;process.exit()",
    "1/" + "1".repeat(13),
  ])
    assert.ok(Number.isNaN(numericOptionValue(hostile)));
  assert.equal(
    unit("trig_identities_10").payload.options!.find((o) => o.id === "a")!.text,
    "16/3",
  );
  const duplicate = structuredClone(unit("fraction_expressions_09"));
  duplicate.payload.options![0].text = "3/4";
  assert.ok(
    validateUnit(duplicate, units, "2026-10-10T00:00:00Z").errors.some((e) =>
      e.includes("exactly one distinct"),
    ),
  );
  for (const u of units)
    for (const o of u.payload.options ?? [])
      assert.ok(o.text.length < 14, `${u.id}: floating tail`);
});
