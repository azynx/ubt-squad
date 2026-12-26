// Visual Lab: the math behind every picture. Run with `npm run test:sat`.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { compile, keyPoints } from '../src/features/sat/tools/expression';
import { FAMILIES, FAMILY, equation, matches, stretchFor, valueAt } from '../src/features/sat/lab/model/functions';
import { IDENTITIES } from '../src/features/sat/lab/model/formulas';
import { MISSIONS, collected } from '../src/features/sat/lab/model/missions';
import { smallAnglePeriod, step, truePeriod, forces } from '../src/features/sat/lab/model/pendulum';
import { SOLIDS, centreOf, meshVolume, outward } from '../src/features/sat/lab/model/solids';
import { angleBetween, cross, dot, length, project, unproject, type V3 } from '../src/features/sat/lab/model/space';
import { VECTOR_TOPICS } from '../src/features/sat/lab/model/vectors';

const near = (actual: number, wanted: number, slack = 1e-9) => assert.ok(Math.abs(actual - wanted) <= slack, `${actual} ≠ ${wanted}`);

test('parent graphs pass through the points a poster must show', () => {
  const at = (id: keyof typeof FAMILY, x: number) => valueAt(FAMILY[id], FAMILY[id].start, x);
  near(at('linear', 0), 0);
  near(at('quadratic', 0), 0);
  near(at('cubic', 2), 8);
  near(at('exponential', 0), 1);
  near(at('log', 1), 0);
  assert.ok(Number.isNaN(at('log', 0)) && Number.isNaN(at('log', -1)), 'the log wall is x = 0');
  assert.ok(Number.isNaN(at('reciprocal', 0)));
  assert.ok(Number.isNaN(at('root', -0.01)));
  near(at('absolute', -3), 3);
  near(at('constant', 17), 3);
  near(at('inverseSquare', -2), 0.25);
  near(at('cuberoot', -8), -2);
  near(at('sigmoid', 0), 0.5);
  assert.ok(at('sigmoid', 30) <= 1 && at('sigmoid', -30) >= 0);
});

test('every family can be stretched from its handle and matched', () => {
  for (const family of FAMILIES) {
    assert.ok(Number.isFinite(family.f(family.grip)) && family.f(family.grip) !== 0, family.id);
    const goal = { a: 1.5, h: family.id === 'constant' ? 0 : 1, k: family.id === 'constant' ? 0 : -1 };
    near(stretchFor(family, goal, valueAt(family, goal, goal.h + family.grip)), 1.5, 1e-6);
    assert.ok(matches(family, goal, goal), family.id);
    assert.ok(!matches(family, { ...goal, a: -1.5 }, goal), family.id);
    assert.doesNotMatch(equation(family, goal), /NaN|undefined/);
  }
  assert.equal(equation(FAMILY.quadratic, { a: -2, h: -1, k: 3 }), 'y = -2(x + 1)^{2} + 3');
});

test('every mission is winnable, and not from the start position', () => {
  assert.equal(new Set(MISSIONS.map((mission) => mission.id)).size, MISSIONS.length);
  for (const mission of MISSIONS) {
    assert.ok(collected(mission, mission.solution).every(Boolean), `${mission.id}: the solution misses`);
    assert.ok(!collected(mission, mission.start).every(Boolean), `${mission.id}: already solved`);
    const { a, h, k } = mission.solution;
    // The dots and sliders move in these steps, so the solution has to sit on them.
    assert.ok(Number.isInteger(a * 4) && Number.isInteger(h * 2) && Number.isInteger(k * 2), mission.id);
    for (const [x, y] of mission.targets) {
      assert.ok(x >= mission.path[0] && x <= mission.path[1], `${mission.id}: target off the flight path`);
      assert.ok(y >= -4 && y <= 5, `${mission.id}: target off screen`);
    }
  }
});

