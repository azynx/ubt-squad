import { useState } from "react";
import { batchADiagrams, historySources } from "./batchA";
import { batchBCDiagrams, batchBCSources } from "./batchBC";
import { HistoryEvidenceVisual } from "./HistoryEvidenceVisual";
import { HistoryLocatorMap } from "./HistoryLocatorMap";
import { HistoryDynastyTree } from "./HistoryDynastyTree";
import { HistoryCulturePanel } from "./HistoryCulturePanel";
import type { HubLanguage, UnitContent } from "../subjectHub/types";
import { tr } from "../subjectHub/copy";
import { HistoryMedia } from "./HistorySources";
import { historyAsset } from "./registry";
import { batchBCMediaCoverage } from "./batchBCMediaCoverage";

function BatchBCMedia({assetId,language}:{assetId:string;language:HubLanguage}) {
 const asset=historyAsset(assetId);
 return <div className="ha-bc-media"><HistoryMedia assetId={assetId} language={language}/>{asset&&<p className="ha-map-note">{asset.title[language]} · {asset.authenticityNote[language]}</p>}</div>;
}

function EvidenceIcon({id,index,kind}:{id:string;index:number;kind:string}) {
  if (["paleolithic_kazakhstan","first_humans_kazakhstan"].includes(id)) return <><path d="M37 69 L26 47 L49 17 L84 22 L96 48 L77 73 Z M49 17 L57 48 L37 69 M57 48 L84 22 M57 48 L77 73" fill="none" stroke="currentColor" strokeWidth="2"/><path d="M29 46 L48 45 M79 27 L85 39 M76 67 L68 57" stroke="currentColor" opacity=".5"/></>;
  if(id==="mesolithic_kazakhstan")return <><path d="M15 53 H104" stroke="currentColor" strokeWidth="6" opacity=".35"/>{[25,44,63,82].map(x=><path key={x} d={`M${x} 50 l8 -22 l8 22 Z`} fill="none" stroke="currentColor" strokeWidth="2"/>)}</>;
  if(id==="prehistoric_social_organization")return <><circle cx="60" cy="45" r="18" fill="none" stroke="currentColor" strokeDasharray="4 3"/><path d="M53 54 L60 30 L68 54 Z" fill="currentColor" opacity=".4"/>{[22,90,37,77].map((x,i)=><path key={x} d={`M${x} ${i%2?18:64} l10 7 l-10 7 Z`} fill="none" stroke="currentColor"/>)}</>;
  if(id==="tasmola_culture")return <><path d="M28 58 Q40 22 54 58 Z M58 56 Q80 26 112 22 M58 60 Q80 79 112 80" fill="none" stroke="currentColor" strokeWidth="2"/><circle cx="59" cy="58" r="4" fill="currentColor"/></>;
  if(id==="issyk_golden_man")return <><path d="M42 25 H78 L91 67 H29 Z M60 25 V67" stroke="currentColor" fill="none"/>{[38,50,62,74].map(x=><g key={x}><circle cx={x} cy="48" r="2" fill="currentColor"/><circle cx={x} cy="60" r="2" fill="currentColor"/></g>)}</>;
  if(id==="animal_style")return <><path d="M24 47 Q42 30 69 43 L83 29 L89 16 M84 28 L74 16 M83 26 L96 20 M30 45 L20 34 M34 50 L28 73 M66 48 L72 70 M70 47 L91 46" fill="none" stroke="currentColor" strokeWidth="2"/></>;
  if(id==="sarmatian_archaeology_culture")return index===0?<><path d="M60 13 L68 53 H52 Z M44 58 H76 M60 58 V76" fill="none" stroke="currentColor" strokeWidth="2"/></>:<><path d="M25 55 Q60 15 95 55 Q60 77 25 55 Z" fill="none" stroke="currentColor" strokeWidth="2"/><circle cx="60" cy="49" r="7" fill="none" stroke="currentColor"/></>;
  if(kind==="map")return <><path d="M12 66 Q30 25 53 53 T109 28" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="3 4"/><circle cx={25+index*34} cy={54-index*10} r="8" fill="currentColor"/><circle cx={25+index*34} cy={54-index*10} r="18" fill="none" stroke="currentColor" opacity=".3"/></>;
  if(kind==="timeline"||kind==="flow")return <><path d="M12 45 H101 l-9 -7 m9 7 l-9 7" fill="none" stroke="currentColor" strokeWidth="2"/><circle cx={25+index*32} cy="45" r="10" fill="currentColor"/></>;
  if(kind==="object")return <><path d="M35 24 H85 L92 39 Q90 70 60 73 Q30 70 28 39 Z" fill="none" stroke="currentColor" strokeWidth="2"/><path d="M36 43 H84 M42 55 H78" stroke="currentColor" opacity=".4"/></>;
  return <><rect x="20" y="17" width="80" height="56" rx="7" fill="none" stroke="currentColor"/><path d="M60 18 V72 M28 33 H51 M69 33 H92 M28 50 H51 M69 50 H92" stroke="currentColor" opacity=".6"/></>;
}
// Broad regional centres for orientation, not site coordinates or political borders.
const regions:Record<string,{label:string;lon:number;lat:number}[]>={
  central_asia_civilization:[{label:"Дала",lon:68,lat:49},{label:"Өзен аңғарлары",lon:66,lat:41},{label:"Таңбалы",lon:75,lat:44}],
  stone_age_sites:[{label:"Маңғыстау",lon:53,lat:44},{label:"Қаратау",lon:69,lat:43}],
  sarmatians:[{label:"Батыс Қазақстан",lon:54,lat:50},{label:"Солтүстік Каспий",lon:51,lat:46}],
  saka_tribes:[{label:"Жетісу",lon:77,lat:43},{label:"Шілікті",lon:84,lat:47},{label:"Алтай",lon:87,lat:50}],
  wusun_state:[{label:"Жетісу / Іле",lon:78,lat:44}],
  kangly_state:[{label:"Сырдария алабы",lon:67,lat:43}],
  shilikti_mounds:[{label:"Шілікті аңғары",lon:84,lat:47}],
  besshatyr_mounds:[{label:"Іле / Жетісу",lon:78,lat:44}],
  kangly_archaeology:[{label:"Сырдария",lon:67,lat:43}],
};
function RegionalMap({id}:{id:string}) {
  const points=regions[id];
  if(!points)return null;
  return <svg className="ha-regional-map" viewBox="0 0 520 260" role="img" aria-label="Шамаланған аймақтардың географиялық оқу картасы; нақты шекара жоқ">
    <rect x="20" y="20" width="480" height="210" rx="12" fill="#ffffff03" stroke="#ffffff20"/>
    {[50,60,70,80,90].map(lon=><g key={lon}><path d={`M${20+(lon-45)*9.6} 20 V230`} stroke="#ffffff12"/><text x={20+(lon-45)*9.6} y="250" fill="#a8b3c7" fontSize="11" textAnchor="middle">{lon}°E</text></g>)}
    {[40,45,50,55].map(lat=><path key={lat} d={`M20 ${230-(lat-35)*9.1} H500`} stroke="#ffffff12"/>)}
    <text x="480" y="40" fill="#a8b3c7" fontSize="12">N ↑</text>
    {points.map(p=><g key={p.label}><circle cx={20+(p.lon-45)*9.6} cy={230-(p.lat-35)*9.1} r="18" fill="#f5c45112" stroke="#f5c45155" strokeDasharray="3 4"/><circle cx={20+(p.lon-45)*9.6} cy={230-(p.lat-35)*9.1} r="4" fill="#f5c451"/><text x={20+(p.lon-45)*9.6} y={230-(p.lat-35)*9.1-24} textAnchor="middle" fontSize="12" fill="#f8fafc">{p.label}</text></g>)}
  </svg>;
}

