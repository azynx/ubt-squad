import React,{useEffect,useRef,useState} from 'react';
import {Volume2,Square, Sparkles} from 'lucide-react';



export type Explain=(request:{question:string;chosen:string;correct:string;explanation:string;options:string[];lang:'kk'|'ru'})=>Promise<string>;

export function Ask({explain,request}:{explain:Explain;request:Parameters<Explain>[0]}){
 const [busy,wait]=useState(false), [text,put]=useState('');
 const ru=request.lang==='ru';
 return <div className="sa-ask">
   {!text && <button type="button" disabled={busy} onClick={async()=>{
     wait(true);
     try{put(await explain(request))}
     catch{put(ru?'AI сейчас недоступен. Разбор выше работает без сети.':'AI қазір қолжетімсіз. Жоғарыдағы талдау желісіз де жұмыс істейді.')}
     finally{wait(false)}
   }}><Sparkles size={17}/>{busy?'…':ru?'Али AI · объяснить иначе':'Али AI · басқаша түсіндір'}</button>}
   {text && <p aria-live="polite"><b>Али AI · </b>{text}</p>}
 </div>
}

export function Listen({text,locale,ru,clip}:{text:string;locale:string;ru:boolean;clip?:string}){
 const audio=useRef<HTMLAudioElement>(null);
 const [speed,rate]=useState(1);
 const [reading,toggle]=useState(false), [fail,error]=useState(false);
 const live=useRef<SpeechSynthesisUtterance|null>(null);
 const stop=()=>{
   audio.current?.pause();
   if(live.current){live.current=null;window.speechSynthesis.cancel()}
 };
 useEffect(()=>()=>stop(),[]);
 function play(){
   if(reading){stop();toggle(false);return}
   if(audio.current && !fail){
     const player=audio.current;
     player.play().then(()=>toggle(!player.paused)).catch(()=>error(true));
     return;
   }
   if(!window.speechSynthesis || !window.SpeechSynthesisUtterance){error(true);return}
   const synth=window.speechSynthesis;
   const voice=synth.getVoices().find(v=>v.lang.toLowerCase()===locale.toLowerCase()) ||
     synth.getVoices().find(v=>v.lang.toLowerCase().startsWith(locale.slice(0,2)));
   if(!voice && synth.getVoices().length){error(true);return}
   const u=new SpeechSynthesisUtterance(text);
   u.lang=locale;u.rate=.87;if(voice)u.voice=voice;
   live.current=u;error(false);toggle(true);
   u.onend=()=>{if(live.current===u){live.current=null;toggle(false)}};
   u.onerror=()=>{if(live.current===u){live.current=null;toggle(false);error(true)}};
   synth.speak(u);
 }
 return <div className="sa-listen">
   {clip && <audio ref={audio} src={clip} preload="none" onEnded={()=>toggle(false)} onError={()=>{toggle(false);error(true)}}/>}
   <button type="button" onClick={play}>{reading?<Square size={16}/>:<Volume2 size={16}/>}
    {reading?(ru?'Остановить':'Тоқтату'):(ru?'Слушать текст':'Мәтінді тыңдау')}</button>
   {clip && !fail && <button type="button" aria-label={ru?'Скорость чтения':'Оқу жылдамдығы'}
    onClick={()=>{if(audio.current){audio.current.playbackRate=speed===1 ? .75 : 1;
      rate(audio.current.playbackRate)}}}>{speed}×</button>}
   {fail && <p role="status">{ru?'Для этого языка голос недоступен на устройстве.':'Құрылғыда осы тілдің дауысы қолжетімсіз.'}</p>}
 </div>
}

export function Lab({index,ru}:{index:number;ru:boolean}){
 const [x,change]=useState(2);

 const [factor,base,second]=[[2,4,0],[-2,18,0],[2,6,4],[3,8,5]][index]||[0,0,0];
 const y=factor*x+base;
 const target=[5,4,3][index];
 const goal=ru?['Выставь стоимость 14 долларов. Сколько часов получится?', 'Найди x, при котором значение y упадёт до 10.', 'Совмести обе точки. При каком x цены равны?']:
 ['Құнын 14 долларға жеткіз. Бұл неше сағат?', 'y мәні 10-ға дейін кемитін x-ті тап.', 'Екі нүктені беттестір. Қай x мәнінде бағалар тең?'];
 return <div className="sa-lab">
   <div><strong>{ru?'Попробуй сам':'Өзің байқап көр'}</strong></div>
   <p>{goal[index]}</p>
   <svg viewBox="0 0 320 146" role="img" aria-label={'x='+x+', y='+y}>
     {Array.from({length:9},(_,i)=><g key={i}>
       <path d={'M'+(30+i*33)+' 9v112'} stroke="#b6cad9"/>
       <text x={30+i*33} y="139" textAnchor="middle">{i}</text>
     </g>)}
     {[0,10,20,30,40].map(v=><g key={v}><text x="23" y={125-v*2.7} textAnchor="end">{v}</text><path d={'M30 '+(121-v*2.7)+'h264'} stroke="#b6cad9"/></g>)}
     <path d={'M30 '+(121-base*2.7)+'L294 '+(121-(base+factor*8)*2.7)} stroke="#6144ba" strokeWidth="3"/>
     {second>0&&<path d={'M30 121L294 '+(121-second*8*2.7)} stroke="#b84441" strokeWidth="3"/>}
     <path d={'M'+(30+x*33)+' 121V'+(121-y*2.7)} stroke="#132749" strokeDasharray="4 3"/>
     <circle cx={30+x*33} cy={121-y*2.7} r="5" fill="#6144ba"/>
     {second>0&&<circle cx={30+x*33} cy={121-second*x*2.7} r="4" fill="#b84441"/>}
   </svg>
   <label>x = {x}
     <input type="range" value={x} min="0" max="8" step="1" onChange={e=>change(+e.target.value)}/>
   </label>
   <output><b>y = {factor} × {x} + {base} = {y}</b>{second>0 && <b>y = {second} × {x} = {second*x}</b>}</output>
   <p aria-live="polite">{x===target?(ru?'Верно! Обе части условия совпали.':'Дұрыс! Шарт орындалды.'):
    (x<target?(ru?'Увеличь x.':'x мәнін арттыр.'):(ru?'Уменьши x.':'x мәнін азайт.'))}</p>
 </div>
}
