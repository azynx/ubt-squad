import { EVENT_CATEGORIES, type PlannerEvent, type PlannerState, type PlannerInputs, type PlannerIssue, type PerformanceEvidence } from './types';

export const emptyPlanner = (): PlannerState => ({ version: 1, events: [], goal: {}, availability: [], focus: [], language: 'kk', hiddenTaskIds:[], goalConfigured:false });
export const effectiveGoal = (state:PlannerState,input:PlannerInputs) => state.goalConfigured ? state.goal : {...input.goal,examDate:input.goal?.examDate||input.examDate};
export function dateKey(date = new Date()): string {
  return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
}
export function validDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y,m,d] = value.split('-').map(Number);
  return y >= 2000 && y <= 2200 && dateKey(new Date(y,m-1,d)) === value;
}
export function civilDate(key: string): Date { const [y,m,d] = key.split('-').map(Number); return new Date(y,m-1,d,12); }
export function addDays(key: string, count: number): string { const date = civilDate(key); date.setDate(date.getDate()+count); return dateKey(date); }
export function daysUntil(exam: string | undefined, today: string): number | undefined {
  if (!validDate(exam) || !validDate(today)) return undefined;
  const serial = (key: string) => { const [y,m,d] = key.split('-').map(Number); return Date.UTC(y,m-1,d); };
  return Math.round((serial(exam)-serial(today))/86400000);
}
export function weekDates(day: string): string[] { const weekday = civilDate(day).getDay(); const start = addDays(day,-((weekday+6)%7)); return Array.from({length:7},(_,i)=>addDays(start,i)); }
export const clock = (minute: number) => `${String(Math.floor(minute/60)).padStart(2,'0')}:${String(minute%60).padStart(2,'0')}`;
export const clockMinute = (value: string) => { const [h,m] = value.split(':').map(Number); return h*60+m; };
const integer = (n: unknown, min: number, max: number): n is number => typeof n === 'number' && Number.isInteger(n) && n >= min && n <= max;
export function validEvent(event: PlannerEvent): boolean {
  return !!event && typeof event.id === 'string' && !!event.id && typeof event.title === 'string' && !!event.title.trim() && event.title.length <= 180 && validDate(event.date)
    && integer(event.startMinute,0,1435) && integer(event.duration,5,1440) && event.startMinute+event.duration <= 1440
    && EVENT_CATEGORIES.includes(event.category) && typeof event.blocksStudy === 'boolean' && ['user','system'].includes(event.source)
    && (event.category !== 'study' || (typeof event.subject?.id==='string' && !!event.subject.id && typeof event.subject.name==='string' && !!event.subject.name.trim() && typeof event.topic==='string' && !!event.topic.trim()))
    && (event.reason === undefined || (typeof event.reason==='string' && event.reason.length<=1000))
    && (event.sourceTaskId === undefined || typeof event.sourceTaskId==='string')
    && (event.questionTarget === undefined || integer(event.questionTarget,1,300))
    && (event.completedAt === undefined || Number.isFinite(Date.parse(event.completedAt)));
}
export function validGoal(goal: PlannerState['goal']): boolean {
  return !!goal && (goal.targetScore === undefined || integer(goal.targetScore,1,140))
    && (goal.examDate === undefined || validDate(goal.examDate))
    && (goal.personal === undefined || (typeof goal.personal === 'string' && goal.personal.length <= 500));
}
export function decodePlanner(raw: string): PlannerState | null {
  try {
    const s: PlannerState = JSON.parse(raw);
    if (s.version !== 1 || !Array.isArray(s.events) || !s.events.every(validEvent) || new Set(s.events.map(e=>e.id)).size !== s.events.length || !validGoal(s.goal)
      || !Array.isArray(s.availability) || !s.availability.every(a=>validDate(a.date)&&integer(a.minutes,0,1440)) || new Set(s.availability.map(a=>a.date)).size !== s.availability.length
      || !Array.isArray(s.focus) || !s.focus.every(f=>typeof f.id==='string'&&!!f.id&&typeof f.taskId==='string'&&!!f.taskId&&validDate(f.date)&&integer(f.seconds,1,86400))
      || !Array.isArray(s.hiddenTaskIds) || !s.hiddenTaskIds.every(id=>typeof id==='string') || typeof s.goalConfigured!=='boolean'
      || !['kk','ru'].includes(s.language)) return null;
    return s;
  } catch { return null; }
}
export function allEvents(state: PlannerState, input: PlannerInputs): PlannerEvent[] {
  const external = (input.dailyPlan?.tasks || []).filter(e=>validEvent(e)&&e.category==='study'&&e.date===input.dailyPlan?.date);
  // Local positions/completion override the same imported task; retain engine provenance.
  const overrides = new Set(state.events.flatMap(e=>[e.id,...(e.sourceTaskId?[e.sourceTaskId]:[])]));
  return [...state.events, ...external.filter(e=>!overrides.has(e.id)&&!state.hiddenTaskIds.includes(e.id))].sort((a,b)=>a.startMinute-b.startMinute);
}
export function minuteLimit(state: PlannerState, input: PlannerInputs, date: string): number | undefined {
  const local = state.availability.find(a=>a.date===date);
  if (local) return local.minutes;
  const external = input.availability?.find(a=>a.date===date);
  return external && integer(external.minutes,0,1440) ? external.minutes : undefined;
}
export const plannedMinutes = (events: PlannerEvent[], date: string) => events.filter(e=>e.date===date&&e.category==='study').reduce((s,e)=>s+e.duration,0);
export function proposalIssues(candidate: PlannerEvent, state: PlannerState, input: PlannerInputs): PlannerIssue[] {
  if (!validEvent(candidate)) return ['invalid'];
  if (candidate.category !== 'study' && !candidate.blocksStudy) return [];
  const events = allEvents(state,input).filter(e=>e.id!==candidate.id&&e.id!==candidate.sourceTaskId&&e.date===candidate.date);
  const overlaps = events.filter(e=>candidate.startMinute < e.startMinute+e.duration && e.startMinute < candidate.startMinute+candidate.duration);
  const issues: PlannerIssue[] = [];
  if (candidate.category === 'study') {
    if (overlaps.some(e=>e.category!=='study'&&e.blocksStudy)) issues.push('unavailable');
    if (overlaps.some(e=>e.category==='study')) issues.push('overlap');
    const budget = minuteLimit(state,input,candidate.date);
    if (budget !== undefined && plannedMinutes(events,candidate.date)+candidate.duration > budget) issues.push('budget');
  } else if (overlaps.some(e=>e.category==='study')) issues.push('overlap');
  return issues;
}
export function freeSlot(candidate: PlannerEvent, state: PlannerState, input: PlannerInputs): number | undefined {
  for (let start = 8*60; start+candidate.duration <= 24*60; start+=5) {
    if (!proposalIssues({...candidate,startMinute:start},state,input).length) return start;
  }
  return undefined;
}
export function saveEvent(state: PlannerState, event: PlannerEvent): PlannerState {
  return {...state,events:[...state.events.filter(e=>e.id!==event.id&&e.id!==event.sourceTaskId),event]};
}
export function provenEvidence(input: PlannerInputs, now = Date.now()): PerformanceEvidence[] {
  return (input.learningInsights?.evidence||[]).filter(e=>e.id&&['diagnostic','mock_unt'].includes(e.kind)&&Number.isFinite(Date.parse(e.completedAt))&&Date.parse(e.completedAt)<=now);
}
export function questStates(state: PlannerState, input: PlannerInputs, today: string) {
  const evidence = provenEvidence(input), seconds = state.focus.reduce((s,r)=>s+r.seconds,0);
  const fullMocks = evidence.filter(e=>e.kind==='mock_unt'&&e.fullExam&&e.maxScore===140&&integer(e.score,0,140));
  const days = daysUntil(effectiveGoal(state,input).examDate,today);
  return { diagnostic: evidence.some(e=>e.kind==='diagnostic'), hours50: seconds>=50*3600,
    mock: fullMocks.length>0, score100: fullMocks.some(e=>e.score!>=100), score120: fullMocks.some(e=>e.score!>=120),
    finalWeek: days!==undefined&&days>=0&&days<=7, examToday:days===0, trackedSeconds:seconds };
}
export function recommendation(state: PlannerState, input: PlannerInputs, today: string, now = Date.now()) {
  const limit = minuteLimit(state,input,today), remaining = limit===undefined?undefined:Math.max(0,limit-plannedMinutes(allEvents(state,input),today));
  const insights = (input.learningInsights?.topics||[]).filter(t=>Array.isArray(t.evidenceIds)&&t.evidenceIds.some(id=>typeof id==='string'&&!!id)&&t.subject?.id&&typeof t.topic==='string'&&t.topic&&integer(t.answered,1,100000)&&integer(t.correct,0,t.answered)
    && Number.isFinite(Date.parse(t.observedAt))&&Date.parse(t.observedAt)<=now&&now-Date.parse(t.observedAt)<=7*86400000);
  const insight = insights.sort((a,b)=>a.correct/a.answered-b.correct/b.answered).find(t=>t.correct/t.answered<.75);
  if (!insight || remaining===undefined || remaining<5) return {remaining};
  return {remaining, insight, duration:Math.min(15,remaining)};
}
