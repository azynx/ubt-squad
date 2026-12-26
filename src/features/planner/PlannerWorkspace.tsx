import React, { useEffect, useState } from 'react';
import { CalendarDays, Compass, Sun, Download, Check, ArrowUpRight } from 'lucide-react';
import { plannerCopy } from './copy';
import { usePlannerStore } from './usePlannerStore';
import { allEvents, clock, dateKey, effectiveGoal, freeSlot, minuteLimit, plannedMinutes, proposalIssues, saveEvent } from './domain';
import { scopedInputs } from './adapters';
import { plannerKey } from './storage';
import { PlannerCalendar } from './PlannerCalendar';
import { PlannerToday } from './PlannerToday';
import { PlannerQuestMap } from './PlannerQuestMap';
import { EventEditor, GoalEditor, PlannerDialog } from './PlannerDialogs';
import { PlannerFocus } from './PlannerFocus';
import type { PlannerAdapter, PlannerEvent, PlannerInputs } from './types';
import './planner.css';

// The landing logo component was removed in the redesign; planner.css still styles this markup.
function SquadLogo() {
  return <span className="lp-logo"><span className="lp-logo-mark" aria-hidden="true">Ұ</span><span>UBT <strong>SQUAD</strong></span></span>;
}
function exportFile(name:string,text:string) {const url=URL.createObjectURL(new Blob([text],{type:'application/json'})),link=document.createElement('a');link.href=url;link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
export function PlannerWorkspace({ownerId,adapter,onStudySetup}:{ownerId:string;adapter:PlannerAdapter;onStudySetup?:()=>void}) {
  const {state,status,update,retry}=usePlannerStore(ownerId);
  const [input,setInput]=useState<PlannerInputs>({ownerId,selectedSubjects:[]}),[adapterError,setAdapterError]=useState(false);
  const [tab,setTab]=useState<'today'|'calendar'|'map'>('today'),[today,setToday]=useState(dateKey());
  const [editor,setEditor]=useState<PlannerEvent>(),[goalOpen,setGoalOpen]=useState(false),[capacityDate,setCapacityDate]=useState<string>();
  const [capacity,setCapacity]=useState(0),[proposal,setProposal]=useState<PlannerEvent>(),[deleting,setDeleting]=useState<PlannerEvent>(),[focus,setFocus]=useState<PlannerEvent>();
  const [focusId,setFocusId]=useState(''),[notice,setNotice]=useState('');
  const t=plannerCopy[state.language];
  useEffect(()=>{let alive=true;setAdapterError(false);adapter.read(ownerId).then(value=>{if(alive)setInput(scopedInputs(ownerId,value));}).catch(()=>{if(alive)setAdapterError(true);});return()=>{alive=false;};},[ownerId,adapter]);
  useEffect(()=>{const timer=setInterval(()=>setToday(dateKey()),30000);return()=>clearInterval(timer);},[]);
  const events=allEvents(state,input),issues=proposal?proposalIssues(proposal,state,input):[];
  const alternative=proposal&&issues.length?freeSlot(proposal,state,input):undefined;
  const budget=minuteLimit(state,input,today),overBudget=budget!==undefined&&plannedMinutes(events,today)>budget;
  const openCapacity=(date:string)=>{setCapacityDate(date);setCapacity(minuteLimit(state,input,date)??0);};
  const add=(date=today,category:PlannerEvent['category']='study')=>setEditor({id:crypto.randomUUID(),date,title:'',startMinute:18*60,duration:category==='study'?15:60,category,blocksStudy:category!=='study',source:'user',subject:input.selectedSubjects[0],topic:''});
  const save=(event:PlannerEvent) => {
    let error:string|undefined;
    const ok=update(s=>{const issue=proposalIssues(event,s,input)[0];if(issue){error=t[issue];return s;}return saveEvent(s,event);});
    if(!ok)return status==='corrupt'?t.corrupt:t.storageError;
    if(error)return error;setEditor(undefined);setProposal(undefined);setNotice('');return undefined;
  };
  const complete=(event:PlannerEvent)=>update(s=>saveEvent(s,{...event,completedAt:event.completedAt?undefined:new Date().toISOString()}));
  const start=async(event:PlannerEvent)=>{
    if(overBudget){setNotice(t.overBudget);return;}
    try {if(adapter.startTask)await adapter.startTask(event);setFocusId(crypto.randomUUID());setFocus(event);setNotice('');}
    catch{setNotice(t.adapterError);}
  };
  const record=(seconds:number)=>update(s=>{
    if(!focus)return s;
    const date=dateKey(),id=`${focusId}:${date}`,existing=s.focus.find(f=>f.id===id);
    return {...s,focus:[...s.focus.filter(f=>f.id!==id),{id,taskId:focus.id,date,seconds:Math.min(86400,(existing?.seconds||0)+seconds)}]};
  });
  return <div className="sp-root" lang={state.language==='kk'?'kk':'ru'}>
    <header className="sp-shell"><div className="sp-brand"><SquadLogo/><span className="sp-brand-divider"/><span className="sp-brand-name">PLANNER</span></div>
      <div className="sp-header-actions">{onStudySetup&&<button className="sp-study-settings" onClick={onStudySetup}>{state.language==='kk'?'Жоспарды баптау':'Настроить план'}</button>}<div className="sp-language" aria-label="Language"><button aria-pressed={state.language==='kk'} onClick={()=>update(s=>({...s,language:'kk'}))}>ҚАЗ</button><button aria-pressed={state.language==='ru'} onClick={()=>update(s=>({...s,language:'ru'}))}>РУС</button></div></div>
    </header>
    <div className="sp-tabbar"><nav aria-label="SQUAD PLANNER">{([{id:'today',name:t.today,label:t.todayLabel,Icon:Sun},{id:'calendar',name:t.calendar,label:t.calendarLabel,Icon:CalendarDays},{id:'map',name:t.map,label:t.mapLabel,Icon:Compass}] as const).map(({id,name,label,Icon})=><button key={id} aria-current={tab===id?'page':undefined} onClick={()=>setTab(id)} data-planner-tab={id}><Icon size={17}/><span>{name}<small>{label}</small></span></button>)}</nav><span className="sp-storage-label"><Check size={12}/>{t.local}</span></div>
    <div className="sp-canvas">
      {status!=='saved'&&<div className="sp-notice" role="alert"><p>{status==='corrupt'?t.corrupt:t.storageError}</p><button className="sp-text-button" onClick={retry}>{t.retry}</button><button className="sp-text-button" onClick={()=>{try{exportFile('squad-planner-backup.json',status==='corrupt'?(localStorage.getItem(plannerKey(ownerId))||JSON.stringify(state)):JSON.stringify(state));}catch{exportFile('squad-planner-backup.json',JSON.stringify(state));}}}>{t.backup}</button></div>}
      {adapterError&&<p className="sp-notice" role="status">{t.adapterError}</p>}
      {(notice||overBudget)&&<p className="sp-notice" role="alert">{notice||t.overBudget}</p>}
      {tab==='today'&&<PlannerToday state={state} input={input} today={today} t={t} onAdd={()=>add()} onGoal={()=>setGoalOpen(true)} onCapacity={()=>openCapacity(today)} onEdit={setEditor} onComplete={complete} onStart={start} onCalendar={()=>setTab('calendar')} onSuggest={setEditor}/>}
      {tab==='calendar'&&<PlannerCalendar events={events} t={t} today={today} onAdd={date=>add(date,'personal')} onEdit={setEditor} onProposal={setProposal} onCapacity={openCapacity} getLimit={date=>minuteLimit(state,input,date)}/>}
      {tab==='map'&&<PlannerQuestMap state={state} input={input} today={today} t={t}/>}
      <footer className="sp-footer"><span><i className="sp-golden-thread"/>{t.kicker}</span><button className="sp-text-button" onClick={()=>exportFile('squad-planner.json',JSON.stringify(state,null,2))}><Download size={14}/>{t.download}</button></footer>
    </div>
    {editor&&<EventEditor key={editor.id} initial={editor} subjects={input.selectedSubjects} t={t} onSave={save} onClose={()=>setEditor(undefined)} onDelete={events.some(e=>e.id===editor.id)?()=>{setDeleting(editor);setEditor(undefined);}:undefined}/>}
    {goalOpen&&<GoalEditor initial={effectiveGoal(state,input)} t={t} onClose={()=>setGoalOpen(false)} onSave={goal=>{if(update(s=>({...s,goal,goalConfigured:true})))setGoalOpen(false);}}/>}
    {capacityDate&&<PlannerDialog title={t.available} t={t} onClose={()=>setCapacityDate(undefined)}><form className="sp-form" onSubmit={e=>{e.preventDefault();if(capacity<plannedMinutes(events,capacityDate))return;if(update(s=>({...s,availability:[...s.availability.filter(a=>a.date!==capacityDate),{date:capacityDate,minutes:capacity}]})))setCapacityDate(undefined);}}>
      <p>{capacityDate} · {t.capacityHelp}</p><label>{t.minutes}<input autoFocus type="number" required min={0} max={1440} value={capacity} onChange={e=>setCapacity(Number(e.target.value))}/></label>
      {capacity<plannedMinutes(events,capacityDate)&&<p className="sp-error" role="alert">{t.overBudget}</p>}
      <div className="sp-actions"><button className="sp-secondary" type="button" onClick={()=>{setCapacityDate(undefined);setTab('calendar');}}>{t.manual}</button><button className="sp-primary" disabled={capacity<plannedMinutes(events,capacityDate)}>{t.save}</button></div>
    </form></PlannerDialog>}
    {proposal&&<PlannerDialog title={t.moveTitle} t={t} onClose={()=>setProposal(undefined)}><div className="sp-form"><h3>{proposal.title}</h3><p>{proposal.date} · {clock(proposal.startMinute)} · {proposal.duration} {t.minutes}</p>
      <p>{t.load}: <strong>{plannedMinutes(events.filter(e=>e.id!==proposal.id&&e.id!==proposal.sourceTaskId),proposal.date)+(proposal.category==='study'?proposal.duration:0)} {t.minutes}</strong></p>
      {issues.map(issue=><p className="sp-error" key={issue} role="alert">{t[issue]}</p>)}
      {alternative!==undefined&&<button className="sp-secondary" onClick={()=>setProposal({...proposal,startMinute:alternative})}>{t.slot}: {clock(alternative)}<ArrowUpRight size={15}/></button>}
      <div className="sp-actions"><button className="sp-secondary" onClick={()=>{setEditor(proposal);setProposal(undefined);}}>{t.manual}</button><button className="sp-primary" disabled={issues.length>0} onClick={()=>{const error=save(proposal);if(error)setNotice(error);}}>{t.apply}</button></div>
    </div></PlannerDialog>}
    {deleting&&<PlannerDialog title={t.deleteTitle} t={t} onClose={()=>setDeleting(undefined)}><div className="sp-form"><p>{deleting.title}</p><p>{t.deleteHelp}</p><div className="sp-actions"><button className="sp-secondary" onClick={()=>setDeleting(undefined)}>{t.cancel}</button><button className="sp-primary" onClick={()=>{if(update(s=>({...s,events:s.events.filter(e=>e.id!==deleting.id),hiddenTaskIds:[...new Set([...s.hiddenTaskIds,deleting.sourceTaskId||deleting.id])]})))setDeleting(undefined);}}>{t.delete}</button></div></div></PlannerDialog>}
    {focus&&<PlannerFocus task={focus} initialSeconds={state.focus.filter(f=>f.taskId===focus.id&&f.date===today).reduce((s,r)=>s+r.seconds,0)} t={t} onSeconds={record} onComplete={()=>{complete({...focus,completedAt:undefined});setFocus(undefined);}} onClose={()=>setFocus(undefined)}/>}
  </div>;
}