export function AncientHistoryVisual({ content, language, showSources=true }: { content: UnitContent; language: HubLanguage; showSources?: boolean }) {
  const [active, setActive] = useState<number | null>(null);
  const d = content.ancientVisual && batchADiagrams[content.ancientVisual.diagramId];
  const bc = content.ancientVisual && batchBCDiagrams[content.ancientVisual.diagramId];
  return <div className="ha-content">
    {content.ancientVisual?.assetId && <HistoryMedia assetId={content.ancientVisual.assetId} language={language} />}
    {bc && <div data-history-evidence={content.ancientVisual!.diagramId}>
      <HistoryLocatorMap key={`map-${content.ancientVisual!.diagramId}`} id={content.ancientVisual!.diagramId} language={language}/>
      <HistoryDynastyTree key={`dynasty-${content.ancientVisual!.diagramId}`} id={content.ancientVisual!.diagramId} language={language}/>
      <HistoryCulturePanel key={`culture-${content.ancientVisual!.diagramId}`} id={content.ancientVisual!.diagramId} language={language}/>
      {(batchBCMediaCoverage[content.ancientVisual!.diagramId]??[]).map(assetId=><BatchBCMedia key={assetId} assetId={assetId} language={language}/>)}
      <HistoryEvidenceVisual key={content.ancientVisual!.diagramId} diagram={bc} language={language}/>
    </div>}
    {d && <figure className={`ha-diagram ha-${d.kind}`} data-ancient-diagram={content.ancientVisual!.diagramId}>
      <div className="ha-diagram-top"><span>{tr(language,"SQUAD ОҚУ СЫЗБАСЫ","УЧЕБНАЯ СХЕМА SQUAD")}</span><span>{d.kind === "map" ? tr(language,"ГЕОГРАФИЯ / ШАМАЛЫ АЙМАҚ","ГЕОГРАФИЯ / ПРИБЛИЗИТЕЛЬНАЯ ОБЛАСТЬ") : tr(language,"ДЕРЕК → ТҮСІНУ","ИСТОЧНИК → ПОНИМАНИЕ")}</span></div>
      {d.kind === "map" && <div className="ha-map-note">{tr(language,"Орналасу қатынастарының схемасы. Шекара мен нақты масштаб көрсетілмеген.","Схема пространственных связей. Границы и точный масштаб не показаны.")}</div>}
      {d.kind === "map" && <RegionalMap id={content.ancientVisual!.diagramId}/>}
      <div className="ha-panels">
        {d.panels.map((p,i) => <button key={p.label} className={active===i?"is-active":""} aria-pressed={active===i} onClick={()=>setActive(active===i?null:i)}>
          <svg viewBox="0 0 120 90" role="img" aria-label={p.label}>
            <EvidenceIcon id={content.ancientVisual!.diagramId} index={i} kind={d.kind}/>
          </svg><span className="ha-index">0{i+1}</span><strong>{p.label}</strong><span>{p.detail}</span>
        </button>)}
      </div>
      {active!==null && <p className="ha-focus" role="status">{d.panels[active].label} — {d.panels[active].detail}</p>}
      <figcaption><details><summary>ⓘ {tr(language,"Сызбаның түрі мен шектеуі","Тип и ограничения схемы")}</summary><p>{tr(language,"SQUAD жасаған оқу диаграммасы. Нақты қазба жоспары, ежелгі адамның фотосы немесе шекарасы дәл тарихи карта емес. Белгішелер шартты; мәтінге қоса дереккөздерді оқы.","Учебная диаграмма SQUAD. Условные значки; не план раскопок, фотография древнего человека или карта точных границ. Смотрите источники текста.")}</p></details></figcaption>
    </figure>}
    {showSources && !!content.sourceReferences?.length && <details className="ha-sources"><summary>ⓘ {tr(language,"Дереккөздер және дәлел шегі","Источники и границы доказательства")}</summary>{content.sourceReferences.map(id => {const s=historySources[id];return s && <div key={id}><p><a href={s.url} target="_blank" rel="noreferrer">{s.title} ↗</a><small>{tr(language,"Алынған","Получено")}: {s.retrievedAt} · {tr(language,"Мәтіндік дерек; медианы көшіруге рұқсат емес","Текстовый источник; не разрешение на копирование медиа")}</small></p>{batchBCSources[id]?.supportingSources?.map(ref=><p key={ref.url}><a href={ref.url} target="_blank" rel="noreferrer">{ref.title} ↗</a><small>{ref.locator}</small></p>)}</div>;})}</details>}
  </div>;
}
