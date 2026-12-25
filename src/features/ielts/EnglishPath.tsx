import {StoryShelf} from './StoryShelf'
import React,{useState,useEffect} from 'react'
import {path as beginner,intermediate,check,scenes,sources} from './a1Topics'
import {LESSONS} from './data/course'
import {useIeltsLang} from './i18n'
import {speakText,stopAllSpeech} from './speech'
import './path.css'

type RecordItem={due:number;stage:number}
type Progress={done:number[];resume?:[number,number]}
type State={tracks?:Record<string,Progress>;level:string;done:number[];known?:string[];cards:Record<string,RecordItem>;resume?:[number,number]}
type Props={user:string;zero:()=>void;book:()=>void;lesson:(id:string)=>void;exit:()=>void}
export function EnglishPath({user,zero,book,lesson,exit}:Props){
 const {lang,t}=useIeltsLang()
 const ru=lang==='ru'
 const l=(a:string,b:string)=>ru?a:b
 const tr=(v:string)=>v.split('|')[ru?0:1]
 const key='squad-english-path-v1:'+user
 const [state,set]=useState<State>(()=>{
   try{const a=JSON.parse(localStorage.getItem(key)||'null');if(a?.cards&&Array.isArray(a.done))return a}catch{}
   return {level:'',cards:{},done:[]}
 })
 function save(changes:Partial<State>){const v={...state,...changes};set(v);try{localStorage.setItem(key,JSON.stringify(v))}catch{}}
 const [page,view]=useState(state.level?'map':'levels')
 const [topic,select]=useState(0),[step,move]=useState(0),[text,type]=useState(''),[result,mark]=useState(''),[order,place]=useState<number[]>([])
 const [queue,review]=useState<string[]>([])
 const [questions,answer]=useState<number[]>([])
 const [reader,read]=useState(0)
 const [note,hint]=useState(false)
 const [picked,choose]=useState(-1)
 const [retry,miss]=useState(false)
 const a2=state.level==='A2'
 const path=a2?intermediate:beginner
 const current=path[topic]
 const [standalone,preview]=useState(false)
 function film(i:number,only=false){reset();select(i);preview(only);view('video')}
 const all=path.flatMap(a=>a.words)
 const due=all.filter(([w])=>state.cards[w]?.due<=Date.now())
 const word=page==='review'?all.find(([w])=>w===queue[0])!:current.words[step%4]
 const reset=()=>{choose(-1);stopAllSpeech();type('');mark('');place([]);hint(false);miss(false)}
 useEffect(()=>()=>stopAllSpeech(),[])
 function open(n:number,i:number){reset();select(n);move(i);view('learn');save({resume:[n,i]})}
 function level(v:string){reset();select(0);read(0);move(0)
   const tracks={...state.tracks,[state.level||'A1']:{done:state.done,resume:state.resume}}
   const progress=tracks[v]
   save({level:v,tracks,done:progress?.done||[],resume:progress?.resume});view('map')}
 function tick(name:string,advance:boolean){
   const stage=advance?Math.min((state.cards[name]?.stage||0)+1,4):0
   return {...state.cards,[name]:{stage,due:Date.now()+[0,1,3,7,14][stage]*86400000}}
 }
 function advance(known=state.known||[],cards=state.cards){
   let i=step+1
   while(i>=4&&i<8&&known.includes(current.words[i-4][0]))i++
   reset();move(i);save({cards,known,resume:[topic,i]})
 }
 function next(){
   reset()
   if(page==='review'){review(queue.slice(1));if(queue.length===1)view('map');return}
   if(step===10){film(topic);return}
   advance()
 }
 const nextTopic=path.findIndex((_,i)=>!state.done.includes(i))
 const btn=l('Продолжить','Жалғастыру')
 const focus=state.resume?.[0]??Math.max(0,nextTopic)
 const picture=(n:number)=>({backgroundPosition:((n%4)*100/3)+'% '+(n<4?0:100)+'%'})
 const practice=page==='learn'&&step<4
 const writing=page==='review'||(step>=4&&step<8)
 const [name,meaning]=[word?.[0],word?.[ru?1:2]]
 const score=questions.filter((v,i)=>v===i%3).length
 const suggested=score<2?'A0':score<4?'A1':score<6?'A2':'B1'
 const choices=current.line.split(' ')
 const levels=['A0','A1','A2','B1','B2','C1','C2']
 const pickLevel=(v:string)=>{if(v==='A0'){zero();return}level(v)}
 const row=(a:string,b:string)=> <button onClick={()=>{reset();view(a)}}>{b}</button>
 return <div className="epath">
 <header><button onClick={()=>{reset();if(page==='map'||page==='levels')exit();else view(state.level?'map':'levels')}}>← {page==='map'||page==='levels'?'SQUAD':'English'}</button>
 <b>ENGLISH ✦ {state.level}</b>
 <button onClick={()=>{reset();view('levels')}}>{l('Уровень','Деңгей')} ↗</button></header>
 <div className="ep-stage" data-layout={practice?"audio":page==="map"&&(a2||state.level==="A1")?"atlas":"standard"} key={page+topic+step+queue.length+questions.length}>
 {page==='video'?<Film index={topic+(a2?8:0)} ru={ru} finish={()=>{
   if(standalone)return view('map')
   save({done:[...new Set([...state.done,topic])],resume:undefined});view('end')
 }}/>:page==='levels'?<>
 <h1>{l('С чего начнём?','Неден бастаймыз?')}</h1>
 <p>{l('A0 — с нуля · A1–A2 — первые диалоги · B1–C2 — подборка доступных уроков по уровню.','A0 — нөлден · A1–A2 — алғашқы диалогтер · B1–C2 — деңгейге сай сабақтар топтамасы.')}</p>
 <div>{levels.map(v=><button key={v} onClick={()=>pickLevel(v)}>{v}</button>)}</div>
 <button className="xp" onClick={()=>{answer([]);view('test')}}>{l('Подобрать старт · 6 вопросов','Бастау деңгейі · 6 сұрақ')}</button>
 </>:page==='test'?<>
 <p>{l('Ориентир по грамматике, без оценки речи и слуха.','Грамматика бойынша бағдар. Сөйлеу мен тыңдау бағаланбайды.')}</p>
 {questions.length<6?<><b>{questions.length+1}/6</b><h2>{check[questions.length][0]}</h2>
 <div>{check[questions.length].slice(1).map((s,i)=><button key={s} onClick={()=>answer([...questions,i])}>{s}</button>)}</div></>:<>
 <h2>{score}/6 · {l('Попробуй','Ұсыныс')} {suggested}</h2>
 <button className="xp" onClick={()=>pickLevel(suggested)}>{btn}</button>{row('levels',l('Выбрать самому','Өзім таңдаймын'))}</>}
 </>:page==='map'?<>
 {a2||state.level==='A1'?<>
 <aside className="atlas-side">
 <div className="atlas-hero">
 {a2?<video className="atlas-preview" muted playsInline preload="metadata" src={'/english/dialog'+scenes[focus+8][0]+'.mp4#t=0.2'}/>:<div className="atlas-photo" style={picture(focus)} role="img" aria-label={tr(path[focus].title)}/>}
 <div className="atlas-caption">
 <small>{state.level} · {l('Тема','Тақырып')} {focus+1} / {path.length}</small>
 <h1>{tr(path[focus].title)}</h1>
 <p>{path[focus].rule[0]}</p>
 <button className="xp" onClick={()=>open(focus,state.resume?.[1]??0)}>{nextTopic<0&&!state.resume?l('Повторить','Қайталау'):!state.resume?l('Начать тему','Тақырыпты бастау'):btn} →</button>
 <button className="scene-replay" onClick={()=>film(focus,true)}>▶ {l('Сцена урока','Сабақ көрінісі')}</button>
 </div></div>
 <div className="atlas-links">{row('rules',l('Грамматика','Грамматика'))}{row('books',l('Книги','Кітаптар'))}
 <button disabled={!due.length} onClick={()=>{review(due.map(w=>w[0]));view('review')}}>{l('Повторить','Қайталау')} · {due.length}</button></div>
 </aside>
 <section className="atlas-list"><h2>{l('Мой маршрут','Менің бағытым')} <small>{state.done.length} / {path.length}</small></h2>
 <div className="ep-route">{path.map((a,i)=><button key={i} style={{animationDelay:i*65+"ms"}} data-phase={state.done.includes(i)?'done':i===(state.resume?.[0]??nextTopic)?'now':'later'} onClick={()=>open(i,state.resume?.[0]===i?state.resume[1]:0)}>
 {i<path.length-1&&<svg aria-hidden="true" viewBox="0 0 64 100" preserveAspectRatio="none"><path d="M5 0 C5 75 59 25 59 100" /></svg>}<i aria-hidden="true">{state.done.includes(i)?'✓':a2?['🌤️','🏡','🎈','🩺','🍳','📎','✈️','☎️'][i]:['💬','🪴','🥐','☀️','🚲','🎧','🛍️','🚆'][i]}</i>
 <span>{tr(a.title)}<small>{a.words.length} {l('слова','сөз')} · {a.rule[0]}</small></span>
 </button>)}</div></section>
 </>:<><h2>{state.level} · {l('Уроки по уровню','Деңгейге сай сабақтар')}</h2>
 {LESSONS.filter(a=>a.cefr===state.level).map(a=><button key={a.id} onClick={()=>lesson(a.id)}>{t(a.title)} · {a.minutes} min</button>)}
 {row('books',l('Книги','Кітаптар'))}</>}
 </>:page==='books'&&state.level==='A1'?<><StoryShelf user={user} ru={ru}/>{row('short',l('Короткие рассказы из уроков','Сабақтағы қысқа әңгімелер'))}</>:page==='short'||page==='books'?<>
 <small>{state.level} · {reader+1} / {path.length}</small>
 <h1>{tr(path[reader].title)}</h1>
 <p lang="en">{path[reader].text}</p>
 <div><button onClick={()=>speakText(path[reader].text)}>▶ {l('Слушать','Тыңдау')}</button>
 <button onClick={()=>{stopAllSpeech();read((reader+1)%path.length)}}>{l('Следующий рассказ','Келесі әңгіме')} →</button></div>
 <div className="ep-topics">{path.map((a,i)=><button key={i} onClick={()=>{stopAllSpeech();read(i)}}>{i+1}. {tr(a.title)}</button>)}</div>
 <button onClick={book}>B1–B2 · {l('Повесть по главам','Тарауларға бөлінген хикая')} →</button>
 </>:page==='rules'?<>{path.map((a,i)=><details key={i}><summary>{a.rule[0]} · {tr(a.title)}</summary>
 <p>{a.rule[ru?1:2]}</p><b>{a.line} — {tr(a.translation)}</b></details>)}
 {LESSONS.filter(a=>a.module==='grammar'||a.module==='foundation').map(a=><button key={a.id} onClick={()=>lesson(a.id)}>{a.cefr} · {t(a.title)}</button>)}</>:
 page==='end'?<><h1>✓ {tr(current.title)}</h1><p>{l('Слова вернутся на повторение через 1, 3, 7 и 14 дней.','Сөздерді 1, 3, 7 және 14 күннен кейін қайталайсың.')}</p>
 <button className="xp" onClick={()=>nextTopic<0?level(a2?'B1':'A2'):open(nextTopic,0)}>{nextTopic<0?(a2?'B1':'A2'):tr(path[nextTopic].title)} →</button></>:<>
 <small>{page==='review'?l('Повторение','Қайталау')+' · '+queue.length:tr(current.title)+' · '+(step+1)+'/11'}</small>
 {page==='learn'&&<progress max="11" value={step+1}/>}
 {writing?<><h1>{meaning}</h1>
 <form onSubmit={e=>{e.preventDefault();if(result==='ok'||!text.trim())return;const yes=[name,...(name==='neighbour'?['neighbor']:[])].includes(text.trim().toLowerCase());save({cards:tick(name,yes&&!retry&&!note)});if(!yes)miss(true);mark(yes?'ok':'no')}}>
 <input aria-label="English" autoFocus disabled={result==='ok'} value={text} autoComplete="off" spellCheck={false} placeholder={l('Введи слово по-английски','Ағылшынша жаз')} onChange={e=>type(e.target.value)}/>
 {result!=='ok'&&<button>{l('Проверить','Тексеру')}</button>}</form>
 {result!=='ok'&&<button onClick={()=>{hint(true);speakText(name)}}>◉ {note?name:l('Подсказка','Көмек')}</button>}
 {result==='no'&&<p role="status">{l('Попробуй снова','Қайтала')} · {name[0]}{' _'.repeat(name.length-1)}</p>}</>:
 step<4?<section className="listen-grid">
 <div className="listen-media">

 <div className="listen-clip">
 <strong lang="en">{name}</strong>
 <div><button onClick={()=>speakText(name)}>▶ {l('Слушать','Тыңдау')}</button>
 <button onClick={()=>speakText(name,{rate:.7})}>0.7×</button></div>
 </div></div>
 <div className="listen-quiz">
 <small>01 · LISTEN & LEARN</small>
 <h2>{l('Выбери перевод','Аудармасын таңда')}</h2>
 <div className="listen-options">{[0,1,2,3].map(j=>{
 const idx=(j*3+topic+Math.floor(step/2)+1)%4
 return <button key={idx} disabled={result==='ok'} data-choice={result==='ok'&&idx===step?'ok':picked===idx?'miss':''}
 onClick={()=>{choose(idx);if(idx===step){mark('ok')}else{miss(true);save({cards:tick(name,false)})}}}>
 <small>{j+1}</small>{current.words[idx][ru?1:2]}</button>
 })}</div>
 <p role="status">{result==='ok'?'✓ '+name+' — '+meaning:picked>=0?current.words[picked][0]+' — '+current.words[picked][ru?1:2]+'. '+l('Попробуй ещё','Қайта байқап көр'):note?name+' — '+meaning:''}</p>
 <div className="listen-links">{result==='ok'?<button className="xp" onClick={next}>{btn} →</button>:<>
 <button onClick={()=>{choose(-1);hint(true);miss(true);save({cards:tick(name,false)})}}>{l('Не знаю','Білмеймін')}</button>
 <button onClick={()=>advance([...new Set([...(state.known||[]),name])],tick(name,true))}>{l('Уже знаю','Білемін')}</button></>}</div>
 </div></section>:
 step===8?<><h1>{current.rule[0]}</h1><p>{current.rule[ru?1:2]}</p><h2>{current.line}</h2><p>{tr(current.translation)}</p></>:
 step===9?<><h2>{tr(current.translation)}</h2><p>{order.map(i=>choices[i]).join(' ')||'…'}</p>
 <div>{choices.map((_,i)=>(i+2)%choices.length).map(i=><button key={i} disabled={order.includes(i)} onClick={()=>{const v=[...order,i];place(v);if(v.length===choices.length)mark(v.map(j=>choices[j]).join(' ')===current.line?'ok':'no')}}>{choices[i]}</button>)}</div>
 {result==='no'&&<p>{current.rule[ru?1:2]}</p>}{result!=='ok'&&<button onClick={reset}>↶ {l('Заново','Қайта')}</button>}</>:
 <><button onClick={()=>speakText(current.text)}>▶ Reading</button><p lang="en">{current.text}</p><h2>{current.question}</h2>
 <div>{[0,1,2].map(i=>(i+topic)%3).map(i=><button key={i} disabled={result==='ok'} onClick={()=>mark(i===0?'ok':'no')}>{current.answers[i]}</button>)}</div>
 {result&&<p>{result==='no'?'↻ ':''}{tr(current.why)}</p>}</>}
 {!practice&&result==='ok'&&<b role="status">✓ {l('Верно','Дұрыс')}</b>}
 {!practice&&((!writing&&step<=8)||result==='ok')&&<button className="xp" onClick={next}>{btn} →</button>}
 </>}
 </div></div>
}

