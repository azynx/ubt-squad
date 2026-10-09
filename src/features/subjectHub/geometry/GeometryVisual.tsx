import { lazy, Suspense, useState } from "react";
import type { HubLanguage } from "../types";
import { tr } from "../copy";
import { geometryErrors, type GeometryDiagram } from "./model";

const Engine = lazy(() => import("./GeometryEngineAdapter").then(m => ({default:m.GeometryEngineAdapter})));
/** Host interaction only; PR #33 remains the geometry renderer. No evidence or grading writes. */
export function GeometryVisual({diagram,language,allowExplore=false}:{
  diagram:GeometryDiagram;language:HubLanguage;allowExplore?:boolean;
}) {
  const [selected,setSelected]=useState<string|null>(null);
  const [angle,setAngle]=useState(diagram.type==="angle"?diagram.degrees:diagram.type==="unit_circle"?((diagram.degrees%360)+360)%360:45);
  if(geometryErrors(diagram).length) return <p role="status">{tr(language,"Сызба қолжетімсіз","Схема недоступна")}</p>;
  const adjustable=diagram.type==="angle"||diagram.type==="unit_circle";
  const visual:GeometryDiagram={
    ...diagram,
    ...(allowExplore && adjustable?{degrees:angle}:{}),
    highlights:[...(diagram.highlights??[]),...(allowExplore&&selected?[selected]:[])],
  };
  const controls=diagram.type==="triangle"
    ? diagram.points.map((_,i)=>({id:"side:"+i,label:diagram.sides?.[i]||String(i+1)}))
    : diagram.type==="quadrilateral"
      ? diagram.points.map((_,i)=>({id:"side:"+i,label:String(i+1)}))
      : diagram.type==="circle"
        ? [diagram.chord?{id:"chord",label:tr(language,"Хорда","Хорда")}:null,diagram.tangent!==undefined?{id:"tangent",label:tr(language,"Жанама","Касательная")}:null].filter(Boolean) as {id:string;label:string}[]
      : diagram.type==="solid" && diagram.height && diagram.kind!=="sphere" ? [{id:"height",label:tr(language,"Биіктік","Высота")}] : [];
  const spatial=diagram.type==="solid"||diagram.type==="vector3d";
  return <figure className="sh-geometry" data-geometry={diagram.type}>
    <Suspense fallback={<p role="status">{tr(language,"Сызба жүктелуде","Схема загружается")}</p>}>
      <Engine diagram={visual}/>
    </Suspense>
    <figcaption>{spatial?tr(language,"Кеңістіктегі сызба — проекция. Ұзындықты суреттен өлшеме.","Пространственная схема — проекция. Не измеряй длины по рисунку."):tr(language,"Сызбадағы белгілерге және есептің берілгендеріне сүйен.","Используй обозначения схемы и данные условия.")}</figcaption>
    {allowExplore&&adjustable&&<label className="sh-geometry-control">{tr(language,"Бұрышты өзгерт","Измени угол")}<input aria-label={tr(language,"Бұрыш градусы","Угол в градусах")} type="range" min={diagram.type==="unit_circle"?0:1} max="359" value={angle} onChange={e=>setAngle(Number(e.target.value))}/></label>}
    {allowExplore&&controls.length>0&&<div className="sh-geometry-controls">{controls.map(c=><button type="button" key={c.id} aria-pressed={selected===c.id} onClick={()=>setSelected(selected===c.id?null:c.id)}>{c.label}</button>)}</div>}
  </figure>;
}

