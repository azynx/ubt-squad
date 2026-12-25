import React, { useEffect, useState } from 'react';
import { useIeltsLang } from './i18n';

import { speakText, stopAllSpeech } from './speech';
import './englishHub.css';

type Copy={ru:string;kk:string}
type Option={id:string;text:string;feedback:Copy}
type Step={id:string;type:'choice'|'demo'|'order'|'roleplay'|'recap';prompt:Copy;english:string;speechText:string;slowSpeechText?:string;translation?:Copy;hint:Copy;options?:Option[];correctId?:string;correctOrder?:string[];sample?:string;checklist?:{label:Copy}[];errorFeedback?:Copy;successFeedback?:Copy;noAudioFallback?:Copy;selfCheckNote?:Copy}
type Lesson={tomorrow?:Copy;title?:Copy;id:string;steps:Step[];nextLessonId:string}
const steps = [
  ['Hi!', 'Привет!', 'Сәлем!', 'Bye!', 'Bye — это прощание.', 'Bye — қоштасу сөзі.'],
  ['I’m Ali.', 'Я Али.', 'Мен Әлимін.', 'You’re Ali.', 'I’m = I am. Говорим о себе. You — о собеседнике.', 'I’m = I am. Өзің туралы айтасың. You — сен.'],
  ['My name is Dana.', 'Меня зовут Дана.', 'Менің атым Дана.', 'Her name is Dana.', 'My — моё. Her — её.', 'My — менің. Her — оның.'],
  ['What’s your name?', 'Как тебя зовут?', 'Сенің атың кім?', 'How are you?', 'Name — имя. How are you? — Как дела?', 'Name — есім. How are you? — Қалың қалай?'],
  ['I’m from Kazakhstan.', 'Я из Казахстана.', 'Мен Қазақстаннанмын.', 'I’m in Kazakhstan.', 'From показывает, откуда ты. In — где ты сейчас.', 'From — қайдан екеніңді, in қайда екеніңді білдіреді.'],
  ['I’m Dana.', 'Али спрашивает «What’s your name?» Ответь за Дану.', 'Әли «What’s your name?» деп сұрады. Дананың атынан жауап бер.', 'I’m from Kazakhstan.', 'Али спросил имя. Скажи I’m и добавь своё имя.', 'Әли есіміңді сұрады. I’m деп бастап, өз атыңды айт.'],
];

const local:Lesson={id:'a0-01',nextLessonId:'a0-02',steps:[
  {id:'demo',type:'demo',english:'Hi! I’m Sam.',speechText:'Hi! I’m Sam.',prompt:{ru:'Привет! Я Сэм. Послушай и повтори.',kk:'Сәлем! Мен Сэммін. Тыңдап, қайтала.'},hint:{ru:'Hi — привет',kk:'Hi — сәлем'}},
  ...steps.map(([right,ru,kk,wrong,r,k],i):Step=>{
    const feedback={ru:r,kk:k}
    const options=[{id:'yes',text:right,feedback},{id:'no',text:wrong,feedback}]
    return {id:String(i),type:'choice',prompt:{ru,kk},english:'',speechText:right,hint:feedback,options:[1,2,4].includes(i)?options.reverse():options,correctId:'yes'}
  }),
  {id:'speak',type:'roleplay',prompt:{ru:'Теперь представься вслух и спроси имя. Можно придумать себе имя.',kk:'Енді өзіңді таныстырып, есімін сұра. Ойдан шығарылған есімді қолдануға болады.'},sample:'Hi! I’m Dana. What’s your name?',english:'',speechText:'Hi! I’m Dana. What’s your name?',hint:{ru:'Проверь приветствие, имя и вопрос.',kk:'Сәлемдесуді, есім мен сұрақты тексер.'}}
]}
const files=import.meta.glob('../../../docs/a0-course/lessons/a0-*.json',{eager:true,import:'default'})
const catalog=new Map([[local.id,local]])
for(const raw of Object.values(files)){
  const l=raw as Lesson
  if(l?.id && Array.isArray(l.steps) && l.steps.length && l.steps.every(x=>x?.prompt?.ru && x.prompt.kk &&
    (x.type==='choice'?x.options?.some(o=>o.id===x.correctId):x.type==='order'?x.options?.length && x.correctOrder?.length===x.options.length && x.correctOrder.every(id=>x.options?.some(o=>o.id===id)):['demo','roleplay','recap'].includes(x.type)))) catalog.set(l.id,l)
}