const meeting=[
 ['Hi! Are you Anna?', 'Привет! Ты Анна?', 'Сәлем! Сен Аннасың ба?'],
 ['Yes. Hi there! Are you Pete?', 'Да. Привет! Ты Пит?', 'Иә. Сәлем! Сен Питсің бе?'],
 ['I am Pete.', 'Я Пит.', 'Мен Питпін.'],
 ['Nice to meet you!', 'Приятно познакомиться!', 'Танысқаныма қуаныштымын!']
]
function Film({ru,finish,index}:{ru:boolean,finish:()=>void,index:number}){
 const [id,question,options,meaning]=scenes[index]
 const total=index?1:4
 const choices=options.split('|')
 const video=React.useRef<HTMLVideoElement>(null)
 const [n,setN]=useState(0),[pick,setPick]=useState<number|null>(null)
 const [failed,fail]=useState(false)
 const ok=pick===n, reveal=ok||pick===-1||failed
 function play(speed:number){
  const v=video.current
  if(!v)return
  v.currentTime=0
  v.playbackRate=speed
  v.play().catch(()=>{if(v.error)fail(true)})
 }
 return <>
 <progress aria-label={ru?'Прогресс':'Прогресс'} max={total} value={n+Number(ok)}/>
 <section className="listen-grid" key={n}>
 <div className="listen-media">
 <video ref={video} src={'/english/'+(index?'dialog'+id:'meet'+n)+'.mp4'} controls playsInline autoPlay preload="auto" onError={()=>fail(true)} />
 <div className="film-tools"><button onClick={()=>play(1)}>↻ {ru?'Повторить':'Қайталау'}</button>
 <button onClick={()=>play(.7)}>0.7× · {ru?'Медленнее':'Баяу'}</button></div>
 <a href={'https://learningenglish.voanews.com'+sources[index]} target="_blank" rel="noreferrer">VOA Learning English · Lesson {id||1} ↗</a>
 </div>
 <div className="listen-quiz">
 <small>{index<8?'A1':'A2'} · VIDEO {n+1} / {total}</small>
 <h2>{question||(ru?'Что прозвучало?':'Не айтылды?')}</h2>
 <div className="listen-options">{[2,0,3,1].map(j=>(j+index)%4).map(i=><button key={i} disabled={ok} data-choice={reveal&&i===n?'ok':pick===i?'miss':''} onClick={()=>setPick(i)}>{index?choices[i]:meeting[i][ru?1:2]}</button>)}</div>
 <p role="status">{failed&&(ru?'Видео недоступно. ':'Видео қолжетімсіз. ')}{reveal?(index?meaning.split('|')[ru?0:1]:meeting[n][0]):pick!==null?(ru?'Попробуй ещё раз':'Қайта көр'):''}</p>
 {ok?<button className="xp" onClick={()=>{if(n===total-1)return finish();setPick(null);fail(false);setN(n+1)}}>{n===total-1?(ru?'Готово':'Дайын'):(ru?'Дальше':'Келесі')} →</button>:<button onClick={()=>setPick(-1)}>{ru?'Не знаю':'Білмеймін'}</button>}
 </div></section></>
}
