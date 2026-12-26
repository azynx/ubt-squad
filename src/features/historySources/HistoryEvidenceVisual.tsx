import { useState } from "react";
import type { HistoryEvidenceDiagram } from "./batchBC";
import type { HubLanguage } from "../subjectHub/types";
import { tr } from "../subjectHub/copy";

/** Source-backed relations, not portraits, artifacts, facsimiles or reconstructed precise borders. */
export function HistoryEvidenceVisual({ diagram, language }: { diagram: HistoryEvidenceDiagram; language: HubLanguage }) {
  const [view,setView]=useState<"evidence"|"time"|"cause">("evidence");
  const [active,setActive]=useState<number|null>(null);
  const entries=view==="evidence"?diagram.panels:view==="time"?diagram.sequence.map((label,i)=>({label,detail:tr(language,`${i+1}-кезең`,`${i+1}-й этап`)})):diagram.causal.map((label,i)=>({label,detail:[tr(language,"Алғышарт","Предпосылка"),tr(language,"Өзгеріс","Изменение"),tr(language,"Салдар","Следствие")][i]}));
  return <figure className="ha-diagram ha-evidence">
    <div className="ha-diagram-top"><span>{tr(language,"SQUAD ОҚУ СЫЗБАСЫ","УЧЕБНАЯ СХЕМА SQUAD")}</span><span>{tr(language,"ДЕРЕКТЕР БАЙЛАНЫСЫ","СВЯЗИ ДАННЫХ")}</span></div>
    <div className="ha-evidence-tabs" role="group" aria-label={tr(language,"Деректі көрсету","Представление данных")}>
      {(["evidence","time","cause"] as const).map((key,i)=><button type="button" key={key} aria-pressed={view===key} onClick={()=>{setView(key);setActive(null);}}>{[tr(language,"Нысан / қызмет","Объект / роль"),tr(language,"Уақыт реті","Последовательность"),tr(language,"Себеп → салдар","Причина → следствие")][i]}</button>)}
    </div>
    <ol className={`ha-evidence-chain ha-evidence-${view}`}>
      {entries.map((entry,i)=><li key={i}><button type="button" aria-pressed={active===i} onClick={()=>setActive(active===i?null:i)}><span className="ha-evidence-node">{i+1}</span><strong>{entry.label}</strong><span>{entry.detail}</span></button>{i<entries.length-1&&<span className="ha-evidence-arrow" aria-hidden="true">{view==="evidence"?"↔":"→"}</span>}</li>)}
    </ol>
    {active!==null&&<p className="ha-focus" role="status">{entries[active].label} — {entries[active].detail}</p>}
    <figcaption><details><summary>ⓘ {tr(language,"Оқу сызбасы: түрі мен шектеуі","Учебная схема: тип и ограничения")}</summary><p>{diagram.limit}</p><p>{tr(language,"Бұл түпнұсқа құжат, музей затының суреті, тұлғаның портреті немесе ескерткіш фотосы емес. Бастапқы мәтіндік дерек төменде көрсетілген.","Это не оригинал документа, изображение музейного предмета, портрет или фотография памятника. Текстовый источник указан ниже.")}</p></details></figcaption>
  </figure>;
}
