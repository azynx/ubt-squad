import { route as defaultRoute, type Task } from './reading';

export type Run = { answers: number[][]; best: number; done: boolean; started: boolean; checked: boolean };
export const correct = (q: Task, ids: number[]) => q.key.length === ids.length && q.key.every((k,i)=>k===ids[i]);
export const score = (index:number, run:Run,route=defaultRoute) => run.answers.filter((a,i)=>correct(route[index].tasks[i], a)).length;

export function restore(raw:string | null,route=defaultRoute): Run[] {
  let data: unknown;
  try {data = JSON.parse(raw || '[]');} catch {data = [];}
  return route.map(({tasks},index)=>{
    const r = Array.isArray(data) ? data[index] : null;
    const answers = Array.isArray(r?.answers) && r.answers.length <= tasks.length &&
      r.answers.every((a:unknown,i:number)=>Array.isArray(a) && a.length === tasks[i].key.length &&
        new Set(a).size === a.length && a.every(k=>Number.isInteger(k) && k>=0 && k<tasks[i].options.length))
      ? r.answers as number[][] : [];
    const done = r?.done === true && answers.length === tasks.length;
    return { answers, done, checked: answers.length > 0 && !done && (r?.checked === true || answers.length === tasks.length), started: !!answers.length || r?.started === true,
      best: Number.isInteger(r?.best) && r.best >= 0 && r.best <= tasks.length ? r.best : -1 };
  });
}
export function recommendation(runs:Run[],route=defaultRoute) {
  const ongoing = runs.findIndex(r=>r.started && !r.done);
  if(ongoing>=0) return ongoing;
  const next = runs.findIndex(r=>r.best<0);
  if(next>=0) return next;
  return weakest(runs,route) ?? runs.length-1;
}


export function weakest(runs:Run[],route=defaultRoute): number | null {
  let low = 1;
  let index: number | null = null;
  runs.forEach((r,i)=>{
    if(r.best<0) return;
    const ratio = r.best/route[i].tasks.length;
    if(ratio<low) {low=ratio;index=i}
  });
  return index;
}
