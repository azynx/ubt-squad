import React, { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { EVENT_CATEGORIES, type Goal, type PlannerEvent, type SelectedSubject } from './types';
import { clock, clockMinute, validEvent, validGoal } from './domain';
import type { PlannerCopy } from './copy';

export function PlannerDialog({title,onClose,t,children}:{title:string;onClose:()=>void;t:PlannerCopy;children:React.ReactNode}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(()=>{dialog.current?.showModal();return()=>dialog.current?.close();},[]);
  return <dialog className="sp-dialog" ref={dialog} aria-label={title} onCancel={e=>{e.preventDefault();onClose();}}>
    <div className="sp-dialog-head"><h2>{title}</h2><button className="sp-icon-button" onClick={onClose} aria-label={t.close}><X size={20}/></button></div>{children}
  </dialog>;
}
export function EventEditor({initial,subjects,t,onSave,onClose,onDelete}:{initial:PlannerEvent;subjects:SelectedSubject[];t:PlannerCopy;onSave:(e:PlannerEvent)=>string|undefined;onClose:()=>void;onDelete?:()=>void}) {
  const [event,setEvent] = useState(initial), [error,setError] = useState('');
  const field = <K extends keyof PlannerEvent>(key:K,value:PlannerEvent[K])=>setEvent({...event,[key]:value});
  const submit = (e:React.FormEvent)=> {
    e.preventDefault(); const candidate={...event,title:event.title.trim(),topic:event.topic?.trim(),reason:event.reason?.trim()||undefined};
    if (!validEvent(candidate)) {setError(t.invalid);return;}
    setError(onSave(candidate)||'');
  };
  return <PlannerDialog title={onDelete?t.edit:initial.category==='study'?t.addTask:t.addEvent} onClose={onClose} t={t}>
    <form onSubmit={submit} className="sp-form">
      <label>{t.titleLabel}<input required maxLength={180} value={event.title} onChange={e=>field('title',e.target.value)} autoFocus/></label>
      <label>{t.category}<select value={event.category} onChange={e=>setEvent({...event,category:e.target.value as PlannerEvent['category'],blocksStudy:e.target.value!=='study'})}>
        {EVENT_CATEGORIES.map(c=><option key={c} value={c}>{t.categories[c]}</option>)}
      </select></label>
      <div className="sp-form-row"><label>{t.date}<input type="date" required min="2000-01-01" max="2200-12-31" value={event.date} onChange={e=>field('date',e.target.value)}/></label>
        <label>{t.time}<input type="time" required value={clock(event.startMinute)} onChange={e=>field('startMinute',clockMinute(e.target.value))}/></label></div>
      <label>{t.duration}<input type="number" required min={5} max={1440-event.startMinute} value={Number.isFinite(event.duration)?event.duration:''} onChange={e=>field('duration',Number(e.target.value))}/></label>
      {event.category==='study'? <>
        <label>{t.subject}<input required list="planner-subjects" maxLength={100} value={event.subject?.name||''} onChange={e=>field('subject',subjects.find(s=>s.name===e.target.value)||{id:e.target.value,name:e.target.value})}/><datalist id="planner-subjects">{subjects.map(s=><option key={s.id} value={s.name}/>)}</datalist></label>
        <label>{t.topic}<input required maxLength={180} value={event.topic||''} onChange={e=>field('topic',e.target.value)}/></label>
        <div className="sp-form-row"><label>{t.targetQuestions}<input type="number" min={1} max={300} value={event.questionTarget||''} onChange={e=>field('questionTarget',e.target.value?Number(e.target.value):undefined)}/></label></div>
        <label>{t.reasonLabel}<textarea maxLength={500} value={event.reason||''} onChange={e=>field('reason',e.target.value)}/></label>
      </>:<label className="sp-check"><input type="checkbox" checked={event.blocksStudy} onChange={e=>field('blocksStudy',e.target.checked)}/>{t.blocksStudy}</label>}
      {error&&<p role="alert" className="sp-error">{error}</p>}
      <div className="sp-actions">{onDelete&&<button type="button" className="sp-text-button sp-delete-button" onClick={onDelete}>{t.delete}</button>}<button type="button" className="sp-secondary" onClick={onClose}>{t.cancel}</button><button className="sp-primary" type="submit">{t.save}</button></div>
    </form>
  </PlannerDialog>;
}
export function GoalEditor({initial,t,onSave,onClose}:{initial:Goal;t:PlannerCopy;onSave:(goal:Goal)=>void;onClose:()=>void}) {
  const [goal,setGoal]=useState(initial),[error,setError]=useState(false);
  return <PlannerDialog title={t.goal} t={t} onClose={onClose}><form className="sp-form" onSubmit={e=>{e.preventDefault();if(!validGoal(goal)){setError(true);return;}onSave(goal);}}>
    <label>{t.score}<input type="number" min={1} max={140} value={goal.targetScore||''} onChange={e=>setGoal({...goal,targetScore:e.target.value?Number(e.target.value):undefined})}/></label>
    <label>{t.exam}<input type="date" min="2000-01-01" max="2200-12-31" value={goal.examDate||''} onChange={e=>setGoal({...goal,examDate:e.target.value||undefined})}/></label>
    <label>{t.personalGoal}<textarea maxLength={500} value={goal.personal||''} onChange={e=>setGoal({...goal,personal:e.target.value.trimStart()||undefined})}/></label>
    {error&&<p className="sp-error" role="alert">{t.invalid}</p>}
    <div className="sp-actions"><button type="button" className="sp-secondary" onClick={onClose}>{t.cancel}</button><button className="sp-primary">{t.save}</button></div>
  </form></PlannerDialog>;
}
