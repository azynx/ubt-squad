import React, { useEffect, useRef, useState } from 'react';
import type { StoryScene, StorySceneState } from '../../types/story';
import { chaseSolved, gateCrossing, gateOpen, integrateMotion, interceptReady, motion, powerSafe } from '../../utils/theChase';
import { CHASE_DIALOGUE } from '../../data/story/physicsProjectZero/chapters/theChase';
import { StoryCharacterPortrait } from './StoryCharacterPortrait';
import { chaseCue, configureChaseAudio, stopChaseAudio, unlockChaseAudio } from '../../utils/chaseAudio';
import { getStoryVolumes, setStoryVolume } from '../../utils/storyAudio';
import './theChase.css';

interface Props {
  scene: StoryScene; state: StorySceneState; index: number; paused: boolean; muted: boolean;
  completion: { xp: number } | null; finishing: boolean; saveError: string;
  onPatch: (patch: StorySceneState) => void; onGesture: () => void; onContinue: () => void; onFinish: () => void;
  onPause: () => void; onAudio: () => void; onExit: () => void; onRetrySave: () => void; onNext?: () => void;
  onAttempt: (answer: string, correct: boolean, expected: string) => void;
}
function Vehicle({ x, y, ghost = false, label }: { x: number; y: number; ghost?: boolean; label: string }) {
  return <g transform={`translate(${x} ${y})`} className={ghost?'tc-car tc-target':'tc-car'}>
    <path d="M-17 7L-14-4L-7-10H8L15-4L18 7Z"/><path d="M-8-6H8L11-1H-11Z" className="tc-glass"/><path d="M-15 4H-9M10 4H16" className="tc-lights"/><text y="-16">{label}</text>
  </g>;
}
export function TheChase(p: Props) {
  const beat = p.scene.theChase!, saved = p.state.values || {};
  const [clock,setClock] = useState(0), [playing,setPlaying] = useState(false), [failed,setFailed] = useState(false);
  const [hidden,setHidden] = useState(document.hidden), [reduced,setReduced] = useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [message,setMessage] = useState(''), [fallback,setFallback] = useState(false), [audioPanel,setAudioPanel] = useState(false);
  const [volumes,setVolumes] = useState(getStoryVolumes);
  const [controls,setControls] = useState({ drive:saved.drive??40, stability:saved.stability??35, cooling:saved.cooling??25, mode:saved.mode??0, thrust:saved.thrust??0, braking:saved.braking??0, marker:saved.marker??40, interceptA:saved.interceptA??0, interceptTime:saved.interceptTime??2 });
  const [telemetry,setTelemetry] = useState({position:0,speed:24});
  const sim = useRef({time:0,position:0,speed:24});
  const current = useRef(p); current.current=p;
  const controlRef = useRef(controls); controlRef.current=controls;
  const paused = p.paused || hidden;
  const solved = chaseSolved(beat,p.state);
  const duration = beat==='mistake'?3:beat==='drop'?5:beat==='empty'?20:4;
  const patch = (values: Record<string,number>, extra: StorySceneState = {}) => {
    const props=current.current;
    const next={...props.state,...extra,values:{...props.state.values,...values}};
    props.onPatch({...next,resolved:chaseSolved(beat,next)});
  };
  const gesture = () => { p.onGesture(); unlockChaseAudio(); configureChaseAudio(beat,p.muted,paused,volumes); };
  const attempt = (answer: string, correct: boolean, expected: string, values: Record<string,number> = {}) => {
    gesture(); chaseCue(correct?'route':'warning',p.muted,volumes.sfx);
    const attempts=(current.current.state.attempts||0)+1;
    patch(values,{answer,attempts,mistakes:(current.current.state.mistakes||0)+(correct?0:1)});
    p.onAttempt(answer,correct,expected);
    setMessage(correct?'Сәйкестік расталды.':'Қозғалыс сәйкес емес. Ізді қайта тексер.');
  };
  const end = useRef(() => {});
  end.current = () => {
    setPlaying(false);
    if(['contact','mistake','trace','decoy'].includes(beat)) patch({watched:1});
    if(beat==='push') {
      const c=controlRef.current, ok=powerSafe(c.drive,c.stability,c.cooling);
      attempt(String(c.drive),ok,'55–65 DRIVE / 100 total',{...c,tested:1});
      setFailed(!ok); setMessage(ok?'Қуат теңгерілді. Әр секундта жылдамдық өседі.':'Қуат 100 болсын. Тұрақтылық пен салқындатуды сақта.');
    }
    if(beat==='shortcut') { const c=controlRef.current; attempt(String(c.mode),c.mode===3,'3',{mode:c.mode,tested:1}); setFailed(c.mode!==3); }
    if(beat==='brake') { const c=controlRef.current; attempt(String(c.braking),c.braking===-5,'-5',{braking:c.braking,tested:1}); setFailed(c.braking!==-5); }
    if(beat==='drop' && sim.current.position<90) {setFailed(true);setMessage('Кеш қалдық. Қақпа жабылды. Тяганы қайта таңда.');attempt('late',false,'cross at 3.0–3.2 s');}
    if(beat==='intercept') patch({executed:1,interceptA:controlRef.current.interceptA,interceptTime:controlRef.current.interceptTime});
    if(beat==='empty') patch({cliffhanger:1});
    if(beat==='decoy' && !chaseSolved('decoy',current.current.state)) {setFailed(true);setMessage('Сигнал жоғалды. Қайта сканерлеуге болады.');}
  };
  const tick = useRef((dt:number) => {});
  tick.current = (dt:number) => {
    const old=sim.current, nextTime=Math.min(duration,old.time+dt), step=nextTime-old.time;
    if(step<=0)return;
    if(beat==='drop') {
      const a=controlRef.current.thrust;
      const next=integrateMotion(old.position,old.speed,a,step);
      if(next.position>=90 && old.position<90) {
        const crossing=old.time+gateCrossing(old.speed,a,90-old.position);
        const speed=motion(old.speed,a,crossing-old.time).speed, ok=gateOpen(crossing)&&speed<=40;
        sim.current={time:crossing,position:90,speed};setClock(crossing);setTelemetry({position:90,speed});setPlaying(false);setFailed(!ok);
        attempt(ok?'gate-open':'gate-closed',ok,'cross at 3.0–3.2 s',{crossed:ok?1:0,crossTime:crossing,crossSpeed:speed,thrust:a});
        setMessage(ok?'Қақпа ашылды. Төменгі деңгейге өттік.':crossing<3?'Ерте жеттік. Қақпа әлі жабық.':'Кеш қалдық. Қақпа жабылды.');return;
      }
      sim.current={time:nextTime,...next};setTelemetry(next);
    } else sim.current.time=nextTime;
    setClock(nextTime);if(nextTime>=duration)end.current();
  };
  useEffect(()=>{const handler=()=>setHidden(document.hidden);document.addEventListener('visibilitychange',handler);const query=matchMedia('(prefers-reduced-motion: reduce)'),change=()=>setReduced(query.matches);query.addEventListener('change',change);return()=>{document.removeEventListener('visibilitychange',handler);query.removeEventListener('change',change);};},[]);
  useEffect(()=>{
    if(!playing||paused||reduced)return;
    let frame=0,last=performance.now();
    const animate=(now:number)=>{const dt=Math.min(.05,(now-last)/1000);last=now;tick.current(dt);frame=requestAnimationFrame(animate);};
    frame=requestAnimationFrame(animate);return()=>cancelAnimationFrame(frame);
  },[playing,paused,reduced]);
  useEffect(()=>{configureChaseAudio(beat,p.muted,paused,volumes);return stopChaseAudio;},[beat,p.muted,paused,volumes]);
  const start = () => {gesture();setFailed(false);setMessage('');sim.current={time:0,position:0,speed:24};setTelemetry({position:0,speed:24});setClock(0);setPlaying(true);if(beat==='decoy')patch({watched:1,selectedAt:-1},{answer:''});chaseCue(['push','shortcut','drop'].includes(beat)?'boost':'click',p.muted,volumes.sfx);};
  const slider = (key: keyof typeof controls,label:string,min:number,max:number,step=1) => <label className="tc-control">{label}<output>{controls[key]}</output><input aria-label={label} type="range" min={min} max={max} step={step} value={controls[key]} disabled={paused||(playing&&beat!=='drop')} onChange={e=>{gesture();setControls(c=>({...c,[key]:Number(e.target.value)}));}} onPointerUp={()=>patch({...controls})} onKeyUp={()=>patch({...controls})}/></label>;
  const watch = (name:string) => <button disabled={paused||playing} onClick={start}>{failed?'Қайта байқап көру':name}</button>;
  const speed=beat==='mistake'?27+3*clock:beat==='brake'?motion(34,controls.braking,clock).speed:beat==='push'?motion(18,controls.drive/20,clock).speed:beat==='shortcut'?motion(18,controls.mode,clock).speed:telemetry.speed;
  const line=CHASE_DIALOGUE[beat], speaker=line[1] as 'aria'|'kai';
  const environment=['drop','brake','decoy','signal'].includes(beat)?'ghostline-tunnel':beat==='empty'?'empty-transmitter':'nexus-expressway';
  return <div className={`tc-shell tc-${beat}${paused?' tc-paused':''}${solved?' tc-solved':''}`} data-chase-beat={beat} data-playing={playing}>
    <picture className="tc-art">{!fallback && <source srcSet={[768,1280,1672].map(w=>`/story/project-zero/ch03/${environment}-${w}.webp ${w}w`).join(', ')} sizes="100vw" type="image/webp"/>}<img src={`/story/project-zero/ch03/${environment}${fallback?'.jpg':'-1280.webp'}`} alt="" onError={e=>{if(!fallback){setFallback(true);e.currentTarget.src=`/story/project-zero/ch03/${environment}.jpg`;}}}/></picture>
    <div className="tc-shade"/>
    <header className="tc-header"><button onClick={p.onExit}>← Карта</button><div><small>PROJECT ZERO / CH03</small><strong>THE CHASE <span>GHOSTLINE</span></strong></div><span>{p.index+1} / 12</span><button onClick={p.onPause}>{p.paused?'Жалғастыру':'Пауза'}</button><button onClick={()=>setAudioPanel(v=>!v)}>Дыбыс</button></header>
    {audioPanel&&<div className="tc-audio"><button onClick={()=>{unlockChaseAudio();p.onAudio();}}>{p.muted?'Дыбысты қосу':'Дыбысты өшіру'}</button>{(['ambient','sfx'] as const).map(kind=><label key={kind}>{kind==='ambient'?'Музыка / орта':'Әсерлер'}<input type="range" aria-label={kind==='ambient'?'Музыка дыбысы':'Әсерлер дыбысы'} min="0" max="1" step=".05" value={volumes[kind]} onChange={e=>{const value=Number(e.target.value);setStoryVolume(kind,value);setVolumes(v=>({...v,[kind]:value}));}}/></label>)}</div>}
    {p.saveError&&<div className="tc-error" role="alert">{p.saveError}<button onClick={p.onRetrySave} disabled={p.finishing}>Қайта сақтау</button></div>}
    <main className="tc-stage"><div className="tc-kicker">NEXUS INTERCEPTOR / {beat==='signal'?'SIGNAL OFFLINE':'LINK ACTIVE'}</div><h1>{p.scene.title}</h1>
      <div className="tc-road" aria-label="Қуғын телеметриясы">
        <div className="tc-readout"><span>{beat==='decoy'?`SCAN ${(4-clock).toFixed(1)} s`:beat==='drop'?`GATE ${gateOpen(clock)?'OPEN':'CLOSED'}`:'TIME TRACE'}</span><strong data-testid="chase-clock">{clock.toFixed(1)} s</strong><span>{['push','shortcut','brake','drop'].includes(beat)?`${speed.toFixed(1)} м/с`:'GHOST SIGNATURE'}</span></div>
        <svg viewBox="0 0 360 130" role="img" aria-label="Көлік жолы және тең уақыттағы қозғалыс іздері" onPointerDown={e=>{
          if(beat!=='signal'||paused)return;
          const point=e.currentTarget.createSVGPoint();point.x=e.clientX;point.y=e.clientY;
          const matrix=e.currentTarget.getScreenCTM();if(!matrix)return;
          const local=point.matrixTransform(matrix.inverse());
          const marker=Math.round(Math.max(0,Math.min(160,(local.x-30)/300*160)));
          gesture();setControls(c=>({...c,marker}));patch({marker});
        }}>
          <path d="M0 110Q150 120 360 30M0 70Q150 80 360 0" className="tc-rail"/><path d="M0 90Q150 100 360 15" className="tc-road-center"/>
          {['contact','decoy'].includes(beat)?(beat==='contact'?['A','B','C']:['left','right']).map((id,i)=>{const a=i===1?4:i===0?0:-2,v0=i===0?34:18;return <g key={id}>{[0,1,2,3].map(t=><circle key={t} cx={30+motion(v0,a,t).position*1.3} cy={28+i*38} r="2.5" className="tc-trace"/>)}<Vehicle x={230+Math.min(clock,2)*(i===1?15:10)} y={28+i*38} ghost label={id==='left'?'LEFT':id==='right'?'RIGHT':id}/></g>;}):beat==='signal'?<><path d="M30 65H330" className="tc-rail"/><circle cx={30+controls.marker*1.875} cy="65" r="9" className="tc-prediction"/>{[0,40,80,120,160].map(x=><text key={x} x={30+x*1.875} y="95">{x} м</text>)}</>:beat==='intercept'?<><path d="M60 110L260 60L350 10M20 60H340" className="tc-rail"/><Vehicle x={60+Math.min(1,clock/4)*200} y={110-Math.min(1,clock/4)*50} label="YOU"/><Vehicle x={20+Math.min(1,clock/4)*240} y={60} ghost label="GHOST"/><circle cx="260" cy="60" r="12" className="tc-prediction"/></>:<><Vehicle x={70+(beat==='drop'?telemetry.position/90:clock/duration)*190} y={90} label="YOU"/>{beat!=='empty'&&<Vehicle x={beat==='mistake'?180+motion(27,3,clock).position*.7:290} y={45} ghost label="GHOST"/>}{beat==='drop'&&<path d="M280 20V115" className={gateOpen(clock)||solved?'tc-gate-open':'tc-gate'}/>}</>}
        </svg>
        {beat==='mistake'&&<p>YOU <b>31 м/с</b> · TARGET <b>{(27+3*clock).toFixed(0)} м/с</b></p>}
        {['trace','brake'].includes(beat)&&<div className="tc-traces">{(beat==='trace'?[18,22,26,30]:[34,29,24,19]).map((v,i)=><span key={v}>{v} м/с<small>{i} s</small></span>)}</div>}
      </div>
      <div className="tc-console">
        {playing&&reduced&&!paused&&<button className="tc-step" onClick={()=>tick.current(beat==='drop' ? 0.5 : 1)}>Келесі қадам</button>}
        {beat==='launch'&&<><p>ROUTE 02 → Сыртқы сигнал қозғалып жатыр.</p><button className="tc-primary" disabled={paused} onClick={()=>{gesture();patch({launched:1});}}>CHASE</button></>}
        {beat==='contact'&&<>{watch('Іздерді бақылау')}<div className="tc-actions">{['A','B','C'].map(id=><button key={id} disabled={paused||!saved.watched} onClick={()=>attempt(id,id==='B','B',{watched:1})}>{id} · {id==='A'?'Тең іздер':id==='B'?'Аралық өседі':'Аралық азаяды'}</button>)}</div></>}
        {beat==='mistake'&&watch('Нысананы бақылау')}
        {beat==='push'&&<><div className="tc-controls">{slider('drive','DRIVE',0,100,5)}{slider('stability','STABILITY',0,100,5)}{slider('cooling','COOLING',0,100,5)}</div><p>POWER {controls.drive+controls.stability+controls.cooling} / 100 · {powerSafe(controls.drive,controls.stability,controls.cooling)?'STABLE':'Теңгерім қажет'}</p>{watch('Жетекті тексеру')}</>}
        {beat==='trace'&&<>{watch('TIME TRACE іске қосу')}<div className="tc-actions">{['30','32','34','38'].map(n=><button key={n} disabled={paused||!saved.watched} onClick={()=>attempt(n,n==='34','34',{watched:1})}>{n} м/с</button>)}</div>{solved&&<strong className="tc-law">ҮДЕУ · әр секундта +4 м/с</strong>}</>}
        {beat==='shortcut'&&<>{slider('mode','Үдеу режимі · м/с²',0,4)}<svg className="tc-curve" viewBox="0 0 240 80" aria-label="Жылдамдықты арттыру қисығы"><path d="M10 5V65H230"/><path d={`M10 55L210 ${55-controls.mode*10}`} className="tc-curve-line"/><text x="20" y="20">v</text><text x="220" y="78">t</text></svg><p>4 s → {motion(18,controls.mode,4).position} м · {motion(18,controls.mode,4).speed} м/с</p>{watch('Сервис жолын тексеру')}</>}
        {beat==='drop'&&<>{slider('thrust','Тяга · м/с²',-4,6)}<p>Қақпаға {Math.max(0,90-telemetry.position).toFixed(1)} м · 3.0–3.2 s</p>{watch('Қақпаға қарай жүру')}</>}
        {beat==='brake'&&<>{slider('braking','Тежеу · м/с²',-8,0)}<p className="tc-vectors">v → <span>a ←</span></p>{watch('Бұрылысты тексеру')}</>}
        {beat==='decoy'&&<>{watch('Қайта сканерлеу')}<div className="tc-actions">{['left','right'].map(id=><button key={id} disabled={paused||!playing} onClick={()=>{const t=sim.current.time;setPlaying(false);attempt(id,id==='right','right',{watched:1,selectedAt:t});setFailed(id!=='right');}}>{id==='left'?'Сол жақ · v үлкен':'Оң жақ · +4 м/с әр секунд'}</button>)}</div></>}
        {beat==='signal'&&<>{slider('marker','Болжам нүктесі · м',0,160)}<button disabled={paused} onClick={()=>attempt(String(controls.marker),Math.abs(controls.marker-96)<=3,'96 м',{marker:controls.marker,predicted:1})}>Нүктені белгілеу</button></>}
        {beat==='intercept'&&<><div className="tc-controls">{slider('interceptA','Перехват үдеуі · м/с²',0,4,.5)}{slider('interceptTime','Кездесу уақыты · s',2,6,.5)}</div><p>YOU {motion(16,controls.interceptA,controls.interceptTime).position.toFixed(1)} / 80 м · GHOST {(30*controls.interceptTime).toFixed(1)} / 120 м</p><strong className="tc-law">INTERCEPT: {interceptReady(controls.interceptA,controls.interceptTime)?'100':'83'}%</strong><button className="tc-primary" disabled={paused||playing} onClick={()=>{if(interceptReady(controls.interceptA,controls.interceptTime)){attempt('execute',true,'a=2, t=4',{interceptA:controls.interceptA,interceptTime:controls.interceptTime});start();}else attempt('execute',false,'a=2, t=4',{interceptA:controls.interceptA,interceptTime:controls.interceptTime});}}>EXECUTE</button></>}
        {beat==='empty'&&<>
          {!saved.transmitter?<button disabled={paused} onClick={()=>{gesture();chaseCue('glitch',p.muted,volumes.sfx);patch({transmitter:1});}}>Таратқышты ашу</button>:<div className="tc-transmission"><div className="tc-silhouette" aria-label="GHOST белгісіз силуэті"/><strong>GHOST</strong><p>«Сендер мені қуып жеткен жоқсыңдар.»</p><p>«Сендер менің қайда болатынымды білдіңдер.»</p><p>«Демек… сендер үйреніп жатырсыңдар.»</p><button disabled={paused||!!saved.fragment} onClick={()=>{gesture();patch({fragment:1});}}>Фрагментті сақтау</button></div>}
          {!!saved.fragment&&<><pre>PROJECT // LAW BREAKER<br/>COORDINATE: NEXUS / FORCE SYSTEM</pre>{watch('Координатаны ашу')}{(playing||saved.cliffhanger===1)&&<div className="tc-cliffhanger"><div className="tc-cargo" style={{transform:`translateY(${Math.min(clock,20)*2}px)`}}/><p>{clock<7?'Магниттік бекіткіштер өшірілді.':clock<14?'ARIA · KAI… Біреу күш жүйесін өзгертті.':'CH04 · FORCE COLLISION / КҮШТЕР ҚАҚТЫҒЫСЫ'}</p></div>}</>}
          {solved&&<p className="tc-summary">Сен қолдандың: жылдамдық → үдеу → баяулау → болжам.<br/><b>a = Δv / Δt</b></p>}
        </>}
        <p className={failed?'tc-warning':'tc-feedback'} role="status">{message}</p>
      </div>
    </main>
    <footer className={`tc-dialogue tc-emotion-${line[2]}`}><StoryCharacterPortrait id={speaker}/><div><span>{speaker.toUpperCase()} / {line[2].toUpperCase()}</span><p>{p.scene.speakerText}</p><small>{p.scene.narration?.[0]}</small></div>
      {beat!=='empty'?<button className="tc-primary" disabled={!solved||paused||playing} onClick={p.onContinue}>Жалғастыру →</button>:p.completion?<div className="tc-result"><strong>MISSION COMPLETE · +{p.completion.xp} XP</strong><button onClick={p.onExit}>Картаға оралу</button>{p.onNext&&<button className="tc-primary" onClick={p.onNext}>CH04 · FORCE COLLISION →</button>}</div>:<button className="tc-primary" disabled={!solved||paused||p.finishing} onClick={p.onFinish}>{p.finishing?'Сақталуда…':'CH03 аяқтау · +70 XP'}</button>}
    </footer>
  </div>;
}
