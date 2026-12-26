import { Edge, GeometryCanvas, Label, Vertex } from "./GeometryCanvas";
import { add, arc, polar, scale, subtract, angleAt } from "./geometry";
import type { CircleSpec, VisualProps, Point2 } from "./types";
export function CircleDiagram({
  spec,
  ...props
}: { spec: CircleSpec } & VisualProps) {
  const center: Point2 = [180, 140],
    hi = (id: string) => spec.highlights?.includes(id),
    wrap = (id: string, child: React.ReactNode) => (
      <g data-element={id} className={hi(id) ? "mv-highlight" : ""}>
        {child}
      </g>
    );
  return (
    <GeometryCanvas {...spec} {...props}>
      {spec.sector &&
        wrap(
          "sector",
          <path
            className="mv-fill"
            d={`M180 140 L${polar(spec.sector[0]).join(",")} ${arc(...spec.sector).replace(/^M[^ ]+/, "")} Z`}
          />,
        )}
      <circle
        className="mv-edge mv-draw"
        cx="180"
        cy="140"
        r="85"
        pathLength="1"
      />
      <Vertex at={center} label="O" />
      {spec.radius !== undefined && (
        <Edge
          id="radius"
          a={center}
          b={polar(0)}
          label={`r = ${spec.radius}`}
          highlight={hi("radius")}
        />
      )}
      {spec.diameter && (
        <Edge
          id="diameter"
          a={polar(180)}
          b={polar(0)}
          label="d"
          highlight={hi("diameter")}
        />
      )}
      {spec.chord && (
        <Edge
          id="chord"
          a={polar(spec.chord[0])}
          b={polar(spec.chord[1])}
          label="AB"
          highlight={hi("chord")}
        />
      )}
      {spec.secant && (
        <Edge
          id="secant"
          a={add(
            polar(spec.secant[0]),
            scale(subtract(polar(spec.secant[0]), polar(spec.secant[1])), 0.28),
          )}
          b={add(
            polar(spec.secant[1]),
            scale(subtract(polar(spec.secant[1]), polar(spec.secant[0])), 0.28),
          )}
          label="s"
          highlight={hi("secant")}
        />
      )}
      {spec.tangent !== undefined &&
        (() => {
          const p = polar(spec.tangent),
            d = subtract(p, center),
            t = scale([-d[1], d[0]], 1.25);
          return (
            <g data-element="tangent">
              <Edge a={center} b={p} dashed />
              <Edge
                a={subtract(p, t)}
                b={add(p, t)}
                label="t ⟂ r"
                highlight={hi("tangent")}
              />
              <Vertex at={p} label="T" />
            </g>
          );
        })()}
      {spec.arc &&
        wrap(
          "arc",
          <path className="mv-edge mv-accent" d={arc(...spec.arc)} />,
        )}
      {spec.centralAngle &&
        wrap(
          "centralAngle",
          <>
            <Edge a={center} b={polar(spec.centralAngle[0])} />
            <Edge a={center} b={polar(spec.centralAngle[1])} />
            <path className="mv-edge" d={arc(...spec.centralAngle, 30)} />
            <Label
              at={polar(
                spec.centralAngle[0] +
                  ((((spec.centralAngle[1] - spec.centralAngle[0]) % 360) +
                    360) %
                    360) /
                    2,
                50,
              )}
            >
              α
            </Label>
          </>,
        )}
      {spec.inscribedAngle &&
        (() => {
          const [a, v, b] = spec.inscribedAngle;
          return wrap(
            "inscribedAngle",
            <>
              <Edge a={polar(a)} b={polar(v)} />
              <Edge a={polar(v)} b={polar(b)} />
              <Vertex at={polar(v)} label="P" />
              <path
                className="mv-edge"
                d={angleAt(polar(v), polar(a), polar(b), 18)}
              />
              <Label at={polar(v, 62)}>β</Label>
            </>,
          );
        })()}
    </GeometryCanvas>
  );
}
