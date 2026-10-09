import { useId } from "react";
import { Edge, GeometryCanvas, Label, Vertex } from "./GeometryCanvas";
import { add, evaluateCurve, midpoint, scale, niceTicks } from "./geometry";
import type { CoordinateSpec, Point2, VisualProps } from "./types";
export function CoordinatePlane({
  spec,
  ...props
}: { spec: CoordinateSpec } & VisualProps) {
  const clip = useId(),
    [xmin, xmax] = spec.xRange,
    [ymin, ymax] = spec.yRange;
  // Equal units on both axes preserve slopes, angles and geometric distance.
  const unit = Math.min(276 / (xmax - xmin), 184 / (ymax - ymin));
  const map = (p: Point2): Point2 => [
    180 + (p[0] - (xmin + xmax) / 2) * unit,
    138 - (p[1] - (ymin + ymax) / 2) * unit,
  ];
  const left = map([xmin, ymin])[0],
    right = map([xmax, ymax])[0],
    top = map([xmin, ymax])[1],
    bottom = map([xmin, ymin])[1];
  const hi = (id: string) => spec.highlights?.includes(id);
  const hasXAxis = ymin <= 0 && ymax >= 0,
    hasYAxis = xmin <= 0 && xmax >= 0,
    xAxis = 0,
    yAxis = 0;
  return (
    <GeometryCanvas {...spec} {...props}>
      <defs>
        <clipPath id={clip}>
          <rect x={left} y={top} width={right - left} height={bottom - top} />
        </clipPath>
      </defs>
      {niceTicks(xmin, xmax).map((x) => (
        <g key={`x${x}`}>
          <Edge a={map([x, ymin])} b={map([x, ymax])} dashed />
          <Label at={[map([x, 0])[0], bottom + 19]}>
            {Number(x.toPrecision(3))}
          </Label>
        </g>
      ))}
      {niceTicks(ymin, ymax).map((y) => (
        <g key={`y${y}`}>
          <Edge a={map([xmin, y])} b={map([xmax, y])} dashed />
          <Label at={[left - 19, map([0, y])[1]]}>
            {Number(y.toPrecision(3))}
          </Label>
        </g>
      ))}
      {hasXAxis && (
        <>
          <Edge a={map([xmin, xAxis])} b={map([xmax, xAxis])} arrow />
          <Label at={[right + 14, map([0, xAxis])[1]]}>x</Label>
        </>
      )}
      {hasYAxis && (
        <>
          <Edge a={map([yAxis, ymin])} b={map([yAxis, ymax])} arrow />
          <Label at={[map([yAxis, 0])[0], top - 17]}>y</Label>
        </>
      )}
      <g clipPath={`url(#${clip})`}>
        {spec.curves?.map((curve) => {
          let d = "",
            connected = false;
          for (let i = 0; i <= 240; i++) {
            const x = xmin + ((xmax - xmin) * i) / 240,
              y = evaluateCurve(curve, x);
            if (
              !Number.isFinite(y) ||
              y < ymin - (ymax - ymin) ||
              y > ymax + (ymax - ymin)
            ) {
              connected = false;
              continue;
            }
            const p = map([x, y]);
            d += `${connected ? "L" : "M"}${p.join(",")} `;
            connected = true;
          }
          return (
            <path
              key={curve.id}
              data-element={curve.id}
              className={`mv-edge mv-accent mv-draw ${hi(curve.id) ? "mv-highlight" : ""}`}
              d={d}
              pathLength="1"
            />
          );
        })}
        {spec.segments?.map((s) => {
          let a = s.from,
            b = s.to;
          if (s.line) {
            const dx = b[0] - a[0],
              dy = b[1] - a[1];
            if (Math.abs(dx) > 1e-9) {
              a = [xmin, s.from[1] + ((xmin - s.from[0]) * dy) / dx];
              b = [xmax, s.from[1] + ((xmax - s.from[0]) * dy) / dx];
            } else {
              a = [a[0], ymin];
              b = [a[0], ymax];
            }
          }
          return (
            <Edge
              key={s.id}
              id={s.id}
              a={map(a)}
              b={map(b)}
              arrow={s.vector}
              label={s.label}
              highlight={hi(s.id)}
            />
          );
        })}
        {spec.distance && (
          <Edge
            id="distance"
            a={map(spec.distance[0])}
            b={map(spec.distance[1])}
            label={`d = ${Math.hypot(spec.distance[1][0] - spec.distance[0][0], spec.distance[1][1] - spec.distance[0][1]).toFixed(2)}`}
            highlight
          />
        )}
      </g>
      {[...(spec.points ?? []), ...(spec.intersections ?? [])]
        .filter(
          (p) =>
            p.at[0] >= xmin &&
            p.at[0] <= xmax &&
            p.at[1] >= ymin &&
            p.at[1] <= ymax,
        )
        .map((p) => (
          <g key={p.id} data-element={p.id}>
            {p.projection && (
              <>
                {hasXAxis && (
                  <Edge a={map(p.at)} b={map([p.at[0], xAxis])} dashed />
                )}
                {hasYAxis && (
                  <Edge a={map(p.at)} b={map([yAxis, p.at[1]])} dashed />
                )}
              </>
            )}
            <Vertex
              at={map(p.at)}
              label={p.label ?? p.id}
              highlight={hi(p.id)}
            />
          </g>
        ))}
      {spec.midpoint && (
        <Vertex at={map(midpoint(...spec.midpoint))} label="M" />
      )}
      {spec.transformation &&
        (() => {
          const t = spec.transformation,
            angle = ((t.rotation ?? 0) * Math.PI) / 180,
            p = scale(t.point, t.scale ?? 1),
            q = add(
              [
                p[0] * Math.cos(angle) - p[1] * Math.sin(angle),
                p[0] * Math.sin(angle) + p[1] * Math.cos(angle),
              ],
              t.translate,
            );
          return (
            <g data-element="transformation">
              <Edge a={map(t.point)} b={map(q)} dashed arrow label="T" />
              <Vertex at={map(q)} label="A′" />
            </g>
          );
        })()}
    </GeometryCanvas>
  );
}
