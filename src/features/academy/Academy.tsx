import { MeaningLab } from './MeaningLab';
import { Boost } from './Boost';
import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowRightLeft, BookOpen, Check, ChevronRight, CircleCheck, Flag, GraduationCap, Lightbulb, Map, RotateCcw, Star, Ticket, Trophy, X } from 'lucide-react';
import { courses, type World } from './journeys';
import { Scene, Guide } from './Scenes';
import { Listen, Lab, Ask, type Explain } from './Practice';
import { type Copy, type Task } from './reading';
import { correct, recommendation, restore, score, weakest, type Run } from './progress';
import './academy.css';

type Props = {audio?: Record<string,string>;startWorld?:World;user?:string; initial?:'ru'|'kk'; exit?:()=>void; exitLabel?:string; explain?:Explain};
const storage = {ielts:'squad-reading-express-v1:',sat:'squad-campus-v1:'};
export default function Academy({user='guest',initial='ru',startWorld,...props}:Props){
  const [lang,language]=useState(initial);
  const [world,switchWorld]=useState<World>(() => {
    if(startWorld)return startWorld;
    try {
      const w=localStorage.getItem('academy-world:'+user);
      if(w==='sat')return w;
    }catch{}
    return 'ielts';
  });
  function travel(w:World){
    try{localStorage.setItem('academy-world:'+user,w)}catch{}
    switchWorld(w);
  }
  return <Module key={world+user} storageKey={storage[world]+user} {...props} {...{lang,language,world,travel}}/>;
}