const tutors = [
 {name:'Waguri',hello:'68e29648',hint:'87f5aab0',win:'4427012a',listen:'68e29648',color:'#ffbddc',lines:[['Я рядом. Не спеши!','Мен осындамын. Асықпа!'],['Давай разберём вместе.','Бірге талдап көрейік.'],['Отлично! Получилось!','Керемет! Қолыңнан келді!']]},
 {name:'Reze',hello:'3db76dcd',hint:'0f9f7bca',win:'580ce9ee',listen:'0f9f7bca',color:'#8ff6cb',lines:[['Начнём с одной фразы?','Бір сөйлемнен бастайық па?'],['Здесь есть хитрость. Проверь ещё раз.','Мұнда бір сыр бар. Қайта тексер.'],['Вот и разгадка!','Міне, шешуі табылды!']]},
 {name:'Gojo',hello:'32ae195b',hint:'812db3aa',win:'7188aa29',listen:'10911dbc',color:'#9cdaff',lines:[['Покажем класс?','Өнерімізді көрсетейік пе?'],['Разминка! Ещё попытка.','Жаттығып жатырмыз! Тағы байқап көр.'],['В яблочко!','Дәл таптың!']]},
 {name:'Levi',hello:'febfc6bf',hint:'0c6d407f',win:'e304da74',listen:'febfc6bf',color:'#e0e9ac',lines:[['Сосредоточься на фразе.','Сөйлемге назар аудар.'],['Проверь каждое слово.','Әр сөзді тексер.'],['Точно. Продолжаем.','Дұрыс. Жалғастырайық.']]}
] as const

