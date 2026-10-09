import { MathVisual } from "../../mathVisuals/MathVisual";
import { Edge, GeometryCanvas, Vertex } from "../../mathVisuals/GeometryCanvas";
import { fit } from "../../mathVisuals/geometry";
import { projectVectorPair, type GeometryDiagram } from "./model";
/** Native canonical specs pass through unchanged. PR #33 only lacks a 3D-vector renderer. */
export function GeometryEngineAdapter({diagram}:{diagram:GeometryDiagram}) {
  if(diagram.type!=="vector3d") return <MathVisual visual={diagram} theme="paper" animate={false}/>;
  const points=projectVectorPair(diagram.from,diagram.to),map=fit(points);
  return <GeometryCanvas {...diagram} theme="paper" animate={false}>
    <Edge id="vector" a={map(points[0])} b={map(points[1])} label={diagram.label} arrow/>
    <Vertex at={map(points[0])} label="A"/><Vertex at={map(points[1])} label="B"/>
  </GeometryCanvas>;
}

