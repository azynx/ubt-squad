import { Edge, GeometryCanvas, Label, Vertex } from "./GeometryCanvas";
import {
  add,
  fit,
  foot,
  length,
  midpoint,
  path,
  scale,
  subtract,
  sideSquares,
} from "./geometry";
import type { TriangleSpec, VisualProps, Point2 } from "./types";
export function TriangleDiagram({
  spec,
  ...props
}: { spec: TriangleSpec } & VisualProps) {
  const squares = spec.squares ? sideSquares(spec.points) : [],
    map = fit([...spec.points, ...squares.flat()]),
    p = spec.points.map(map),
    hi = (id: string) => spec.highlights?.includes(id),
    centroid = scale(p.reduce(add, [0, 0]), 1 / 3);
  return (
    <GeometryCanvas {...spec} {...props}>
      {squares.map((square, i) => (
        <g
          key={`square${i}`}
          data-element={`square:${i}`}
          className="mv-square"
          style={{ animationDelay: `${i * 160}ms` }}
        >
          <path className="mv-fill" d={path(square.map(map), true)} />
          <Label at={map(scale(square.reduce(add, [0, 0]), 0.25))}>
            {spec.sides?.[i] ?? ["c", "a", "b"][i]}²
          </Label>
        </g>
      ))}
      {spec.area && (
        <path className="mv-fill" data-element="area" d={path(p, true)} />
      )}
      {p.map((a, i) => {
        const b = p[(i + 1) % 3],
          m = midpoint(a, b),
          d = subtract(b, a),
          n = scale([-d[1], d[0]], 5 / length(d));
        return (
          <g key={i}>
            <Edge id={`side:${i}`} a={a} b={b} highlight={hi(`side:${i}`)} />
            {!spec.squares && spec.sides?.[i] && (
              <Label at={add(m, scale(subtract(m, centroid), 0.22))}>
                {spec.sides[i]}
              </Label>
            )}
            {spec.equalSides?.some((side) => side === i) && (
              <Edge a={subtract(m, n)} b={add(m, n)} />
            )}
          </g>
        );
      })}
      {(["altitude", "median", "bisector"] as const).map((kind) => {
        const i = spec[kind];
        if (i === undefined) return null;
        const a = spec.points[(i + 1) % 3],
          b = spec.points[(i + 2) % 3],
          v = spec.points[i];
        let target: Point2 = midpoint(a, b);
        if (kind === "altitude") target = foot(v, a, b);
        if (kind === "bisector") {
          const av = length(subtract(a, v)),
            bv = length(subtract(b, v));
          target = scale(add(scale(a, bv), scale(b, av)), 1 / (av + bv));
        }
        return (
          <g key={kind} data-element={kind} className="mv-construction">
            <Edge
              a={p[i]}
              b={map(target)}
              dashed
              label={kind === "altitude" ? "h" : kind === "median" ? "m" : "ℓ"}
              highlight={hi(kind)}
            />
          </g>
        );
      })}
      {p.map((at, i) => {
        const u = scale(
            subtract(p[(i + 1) % 3], at),
            1 / length(subtract(p[(i + 1) % 3], at)),
          ),
          v = scale(
            subtract(p[(i + 2) % 3], at),
            1 / length(subtract(p[(i + 2) % 3], at)),
          );
        const radius = Math.min(
          22,
          length(subtract(p[(i + 1) % 3], at)) / 4,
          length(subtract(p[(i + 2) % 3], at)) / 4,
        );
        const a = add(at, scale(u, radius)),
          b = add(at, scale(v, radius)),
          q = add(at, scale(add(u, v), radius));
        return (
          <g
            key={i}
            className={hi(`angle:${i}`) ? "mv-highlight mv-pulse" : ""}
            data-element={`angle:${i}`}
          >
            {spec.rightAngle === i ? (
              <path className="mv-edge" d={path([a, q, b])} />
            ) : !spec.squares ? (
              <path
                className="mv-edge"
                d={`M${a.join(",")} Q${add(at, scale(add(u, v), radius * 0.64)).join(",")} ${b.join(",")}`}
              />
            ) : null}
            {spec.angles?.[i] && (
              <Label at={add(at, scale(add(u, v), 35))}>{spec.angles[i]}</Label>
            )}
            <Vertex at={at} highlight={hi(`vertex:${i}`)} />
            <Label
              at={add(
                at,
                scale(
                  subtract(at, centroid),
                  20 / length(subtract(at, centroid)),
                ),
              )}
            >
              {spec.vertices?.[i] ?? ["A", "B", "C"][i]}
            </Label>
          </g>
        );
      })}
    </GeometryCanvas>
  );
}
