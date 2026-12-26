import type { Curve, Point2 } from "./types";
export const add = (a: Point2, b: Point2): Point2 => [a[0] + b[0], a[1] + b[1]];
export const subtract = (a: Point2, b: Point2): Point2 => [
  a[0] - b[0],
  a[1] - b[1],
];
export const scale = (a: Point2, n: number): Point2 => [a[0] * n, a[1] * n];
export const length = (a: Point2) => Math.hypot(...a);
export const midpoint = (a: Point2, b: Point2) => scale(add(a, b), 0.5);
export const dot = (a: Point2, b: Point2) => a[0] * b[0] + a[1] * b[1];
export const polygonArea = (p: readonly Point2[]) =>
  Math.abs(
    p.reduce((n, a, i) => {
      const b = p[(i + 1) % p.length];
      return n + a[0] * b[1] - a[1] * b[0];
    }, 0),
  ) / 2;
export function foot(p: Point2, a: Point2, b: Point2): Point2 {
  const d = subtract(b, a);
  return add(a, scale(d, dot(subtract(p, a), d) / dot(d, d)));
}
export function fit(points: readonly Point2[]) {
  const xs = points.map((p) => p[0]),
    ys = points.map((p) => p[1]);
  const minX = Math.min(...xs),
    maxX = Math.max(...xs),
    minY = Math.min(...ys),
    maxY = Math.max(...ys);
  const s = Math.min(
    250 / Math.max(maxX - minX, 1),
    175 / Math.max(maxY - minY, 1),
  );
  return (p: Point2): Point2 => [
    180 + (p[0] - (minX + maxX) / 2) * s,
    140 - (p[1] - (minY + maxY) / 2) * s,
  ];
}
export const polar = (
  degrees: number,
  radius = 85,
  center: Point2 = [180, 140],
): Point2 => [
  center[0] + radius * Math.cos((degrees * Math.PI) / 180),
  center[1] - radius * Math.sin((degrees * Math.PI) / 180),
];
export const path = (p: readonly Point2[], close = false) =>
  p.map((v, i) => `${i ? "L" : "M"}${v[0]},${v[1]}`).join(" ") +
  (close ? " Z" : "");
export function angleAt(vertex: Point2, a: Point2, b: Point2, r = 22) {
  const u = subtract(a, vertex),
    v = subtract(b, vertex);
  if (length(u) < 1e-9 || length(v) < 1e-9) return "";
  const start = add(vertex, scale(u, r / length(u))),
    end = add(vertex, scale(v, r / length(v)));
  return `M${start.join(",")} A${r},${r} 0 0 ${u[0] * v[1] - u[1] * v[0] >= 0 ? 1 : 0} ${end.join(",")}`;
}
export function niceTicks(lo: number, hi: number) {
  const raw = (hi - lo) / 6,
    base = 10 ** Math.floor(Math.log10(raw)),
    ratio = raw / base;
  const step = base * (ratio <= 1 ? 1 : ratio <= 2 ? 2 : ratio <= 5 ? 5 : 10);
  return Array.from(
    { length: Math.min(12, Math.ceil((hi - lo) / step) + 1) },
    (_, i) => Math.ceil(lo / step) * step + i * step,
  )
    .filter((x) => x <= hi)
    .map((x) => Number(x.toPrecision(5)));
}
export function sideSquares(p: readonly Point2[]) {
  const signed = p.reduce((n, a, i) => {
    const b = p[(i + 1) % p.length];
    return n + a[0] * b[1] - a[1] * b[0];
  }, 0);
  return p.map((a, i) => {
    const b = p[(i + 1) % p.length],
      d = subtract(b, a),
      out: Point2 = signed > 0 ? [d[1], -d[0]] : [-d[1], d[0]];
    return [a, b, add(b, out), add(a, out)];
  });
}
/** Counterclockwise mathematical angles; wraps to a single positive revolution. */
export function arc(
  start: number,
  end: number,
  r = 85,
  center: Point2 = [180, 140],
) {
  const sweep = (((end - start) % 360) + 360) % 360,
    a = polar(start, r, center),
    b = polar(start + sweep, r, center);
  if (sweep === 0 && end !== start)
    return `${path([a])} A${r},${r} 0 1 0 ${polar(start + 180, r, center).join(",")} A${r},${r} 0 1 0 ${a.join(",")}`;
  return `${path([a])} A${r},${r} 0 ${sweep > 180 ? 1 : 0} 0 ${b.join(",")}`;
}
export function evaluateCurve(curve: Curve, x: number) {
  const a = curve.a ?? 1,
    b = curve.b ?? 0,
    c = curve.c ?? 0,
    shift = curve.shift ?? [0, 0],
    t = x - shift[0];
  if (curve.kind === "linear") return a * t + b + shift[1];
  if (curve.kind === "quadratic") return a * t * t + b * t + c + shift[1];
  if (curve.kind === "exponential") return a * Math.exp(t) + b + shift[1];
  return t > 0 ? a * Math.log(t) + b + shift[1] : NaN;
}
