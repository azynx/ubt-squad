// Pulse from a fingertip on the phone camera (photoplethysmography).
// Pure signal processing, no DOM: brightness samples in, heart rate and RMSSD out.
// Run the tests with `npm run test:pulse`.

export interface Sample { t: number; v: number }

export interface PulseReading {
  bpm: number | null;
  /** Autocorrelation at the pulse period, 0..1. Above ~0.4 the wave is clearly periodic. */
  confidence: number;
  /** The wave period and the counted beats agree within 12 %. False on noise. */
  consistent: boolean;
  /** Root mean square of successive beat-interval differences, ms. Approximate on a phone camera. */
  rmssd: number | null;
  beats: number;
}

/** Linear resampling onto a uniform grid, since camera frames do not arrive evenly. */
export function resample(samples: Sample[], fs: number): Float64Array {
  if (samples.length < 2) return new Float64Array(0);
  const t0 = samples[0].t, t1 = samples[samples.length - 1].t;
  const n = Math.floor(((t1 - t0) / 1000) * fs) + 1;
  const out = new Float64Array(n);
  let j = 0;
  for (let i = 0; i < n; i++) {
    const t = t0 + (i * 1000) / fs;
    while (j < samples.length - 2 && samples[j + 1].t < t) j++;
    const a = samples[j], b = samples[j + 1];
    const span = b.t - a.t;
    const k = span > 0 ? Math.min(1, Math.max(0, (t - a.t) / span)) : 0;
    out[i] = a.v + (b.v - a.v) * k;
  }
  return out;
}

function movingAverage(x: ArrayLike<number>, w: number): Float64Array {
  const n = x.length, out = new Float64Array(n), half = Math.floor(w / 2);
  const pre = new Float64Array(n + 1);
  for (let i = 0; i < n; i++) pre[i + 1] = pre[i] + x[i];
  for (let i = 0; i < n; i++) {
    const a = Math.max(0, i - half), b = Math.min(n, i + half + 1);
    out[i] = (pre[b] - pre[a]) / (b - a);
  }
  return out;
}

export function std(x: ArrayLike<number>): number {
  if (!x.length) return 0;
  let m = 0; for (let i = 0; i < x.length; i++) m += x[i]; m /= x.length;
  let s = 0; for (let i = 0; i < x.length; i++) s += (x[i] - m) ** 2;
  return Math.sqrt(s / x.length);
}

/** Remove slow drift and invert (more blood = darker), optionally smoothing sensor noise. */
export function filter(x: ArrayLike<number>, fs: number, smooth = true): Float64Array {
  const trend = movingAverage(x, Math.round(fs * 1.5));
  const d = new Float64Array(x.length);
  for (let i = 0; i < x.length; i++) d[i] = trend[i] - x[i];
  return smooth ? movingAverage(d, Math.max(1, Math.round(fs * 0.12))) : d;
}

/** Period of the wave by autocorrelation, searched between 40 and 200 bpm. */
export function estimateBpm(x: ArrayLike<number>, fs: number): { bpm: number; r: number } | null {
  const n = x.length;
  if (n < fs * 4) return null;
  let m = 0; for (let i = 0; i < n; i++) m += x[i]; m /= n;
  const y = Array.from(x, (v) => v - m);
  let e0 = 0; for (const v of y) e0 += v * v;
  if (e0 === 0) return null;
  const minLag = Math.floor((fs * 60) / 200), maxLag = Math.min(n - 2, Math.ceil((fs * 60) / 40));
  const r = new Float64Array(maxLag + 2);
  for (let lag = Math.max(1, minLag - 1); lag <= maxLag + 1; lag++) {
    let s = 0; for (let i = 0; i + lag < n; i++) s += y[i] * y[i + lag];
    r[lag] = (s / e0) * (n / (n - lag));
  }
  const cands: number[] = [];
  for (let lag = minLag; lag <= maxLag; lag++) {
    if (r[lag] > 0 && r[lag] >= r[lag - 1] && r[lag] >= r[lag + 1]) cands.push(lag);
  }
  if (!cands.length) return null;
  let rmax = 0; for (const l of cands) rmax = Math.max(rmax, r[l]);
  // The shortest strong period wins, so a double period is not mistaken for the pulse.
  const best = cands.find((l) => r[l] >= 0.85 * rmax)!;
  const a = r[best - 1], b = r[best], c = r[best + 1], den = a - 2 * b + c;
  const delta = den !== 0 ? (0.5 * (a - c)) / den : 0;
  return { bpm: (60 * fs) / (best + delta), r: b };
}

/** Rough beat positions (ms from the segment start): local maxima, at most one per 0.6 of a period. */
export function findPeaks(x: ArrayLike<number>, fs: number, approxBpm?: number | null): number[] {
  const s = std(x);
  const minDist = approxBpm ? ((fs * 60) / approxBpm) * 0.6 : fs * 0.33;
  const peaks: { pos: number; h: number }[] = [];
  for (let i = 1; i < x.length - 1; i++) {
    if (x[i] > x[i - 1] && x[i] >= x[i + 1] && x[i] > 0.3 * s) {
      const a = x[i - 1], b = x[i], c = x[i + 1], den = a - 2 * b + c;
      const pos = i + (den !== 0 ? (0.5 * (a - c)) / den : 0);
      const last = peaks[peaks.length - 1];
      if (last && pos - last.pos < minDist) { if (b > last.h) { last.pos = pos; last.h = b; } }
      else peaks.push({ pos, h: b });
    }
  }
  return peaks.map((p) => (p.pos * 1000) / fs);
}

/**
 * Precise beat times (ms): every beat is matched against the average beat shape.
 * Correlating whole beats is far less sensitive to noise than taking the top sample.
 * x is the detrended, unsmoothed signal (the template is the filter); guide is a smoothed copy for rough beats.
 */
