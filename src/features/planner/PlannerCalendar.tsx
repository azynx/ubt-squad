import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, GripHorizontal, Pencil, Plus } from 'lucide-react';
import { addDays, civilDate, clock, validDate, weekDates } from './domain';
import type { PlannerEvent } from './types';
import { plannerDate, type PlannerCopy } from './copy';
const PX_PER_MINUTE=.85;
function CalendarBlock({event,t,onEdit,onProposal,lane,lanes}:{event:PlannerEvent;t:PlannerCopy;onEdit:(e:PlannerEvent)=>void;onProposal:(e:PlannerEvent)=>void;lane:number;lanes:number}) {
  const dragStartY=useRef<number|null>(null),[preview,setPreview]=useState<number>();
  const resize=(clientY:number)=>Math.max(5,Math.min(1440-event.startMinute,event.duration+Math.round((clientY-(dragStartY.current||0))/PX_PER_MINUTE/5)*5));
  return <article className={`sp-calendar-block sp-category-${event.category} ${event.completedAt?'is-complete':''} ${event.duration<40?'is-compact':''}`} data-event-id={event.id} title={`${clock(event.startMinute)} · ${event.title} · ${event.duration} ${t.minutes}`}
    style={{top:event.startMinute*PX_PER_MINUTE,height:Math.max((preview||event.duration)*PX_PER_MINUTE,4),left:`calc(${lane/lanes*100}% + 3px)`,width:`calc(${100/lanes}% - 6px)`}}
    draggable={preview===undefined} onDragStart={e=>{e.dataTransfer.setData('application/x-squad-planner',event.id);e.dataTransfer.effectAllowed='move';}}>
    <button className="sp-block-edit" onClick={()=>onEdit(event)} aria-label={`${t.edit}: ${event.title}`} title={t.edit}><Pencil size={12}/></button>
    <strong>{event.title}</strong><span>{clock(event.startMinute)} · {event.duration} {t.minutes}</span>
    {event.category==='study'&&<button className="sp-resize" aria-label={`${t.resize}: ${event.title}`} title={t.resize}
      onDragStart={e=>e.preventDefault()}
      onPointerDown={e=>{e.stopPropagation();e.currentTarget.setPointerCapture(e.pointerId);dragStartY.current=e.clientY;setPreview(event.duration);}}
      onPointerMove={e=>{if(dragStartY.current!==null)setPreview(resize(e.clientY));}}
      onPointerUp={e=>{if(dragStartY.current===null)return;const duration=resize(e.clientY);dragStartY.current=null;setPreview(undefined);if(duration!==event.duration)onProposal({...event,duration});}}
      onPointerCancel={()=>{dragStartY.current=null;setPreview(undefined);}}
      onKeyDown={e=>{if(['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();onProposal({...event,duration:event.duration+(e.key==='ArrowDown'?5:-5)});}}}><GripHorizontal size={16}/></button>}
  </article>;
}
function layout(events:PlannerEvent[]) {
  const ends:number[]=[]; const placed=events.map(event=> {
    let lane=ends.findIndex(end=>end<=event.startMinute);if(lane<0)lane=ends.length;
    ends[lane]=event.startMinute+event.duration;return {event,lane};
  });return {placed,lanes:Math.max(ends.length,1)};
}
export function PlannerCalendar({events,t,today,onAdd,onEdit,onProposal,onCapacity,getLimit}:{events:PlannerEvent[];t:PlannerCopy;today:string;onAdd:(date:string)=>void;onEdit:(e:PlannerEvent)=>void;onProposal:(e:PlannerEvent)=>void;onCapacity:(date:string)=>void;getLimit:(date:string)=>number|undefined}) {
  const [date,setDate]=useState(today),[view,setView]=useState<'day'|'week'>('week');
  const [mobile,setMobile]=useState(()=>window.matchMedia('(max-width: 700px)').matches), timeline=useRef<HTMLDivElement>(null);
  useEffect(()=>{const media=window.matchMedia('(max-width: 700px)');const update=()=>setMobile(media.matches);media.addEventListener('change',update);return()=>media.removeEventListener('change',update);},[]);
  useEffect(()=>{if(timeline.current)timeline.current.scrollTop=8*60*PX_PER_MINUTE-20;},[view,mobile]);
  const days=view==='week'&&!mobile?weekDates(date):[date];
  return <section className="sp-calendar" aria-label={t.calendar}>
    <div className="sp-section-heading"><div><span className="sp-eyebrow">SMART CALENDAR</span><h2>{plannerDate(date,t,'month')}</h2></div>
      <button className="sp-primary" onClick={()=>onAdd(date)}><Plus size={16}/>{t.addEvent}</button></div>
    <div className="sp-calendar-tools"><div className="sp-segment"><button aria-pressed={view==='day'} onClick={()=>setView('day')}>{t.day}</button><button aria-pressed={view==='week'} onClick={()=>setView('week')}>{t.week}</button></div>
      <div className="sp-date-nav"><button className="sp-icon-button" aria-label={t.prev} onClick={()=>setDate(addDays(date,view==='week'? -7:-1))}><ChevronLeft size={18}/></button><button onClick={()=>setDate(today)} className="sp-text-button">{t.backToday}</button><button className="sp-icon-button" aria-label={t.next} onClick={()=>setDate(addDays(date,view==='week'?7:1))}><ChevronRight size={18}/></button><input aria-label={t.date} type="date" min="2000-01-01" max="2200-12-31" value={date} onChange={e=>{if(validDate(e.target.value))setDate(e.target.value);}}/></div>
    </div>
    <button className="sp-capacity-link" onClick={()=>onCapacity(date)}>{t.available}: {getLimit(date)??'—'} {t.minutes}</button>
    {mobile&&view==='week'&&<div className="sp-mobile-week">{weekDates(date).map(day=><button key={day} aria-pressed={day===date} onClick={()=>setDate(day)}>{plannerDate(day,t,'weekday')}<strong>{civilDate(day).getDate()}</strong></button>)}</div>}
    <p className="sp-calendar-help">{t.calendarHint}</p>
    <div className="sp-calendar-head" style={{gridTemplateColumns:`46px repeat(${days.length},minmax(0,1fr))`}}><span/>{days.map(day=><button key={day} className={day===today?'is-today':''} onClick={()=>{setDate(day);setView('day');}}>{plannerDate(day,t,'weekday')}<strong>{civilDate(day).getDate()}</strong></button>)}</div>
    <div className="sp-timeline-scroll" ref={timeline}>
      <div className="sp-timeline" style={{gridTemplateColumns:`46px repeat(${days.length},minmax(0,1fr))`,height:1440*PX_PER_MINUTE}}>
        <div className="sp-time-labels">{Array.from({length:24},(_,h)=><span key={h} style={{top:h*60*PX_PER_MINUTE}}>{clock(h*60)}</span>)}</div>
        {days.map(day=>{const {placed,lanes}=layout(events.filter(e=>e.date===day));return <div className="sp-day-column" key={day} data-calendar-date={day} aria-label={`${t.timeline}: ${day}`}
          onDragOver={e=>{e.preventDefault();e.dataTransfer.dropEffect='move';}}
          onDrop={e=>{e.preventDefault();const event=events.find(item=>item.id===e.dataTransfer.getData('application/x-squad-planner'));if(!event)return;const top=e.currentTarget.getBoundingClientRect().top;
            const startMinute=Math.max(0,Math.min(1440-event.duration,Math.round((e.clientY-top)/PX_PER_MINUTE/5)*5));onProposal({...event,date:day,startMinute});}}>
          {Array.from({length:24},(_,h)=><div className="sp-hour-rule" key={h} style={{top:h*60*PX_PER_MINUTE}}/>)}
          {placed.map(({event,lane})=><CalendarBlock key={event.id} event={event} lane={lane} lanes={lanes} t={t} onEdit={onEdit} onProposal={onProposal}/>)}
        </div>;})}
      </div>
    </div>
    <div className="sp-calendar-legend">{(['study','school','unavailable','rest'] as const).map(c=><span key={c}><i className={`sp-category-${c}`}/>{t.categories[c]}</span>)}</div>
    <div className="sp-agenda" aria-label={t.timeline}>{events.filter(e=>e.date===date).map(event=><button key={event.id} onClick={()=>onEdit(event)} aria-label={`${t.edit}: ${event.title}`}><span>{clock(event.startMinute)}</span><strong>{event.title}</strong><small>{event.duration} {t.minutes}</small><Pencil size={14}/></button>)}</div>
  </section>;
}
