import { useId, useState } from "react";
import base from "./batchBCMapBase.json";
import { batchBCGeography } from "./batchBCGeography";
import { batchBCSources } from "./batchBC";
import type { HubLanguage } from "../subjectHub/types";
import { tr } from "../subjectHub/copy";

/** Geographic orientation only: never an invented historical border or marching route. */
export function HistoryLocatorMap({id,language}:{id:string;language:HubLanguage}) {
 const points=batchBCGeography[id];
 const [selected,setSelected]=useState<number|null>(null);
 const clipId=useId().replace(/:/g,"");
 if(!points?.length)return null;
 const west=Math.floor(Math.min(...points.map(p=>p.lon))-4),east=Math.ceil(Math.max(...points.map(p=>p.lon))+4);
 const south=Math.floor(Math.min(...points.map(p=>p.lat))-3),north=Math.ceil(Math.max(...points.map(p=>p.lat))+3);
 const x=(lon:number)=>40+(lon-west)/(east-west)*520,y=(lat:number)=>260-(lat-south)/(north-south)*220;
 const source=batchBCSources[`bc_${id}`];
 const polygon=(rings:number[][][])=>rings.map(r=>r.map(([lon,lat],i)=>`${i?"L":"M"}${x(lon).toFixed(2)},${y(lat).toFixed(2)}`).join(" ")+" Z").join(" ");
 return <section className="ha-locator" data-history-map={id}>
  <h3>{tr(language,"Географиялық бағдар","Географические ориентиры")}</h3>
  <p>{tr(language,"Аймақ пен нысанды салыстыр. Нөмірді таңда: атауы төменде ашылады.","Сравните регионы и памятники. Выберите номер: название раскрывается ниже.")}</p>
  <svg viewBox="0 0 600 310" role="img" aria-label={tr(language,"Координаталық оқу картасы: солтүстік жоғарыда; тарихи шекаралар көрсетілмеген","Координатная учебная карта: север сверху; исторические границы не показаны")}>
   <defs><clipPath id={clipId}><rect x="40" y="40" width="520" height="220"/></clipPath></defs>
   <rect x="40" y="40" width="520" height="220" fill="#163449" stroke="#a8b3c7"/>
   <g clipPath={`url(#${clipId})`}>
    {base.land.map((rings,i)=><path key={`land${i}`} d={polygon(rings)} fill="#25332d" stroke="#566960" fillRule="evenodd"/>)}
    {base.lakes.map((rings,i)=><path key={`lake${i}`} d={polygon(rings)} fill="#163449" stroke="#42677d" fillRule="evenodd"/>)}
   </g>
   {Array.from({length:5},(_,i)=>west+(east-west)*i/4).map(lon=><g key={lon}><path d={`M${x(lon)} 40 V260`} stroke="#ffffff20"/><text x={x(lon)} y="285" fill="#a8b3c7" fontSize="12" textAnchor="middle">{lon.toFixed(1)}°E</text></g>)}
   {Array.from({length:3},(_,i)=>south+(north-south)*i/2).map(lat=><g key={lat}><path d={`M40 ${y(lat)} H560`} stroke="#ffffff20"/><text x="35" y={y(lat)+4} fill="#a8b3c7" fontSize="11" textAnchor="end">{lat.toFixed(0)}°N</text></g>)}
   <text x="547" y="28" fill="#65d6ff" fontSize="13">N ↑</text>
   {points.map((p,i)=><g key={p.label}>
    {p.precision==="region"&&<circle cx={x(p.lon)} cy={y(p.lat)} r="24" fill="#f5c4510d" stroke="#f5c45170" strokeDasharray="3 4"/>}
    <circle cx={x(p.lon)} cy={y(p.lat)} r={p.precision==="site"?5:8} fill={selected===i?"#65d6ff":"#f5c451"}/>
    <path d={`M${x(p.lon)},${y(p.lat)} L${x(p.lon)+12},${y(p.lat)+(i%2?20:-16)}`} stroke="#f8fafc80"/>
    <text x={x(p.lon)+14} y={y(p.lat)+(i%2?23:-16)} fill="#f8fafc" fontSize="14">{i+1}</text>
   </g>)}
  </svg>
  <ol className="ha-locator-key">{points.map((p,i)=><li key={p.label}><button type="button" aria-pressed={selected===i} onClick={()=>setSelected(selected===i?null:i)}>{i+1}. {p.label}</button></li>)}</ol>
  {selected!==null&&<p role="status">{points[selected].label} · {points[selected].lat.toFixed(2)}°N, {points[selected].lon.toFixed(2)}°E · {points[selected].precision==="site"?tr(language,"ЮНЕСКО нысанының координатасы","Координаты памятника ЮНЕСКО"):tr(language,"Аймақты бағдарлайтын жуық орталық; шекара емес","Приблизительный ориентир региона; не граница")}</p>}
  <details><summary>ⓘ {tr(language,"Картаның дәлдігі және дереккөздері","Точность карты и источники")}</summary><p>{tr(language,"SQUAD авторлық координаталық картасы. Үзік шеңбер — аймақтық бағдар, аумақ көлемі емес. Қазіргі орналасу тарихи биліктің шекарасын дәлелдемейді. Проекция: бойлық/ендік торы; қашықтық өлшеуге арналмаған.","Авторская координатная карта SQUAD. Пунктир — региональный ориентир, а не площадь территории. Современное местоположение не доказывает границы исторической власти. Проекция: сетка широты/долготы, не для измерения расстояний.")}</p>{source&&<a href={source.url} target="_blank" rel="noreferrer">{source.title}</a>}<p><a href="https://whc.unesco.org/en/list/1442/maps/" target="_blank" rel="noreferrer">UNESCO: Суяб, Баласағұн, Қойлық, Талғар</a></p><p><a href="https://www.naturalearthdata.com/about/terms-of-use/" target="_blank" rel="noreferrer">Natural Earth · Public domain</a> · {tr(language,"Қазіргі жағалаулардың жалпыланған негізі (1:110m); ортағасырлық су деңгейі емес.","Обобщённая современная береговая основа (1:110m); не средневековый уровень воды.")}</p></details>
 </section>;
}
