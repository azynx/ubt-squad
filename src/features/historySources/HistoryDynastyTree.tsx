import {useState} from "react";
import type {HubLanguage} from "../subjectHub/types";
import {tr} from "../subjectHub/copy";
const book="https://e-history.kz/storage/upload/library_kk_files/iblock/f23/f2310f0d5a63c06ed525ec0c86812669.pdf";
const models:Record<string,{chains:string[][];pages:number[];note:string}>={
 mongol_empire_formation:{chains:[["Шыңғыс хан","Жошы","Батый"],["Шыңғыс хан","Шағатай"],["Шыңғыс хан","Үгедей"]],pages:[126],note:"Жошы, Шағатай және Үгедей — Шыңғыс ханның ұлдары. Батый — Жошының ұлы. Ұлыс пен тұлғаның есімін ажырат."},
 golden_horde_political_development:{chains:[["Шыңғыс хан","Жошы","Батый"]],pages:[126],note:"Бұл — тек расталған үш буын. Алтын Орданың барлық хандарының толық шежіресі немесе билік реті емес."},
 khanate_succession_16_17:{chains:[["Жәнібек","Қасым","Хақназар"],["Есім","Жәңгір","Тәуке"]],pages:[139,143,145],note:"Екі бөлек туыстық тармақ көрсетілген. Тармақтардың арасында көрсетілмеген әке-бала байланысын шығарма; туыстық пен таққа отыру реті бірдей емес."},
 tauke_governance:{chains:[["Есім","Жәңгір","Тәуке"]],pages:[143,145],note:"Мұнда туыстық көрсетілген. Билер кеңесіне қатысу әке-бала байланысын білдірмейді; кеңес қызметі басқа сызбада талданады."},
};
export function HistoryDynastyTree({id,language}:{id:string;language:HubLanguage}){
 const [selected,setSelected]=useState<string|null>(null),m=models[id];
 if(!m)return null;
 return <section className="ha-dynasty" data-history-dynasty={id}><h3>{tr(language,"Расталған әулеттік байланыстар","Подтверждённые династические связи")}</h3><p>{tr(language,"Жоғарыдағы тұлға → оның ұлы. Бұл таққа отыру реті емес.","Верхняя фигура → её сын. Это не порядок вступления на престол.")}</p>
  <div className="ha-dynasty-columns">{m.chains.map((chain,i)=><ol key={i}>{chain.map((name,j)=><li key={name}><button type="button" onClick={()=>setSelected(name)} aria-pressed={selected===name}>{name}</button>{j<chain.length-1&&<span aria-hidden="true">↓</span>}</li>)}</ol>)}</div>
  {selected&&<p role="status">{selected} · {m.note}</p>}
  <details><summary>ⓘ {tr(language,"Шежіре дерегі мен шектеуі","Источники и ограничения родословной")}</summary><p>{m.note}</p>{m.pages.map(page=><a key={page} href={`${book}#page=${page}`} target="_blank" rel="noreferrer">{page} {tr(language,"бет","страница")} ↗ </a>)}</details>
 </section>;
}
export const historyDynastySkills=Object.keys(models);