export function beatTimes(x: ArrayLike<number>, fs: number, bpm: number, guide: ArrayLike<number> = x): number[] {
  const P = (fs * 60) / bpm, h = Math.round(P * 0.35), maxShift = Math.max(2, Math.round(P * 0.2)), n = x.length;
  let pos = findPeaks(guide, fs, bpm).map((ms) => (ms * fs) / 1000);
  for (let pass = 0; pass < 2; pass++) {
    const tpl = new Float64Array(2 * h + 1);
    let cnt = 0;
    for (const p of pos) {
      const c = Math.round(p);
      if (c - h < 0 || c + h >= n) continue;
      for (let u = -h; u <= h; u++) tpl[u + h] += x[c + u];
      cnt++;
    }
    if (cnt < 3) return pos.map((p) => (p * 1000) / fs);
    let m = 0;
    for (let i = 0; i < tpl.length; i++) { tpl[i] /= cnt; m += tpl[i]; }
    m /= tpl.length;
    for (let i = 0; i < tpl.length; i++) tpl[i] -= m;
    const next: number[] = [];
    for (const p of pos) {
      const c = Math.round(p);
      if (c - maxShift - h - 1 < 0 || c + maxShift + h + 1 >= n) continue; // too close to the edge
      const corr: number[] = [];
      for (let s = -maxShift - 1; s <= maxShift + 1; s++) {
        let acc = 0; for (let u = -h; u <= h; u++) acc += tpl[u + h] * x[c + s + u];
        corr.push(acc);
      }
      let bi = 1; for (let i = 2; i < corr.length - 1; i++) if (corr[i] > corr[bi]) bi = i;
      const a = corr[bi - 1], b = corr[bi], cc = corr[bi + 1], den = a - 2 * b + cc;
      const d = den < 0 ? (0.5 * (a - cc)) / den : 0;
      next.push(c + (bi - maxShift - 1) + d);
    }
    pos = next;
  }
  return pos.map((p) => (p * 1000) / fs);
}

/** RMSSD and mean rate from beat times; intervals off the median by more than 25 % are skipped. */
export function hrv(peaksMs: number[]): { rmssd: number | null; meanBpm: number | null; beats: number } {
  const iv: number[] = [];
  for (let i = 1; i < peaksMs.length; i++) iv.push(peaksMs[i] - peaksMs[i - 1]);
  if (iv.length < 4) return { rmssd: null, meanBpm: null, beats: peaksMs.length };
  const sorted = [...iv].sort((a, b) => a - b), med = sorted[Math.floor(sorted.length / 2)];
  const ok = iv.map((v) => v > med * 0.75 && v < med * 1.25);
  let sq = 0, cnt = 0, sum = 0, nOk = 0;
  for (let i = 0; i < iv.length; i++) {
    if (ok[i]) { sum += iv[i]; nOk++; }
    if (i > 0 && ok[i] && ok[i - 1]) { const d = iv[i] - iv[i - 1]; sq += d * d; cnt++; }
  }
  return { rmssd: cnt >= 3 ? Math.sqrt(sq / cnt) : null, meanBpm: nOk ? 60000 / (sum / nOk) : null, beats: peaksMs.length };
}

export function analyze(samples: Sample[], fs = 30): PulseReading | null {
  const raw = resample(samples, fs);
  if (raw.length < fs * 4) return null;
  const trim = Math.round(fs * 0.75); // filter edges are unreliable
  const core = filter(raw, fs).slice(trim, raw.length - trim);
  const coreRaw = filter(raw, fs, false).slice(trim, raw.length - trim);
  const est = estimateBpm(core, fs);
  const peaks = est ? beatTimes(coreRaw, fs, est.bpm, core) : [];
  const h = hrv(peaks);
  const consistent = !!(est && h.meanBpm && Math.abs(h.meanBpm - est.bpm) / est.bpm < 0.12);
  return { bpm: est ? est.bpm : null, confidence: est ? est.r : 0, consistent, rmssd: h.rmssd, beats: h.beats };
}

/** A reading the screen may show: clearly periodic and confirmed by the beat count. */
export const isTrusted = (r: PulseReading | null, minConfidence = 0.4): r is PulseReading & { bpm: number } =>
  !!(r && r.bpm && r.confidence > minConfidence && r.consistent);

/** Synthetic fingertip signal (red-channel brightness) for the demo mode and the tests. */
export function makeSynth(random: () => number = Math.random) {
  let phase = 0, rr = 60000 / 72, t = 0;
  return {
    next(dtMs: number, bpm: number, jitterMs: number): number {
      phase += dtMs / rr;
      if (phase >= 1) { phase -= 1; rr = 60000 / bpm + (random() * 2 - 1) * jitterMs; }
      t += dtMs;
      const shape = Math.exp(-(((phase - 0.15) / 0.07) ** 2)) + 0.4 * Math.exp(-(((phase - 0.45) / 0.1) ** 2));
      return 170 + 6 * Math.sin(t / 4000) - 4 * shape + (random() - 0.5) * 1.2;
    },
  };
}

export interface StressComparison {
  deltaBpm: number;
  /** Relative RMSSD change in %, only when both phases have one. */
  deltaRmssd: number | null;
  /** Heart rate rose by 5 bpm or more. HRV alone is too noisy on a phone to decide. */
  stressed: boolean;
}

export function compareStress(rest: PulseReading, task: PulseReading): StressComparison {
  const deltaBpm = (task.bpm ?? 0) - (rest.bpm ?? 0);
  const deltaRmssd = rest.rmssd && task.rmssd ? (task.rmssd / rest.rmssd - 1) * 100 : null;
  return { deltaBpm, deltaRmssd, stressed: deltaBpm >= 5 };
}