test('volume formulas agree with the solids on screen', () => {
  for (const solid of SOLIDS) {
    for (const scale of [1, 0.5]) {
      const values = Object.fromEntries(solid.dims.map((dim) => [dim.key, Math.max(1, dim.initial * scale)]));
      const mesh = solid.mesh(values);
      const formula = solid.volume(values);
      // Round solids are polygons of 40 sides, a little under the true volume.
      near(meshVolume(mesh) / formula, 1, mesh.flat ? 1e-9 : 0.02);
      const centre = centreOf(mesh);
      for (const face of mesh.faces) near(length(outward(mesh, face, centre)), 1, 1e-6);
    }
  }
});

test('vector arithmetic matches the worked examples', () => {
  const A: V3 = [2, 3, -1];
  const B: V3 = [1, -2, 2];
  assert.equal(dot(A, B), -6);
  // 122.31°: the poster that inspired this page prints 122.2°.
  assert.equal(angleBetween(A, B)!.toFixed(1), '122.3');
  assert.deepEqual(cross([1, 2, 3], [2, -1, 1]), [5, 5, -5]);
  assert.deepEqual(cross([2, 1, 0], [3, -2, 1]), [1, -2, -7]);
  assert.equal(angleBetween([0, 0, 0], A), null);
  for (const topic of VECTOR_TOPICS) {
    const worked = topic.work(topic.a, topic.b ?? [0, 0, 0]);
    assert.doesNotMatch(JSON.stringify(worked), /NaN|undefined|Infinity/, topic.id);
    assert.doesNotMatch(JSON.stringify(topic.work([0, 0, 0], [0, 0, 0])), /NaN|Infinity/, `${topic.id} at zero`);
  }
});

test('dragging in 3D follows the pointer at any camera', () => {
  for (const yaw of [-2, 0, 0.5, 3]) {
    for (const pitch of [-1, 0, 0.4, 1.3]) {
      const [right, up, depth] = project(unproject(1.5, -2, { yaw, pitch }), { yaw, pitch });
      near(right, 1.5);
      near(up, -2);
      near(depth, 0);
    }
  }
});

test('the pendulum obeys its formula', () => {
  near(smallAnglePeriod(4, 9.81) / smallAnglePeriod(1, 9.81), 2);
  near(truePeriod(2, 9.81, 0.02), smallAnglePeriod(2, 9.81), 1e-3);
  // A known value: at 90° the true period is 18.03% longer.
  near(truePeriod(1, 9.81, Math.PI / 2) / smallAnglePeriod(1, 9.81), 1.18034, 1e-4);

  const start = 0.8;
  const period = truePeriod(3, 9.81, start);
  let state = { angle: start, speed: 0 };
  for (let i = 0; i < 4000; i++) state = step(state, 3, 9.81, period / 4000);
  near(state.angle, start, 1e-5);

  const f = forces({ angle: 0.6, speed: 0 }, 3, 9.81, 60);
  near(Math.hypot(f.along, f.radial), f.weight);
  near(f.tension, f.radial);
});

test('every algebra identity holds', () => {
  for (const identity of IDENTITIES) {
    for (let a = -4; a <= 4; a++) {
      for (let b = -4; b <= 4; b++) {
        for (let c = -4; c <= 4; c++) near(identity.l(a, b, c), identity.r(a, b, c), 1e-8);
      }
    }
  }
});

test('the calculator reads expressions and refuses everything else', () => {
  const value = (text: string, degrees = true) => compile(text)!.fn(3, { degrees });
  near(value('2+3*4'), 14);
  near(value('-3^2'), -9);
  near(value('2^3^2'), 512);
  near(value('2(x+1)'), 8);
  near(value('sin 30'), 0.5);
  near(value('sqrt(16)+√9'), 7);
  near(value('y = 4x'), 12);
  for (const bad of ['alert(1)', 'x;y', '2+', '()', 'constructor', 'a'.repeat(200), '[1]']) assert.equal(compile(bad), null, bad);
  const points = keyPoints([compile('x^2-4')!.fn, compile('x+2')!.fn], { degrees: true }, -10, 10);
  for (const [x, y] of [[-2, 0], [3, 5], [2, 0]]) assert.ok(points.some((p) => Math.abs(p.x - x) < 0.01 && Math.abs(p.y - y) < 0.01), `${x},${y}`);
});
