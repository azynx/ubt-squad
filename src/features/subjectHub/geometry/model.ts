import { isMathVisualSpec } from "../../mathVisuals/validation";
import type { MathVisualSpec, Point3, VisualBase } from "../../mathVisuals/types";

/** Canonical PR #33 spec plus the missing bounded 3D-vector presentation adapter. */
export interface Vector3DSpec extends VisualBase {
  type: "vector3d";
  from: Point3;
  to: Point3;
  label: string;
  secondTo?: Point3;
  secondLabel?: string;
}
export type GeometryDiagram = MathVisualSpec | Vector3DSpec;
const fields: Record<string, string[]> = {
  triangle: ["points","vertices","sides","angles","rightAngle","equalSides","altitude","median","bisector","area","squares"],
  angle: ["degrees","label"],
  quadrilateral: ["points","vertices","diagonal","area"],
  circle: ["radius","diameter","chord","tangent","secant","arc","centralAngle","inscribedAngle","sector"],
  coordinate_plane: ["xRange","yRange","points","segments","curves","distance","midpoint","transformation","intersections"],
  function: ["xRange","yRange","points","segments","curves","distance","midpoint","transformation","intersections"],
  number_line: ["range","intervals"],
  unit_circle: ["degrees","tangent","standardAngles"],
  vector: ["a","b","operation","scalar","showAngle"],
  vector3d: ["from","to","label","secondTo","secondLabel"],
  solid: ["kind","dimensions","vertices","height","diagonal","radius","section"],
};
const baseFields = ["version","type","title","description","highlights","annotations"];
const object = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
/** Factory/DTO boundary: no executable fields, excessive nesting or nonfinite values. */
function bounded(v: unknown, depth = 0): boolean {
  if(depth > 8) return false;
  if(v === null || typeof v === "boolean") return true;
  if(typeof v === "number") return Number.isFinite(v) && Math.abs(v) <= 10000;
  if(typeof v === "string") return v.length <= 400;
  if(Array.isArray(v)) return v.length <= 40 && v.every(x => bounded(x, depth+1));
  return object(v) && Object.entries(v).every(([k,x]) => !["__proto__","constructor","prototype","onload","onclick","html","svg","url","src"].includes(k.toLowerCase()) && bounded(x, depth+1));
}
export function geometryErrors(input: unknown): string[] {
  if(!object(input) || !fields[input.type as string]) return ["Invalid or unsupported geometry diagram"];
  if(!bounded(input) || Object.keys(input).some(k => ![...baseFields,...fields[input.type as string]].includes(k)))
    return ["Invalid geometry fields or bounds"];
  if(["area","squares","diagonal","height","section","showAngle","diameter","standardAngles"].some(k => input[k] !== undefined && typeof input[k] !== "boolean"))
    return ["Invalid geometry flags"];
  if(input.type === "unit_circle" && input.tangent !== undefined && typeof input.tangent !== "boolean") return ["Invalid geometry flags"];
  if(input.type === "solid" && input.radius !== undefined && typeof input.radius !== "boolean") return ["Invalid geometry flags"];
  if(input.type === "vector3d") {
    const coords = [input.from,input.to,...(input.secondTo===undefined?[]:[input.secondTo])];
    return isMathVisualSpec({version:input.version,title:input.title,description:input.description,highlights:input.highlights,annotations:input.annotations,type:"angle",degrees:45}) &&
      input.version===1 && typeof input.title==="string" && !!input.title.trim() &&
      typeof input.description==="string" && !!input.description.trim() && typeof input.label==="string" &&
      (input.secondTo===undefined ? input.secondLabel===undefined : typeof input.secondLabel==="string" && !!input.secondLabel.trim()) &&
      coords.every(a => Array.isArray(a) && a.length===3 && a.every(n => typeof n==="number" && Number.isFinite(n))) &&
      (input.from as number[]).some((n,i)=>n!==(input.to as number[])[i]) &&
      (input.secondTo===undefined || (input.from as number[]).some((n,i)=>n!==(input.secondTo as number[])[i]))
      ? [] : ["Invalid 3D vector diagram"];
  }
  try { return isMathVisualSpec(input) ? [] : ["Invalid or unsupported geometry diagram"]; }
  catch { return ["Invalid or unsupported geometry diagram"]; }
}
export function isGeometryVisual(v: unknown): v is {kind:"geometry";diagram:GeometryDiagram} {
  return object(v) && Object.keys(v).every(k=>["kind","diagram"].includes(k)) && v.kind==="geometry" && geometryErrors(v.diagram).length===0;
}
/** Worked-solution renderers belong in LEARN, not pre-answer assessment diagrams. */
export function assessmentGeometryErrors(d: GeometryDiagram): string[] {
  const solved = (d.type==="vector" && (d.operation!==undefined || d.showAngle)) ||
    ((d.type==="coordinate_plane" || d.type==="function") && (d.distance || d.midpoint || d.transformation)) ||
    (d.type==="unit_circle" && d.tangent) ||
    (d.type==="solid" && d.section);
  return solved ? ["Assessment visual includes a computed solution or schematic section"] : [];
}
export const radians = (angle:number) => angle*Math.PI/180;
export function circlePoint(angle:number,radius:number):[number,number] {
  return [Math.cos(radians(angle))*radius,Math.sin(radians(angle))*radius];
}
export function projectVector(p:readonly number[]):[number,number] {
  return [p[0]-(p[2]??0)*.5,p[1]-(p[2]??0)*.35];
}
/** A nonzero vector aligned to the default view must remain visible. */
export function projectVectorPair(from:readonly number[],to:readonly number[]):[[number,number],[number,number]] {
  const a=projectVector(from),b=projectVector(to);
  if(Math.hypot(a[0]-b[0],a[1]-b[1])>1e-8) return [a,b];
  const axes = Math.abs(to[0]-from[0])+Math.abs(to[1]-from[1])>1e-8?[0,1]:[0,2];
  return [[from[axes[0]],from[axes[1]]],[to[axes[0]],to[axes[1]]]];
}