function Module({storageKey,audio,lang,language,exit,world,travel,explain,exitLabel}:Props & {
  storageKey:string;lang:'ru'|'kk';language:(v:'ru'|'kk')=>void;world:World;travel:(v:World)=>void
}){
  const route=courses(world);
  const reading=world==='ielts', sat=world==='sat';
  const locale=reading?'en-GB':'en-US';
  const ru=lang==='ru';
  const tr=(s:Copy|string)=>typeof s==='string'?s:s[ru?0:1];
  const [runs,setRuns]=useState(()=>{
    try{return restore(localStorage.getItem(storageKey),route)}catch{return restore(null,route)}
  });
  const [warning,warn]=useState(false);
  const [index,pick]=useState(()=>recommendation(runs,route));
  const [stage,show]=useState<'map'|'intro'|'task'|'result'>('map');
  const [selected,set]=useState<number[]>([]);
  const [feedback,mark]=useState(false);

  const feedbackBox=useRef<HTMLDivElement>(null);
  const focus=useRef<HTMLHeadingElement>(null);
  const clip=audio?.[world+'-'+index] || '/academy/audio/'+world+'-'+index+'.mp3';
  const lesson=route[index],run=runs[index], tasks=lesson.tasks;
  const final=index===route.length-1;
  const n=Math.max(0,Math.min(tasks.length-1,run.answers.length-(feedback?1:0)));
  const task=tasks[n];
  const completed=runs.filter(r=>r.best>=0).length;
  const best=runs.reduce((a,r)=>a+Math.max(0,r.best),0);
  const total=route.reduce((sum,l)=>sum+l.tasks.length,0);
  const result=score(index,run,route);
  const step='0'+(index+1);
  const active=run.started && !run.done;
  const label=run.done ? tr(['Смотреть разбор','Талдауды көру']) : active ? tr(['Продолжить','Жалғастыру']) : tr(['Начать урок','Сабақты бастау']);
  useEffect(()=>{
    try{localStorage.setItem(storageKey,JSON.stringify(runs))}catch{warn(true)}
  },[runs,storageKey]);
  useEffect(()=>{
    if(stage!=='map') focus.current?.focus({preventScroll:true});
    document.getElementById('sq-main')?.scrollTo(0,0);
    window.scrollTo(0,0);
  },[stage,n]);
  useEffect(()=>{
    if(feedback && stage==='task') feedbackBox.current?.scrollIntoView({block:'nearest'});
  },[feedback,stage]);
  const save=(newRun:Run)=>setRuns(rs=>rs.map((r,i)=>i===index?newRun:r));
  function openLesson(i:number){
    pick(i);set([]);mark(false);
    const r=runs[i];
    if(r.done) show('result');
    else if(r.started){
      if(r.checked) {mark(true);set(r.answers[r.answers.length-1])}
      show('task');
    }else show('intro');
  }
  function start(i=index){
    pick(i);
    setRuns(rs=>rs.map((r,j)=>j===i?{...r,started:true,done:false,checked:false,answers:[]}:r));
    mark(false);set([]);show('task');
  }
  function finish(r:Run){
    save({...r,best:Math.max(r.best,score(index,r,route)),checked:false,done:true});
    mark(false);set([]);show('result');
  }
  function submit(){
    if(feedback){
      if(run.answers.length===tasks.length) finish(run);
      else {save({...run,checked:false});mark(false);set([])}
      return;
    }
    if(selected.length!==task.key.length)return;
    const update={...run,checked:!final,answers:[...run.answers,selected]};
    if(final && update.answers.length===tasks.length) return finish(update);
    save(update);
    if(final)set([]);
    else mark(true);
  }
  const back=()=>{pick(recommendation(runs,route));show('map');mark(false);set([]);};
  const describe=(q:Task,ids:number[])=>ids.map(k=>q.options[k]).join(' ');
  function explanation(q:Task,ids:number[]){
    const ok=correct(q,ids);
    return <div className={'sa-explain '+(ok?'sa-good':'sa-miss')}>
      <strong>{ok?<CircleCheck/>:<Lightbulb/>}{ok?tr(['Верно!','Дұрыс!']):tr(['Разберём ответ','Жауапты талдайық'])}</strong>
      {!ok && <p>{tr(['Твой ответ','Сенің жауабың'])} — {describe(q,ids)}</p>}
      <p lang={locale}><b>{describe(q,q.key)}</b></p>
      <p>{tr(q.why)}</p>
      {!ok && explain && <Ask key={lang} explain={explain} request={{question:lesson.passage+' '+tr(q.prompt),options:q.options,
        correct:describe(q,q.key),chosen:describe(q,ids),explanation:tr(q.why),lang}}/>}
    </div>;
  }
  const left=task.proof?lesson.passage.indexOf(task.proof):-1;
  const isOrder=task.kind==='order';
  const revisit=weakest(runs,route);
  const allDone=completed===route.length;
  const support=!final && n>0 && !correct(tasks[n-1],run.answers[n-1]);
  const review=stage==='result';

  return <div className="sa" data-world={world} lang={lang}>
    <div className="sa-top">
      {stage==='map' ? <div className="sa-brand"><GraduationCap/> SQUAD <span>ACADEMY</span></div> :
        <button type="button" className="sa-back" onClick={back}><Map size={19}/>{tr(['Все уроки','Сабақтар'])}</button>}
      <div className="sa-actions">
        {stage==='map' && exit && <button type="button" className="sa-back" onClick={exit}><ArrowLeft size={16}/> {exitLabel || 'IELTS'}</button>}
        <button type="button" className="sa-lang" onClick={()=>language(ru?'kk':'ru')} aria-label={ru?'Қазақша':'Русский'}>{ru?'ҚАЗ':'РУС'}</button>
      </div>
    </div>
    {warning && <p role="alert">{tr(['Браузер не сохраняет прогресс. Не закрывай страницу.','Браузер нәтижені сақтамайды. Бетті жаппа.'])}</p>}
    {stage==='map' ? <>
      <nav className="sa-worlds" aria-label={tr(['Экзамен','Емтихан'])}>
        {(['ielts','sat'] as const).map(w=><button type="button" key={w} aria-pressed={w===world} onClick={()=>travel(w)}>
          {w==='ielts'?'IELTS Reading':'SAT Math'}
        </button>)}
      </nav>
      <section className="sa-poster">
        <Scene world={world}/>
        <div className="sa-poster-copy">
          <div className="sa-tag"><Ticket size={16}/> {reading?'IELTS · B1–B2':'SAT · ALGEBRA'}</div>
          <h1>{reading?'IELTS':'SAT'}<br/><em>{reading?'Reading':'Math'}</em></h1>
          <p>{sat?tr(['Составляй уравнения по условию, проверяй их на графике и находи точки пересечения.','Есеп шарты бойынша теңдеу құр, графикпен тексер және қиылысу нүктесін тап.']):tr(['Находи доказательства в тексте, узнавай перефразирование и отличай False от Not Given.','Мәтіннен дәлел тап, басқаша айтылған ойды таны және False пен Not Given айырмасын түсін.'])}</p>
          <button type="button" className="sa-cta" onClick={()=>openLesson(index)}>
            {run.done ? tr(['Смотреть разбор','Талдауды көру']) : run.started ? tr(['Продолжить','Жалғастыру']) : tr(['Начать урок','Сабақты бастау'])}
            <ArrowRight/>
          </button>
        </div>
      </section>
      <div className="sa-caption">
        <h2>{tr(['Программа','Бағдарлама'])}</h2>
        <span><Flag size={16}/> {completed} / {route.length}</span><span><Star size={16} fill="#ffdc62"/> {best} / {total}</span>
      </div>
      <div className="sa-route">
        {route.map((l,i)=><button key={l.station} type="button" className="sa-stop" aria-pressed={i===index} data-done={runs[i].best>=0} onClick={()=>pick(i)}>
          <span>{runs[i].best>=0?<Check/>:i===route.length-1?<Trophy/>:'0'+(i+1)}</span>{tr(l.skill)}
        </button>)}
      </div>
      <section className="sa-ticket" key={index} aria-live="polite">
        <div className="sa-number">{step}</div>
        <div>
          <small>{tr(['Урок','Сабақ'])} {step} · {tasks.length} {tr([tasks.length>4?'заданий':'задания','тапсырма'])}</small>
          <h2>{tr(lesson.skill)}</h2>
          <p>{run.best>=0 && !active ? tr(['Лучший результат','Үздік нәтиже'])+' · '+run.best+'/'+tasks.length : active?tr(['Ответов','Жауаптар'])+' · '+run.answers.length+'/'+tasks.length:tr(lesson.tip)}</p>
        </div>
        <button type="button" className="sa-cta" onClick={()=>openLesson(index)}>{label}<ChevronRight/></button>
      </section>
      <p className="sa-note">{tr(['Прогресс сохраняется в этом браузере. Звёзды показывают лучшие результаты, а не балл экзамена.','Нәтиже осы браузерде сақталады. Жұлдыздар үздік нәтижені көрсетеді, бұл емтихан балы емес.'])}</p>
    </> : <>
      <section className="sa-line">
        <small>{step} / 0{route.length} · {reading?'IELTS Reading':'SAT Math'}</small>
        <h2 tabIndex={-1} ref={focus}>{tr(lesson.skill)}</h2>
        <div className="sa-track">{tasks.map((q,i)=><i key={i} data-on={i<run.answers.length && stage!=='intro'} />)}</div>
      </section>
      {stage==='intro' && <section className="sa-intro sa-paper">
        <small><Guide world={world}/><Lightbulb size={17}/>{tr(['Как это работает','Қалай орындалады'])}</small>
        <h2>{tr(lesson.tip)}</h2>
        {(final || sat) && <div className="sa-example" lang={locale}><span>{lesson.example[0]}</span>{final?<ArrowRight/>:<ArrowRightLeft/>}<b>{lesson.example[1]}</b></div>}
        {reading && !final && <MeaningLab index={index} ru={ru}/>}
        {!reading && !final && <Lab index={index} ru={ru}/>}
        <details className="sa-worked">
          <summary>{final?tr(['Стратегия финала','Сынақ стратегиясы']):reading?tr(['Ещё один пример','Тағы бір мысал']):tr(['Разбор формулы','Формуланы талдау'])}</summary>
          {reading && !final && <div lang="en">{lesson.example[0]} → {lesson.example[1]}</div>}
          <p>{tr(lesson.walkthrough)}</p>
        </details>
        <button type="button" className="sa-cta" onClick={()=>start()}>{tr(['К практике','Жаттығуға өту'])}<ArrowRight/></button>
      </section>}
      {stage==='task' && <div className="sa-study">
        <article className="sa-paper sa-passage">
          <Listen key={locale} clip={clip} ru={ru} text={lesson.passage} locale={locale}/>
          <small><BookOpen size={17}/> {task.kind==='evidence'?tr(['Нажми на предложение','Сөйлемді таңда']):tr(reading?['Текст','Мәтін']:['Условие','Есеп шарты'])}</small>
          {task.kind==='evidence'? <div>
            <strong className="sa-evidence-title">{tr(task.prompt)}</strong>{task.options.map((sentence,i)=><button key={sentence} type="button" lang={locale}
            className="sa-sentence" aria-pressed={selected.includes(i)} disabled={feedback}
            data-answer={feedback && task.key.includes(i)} onClick={()=>set([i])}>{sentence}</button>)}</div>:
            <p lang={locale}>{feedback && task.proof && left>=0 ? <>{lesson.passage.slice(0,left)}<mark>{task.proof}</mark>{lesson.passage.slice(left+task.proof.length)}</>:lesson.passage}</p>}
          {!final && <details key={n} open={support}><summary>{tr(['Подсказка','Көмек'])}</summary>{support?tr(lesson.walkthrough):tr(lesson.tip)}</details>}
        </article>
        <section className="sa-card" key={n}>
          {support && <div className="sa-support"><Guide world={world}/>{tr(['Повтори правило на примере в подсказке. ','Көмектегі мысалмен ережені қайтала. '])}</div>}
          <small>{tr(['Задание','Тапсырма'])} {n+1} / {tasks.length}</small>
          {task.kind!=='evidence' && <h2>{tr(task.prompt)}</h2>}
          {isOrder && <div className="sa-wordbox">
            {!selected.length && <p>{tr(['Нажимай на фрагменты по порядку','Бөліктерді ретімен таңда'])}</p>}
            {selected.map(i=><button type="button" key={i} disabled={feedback} onClick={()=>set(selected.filter(k=>k!==i))}>{task.options[i]}<X size={14}/></button>)}
          </div>}
          {task.kind!=='evidence' && <div className={isOrder?'sa-words':'sa-options'}>
            {task.options.map((option,i)=><button type="button" lang={locale} key={option}
              aria-pressed={selected.includes(i)} disabled={feedback || (isOrder && selected.includes(i))}
              data-answer={feedback && task.key.includes(i) && !isOrder}
              onClick={()=>set(isOrder?[...selected,i]:[i])}>
              {!isOrder && <b>{'ABCD'[i]}</b>}{option}
            </button>)}
          </div>}
          <div ref={feedbackBox} aria-live="polite">{feedback && explanation(task,run.answers[n])}</div>
          <button type="button" className="sa-cta" disabled={!feedback && selected.length!==task.key.length} onClick={submit}>
            {feedback || final ? (n===tasks.length-1?tr(['Результат','Нәтиже']):tr(['Дальше','Келесі'])):tr(['Проверить','Тексеру'])}<ArrowRight/>
          </button>
        </section>
      </div>}
      {review && <>
        <section className="sa-paper sa-result">
          <div className="sa-medal">{allDone?(reading?'IELTS Reading':'SAT Math'):tr(lesson.skill)} · {allDone?'★':step}</div>
          <Trophy size={56} fill="#ffdc62"/>
          <h2>{result===tasks.length?tr(['Без ошибок!','Барлығы дұрыс!']):tr(['Урок пройден','Сабақ аяқталды'])} · {result}/{tasks.length}</h2>
          <p>{completed===route.length?tr(['Модуль пройден. Лучшие результаты','Модуль аяқталды. Үздік нәтижелер'])+' · '+best+'/'+total:
            tr(['Уроков пройдено','Өтілген сабақтар'])+' · '+completed+'/'+route.length}</p>
          {allDone && <div className="sa-summary">
            <strong>{revisit===null ? tr(['Все уроки пройдены без ошибок','Барлық сабақ қатесіз орындалды']) :
              tr(['Сначала повтори','Алдымен қайтала'])+' · '+tr(route[revisit].skill)}</strong>
            {route.map((l,i)=><button type="button" key={l.station} onClick={()=>openLesson(i)}>
              <span>{tr(l.skill)}</span><span className="sa-dots">{l.tasks.map((_,j)=><i key={j} data-earned={j<runs[i].best}/>)}</span>
              <span>{runs[i].best}/{l.tasks.length}</span>
            </button>)}
          </div>}
          <div className="sa-actions">
            {allDone && revisit!==null ?
              <button type="button" className="sa-cta" onClick={()=>start(revisit)}>
                {tr(['Повторить урок','Сабақты қайталау'])} {revisit+1}<ArrowRight/>
              </button> :
              <button type="button" className="sa-cta" onClick={()=>allDone ? back():openLesson(recommendation(runs,route))}>
                {allDone?tr(['Все уроки','Сабақтар']):tr(['Следующий урок','Келесі сабақ'])}<ArrowRight/>
              </button>}
            {(!allDone || revisit!==index) && <button type="button" className="sa-back" onClick={()=>start()}><RotateCcw size={17}/>{tr(['Ещё раз','Қайталау'])}</button>}
          </div>
        </section>
        {!final && <Boost key={world+index} world={world} ru={ru} index={index} advanced={result===tasks.length}/>}
        <h2>{tr(['Разбор ответов','Жауаптарды талдау'])}</h2>
        <article className="sa-paper sa-passage"><p lang={locale}>{lesson.passage}</p></article>
        {tasks.map((q,i)=><details key={i} className="sa-review" open={!correct(q,run.answers[i])}>
          <summary>{i+1}. {tr(q.prompt)}</summary>{explanation(q,run.answers[i])}
        </details>)}
      </>}
    </>}
  </div>;
}
