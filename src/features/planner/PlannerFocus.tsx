import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play, Check } from 'lucide-react';
import { PlannerDialog } from './PlannerDialogs';
import type { PlannerEvent } from './types';
import type { PlannerCopy } from './copy';
export function PlannerFocus({task,initialSeconds,t,onSeconds,onComplete,onClose}:{task:PlannerEvent;initialSeconds:number;t:PlannerCopy;onSeconds:(seconds:number)=>void;onComplete:()=>void;onClose:()=>void}) {
  const [seconds,setSeconds]=useState(initialSeconds),[running,setRunning]=useState(true);
  const pending=useRef(0),onRecord=useRef(onSeconds);onRecord.current=onSeconds;
  const flush=()=>{const count=Math.floor(pending.current);if(count){pending.current-=count;onRecord.current(count);}};
  useEffect(()=>{
    if(!running){flush();return;}
    let last=performance.now();
    const interval=setInterval(()=>{
      const now=performance.now(),delta=(now-last)/1000;last=now;
      if(document.hidden||delta>5) {flush();return;}
      pending.current+=delta;setSeconds(s=>s+delta);if(pending.current>=5)flush();
    },1000);
    const visible=()=>{last=performance.now();flush();};document.addEventListener('visibilitychange',visible);
    return()=>{clearInterval(interval);document.removeEventListener('visibilitychange',visible);flush();};
  },[running]);
  const elapsed=Math.floor(seconds), progress=Math.min(100,seconds/(task.duration*60)*100);
  return <PlannerDialog title={t.focus} t={t} onClose={()=>{flush();onClose();}}>
    <div className="sp-focus"><span className="sp-subject">{task.subject?.name}</span><h3>{task.topic}</h3>
      <div className="sp-focus-time">{String(Math.floor(elapsed/60)).padStart(2,'0')}<span>:</span>{String(elapsed%60).padStart(2,'0')}</div>
      <progress value={progress} max={100} aria-label={t.tracked}/><p>{t.focusHint}</p>
      <div className="sp-actions"><button className="sp-secondary" onClick={()=>setRunning(!running)}>{running?<Pause size={16}/>:<Play size={16}/>} {running?t.pause:t.resume}</button>
        <button className="sp-primary" onClick={()=>{flush();onComplete();}}><Check size={16}/>{t.finish}</button></div>
    </div>
  </PlannerDialog>;
}
