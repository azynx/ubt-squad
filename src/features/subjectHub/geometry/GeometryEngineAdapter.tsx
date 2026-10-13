import { MathVisual } from "../../mathVisuals/MathVisual";
import { Edge, GeometryCanvas, Vertex, Label } from "../../mathVisuals/GeometryCanvas";
import { fit } from "../../mathVisuals/geometry";
import { projectVectorPair, projectVector, type GeometryDiagram } from "./model";
import type { Point2 } from "../../mathVisuals/types";
/** Native canonical specs pass through unchanged. PR #33 only lacks a 3D-vector renderer. */
export function GeometryEngineAdapter({diagram}:{diagram:GeometryDiagram}) {
  if(diagram.type!=="vector3d") return <MathVisual visual={diagram} theme="paper" animate={false}/>;
  const vertices=[diagram.from,diagram.to,...(diagram.secondTo?[diagram.secondTo]:[])];
  // One common projection preserves relative directions for both vectors.
  const projections:((p:readonly number[])=>Point2)[]=[projectVector,(p)=>[p[0],p[2]],(p)=>[p[1],p[2]],(p)=>[p[0]+.31*p[2],p[1]+.73*p[2]]];
  const nonzero=(p:(v:readonly number[])=>Point2)=>vertices.slice(1).every(v=>Math.hypot(p(v)[0]-p(diagram.from)[0],p(v)[1]-p(diagram.from)[1])>0);
  const a=diagram.to.map((n,i)=>n-diagram.from[i]),b=diagram.secondTo?.map((n,i)=>n-diagram.from[i]);
  const independent=b && Math.hypot(a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0])>0;
  // Independent spatial directions must not appear collinear in the chosen view.
  const projection=projections.find(p=>{
    if(!nonzero(p))return false;
    if(!independent)return true;
    const o=p(diagram.from),x=p(diagram.to),y=p(diagram.secondTo!);
    return Math.abs((x[0]-o[0])*(y[1]-o[1])-(x[1]-o[1])*(y[0]-o[0]))>1e-8*Math.hypot(x[0]-o[0],x[1]-o[1])*Math.hypot(y[0]-o[0],y[1]-o[1]);
  }) ?? projections.find(nonzero) ?? projectVector;
  const points=diagram.secondTo?vertices.map(projection) as Point2[]:projectVectorPair(diagram.from,diagram.to),map=fit(points);
  const origin=diagram.from.every(v=>v===0);
  return <GeometryCanvas {...diagram} theme="paper" animate={false}>
    <Edge id="vector" a={map(points[0])} b={map(points[1])} label={diagram.secondTo?'a':diagram.label} arrow/>
    <Vertex at={map(points[0])} label={origin?'O':'A'}/><Vertex at={map(points[1])} label={origin?'A':'B'}/>
    {diagram.secondTo&&<><Edge id="second-vector" a={map(points[0])} b={map(points[2])} label="b" arrow dashed/><Vertex at={map(points[2])} label={origin?'B':'C'}/><Label at={[180,244]}>{diagram.label}</Label><Label at={[180,264]}>{diagram.secondLabel}</Label></>}
    <Label at={[180,24]}>Проекция: бұрышты сызбадан өлшеме.</Label>
  </GeometryCanvas>;
}
