import type { MathVisualSpec } from "./types";
const finite = (v: unknown): v is number =>
  typeof v === "number" && Number.isFinite(v) && Math.abs(v) <= 1e4;
const point = (v: any) => Array.isArray(v) && v.length === 2 && v.every(finite);
const range = (v: any) => point(v) && v[0] < v[1] && v[1] - v[0] >= 0.001;
const text = (v: unknown) => typeof v === "string" && v.length <= 400;
const list = (v: any, check: (v: any) => boolean) =>
  v === undefined || (Array.isArray(v) && v.length <= 40 && v.every(check));
const index = (v: any) => v === undefined || [0, 1, 2].includes(v);
const angles = (v: any, n = 2) =>
  v === undefined || (Array.isArray(v) && v.length === n && v.every(finite));
/** Strict enough to protect SVG and bounded sampling from corrupt/untrusted JSON. */
export function isMathVisualSpec(v: any): v is MathVisualSpec {
  if (
    !v ||
    v.version !== 1 ||
    !text(v.title) ||
    !text(v.description) ||
    !v.title.trim() ||
    !v.description.trim() ||
    !list(v.highlights, text) ||
    !list(
      v.annotations,
      (a) =>
        a &&
        text(a.id) &&
        point(a.at) &&
        a.at[0] >= 20 &&
        a.at[0] <= 340 &&
        a.at[1] >= 20 &&
        a.at[1] <= 260 &&
        text(a.label),
    )
  )
    return false;
  const labelLists = ["vertices", "sides", "angles"];
  if (["triangle", "quadrilateral"].includes(v.type)) {
    const n = v.type === "triangle" ? 3 : 4;
    if (
      !Array.isArray(v.points) ||
      v.points.length !== n ||
      !v.points.every(point)
    )
      return false;
    for (const key of labelLists)
      if (
        v[key] !== undefined &&
        (!Array.isArray(v[key]) || v[key].length !== n || !v[key].every(text))
      )
        return false;
    const area = Math.abs(
      v.points.reduce((s: number, p: number[], i: number) => {
        const q = v.points[(i + 1) % n];
        return s + p[0] * q[1] - p[1] * q[0];
      }, 0),
    );
    if (area < 1e-6) return false;
    if (v.type === "quadrilateral") return true;
    if (
      !["rightAngle", "altitude", "median", "bisector"].every((k) =>
        index(v[k]),
      ) ||
      !list(v.equalSides, (i) => [0, 1, 2].includes(i))
    )
      return false;
    if (v.equalSides?.length > 1) {
      const sizes = v.equalSides.map((i: number) =>
        Math.hypot(
          v.points[(i + 1) % 3][0] - v.points[i][0],
          v.points[(i + 1) % 3][1] - v.points[i][1],
        ),
      );
      if (
        sizes.some(
          (s: number) => Math.abs(s - sizes[0]) > 1e-6 * Math.max(1, sizes[0]),
        )
      )
        return false;
    }
    if (v.rightAngle !== undefined) {
      const i = v.rightAngle,
        p = v.points[i],
        a = v.points[(i + 1) % 3],
        b = v.points[(i + 2) % 3];
      if (
        Math.abs(
          (a[0] - p[0]) * (b[0] - p[0]) + (a[1] - p[1]) * (b[1] - p[1]),
        ) > 1e-6
      )
        return false;
    }
    return true;
  }
  if (v.type === "angle")
    return (
      finite(v.degrees) &&
      v.degrees > 0 &&
      v.degrees < 360 &&
      (v.label === undefined || text(v.label))
    );
  if (v.type === "circle")
    return (
      (v.radius === undefined || (finite(v.radius) && v.radius > 0)) &&
      ["chord", "secant", "arc", "centralAngle", "sector"].every((k) =>
        angles(v[k]),
      ) &&
      angles(v.inscribedAngle, 3) &&
      (v.tangent === undefined || finite(v.tangent))
    );
  if (["coordinate_plane", "function"].includes(v.type))
    return (
      range(v.xRange) &&
      range(v.yRange) &&
      ["points", "intersections"].every((k) =>
        list(
          v[k],
          (p) =>
            p &&
            text(p.id) &&
            point(p.at) &&
            (p.label === undefined || text(p.label)),
        ),
      ) &&
      list(
        v.segments,
        (s) =>
          s &&
          text(s.id) &&
          point(s.from) &&
          point(s.to) &&
          (!s.line || s.from[0] !== s.to[0] || s.from[1] !== s.to[1]) &&
          (s.label === undefined || text(s.label)),
      ) &&
      list(
        v.curves,
        (c) =>
          c &&
          text(c.id) &&
          ["linear", "quadratic", "exponential", "logarithmic"].includes(
            c.kind,
          ) &&
          ["a", "b", "c"].every((k) => c[k] === undefined || finite(c[k])) &&
          (c.shift === undefined || point(c.shift)),
      ) &&
      ["distance", "midpoint"].every(
        (k) =>
          v[k] === undefined ||
          (Array.isArray(v[k]) && v[k].length === 2 && v[k].every(point)),
      ) &&
      (v.transformation === undefined ||
        (v.transformation &&
          point(v.transformation.point) &&
          point(v.transformation.translate) &&
          ["scale", "rotation"].every(
            (k) =>
              v.transformation[k] === undefined || finite(v.transformation[k]),
          )))
    );
  if (v.type === "number_line")
    return (
      range(v.range) &&
      Array.isArray(v.intervals) &&
      v.intervals.length <= 4 &&
      v.intervals.every(
        (i: any) =>
          i &&
          (i.from === null || finite(i.from)) &&
          (i.to === null || finite(i.to)) &&
          (i.from === null || i.to === null || i.from <= i.to) &&
          (i.label === undefined || text(i.label)),
      )
    );
  if (v.type === "unit_circle") return finite(v.degrees);
  if (v.type === "vector")
    return (
      point(v.a) &&
      (v.b === undefined || point(v.b)) &&
      (v.scalar === undefined || finite(v.scalar)) &&
      (v.operation === undefined ||
        ["addition", "subtraction", "scalar", "dot"].includes(v.operation))
    );
  if (v.type === "solid")
    return (
      [
        "cube",
        "rectangular_prism",
        "prism",
        "pyramid",
        "cylinder",
        "cone",
        "sphere",
      ].includes(v.kind) &&
      (v.dimensions === undefined ||
        (Array.isArray(v.dimensions) &&
          v.dimensions.length === 3 &&
          v.dimensions.every((n: any) => finite(n) && n > 0))) &&
      list(v.vertices, text)
    );
  return false;
}
