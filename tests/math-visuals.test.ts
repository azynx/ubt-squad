import assert from "node:assert/strict";
import { test } from "node:test";
import { demoSpecs } from "../src/features/mathVisuals/demoSpecs";
import { isMathVisualSpec } from "../src/features/mathVisuals/validation";
import {
  evaluateCurve,
  foot,
  midpoint,
  polygonArea,
  sideSquares,
  niceTicks,
  arc,
} from "../src/features/mathVisuals/geometry";
import {
  parseMath,
  validMathNode,
} from "../src/features/mathVisuals/mathNotation";

test("all isolated demo contracts validate without curriculum/topic IDs", () => {
  assert.ok(demoSpecs.length >= 23);
  for (const spec of demoSpecs) {
    assert.ok(isMathVisualSpec(spec), spec.title);
    assert.equal("skillId" in spec, false);
    assert.equal("topicId" in spec, false);
  }
});
test("invalid JSON and degenerate geometry fail safely", () => {
  for (const bad of [
    null,
    {},
    {
      ...demoSpecs[0],
      points: [
        [0, 0],
        [1, 1],
        [2, 2],
      ],
    },
    { ...demoSpecs[0], altitude: 5 },
    {
      ...demoSpecs[0],
      points: [
        [0, 0],
        [Infinity, 2],
        [3, 1],
      ],
    },
    { ...demoSpecs[1], rightAngle: 0 },
    { ...demoSpecs[8], range: [5, -3] },
    { ...demoSpecs[9], curves: [{ id: "bad", kind: "script", a: 1 }] },
    { ...demoSpecs[9], points: [{ id: "P", at: [null, 0] }] },
    { ...demoSpecs[0], version: 2 },
  ])
    assert.equal(isMathVisualSpec(bad), false);
});
test("construction geometry preserves perpendicular altitude, midpoint and area", () => {
  assert.deepEqual(foot([3, 4], [0, 0], [8, 0]), [3, 0]);
  assert.deepEqual(midpoint([-2, -1], [3, 2]), [0.5, 0.5]);
  assert.equal(
    polygonArea([
      [0, 0],
      [4, 0],
      [4, 3],
    ]),
    6,
  );
  assert.deepEqual(
    sideSquares([
      [0, 0],
      [4, 0],
      [4, 3],
    ]).map(polygonArea),
    [16, 9, 25],
  );
  assert.deepEqual(niceTicks(-3, 5), [-2, 0, 2, 4]);
  assert.match(arc(300, 60), /0 0 0/);
  assert.equal((arc(0, 360).match(/A/g) || []).length, 2);
});
test("function models obey translation and logarithm domain without CAS", () => {
  assert.equal(
    evaluateCurve({ id: "p", kind: "quadratic", c: -1, shift: [2, 3] }, 2),
    2,
  );
  assert.equal(evaluateCurve({ id: "e", kind: "exponential" }, 0), 1);
  assert.equal(evaluateCurve({ id: "l", kind: "logarithmic" }, 1), 0);
  assert.ok(Number.isNaN(evaluateCurve({ id: "l", kind: "logarithmic" }, -1)));
});
test("notation produces structured roots, powers, fractions, subscripts and vectors", () => {
  for (const value of [
    "sqrt(81)-sqrt(16)",
    "x^2",
    "a^n",
    "pi",
    "sin(x)",
    "cos x",
    "log_a(x)",
    "(a+b)/c",
    "x<=3",
    "vec(a)",
    "(2;3)",
  ])
    assert.ok(validMathNode(parseMath(value)), value);
  assert.match(JSON.stringify(parseMath("sqrt(81)")), /"kind":"root"/);
  assert.match(JSON.stringify(parseMath("a/b")), /"kind":"fraction"/);
  assert.match(JSON.stringify(parseMath("log_a(x)")), /"kind":"subscript"/);
  assert.ok(
    validMathNode({
      kind: "system",
      rows: [parseMath("x+y=5"), parseMath("x-y=1")],
    }),
  );
});
test("notation rejects injected/unbounded/broken expressions, never evaluates input", () => {
  for (const bad of [
    "<script>alert(1)</script>",
    "sqrt(",
    "a/",
    "",
    "x".repeat(801),
    "a.b",
    "a**b",
  ])
    assert.throws(() => parseMath(bad));
  assert.equal(validMathNode({ kind: "root", value: null }), false);
  assert.equal(validMathNode({ kind: "text", value: "sqrt(81)" }), false);
});
