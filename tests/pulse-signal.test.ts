// Pulse stress test: heart rate and RMSSD from a camera-like signal.
// Run with `npm run test:pulse`.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { analyze, compareStress, isTrusted, makeSynth, type Sample } from '../src/features/unt/pulse/signal';

/** Deterministic random numbers so the tests never flake. */
function rng(seed: number) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 2 ** 32; };
}

/** Camera-like samples: ~30 fps with uneven frame times, plus optional extra sensor noise. */
function finger(bpm: number, jitterMs: number, seconds: number, seed: number, extraNoise = 0): Sample[] {
  const random = rng(seed);
  const synth = makeSynth(random);
  for (let i = 0; i < 60; i++) synth.next(33, bpm, jitterMs);
  const out: Sample[] = [];
  let t = 0;
  while (t < seconds * 1000) {
    const dt = 33.3 + (random() - 0.5) * 12;
    t += dt;
    out.push({ t, v: synth.next(dt, bpm, jitterMs) + (random() - 0.5) * extraNoise });
  }
  return out;
}

test('heart rate is within 2 bpm from 45 to 180 bpm', () => {
  for (const bpm of [45, 60, 72, 90, 130, 180]) {
    for (let seed = 1; seed <= 5; seed++) {
      const r = analyze(finger(bpm, 10, 10, seed));
      assert.ok(isTrusted(r), `bpm ${bpm} seed ${seed}: reading not trusted`);
      assert.ok(Math.abs(r.bpm - bpm) <= 2, `bpm ${bpm} seed ${seed}: got ${r.bpm.toFixed(1)}`);
    }
  }
});

test('a noisy but real pulse is still read', () => {
  let trusted = 0;
  for (let seed = 1; seed <= 20; seed++) if (isTrusted(analyze(finger(75, 30, 8, seed, 3)))) trusted++;
  assert.ok(trusted >= 18, `only ${trusted}/20 noisy readings trusted`);
});

test('pure noise is not shown as a pulse', () => {
  let falseAccepts = 0;
  for (let seed = 1; seed <= 200; seed++) {
    const random = rng(seed);
    const samples: Sample[] = [];
    let walk = 0;
    for (let t = 33; t < 8000; t += 33) { walk += (random() - 0.5) * 1.5; samples.push({ t, v: 150 + random() * 3 + walk }); }
    if (isTrusted(analyze(samples))) falseAccepts++;
  }
  // The live screen also needs two agreeing readings in a row, which squares this rate.
  assert.ok(falseAccepts <= 10, `${falseAccepts}/200 noise windows accepted`);
});

test('too little signal gives no reading', () => {
  assert.equal(analyze(finger(72, 10, 3, 1)), null);
  assert.equal(analyze([]), null);
});

test('RMSSD separates a calm heart from a tense one', () => {
  // Uniform ±J ms beat jitter has RMSSD ≈ J·√(2/3): 40 ms → ~33 ms, 12 ms → ~10 ms.
  const calm = analyze(finger(70, 40, 27, 7))!;
  const tense = analyze(finger(88, 12, 28, 8))!;
  assert.ok(calm.rmssd! > 18 && calm.rmssd! < 45, `calm RMSSD ${calm.rmssd}`);
  assert.ok(tense.rmssd! < 20, `tense RMSSD ${tense.rmssd}`);
  const cmp = compareStress(calm, tense);
  assert.ok(cmp.stressed);
  assert.ok(Math.abs(cmp.deltaBpm - 18) <= 2, `delta ${cmp.deltaBpm}`);
  assert.ok(cmp.deltaRmssd! < -25);
});

test('a steady heart is not called stressed', () => {
  const a = analyze(finger(72, 30, 27, 11))!;
  const b = analyze(finger(73, 30, 27, 12))!;
  assert.equal(compareStress(a, b).stressed, false);
});
