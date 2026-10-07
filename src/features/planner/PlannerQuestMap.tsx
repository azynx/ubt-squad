import React from 'react';
import { Check, Flag, Star } from 'lucide-react';
import { questStates } from './domain';
import type { PlannerInputs, PlannerState } from './types';
import type { PlannerCopy } from './copy';
export function PlannerQuestMap({state,input,t,today}:{state:PlannerState;input:PlannerInputs;t:PlannerCopy;today:string}) {
  const q=questStates(state,input,today);
  const milestones=[{id:'diagnostic',name:t.diagnostic,done:q.diagnostic,detail:t.pending},{id:'hours50',name:t.hours50,done:q.hours50,detail:`${t.timeEvidence}: ${Math.floor(q.trackedSeconds/3600)} ${t.hours}`},
    {id:'mock',name:t.mock,done:q.mock,detail:t.pending},{id:'score100',name:t.score100,done:q.score100,detail:t.pending},{id:'score120',name:t.score120,done:q.score120,detail:t.pending},
    {id:'finalWeek',name:t.finalWeek,done:q.finalWeek,detail:t.calendarEvidence},{id:'exam',name:t.unt,done:q.examToday,detail:t.calendarEvidence}];
  return <section className="sp-quest"><span className="sp-eyebrow">QUEST MAP</span><h1>{t.pathTitle}</h1><p>{t.pathText}</p>
    <div className="sp-path-start"><Flag size={17}/>{t.now}<span/></div>
    <div className="sp-roadmap" aria-label={t.map}>{milestones.map((m,i)=><article className={`sp-milestone ${m.done?'is-complete':''}`} key={m.id} data-milestone={m.id} data-proven={m.done}>
      <div className="sp-path-node">{m.done?<Check size={18}/>:i===milestones.length-1?<Star size={18}/>:<span/>}</div>
      <span className="sp-milestone-index">{String(i+1).padStart(2,'0')}</span><h2>{m.name}</h2><p>{m.done?t.done:m.detail}</p>
    </article>)}</div>
    <div className="sp-map-note"><span className="sp-marker-swatch"/>{t.pathText}</div>
  </section>;
}
