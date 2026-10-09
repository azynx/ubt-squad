import { Edge, GeometryCanvas, Label, Vertex } from "./GeometryCanvas";
import { fit, path } from "./geometry";
import type { Point2, Point3, SolidSpec, VisualProps } from "./types";
/** Shared axonometric projection leaves 3D coordinates available to future vector renderers. */
export const project3D = ([x, y, z]: Point3): Point2 => [
  x - y * 0.55,
  z + y * 0.4,
];
export function SolidDiagram({
  spec,
  ...props
}: { spec: SolidSpec } & VisualProps) {
  const hi = (id: string) => spec.highlights?.includes(id);
  if (["cylinder", "cone", "sphere"].includes(spec.kind))
    return (
      <GeometryCanvas {...spec} {...props}>
        {spec.kind === "sphere" ? (
          <>
            <circle
              className="mv-edge mv-draw"
              cx="180"
              cy="140"
              r="82"
              pathLength="1"
            />
            <ellipse
              className="mv-edge mv-dashed"
              cx="180"
              cy="140"
              rx="82"
              ry="25"
            />
            <ellipse
              className="mv-edge mv-dashed"
              cx="180"
              cy="140"
              rx="26"
              ry="82"
            />
          </>
        ) : (
          <>
            {spec.kind === "cylinder" ? (
              <>
                <ellipse className="mv-edge" cx="180" cy="65" rx="76" ry="24" />
                <Edge
                  id="edge:0"
                  a={[104, 65]}
                  b={[104, 212]}
                  highlight={hi("edge:0")}
                />
                <Edge
                  id="edge:1"
                  a={[256, 65]}
                  b={[256, 212]}
                  highlight={hi("edge:1")}
                />
              </>
            ) : (
              <>
                <Edge
                  id="edge:0"
                  a={[180, 45]}
                  b={[104, 212]}
                  highlight={hi("edge:0")}
                />
                <Edge
                  id="edge:1"
                  a={[180, 45]}
                  b={[256, 212]}
                  highlight={hi("edge:1")}
                />
                <Vertex at={[180, 45]} label={spec.vertices?.[0] ?? "S"} />
              </>
            )}
            <path
              className="mv-edge mv-dashed"
              d="M104 212 A76 24 0 0 1 256 212"
            />
            <path className="mv-edge" d="M104 212 A76 24 0 0 0 256 212" />
          </>
        )}
        {hi("face:0") &&
          (spec.kind === "sphere" ? (
            <circle
              data-element="face:0"
              className="mv-fill"
              cx="180"
              cy="140"
              r="82"
            />
          ) : (
            <path
              data-element="face:0"
              className="mv-fill"
              d={
                spec.kind === "cone"
                  ? "M180 45 L104 212 A76 24 0 0 0 256 212 Z"
                  : "M104 65 L104 212 A76 24 0 0 0 256 212 L256 65 A76 24 0 0 1 104 65 Z"
              }
            />
          ))}
        {spec.radius && (
          <Edge
            id="radius"
            a={[180, spec.kind === "sphere" ? 140 : 212]}
            b={[
              spec.kind === "sphere" ? 262 : 256,
              spec.kind === "sphere" ? 140 : 212,
            ]}
            label="r"
            highlight={hi("radius")}
          />
        )}
        {spec.height && spec.kind !== "sphere" && (
          <Edge
            id="height"
            a={[180, spec.kind === "cone" ? 45 : 65]}
            b={[180, 212]}
            dashed
            label="h"
            highlight={hi("height")}
          />
        )}
        {spec.section && (
          <g data-element="section">
            <ellipse
              className="mv-section"
              cx="180"
              cy="150"
              rx={spec.kind === "cone" ? 48 : 76}
              ry="22"
            />
            <Label at={[285, 150]}>σ</Label>
          </g>
        )}
      </GeometryCanvas>
    );
  const [w, d, h] =
    spec.kind === "cube" ? [1, 1, 1] : (spec.dimensions ?? [2, 1.4, 2]);
  const triangle = spec.kind === "prism";
  const coords: Point3[] =
    spec.kind === "pyramid"
      ? [
          [0, 0, 0],
          [w, 0, 0],
          [w, d, 0],
          [0, d, 0],
          [w / 2, d / 2, h],
        ]
      : triangle
        ? [
            [0, 0, 0],
            [w, 0, 0],
            [w / 2, d, 0],
            [0, 0, h],
            [w, 0, h],
            [w / 2, d, h],
          ]
        : [
            [0, 0, 0],
            [w, 0, 0],
            [w, d, 0],
            [0, d, 0],
            [0, 0, h],
            [w, 0, h],
            [w, d, h],
            [0, d, h],
          ];
  const raw = coords.map(project3D),
    map = fit(raw),
    p = raw.map(map);
  const edges =
    spec.kind === "pyramid"
      ? [
          [0, 1],
          [1, 2],
          [2, 3],
          [3, 0],
          [0, 4],
          [1, 4],
          [2, 4],
          [3, 4],
        ]
      : triangle
        ? [
            [0, 1],
            [1, 2],
            [2, 0],
            [3, 4],
            [4, 5],
            [5, 3],
            [0, 3],
            [1, 4],
            [2, 5],
          ]
        : [
            [0, 1],
            [1, 2],
            [2, 3],
            [3, 0],
            [4, 5],
            [5, 6],
            [6, 7],
            [7, 4],
            [0, 4],
            [1, 5],
            [2, 6],
            [3, 7],
          ];
  const faces =
    spec.kind === "pyramid"
      ? [
          [0, 1, 4],
          [1, 2, 4],
          [2, 3, 4],
          [3, 0, 4],
          [0, 1, 2, 3],
        ]
      : triangle
        ? [
            [0, 1, 4, 3],
            [1, 2, 5, 4],
            [0, 1, 2],
            [3, 4, 5],
          ]
        : [
            [0, 1, 5, 4],
            [1, 2, 6, 5],
            [4, 5, 6, 7],
            [0, 1, 2, 3],
          ];
  return (
    <GeometryCanvas {...spec} {...props}>
      {faces.map((indices, i) => (
        <path
          key={i}
          data-element={`face:${i}`}
          d={path(
            indices.map((n) => p[n]),
            true,
          )}
          className={hi(`face:${i}`) ? "mv-fill mv-highlight" : "mv-face"}
        />
      ))}
      {edges.map(([a, b], i) => (
        <Edge
          key={i}
          id={`edge:${i}`}
          a={p[a]}
          b={p[b]}
          dashed={i === 2 || i === 3}
          highlight={hi(`edge:${i}`)}
        />
      ))}
      {p.map((at, i) => (
        <Vertex key={i} at={at} label={spec.vertices?.[i] ?? "ABCDEFGH"[i]} />
      ))}
      {spec.height && (
        <Edge
          id="height"
          a={map(project3D([w / 2, d / 2, 0]))}
          b={map(project3D([w / 2, d / 2, h]))}
          dashed
          label="h"
          highlight={hi("height")}
        />
      )}
      {spec.diagonal && (
        <Edge
          id="diagonal"
          a={p[0]}
          b={p[spec.kind === "pyramid" ? 4 : triangle ? 5 : 6]}
          dashed
          label="d"
          highlight={hi("diagonal")}
        />
      )}
      {spec.section && (
        <g data-element="section">
          <path
            className="mv-section"
            d={path(
              (
                [
                  [0, 0, h / 2],
                  [w, 0, h / 2],
                  [w, d, h / 2],
                  [0, d, h / 2],
                ] as Point3[]
              ).map((q) => map(project3D(q))),
              true,
            )}
          />
          <Label at={[300, 140]}>σ</Label>
        </g>
      )}
    </GeometryCanvas>
  );
}
