import { Edge, GeometryCanvas, Vertex } from "./GeometryCanvas";
import { fit, path } from "./geometry";
import type { QuadrilateralSpec, VisualProps } from "./types";
export function QuadrilateralDiagram({
  spec,
  ...props
}: { spec: QuadrilateralSpec } & VisualProps) {
  const p = spec.points.map(fit(spec.points));
  return (
    <GeometryCanvas {...spec} {...props}>
      {spec.area && <path className="mv-fill" d={path(p, true)} />}{" "}
      {p.map((a, i) => (
        <g key={i}>
          <Edge
            id={`side:${i}`}
            a={a}
            b={p[(i + 1) % 4]}
            highlight={spec.highlights?.includes(`side:${i}`)}
          />
          <Vertex at={a} label={spec.vertices?.[i] ?? "ABCD"[i]} />
        </g>
      ))}
      {spec.diagonal && (
        <Edge
          id="diagonal"
          a={p[0]}
          b={p[2]}
          dashed
          label="d"
          highlight={spec.highlights?.includes("diagonal")}
        />
      )}
    </GeometryCanvas>
  );
}
