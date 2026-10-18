import { Edge, GeometryCanvas, Label, Vertex } from "./GeometryCanvas";
import { add, dot, fit, length, scale, subtract, angleAt } from "./geometry";
import type { Point2, VectorSpec, VisualProps } from "./types";
export function VectorDiagram({
  spec,
  ...props
}: { spec: VectorSpec } & VisualProps) {
  const zero: Point2 = [0, 0],
    b = spec.b ?? [0, 0],
    result =
      spec.operation === "subtraction"
        ? subtract(spec.a, b)
        : spec.operation === "scalar"
          ? scale(spec.a, spec.scalar ?? 1)
          : add(spec.a, b);
  const projection =
    dot(spec.a, spec.a) > 0
      ? scale(spec.a, dot(spec.a, b) / dot(spec.a, spec.a))
      : zero;
  const map = fit([
      zero,
      spec.a,
      ...(spec.b ? [b] : []),
      ...(spec.operation === "dot"
        ? [projection]
        : spec.operation
          ? [result]
          : []),
    ]),
    hi = (id: string) => spec.highlights?.includes(id);
  const angle =
    length(spec.a) * length(b) > 0
      ? (Math.acos(
          Math.max(
            -1,
            Math.min(1, dot(spec.a, b) / (length(spec.a) * length(b))),
          ),
        ) *
          180) /
        Math.PI
      : null;
  return (
    <GeometryCanvas {...spec} {...props}>
      <Edge
        id="a"
        a={map(zero)}
        b={map(spec.a)}
        arrow
        label={`a⃗ (${spec.a.join("; ")})`}
        highlight={hi("a")}
      />
      {spec.b && (
        <Edge
          id="b"
          a={map(zero)}
          b={map(b)}
          arrow
          label={`b⃗ (${b.join("; ")})`}
          dashed
          highlight={hi("b")}
        />
      )}
      {spec.operation === "addition" && (
        <Edge
          id="transfer"
          a={map(spec.a)}
          b={map(result)}
          arrow
          dashed
          label="b⃗"
        />
      )}
      {spec.operation === "subtraction" && (
        <Edge
          id="transfer"
          a={map(b)}
          b={map(spec.a)}
          arrow
          dashed
          label="a⃗ − b⃗"
        />
      )}
      {spec.operation && spec.operation !== "dot" && (
        <Edge
          id="result"
          a={map(zero)}
          b={map(result)}
          arrow
          label="r⃗"
          highlight
        />
      )}
      {spec.operation === "dot" && (
        <>
          <Edge id="projection" a={map(b)} b={map(projection)} dashed />
          <Edge a={map(zero)} b={map(projection)} label="projₐ b⃗" highlight />
          <Label at={[180, 250]}>a⃗ · b⃗ = {dot(spec.a, b)}</Label>
        </>
      )}
      {spec.showAngle && (
        <g data-element="angle">
          {angle !== null && (
            <path
              className="mv-edge mv-accent"
              d={angleAt(map(zero), map(spec.a), map(b))}
            />
          )}
          <Label at={[180, 28]}>
            ∠(a⃗, b⃗) = {angle === null ? "∄" : `${angle.toFixed(1)}°`}
          </Label>
        </g>
      )}
      <Vertex at={map(zero)} label="O" />
    </GeometryCanvas>
  );
}