export function ZeroStart({user,exit,next,call}:{user:string;exit:()=>void;next:()=>void;call:()=>void}){
 const {t,lang}=useIeltsLang()
 const tr=(v?:Copy)=>lang==='ru'?v?.ru:v?.kk
 const key='squad-zero-v2:'+user
 const [pos,set]=useState(()=>{
   try{const [id,i]=JSON.parse(localStorage.getItem(key)||'null')
     const n=catalog.get(id)?.steps.length
     if(n && Number.isInteger(i)&&i>=0&&i<=n)return {id:String(id),i:Number(i)}
   }catch{}
   return {id:local.id,i:0}
 })
 const [draft,write]=useState('')
 const [done,finish]=useState<string[]>(()=>{
   try{const a=JSON.parse(localStorage.getItem(key+'-done')||'[]');return Array.isArray(a)?a.filter(v=>catalog.has(v)):[]}catch{return []}
 })
 const lesson=catalog.get(pos.id)!
 const x=lesson.steps[pos.i]
 const [ids,pick]=useState<string[]>([])
 const [reveal,show]=useState(false)
 useEffect(()=>()=>stopAllSpeech(),[])
 function move(id:string,i:number){
   if(i===lesson.steps.length&&id===lesson.id&&!done.includes(id)){
     const completed=[...done,id];finish(completed)
     try{localStorage.setItem(key+'-done',JSON.stringify(completed))}catch{}
   }
   write('');silence();report('');pick([]);show(false);set({id,i})
   try{localStorage.setItem(key,JSON.stringify([id,i]))}catch{}
 }
 const order=x?.type==='order', choice=x?.type==='choice', role=x?.type==='roleplay'
 const selected=ids.map(id=>x?.options?.find(o=>o.id===id))
 const ready=order?ids.length===x.options?.length:ids.length>0
 const correct=order?ready&&ids.every((id,i)=>id===x.correctOrder?.[i]):choice?ids[0]===x.correctId:!role||reveal
 const phrase=x?.speechText||x?.english
 const follow=catalog.get(lesson.nextLessonId)
 const [voice,mode]=useState<'idle'|'waiting'|'listening'|'playing'|'loading'>('idle')
 const [heard,report]=useState('')
 const [idle,nudge]=useState(false)
 const mic=React.useRef<any>(null)
 const seq=React.useRef(0)
 const Recognition=typeof window==='undefined'?null:(window as any).SpeechRecognition||(window as any).webkitSpeechRecognition
 const active=voice==='waiting'||voice==='listening'
 function silence(){
   seq.current++
   const engine=mic.current
   mic.current=null
   engine?.abort()
   stopAllSpeech()
   mode('idle')
 }
 useEffect(()=>{
   const hide=()=>{if(document.hidden)silence()}
   document.addEventListener('visibilitychange',hide)
   return ()=>{document.removeEventListener('visibilitychange',hide);silence()}
 },[])
 useEffect(()=>{
   nudge(false)
   if(!x||voice!=='idle'||ready||heard)return
   const timeout=setTimeout(()=>nudge(true),18000)
   return ()=>clearTimeout(timeout)
 },[x,voice,ready,heard,ids])
 function listen(){
   silence();report('')
   if(active||!Recognition)return
   const id=seq.current
   const fail=()=>{if(id===seq.current){silence();report(t(['Не расслышала. Проверь доступ к микрофону или продолжай текстом.','Естілмеді. Микрофонды тексер немесе мәтінмен жалғастыр.']))}}
   try{
     const r=mic.current=new Recognition()
     r.lang='en-US';r.continuous=false;r.interimResults=false
     mode('waiting')
     r.onstart=()=>{if(seq.current===id)mode('listening')}
     r.onerror=fail
     r.onend=fail
     r.onresult=(event:any)=>{
       if(seq.current!==id)return
       const words=event.results[0][0].transcript.trim()
       if(!words)return fail()
       silence()
       const norm=(v:string)=>v.toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9]+/g,' ').trim()
       const match=phrase&&norm(phrase)===norm(words)
       report('“'+words+'” '+(match?t(['Слова совпали!','Сөздер сәйкес келді!']):t(['Сравни с примером.','Үлгімен салыстыр.'])))
     }
     r.start()
     setTimeout(fail,12000)
   }catch{fail()}
 }
 function play(rate:number){
   silence();report('')
   const id=seq.current
   speakText(rate<1&&x.slowSpeechText?x.slowSpeechText:phrase,{rate,onPlayback:v=>{if(seq.current===id)mode(v)},onEnd:()=>{if(seq.current===id)mode('idle')}})
 }
 const status=voice==='listening'?t(['Слушаю…','Тыңдап тұрмын…']):voice==='waiting'?t(['Включаю микрофон…','Микрофон қосылуда…']):voice==='playing'?t(['Повторяй за мной!','Менен кейін қайтала!']):voice==='loading'?t(['Секундочку…','Бір сәт…']):heard||(idle?tr(x?.hint):'')
 const preference='squad-tutor:'+user
 const [mentor,choose]=useState(()=>{
   try{return tutors.find(m=>m.name===localStorage.getItem(preference))??tutors[0]}catch{return tutors[0]}
 })
 const sentence=mentor.lines[ready?(correct?2:1):0]
 const [quiet,hide]=useState(()=>{try{return localStorage.getItem(preference+'-quiet')==='1'}catch{return false}})
 const [menu,expand]=useState(false)
 const select=(m:typeof tutors[number]|null)=>{
   hide(!m);expand(false);if(m)choose(m)
   try{localStorage.setItem(preference+'-quiet',m?'0':'1');if(m)localStorage.setItem(preference,m.name)}catch{}
 }
 const win=ready&&correct
 return <section className="sky-lesson">
   <header>
     <button onClick={exit}>← SQUAD</button>
     <b>{lesson.id.toUpperCase()} · SQUAD ENGLISH</b>
     <button onClick={call}>☎ AI Call</button>
   </header>
   <select className="zero-route" aria-label={t(['Урок A0','A0 сабағы'])} value={pos.id} onChange={e=>move(e.target.value,0)}>
     {[...catalog.values()].sort((a,b)=>a.id.localeCompare(b.id)).map(l=><option key={l.id} value={l.id}>{done.includes(l.id)?'✓ ':''}{l.id.toUpperCase()} · {tr(l.title)||'English'}</option>)}
   </select>
   {x?<div className="sky-paper" data-tutor={quiet?'off':mentor.name} data-mode={active?'listen':win?'win':voice} style={{'--tone':quiet?'#ffde98':mentor.color} as React.CSSProperties}>
     <div className="sky-city">
       {!quiet&&<div key={mentor.name} className="studio-art" aria-hidden="true">
         <div className="studio-print"/>
         {Array.from({length:24},(_,i)=><i key={i} style={{left:(13*i%97)+'%',bottom:(i*41%85)+'%',animationDelay:-i*.71+'s'}}/>)}
       </div>}
       <button className="sky-toggle" aria-expanded={menu} onClick={()=>expand(!menu)}>{quiet?t(['Наставник','Тәлімгер']):mentor.name} ⌄</button>
       {menu&&<div className="sky-pick">
       {tutors.map(m=><button key={m.name} aria-pressed={!quiet&&m===mentor} onClick={()=>select(m)}>{m.name}</button>)}
       <button aria-pressed={quiet} onClick={()=>select(null)}>{t(['Без героя','Кейіпкерсіз'])}</button></div>}
       {!quiet&&<div className="sky-track">
         <strong>✦ {mentor.name} <em>AI</em></strong>
         <span key={voice+ids.join('-')}>{active?t(['Слушаю…','Тыңдап тұрмын…']):voice==='playing'?'♪  •  ♫':t([sentence[0],sentence[1]])}</span>
       </div>}
     </div>
     <div className="studio-panel">
     <div className="studio-title"><strong>{tr(lesson.title)||t(['Первый звонок','Алғашқы қоңырау'])}</strong><span>{pos.i+1} / {lesson.steps.length}</span></div>
     <div className="sky-progress">{lesson.steps.map((step,i)=><i key={step.id} data-lit={i<=pos.i}/>)}</div>
     <article className="sky-task" key={pos.i}>
     <small>✦ {role?'SPEAKING':choice?'PICK ONE':order?'BUILD':'ENGLISH'}</small>
     {status&&<p className="sky-status" role="status">{status}</p>}
     <h2>{tr(x.prompt)}</h2>
     {(!choice||correct)&&x.english&&<b lang="en">{x.english}</b>}
     {x.type==="demo"&&x.translation&&<p>{tr(x.translation)}</p>}
     {order&&<p lang="en">{selected.map(o=>o?.text).join(' ')||'…'}</p>}
     {(order||choice)&&<div className="il-btn-row">{x.options?.map(o=>
       <button className="b-btn" key={o.id} disabled={correct||(order&&ids.includes(o.id))} onClick={()=>pick(order?[...ids,o.id]:[o.id])}>{o.text}</button>)}
       {order&&ids.length>0&&!correct&&<button className="b-btn" onClick={()=>pick([])}>↶</button>}</div>}
     {ready&&<p role="status">{correct?'✓ ':t(['Ещё раз · ','Қайтала · '])}{tr(order?(correct?x.successFeedback:x.errorFeedback)??x.hint:selected[0]?.feedback)}</p>}
     {role&&<textarea className="zero-draft" value={draft} onChange={e=>write(e.target.value)} placeholder={t(['Можешь написать ответ здесь','Жауабыңды осында жаза аласың'])} />}
     {role&&(!reveal?<button className="b-btn" onClick={()=>show(true)}>{t(['Сверить с примером','Үлгімен салыстыру'])}</button>:<>
       <b>{x.sample||x.english}</b><p>{tr(x.selfCheckNote||x.hint)}</p>
       {x.checklist&&<ul>{[x.checklist].flat().map((item,i)=><li key={i}>{tr(item.label)}</li>)}</ul>}</>)}
     {x.noAudioFallback&&(!role||reveal)&&<details><summary>{t(['Без звука','Дыбыссыз'])}</summary>{tr(x.noAudioFallback)}</details>}
     {(correct||choice)&&<div className="il-btn-row">
       {phrase&&[1,.7].map(rate=><button className="il-chip" key={rate} onClick={()=>play(rate)}>{rate===1?t(['▶ Слушать','▶ Тыңдау']):'0.7×'}</button>)}
       {correct&&<button className="b-btn b-btn--pink" onClick={()=>move(pos.id,pos.i+1)}>{t(['Дальше','Келесі'])} →</button>}
     </div>}
     {(correct||role)&&<section className="sky-mic">
       {Recognition?<><button type="button" aria-pressed={active} onClick={listen}>{active?'■ '+t(['Остановить','Тоқтату']):'● '+t(['Ответить голосом','Дауыспен жауап беру'])}</button>
       <small>{t(['Одна фраза · до 12 с. Браузер может отправить звук на сервер распознавания.','Бір сөйлем · 12 с дейін. Браузер дыбысты тану серверіне жіберуі мүмкін.'])}</small></>:<small>{t(['Браузер не поддерживает распознавание. Повтори вслух.','Браузер дауысты танымайды. Дауыстап қайтала.'])}</small>}
     </section>}
   </article></div></div>:<div className="il-paper il-stack--lg" data-tone="green">
     <b>АЛИ · SQUAD</b>
     <h2>{t(['Урок пройден. Повтори диалог без подсказок.','Сабақ аяқталды. Диалогті көмексіз қайтала.'])}</h2>
     {lesson.tomorrow&&<p>{tr(lesson.tomorrow)}</p>}
     <button className="b-btn" onClick={follow?()=>move(follow.id,0):next}>{follow?tr(follow.title)||follow.id:'A1 · to be'} →</button>
     <button className="b-btn" onClick={()=>move(pos.id,0)}>{t(['Повторить','Қайталау'])}</button>
   </div>}
 </section>
}
