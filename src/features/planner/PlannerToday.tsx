import React from 'react';
import { ArrowUpRight, Check, Clock3, Plus, Pencil, Sparkles, Target } from 'lucide-react';
import { allEvents, civilDate, clock, daysUntil, effectiveGoal, plannedMinutes, recommendation, weekDates } from './domain';
import type { PlannerEvent, PlannerInputs, PlannerState } from './types';
import { plannerDate, type PlannerCopy } from './copy';
export function PlannerToday({state,input,t,today,onAdd,onGoal,onCapacity,onEdit,onComplete,onStart,onCalendar,onSuggest}:{state:PlannerState;input:PlannerInputs;t:PlannerCopy;today:string;onAdd:()=>void;onGoal:()=>void;onCapacity:()=>void;onEdit:(e:PlannerEvent)=>void;onComplete:(e:PlannerEvent)=>void;onStart:(e:PlannerEvent)=>void;onCalendar:()=>void;onSuggest:(e:PlannerEvent)=>void}) {
  const events=allEvents(state,input),tasks=events.filter(e=>e.date===today&&e.category==='study'),pending=tasks.filter(e=>!e.completedAt),goal=effectiveGoal(state,input);
  const total=plannedMinutes(events,today),days=daysUntil(goal.examDate,today),rec=recommendation(state,input,today);
  const week=weekDates(today),weekMinutes=week.reduce((s,day)=>s+plannedMinutes(events,day),0),tracked=state.focus.filter(f=>week.includes(f.date)).reduce((s,r)=>s+r.seconds,0);
  return <>
    <div className="sp-today-heading"><span className="sp-eyebrow">{plannerDate(today,t,'full')}</span><span className="sp-countdown">{days===undefined?t.noDate:days<0?t.examPast:days===0?t.examToday:<><strong>{days}</strong> {t.days}</>}</span></div>
    <section className="sp-hero">
      <div className="sp-hero-main"><span className="sp-eyebrow">{t.ready}</span><h1>{t.todayNeed}<br/><span className="sp-marked">{total||'—'}</span> <span className="sp-hero-unit">{tasks.length?t.needed:t.minutes}</span></h1>
        <p>{tasks.length?(pending.length?t.subtitle:t.allDone):t.emptyText}</p>
        <div className="sp-actions">{pending.length?<button className="sp-primary" onClick={()=>onStart(pending[0])}>{t.start}<ArrowUpRight size={18}/></button>:<button className="sp-primary" onClick={onAdd}>{t.addTask}<Plus size={17}/></button>}
          {pending.length>0&&<button className="sp-text-button" onClick={onAdd}>{t.addTask}<Plus size={15}/></button>}</div>
      </div>
      <aside className="sp-goal"><div className="sp-goal-top"><Target size={18}/><span>{t.goal}</span><button className="sp-icon-button" aria-label={t.editGoal} onClick={onGoal}><Pencil size={16}/></button></div>
        <strong className="sp-goal-score">{goal.targetScore?`${goal.targetScore}+`:'—'}<span>{goal.targetScore?t.score:t.noGoal}</span></strong>
        {goal.personal&&<p className="sp-personal-goal">{goal.personal}</p>}
        <div className="sp-goal-footer">{goal.examDate?plannerDate(goal.examDate,t):<button onClick={onGoal} className="sp-text-button">{t.setGoal}<ArrowUpRight size={15}/></button>}</div>
      </aside>
    </section>
    <div className="sp-today-grid"><section className="sp-tasks"><div className="sp-section-heading"><h2>{t.focusBlocks}</h2><span className="sp-small-count">{tasks.length}</span></div>
      {!tasks.length?<div className="sp-empty"><div className="sp-empty-mark"><Plus size={28}/></div><h3>{t.noTasks}</h3><p>{t.emptyText}</p><button className="sp-text-button" onClick={onAdd}>{t.addTask}<ArrowUpRight size={16}/></button></div>:
        tasks.slice(0,5).map((task,i)=><article className={`sp-task ${task.completedAt?'is-complete':''}`} key={task.id} data-task-id={task.id}>
          <button className="sp-task-check" aria-label={`${task.completedAt?t.reopen:t.complete}: ${task.title}`} aria-pressed={!!task.completedAt} onClick={()=>onComplete(task)}>{task.completedAt?<Check size={17}/>:String(i+1).padStart(2,'0')}</button>
          <div className="sp-task-content"><div className="sp-task-meta"><span className="sp-subject">{task.subject?.name}</span><span>{task.source==='user'?t.userSource:t.systemSource}</span></div><h3>{task.topic}</h3>
            <div className="sp-task-detail"><span><Clock3 size={13}/>{clock(task.startMinute)} · {task.duration} {t.minutes}</span>{task.questionTarget&&<span>{task.questionTarget} {t.questions} · {t.plannedTarget}</span>}</div>
            {task.reason&&<p>{t.reason}: {task.reason}</p>}</div>
          <button className="sp-icon-button" aria-label={`${t.edit}: ${task.title}`} onClick={()=>onEdit(task)}><ArrowUpRight size={18}/></button>
        </article>)}
      {tasks.length>5&&<button className="sp-text-button" onClick={onCalendar}>{t.moreTasks}<ArrowUpRight size={16}/></button>}
      <div className="sp-week-fact"><Clock3 size={17}/><span>{t.weekAllocated}</span><strong>{Math.floor(weekMinutes/60)} {t.hours} {weekMinutes%60} {t.minutes}</strong>{tracked>0&&<small>{t.tracked}: {Math.floor(tracked/60)} {t.minutes}</small>}</div>
    </section>
    <aside className="sp-intelligence"><div className="sp-intelligence-title"><Sparkles size={16}/><span>{t.thinks}</span><i/></div><h2>{t.thinksTitle}</h2>
      {rec.remaining!==undefined?<div className="sp-free"><strong>{rec.remaining}</strong><span>{t.minutes}<small>{t.free}</small></span></div>:<p>{t.capacityHelp}</p>}
      <button className="sp-capacity-link" onClick={onCapacity}>{t.capacity}<Pencil size={14}/></button>
      {rec.insight&&rec.duration?<div className="sp-recommendation"><span>{t.result}: {rec.insight.correct}/{rec.insight.answered}</span><h3>{rec.insight.topic}</h3><p>{t.review}: {rec.duration} {t.minutes}</p><button className="sp-secondary" onClick={()=>onSuggest({id:crypto.randomUUID(),title:rec.insight!.topic,date:today,startMinute:18*60,duration:rec.duration!,category:'study',blocksStudy:false,subject:rec.insight!.subject,topic:rec.insight!.topic,source:'system',reason:`${t.result}: ${rec.insight!.correct}/${rec.insight!.answered}`})}>{t.acceptSuggestion}<ArrowUpRight size={16}/></button></div>:<p className="sp-insufficient">{t.insufficient}</p>}
    </aside></div>
  </>;
}
