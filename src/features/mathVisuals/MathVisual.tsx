import type { VisualProps, MathVisualSpec } from "./types";
import { isMathVisualSpec } from "./validation";
import { TriangleDiagram } from "./TriangleDiagram";
import { AngleDiagram } from "./AngleDiagram";
import { QuadrilateralDiagram } from "./QuadrilateralDiagram";
import { CircleDiagram } from "./CircleDiagram";
import { CoordinatePlane } from "./CoordinatePlane";
import { NumberLine } from "./NumberLine";
import { UnitCircle } from "./UnitCircle";
import { VectorDiagram } from "./VectorDiagram";
import { SolidDiagram } from "./SolidDiagram";
export function MathVisual({
  visual,
  ...props
}: { visual: MathVisualSpec | unknown } & VisualProps) {
  if (!isMathVisualSpec(visual))
    return (
      <p className="mv-error" role="status">
        Сызба қолжетімсіз / Схема недоступна
      </p>
    );
  switch (visual.type) {
    case "triangle":
      return <TriangleDiagram spec={visual} {...props} />;
    case "angle":
      return <AngleDiagram spec={visual} {...props} />;
    case "quadrilateral":
      return <QuadrilateralDiagram spec={visual} {...props} />;
    case "circle":
      return <CircleDiagram spec={visual} {...props} />;
    case "coordinate_plane":
    case "function":
      return <CoordinatePlane spec={visual} {...props} />;
    case "number_line":
      return <NumberLine spec={visual} {...props} />;
    case "unit_circle":
      return <UnitCircle spec={visual} {...props} />;
    case "vector":
      return <VectorDiagram spec={visual} {...props} />;
    case "solid":
      return <SolidDiagram spec={visual} {...props} />;
  }
}
