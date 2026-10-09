import { Edge, GeometryCanvas, Label, Vertex } from "./GeometryCanvas";
import { arc, polar } from "./geometry";
import type { UnitCircleSpec, VisualProps } from "./types";
import { useAnimatedNumber } from "./useAnimatedNumber";
export function UnitCircle({
  spec,
  ...props
}: { spec: UnitCircleSpec } & VisualProps) {
  const animated = useAnimatedNumber(spec.degrees, props.animate ?? true),
    degree = ((animated % 360) + 360) % 360,
    p = polar(degree),
    theta = (degree * Math.PI) / 180,
    sin = Math.sin(theta),
    cos = Math.cos(theta);
  return (
    <GeometryCanvas {...spec} {...props}>
      <circle className="mv-edge" cx="180" cy="140" r="85" />
      <Edge a={[60, 140]} b={[302, 140]} arrow />
      <Edge a={[180, 248]} b={[180, 30]} arrow />
      <Label at={[315, 140]}>x</Label>
      <Label at={[180, 17]}>y</Label>
      {spec.standardAngles &&
        [
          0, 30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315,
          330,
        ].map((n) => (
          <g key={n}>
            <circle
              className="mv-point"
              r="2"
              cx={polar(n)[0]}
              cy={polar(n)[1]}
            />
            {n % 90 === 0 && <Label at={polar(n, 104)}>{n}°</Label>}
          </g>
        ))}
      <path
        className="mv-fill"
        d={`M180 140 L${polar(0, 26).join(",")} ${arc(0, degree, 26).replace(/^M[^ ]+/, "")} Z`}
      />
      <Edge id="radius" a={[180, 140]} b={p} highlight />
      <Label at={[75, 24]}>cos = {cos.toFixed(2)}</Label>
      <Label at={[282, 24]}>sin = {sin.toFixed(2)}</Label>
      <Edge
        id="cos"
        a={[180, 140]}
        b={[p[0], 140]}
        highlight={spec.highlights?.includes("cos")}
      />
      <Edge
        id="sin"
        a={[p[0], 140]}
        b={p}
        highlight={spec.highlights?.includes("sin")}
      />
      <Edge a={p} b={[180, p[1]]} dashed />
      <Vertex at={p} label="P" />
      <Label at={[80, 258]}>θ = {Math.round(degree)}°</Label>
      {spec.tangent &&
        (Math.abs(cos) < 1e-5 ? (
          <Label at={[260, 258]}>tan: ∄</Label>
        ) : (
          <>
            {Math.abs(sin / cos) <= 1.2 && (
              <Edge
                id="tangent"
                a={[265, 140]}
                b={[265, 140 - (85 * sin) / cos]}
                dashed
                highlight={spec.highlights?.includes("tangent")}
              />
            )}
            <Label at={[255, 258]}>tan = {(sin / cos).toFixed(2)}</Label>
          </>
        ))}
    </GeometryCanvas>
  );
}
