import type { MathVisualSpec, Point2, Point3, SolidKind } from "../../src/features/mathVisuals/types";
import type { UnitContent } from "../../src/features/subjectHub/types";
import type { MathProductionPack } from "./mathBatchAContent";
export type Diagram = UnitContent["visual"];
export const diagram = (spec: Omit<MathVisualSpec,"version"|"title"|"description"> & Record<string,unknown>, description:string): Diagram => ({kind:"geometry",diagram:{version:1,title:"Геометриялық модель",description,...spec} as MathVisualSpec});
export const tri = (points:[Point2,Point2,Point2], description:string, extra:Record<string,unknown>={}):Diagram => diagram({type:"triangle",points,vertices:["A","B","C"],...extra},description);
export const quad = (points:[Point2,Point2,Point2,Point2], description:string):Diagram => diagram({type:"quadrilateral",points,vertices:["A","B","C","D"]},description);
export const circ = (description:string, extra:Record<string,unknown>={}):Diagram => diagram({type:"circle",...extra},description);
export const ang = (degrees:number, description:string):Diagram => diagram({type:"angle",degrees},description);
export const coord = (points:{id:string;at:Point2}[], description:string):Diagram => diagram({type:"coordinate_plane",xRange:[-8,8],yRange:[-8,8],points},description);
export const vec = (a:Point2,b:Point2|undefined,description:string):Diagram => diagram({type:"vector",a,...(b?{b}: {})},description);
export const vec3 = (a:Point3,b:Point3|undefined,description:string):Diagram => ({kind:"geometry",diagram:{version:1,type:"vector3d",title:"Кеңістіктегі векторлар",description,from:[0,0,0],to:a,label:`a=(${a.join(';')})`,...(b?{secondTo:b,secondLabel:`b=(${b.join(';')})`}: {})}});
/** Solids are explicitly schematic, not metric measurements from the projection. */
export const solid = (kind:SolidKind,description:string,extra:Record<string,unknown>={}):Diagram => diagram({type:"solid",kind,...extra},description+" Аксонометриялық сызба: ұзындық пен бұрышты суреттен өлшеме.");
/** Editorial typography only; never alters expressions, choice keys or coordinates. */
export function spaceGeometryProse(packs:MathProductionPack[]):void {
 const space=(s:string)=>s.replace(/([,;:])(?=[\p{L}])/gu,'$1 ').replace(/([.!?])(?=\p{L})/gu,'$1 ');
 for(const pack of packs) for(const {payload} of pack.items) {
  payload.title=space(payload.title);payload.body=space(payload.body);
  if(payload.prompt) payload.prompt=space(payload.prompt);
  if(payload.feedback) payload.feedback=space(payload.feedback);
  if(payload.visual?.kind==='geometry') payload.visual.diagram.description=space(payload.visual.diagram.description);
 }
}
