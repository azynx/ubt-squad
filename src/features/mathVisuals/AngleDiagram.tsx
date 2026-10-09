import { GeometryCanvas, Edge, Label } from "./GeometryCanvas";
import { arc, polar } from "./geometry";
import type { AngleSpec, VisualProps } from "./types";
export function AngleDiagram({
  spec,
  ...props
}: { spec: AngleSpec } & VisualProps) {
  return (
    <GeometryCanvas {...spec} {...props}>
      <Edge a={[180, 140]} b={polar(0, 120)} />
      <Edge a={[180, 140]} b={polar(spec.degrees, 120)} />
      <path
        className="mv-edge mv-accent mv-pulse"
        d={arc(0, spec.degrees, 35)}
      />
      <Label at={polar(spec.degrees / 2, 65)}>
        {spec.label ?? `${spec.degrees}°`}
      </Label>
    </GeometryCanvas>
  );
}
