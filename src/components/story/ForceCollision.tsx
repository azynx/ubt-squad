import { useEffect, useRef, useState } from 'react';
import type { StoryScene, StorySceneState } from '../../types/story';
import { collisionSafe, forceMotion, forceSolved, frictionMotion, splitSafe, worldMotion } from '../../utils/forceCollision';
import { FORCE_DIALOGUE } from '../../data/story/physicsProjectZero/chapters/forceCollision';
import { StoryCharacterPortrait } from './StoryCharacterPortrait';
import { getStoryVolumes, setStoryVolume } from '../../utils/storyAudio';
import { configureForceAudio, forceCue, stopForceAudio, unlockForceAudio } from '../../utils/forceAudio';
import './forceCollision.css';

interface Props {
  scene:StoryScene; state:StorySceneState; index:number; paused:boolean; muted:boolean;
  completion:{xp:number}|null; finishing:boolean; saveError:string;
  onPatch:(state:StorySceneState)=>void; onGesture:()=>void; onContinue:()=>void; onFinish:()=>void;
  onPause:()=>void; onAudio:()=>void; onExit:()=>void; onRetrySave:()=>void; onNext?:()=>void;
  onAttempt:(answer:string,correct:boolean,expected:string)=>void;
}
type Controls={left:number;right:number;pulse:number;a:number;b:number;c:number;rough:number;flipA:number;flipB:number;flipC:number;sidePulse:number;surface:number;route:number;balance:number;brake:number};
function ForceLine({x,y,force,label,alarm=false,angle=0}:{x:number;y:number;force:number;label:string;alarm?:boolean;angle?:number}) {
  const length=Math.min(110,Math.abs(force)/12),end=x+Math.sign(force)*length;
  return <g className={`fc-force ${alarm?'fc-alarm':''}`}><path d={`M${x} ${y}H${end}`} transform={`rotate(${angle} ${x} ${y})`} markerEnd={force?'url(#fc-arrow)':undefined}/><text x={(x+end)/2} y={y-8}>{label} {Math.abs(force).toFixed(0)} Н {angle?'↕':force<0?'←':force>0?'→':'·'}</text></g>;
}
function Cargo({x,y,label,small=false}:{x:number;y:number;label:string;small?:boolean}) {
  return <g className="fc-cargo" transform={`translate(${x} ${y})`}><rect x={small?-19:-33} y="-18" width={small?38:66} height="36" rx="3"/><path d="M-10-15V15M0-15V15M10-15V15"/><circle cx="-18" cy="21" r="3"/><circle cx="18" cy="21" r="3"/><text y="-27">{label}</text></g>;
}
export function ForceCollision(p:Props) {
  const beat=p.scene.forceCollision!,saved=p.state.values||{},line=FORCE_DIALOGUE[beat];
  const [controls,setControls]=useState<Controls>({left:saved.left??0,right:saved.right??1200,pulse:saved.pulse??600,a:saved.a??34,b:saved.b??33,c:saved.c??33,rough:saved.rough??0,flipA:saved.flipA??0,flipB:saved.flipB??0,flipC:saved.flipC??0,sidePulse:saved.sidePulse??0,surface:saved.surface??0,route:saved.route??0,balance:saved.balance??0,brake:saved.brake??0});
  const [clock,setClock]=useState(0),[playing,setPlaying]=useState(false),[failed,setFailed]=useState(false),[message,setMessage]=useState('');
  const [hidden,setHidden]=useState(document.hidden),[reduced,setReduced]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [audioPanel,setAudioPanel]=useState(false),[volumes,setVolumes]=useState(getStoryVolumes);
  const current=useRef(p);current.current=p;
  const controlRef=useRef(controls);controlRef.current=controls;
  const time=useRef(0), ghost=useRef({position:0,velocity:4});
  const paused=p.paused||hidden,solved=forceSolved(beat,p.state);
  const duration=beat==='world'?8:beat==='split'?4:beat==='friction'?3:beat==='collision'?3:beat==='bridge'?4:2;
  const patch=(values:Record<string,number>,extra:StorySceneState={})=>{
    const props=current.current,next={...props.state,...extra,values:{...props.state.values,...values}};
    props.onPatch({...next,resolved:forceSolved(beat,next)});
  };
  const gesture=()=>{p.onGesture();unlockForceAudio();configureForceAudio(beat,p.muted,paused,volumes);};
  const evidence=(values:Record<string,number>)=>{
    const next={values},ok=forceSolved(beat,next),props=current.current;
    patch(values,{attempts:(props.state.attempts||0)+1,mistakes:(props.state.mistakes||0)+(ok?0:1)});
    props.onAttempt(JSON.stringify(values),ok,'physical force response');setFailed(!ok);
    setMessage(ok?'Жауап расталды. Сектордың келесі арнасын аш.':'Қауіп әлі бар. Күштер мен жолды қайта ретте.');
    forceCue(ok?'click':'warning',props.muted,volumes.sfx);
  };
  const end=useRef(()=>{});
  end.current=()=>{
    setPlaying(false);const c=controlRef.current;
    switch(beat){
      case 'warning': evidence({observed:1,magnet:1});break;
      case 'lines': evidence({observed:1,left:c.left,right:1200});break;
      case 'balance': evidence({observed:1,left:c.left,right:1200,finalSpeed:forceMotion(1200,1200-c.left,8,2).velocity});break;
      case 'mass': evidence({observed:1,pulse:c.pulse,smallMass:200,largeMass:1200});break;
      case 'split': evidence({observed:1,a:c.a,b:c.b,c:c.c});break;
      case 'friction': evidence({observed:1,rough:c.rough,finalSpeed:frictionMotion(8,c.rough?.4:.1,3).velocity});break;
      case 'reaction': evidence({observed:1,cargoForce:600,droneForce:-600,cargoSpeed:forceMotion(1200,600,0,2).velocity,droneSpeed:forceMotion(150,-600,0,2).velocity});break;
      case 'ghost': evidence({observed:1,flipA:c.flipA,flipB:c.flipB,flipC:c.flipC});break;
      case 'collision': evidence({observed:1,sidePulse:c.sidePulse,rough:c.rough});break;
      case 'world': evidence({observed:1,surface:c.surface,route:c.route,balance:c.balance,brake:c.brake,allStopped:worldMotion(c.surface,c.route,c.balance,c.brake,8).allStopped?1:0});break;
      case 'bridge': evidence({coordinate:1,observed:1});break;
    }
  };
  const tick=useRef((dt:number)=>{});
  tick.current=(dt:number)=>{
    const next=Math.min(duration,time.current+dt),step=next-time.current;if(step<=0)return;
    if(beat==='ghost'){
      const c=controlRef.current,force=(c.flipA?600:-600)+(c.flipB?-300:300)+(c.flipC?300:-300);
      const movement=forceMotion(1200,force,ghost.current.velocity,step);
      ghost.current={position:ghost.current.position+movement.position,velocity:movement.velocity};
    }
    if(beat==='bridge'&&time.current<2&&next>=2)forceCue('structure',current.current.muted,volumes.sfx);
    time.current=next;setClock(next);if(next===duration)end.current();
  };
  useEffect(()=>{const handler=()=>setHidden(document.hidden),query=matchMedia('(prefers-reduced-motion: reduce)'),change=()=>setReduced(query.matches);document.addEventListener('visibilitychange',handler);query.addEventListener('change',change);return()=>{document.removeEventListener('visibilitychange',handler);query.removeEventListener('change',change);};},[]);
  useEffect(()=>{if(!playing||paused||reduced)return;let frame=0,last=performance.now();const animate=(now:number)=>{tick.current(Math.min(.05,(now-last)/1000));last=now;frame=requestAnimationFrame(animate);};frame=requestAnimationFrame(animate);return()=>cancelAnimationFrame(frame);},[playing,paused,reduced]);
  useEffect(()=>{configureForceAudio(beat,p.muted,paused,volumes);return stopForceAudio;},[beat,p.muted,paused,volumes]);
  const start=()=>{gesture();setFailed(false);setMessage('');time.current=0;ghost.current={position:0,velocity:4};setClock(0);setPlaying(true);forceCue(beat==='ghost'?'glitch':'boost',p.muted,volumes.sfx);};
  const updateControl=(key:keyof Controls,value:number)=>{gesture();setControls(c=>({...c,[key]:value}));patch({[key]:value,observed:0,allStopped:0});};
  const slider=(key:keyof Controls,label:string,min:number,max:number,step=1)=><label className="fc-control">{label}<output>{controls[key]}</output><input aria-label={label} type="range" min={min} max={max} step={step} value={controls[key]} disabled={paused||playing} onChange={e=>updateControl(key,Number(e.target.value))}/></label>;
  const toggle=(key:keyof Controls,label:string)=><button aria-pressed={!!controls[key]} disabled={paused||(playing&&beat!=='ghost')} onClick={()=>updateControl(key,controls[key]?0:1)}>{label} · {controls[key]?'ON':'OFF'}</button>;
  const run=(label='Модельді іске қосу')=><button className="fc-primary" disabled={paused||playing} onClick={start}>{failed?'Қайта сынау':label}</button>;
  const sum=beat==='ghost'?(controls.flipA?600:-600)+(controls.flipB?-300:300)+(controls.flipC?300:-300):1200-controls.left;
  const shared=forceMotion(1200,sum,8,clock);
  const sceneTime=solved&&!playing?duration:clock;
  return <div className={`fc-shell fc-${beat}${paused?' fc-paused':''}`} data-force-beat={beat} data-playing={playing}>
    <header className="fc-header"><button onClick={p.onExit}>← Карта</button><div><small>PROJECT ZERO / CH04</small><strong>FORCE COLLISION</strong></div><span>{p.index+1} / 12</span><button onClick={p.onPause}>{p.paused?'Жалғастыру':'Пауза'}</button><button onClick={()=>setAudioPanel(v=>!v)}>Дыбыс</button></header>
    {audioPanel&&<aside className="fc-audio"><button onClick={()=>{unlockForceAudio();p.onAudio();}}>{p.muted?'Дыбысты қосу':'Дыбысты өшіру'}</button>{(['ambient','sfx'] as const).map(kind=><label key={kind}>{kind==='ambient'?'Музыка / орта':'Әсерлер'}<input aria-label={kind==='ambient'?'Музыка дыбысы':'Әсерлер дыбысы'} type="range" min="0" max="1" step=".05" value={volumes[kind]} onChange={e=>{const value=Number(e.target.value);setStoryVolume(kind,value);setVolumes(v=>({...v,[kind]:value}));}}/></label>)}</aside>}
    {p.saveError&&<div className="fc-error" role="alert">{p.saveError}<button disabled={p.finishing} onClick={p.onRetrySave}>Қайта сақтау</button></div>}
    <main className="fc-stage"><div className="fc-kicker">NEXUS / {beat==='ghost'?'REMOTE AUTHORITY: GHOST':beat==='silence'?'SECTOR STABLE':'CARGO EMERGENCY'}</div><h1>{line[0]}</h1>
      <div className="fc-world"><div className="fc-telemetry"><span>{beat==='warning'?'MASS: HIGH':beat==='ghost'?'VECTOR INVERSION':beat==='bridge'?'STRUCTURAL LOAD ANOMALY':'FORCE LINES ACTIVE'}</span><strong data-testid="force-clock">{clock.toFixed(1)} s</strong><span>{beat==='warning'?`IMPACT: ${(19-clock).toFixed(0)} SEC`:['lines','balance','ghost'].includes(beat)?`ΣF ${sum.toFixed(0)} Н`:beat==='silence'?'ALL STOPPED':'FORCE RESPONSE'}</span></div>
        <svg className="fc-sector" viewBox="0 0 640 280" role="img" aria-label="Жүк секторы: денелерге әсер ететін күштер және қозғалыс">
          <defs><linearGradient id="fc-sky" x2="0" y2="1"><stop stopColor="#0b1d2c"/><stop offset="1" stopColor="#203541"/></linearGradient><marker id="fc-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill="context-stroke"/></marker></defs>
          <rect width="640" height="280" fill="url(#fc-sky)"/>{[0,1,2,3,4,5].map(i=><g key={i} className="fc-architecture"><path d={`M${i*125-35} 0V280M${i*125} 0V280M${i*125-35} 50L${i*125} 120M${i*125} 160L${i*125-35} 220`}/><rect x={i*125+18} y="28" width="65" height="60"/><path d={`M${i*125+20} 38H${i*125+80}M${i*125+20} 52H${i*125+80}`}/></g>)}
          {[115,185,245].map(y=><g key={y} className="fc-track"><path d={`M0 ${y}H640M0 ${y+10}H640`}/><path d={`M0 ${y+5}H640`} className="fc-track-light"/></g>)}
          <g className="fc-platform"><path d="M555 95H640V280H555Z"/>{[570,592,614].map(x=><g key={x}><circle cx={x} cy="134" r="4"/><path d={`M${x} 140V154M${x-4} 145H${x+4}`}/></g>)}<text x="595" y="172">PLATFORM</text></g>
          {beat==='bridge'?<g className="fc-bridge-art"><path d="M30 165H570L620 150M85 160L170 60L265 160M335 160L425 50L530 160M170 60V245M425 50V245"/><path d={`M425 180L${421-sceneTime} 193L430 207L${422-sceneTime} 221`} className="fc-crack"/><text x="320" y="260">CH05 / FALLING BRIDGE</text></g>:
          ['mass','reaction'].includes(beat)?<>
            <Cargo x={150+(beat==='mass'?forceMotion(200,controls.pulse,0,sceneTime).position*10:forceMotion(150,-600,0,sceneTime).position*8)} y={100} small label={beat==='mass'?'200 kg':'DRONE / 150 kg'}/>
            <Cargo x={340+forceMotion(1200,beat==='mass'?controls.pulse:600,0,sceneTime).position*10} y={210} label="1200 kg"/>
            <ForceLine x={150} y={145} force={beat==='mass'?controls.pulse:-600} label={beat==='mass'?'PULSE':'REACTION'}/><ForceLine x={340} y={250} force={beat==='mass'?controls.pulse:600} label="PULSE"/>
          </>:['split','world','silence'].includes(beat)?[800,700,500].map((mass,i)=>{
            const world=beat==='world',power=[controls.a,controls.b,controls.c][i],motion=worldMotion(controls.surface,controls.route,controls.balance,controls.brake,sceneTime);
            const body=[motion.a,motion.b,motion.c][i];
            let x=110+(world?body.position:frictionMotion(4,2000*power/100/mass/10,sceneTime).position)*10;
            if(beat==='silence')x=250;
            const y=70+i*76+(world&&i===1?motion.b.side*10:0);
            const side=world&&i===1&&controls.route===1&&sceneTime<2;
            const force=beat==='silence'?0:world?i===0?(body.velocity?-mass*(controls.surface?4:1):0):i===1?(side?700:sceneTime>=4&&controls.route&&body.velocity?-700:0):sceneTime<4?(controls.balance?0:600):controls.brake&&body.velocity?-mass:0:frictionMotion(4,2000*power/100/mass/10,sceneTime).velocity?-2000*power/100:0;
            return <g key={mass}>{world&&i===0&&controls.surface===1&&<path d="M120 87H420" className="fc-rough"/>}<Cargo x={Math.min(525,x)} y={y} label={`${['A','B','C'][i]} / ${mass} kg`}/><ForceLine x={Math.min(525,x)} y={y+37} force={force} angle={side?90:0} label={world&&i===2&&sceneTime<4?'ΣF / v=4':side?'SIDE':'BRAKE'}/></g>;
          }):beat==='collision'?<>
            {controls.rough===1&&<path d="M340 195H535" className="fc-rough"/>}<Cargo x={140+6*sceneTime*12} y={170-forceMotion(1200,controls.sidePulse,0,sceneTime).position*20} label="1200 kg →"/><Cargo x={480+frictionMotion(-6,controls.rough?.4:0,sceneTime).position*12} y={170} label="1000 kg ←"/>
            <ForceLine x={140+6*sceneTime*12} y={170-forceMotion(1200,controls.sidePulse,0,sceneTime).position*20} force={controls.sidePulse} label="SIDE" angle={-90}/><ForceLine x={480+frictionMotion(-6,controls.rough?.4:0,sceneTime).position*12} y={220} force={controls.rough&&frictionMotion(-6,.4,sceneTime).velocity!==0?4000:0} label="FRICTION"/>
          </>:<>
            {beat==='friction'&&controls.rough===1&&<path d="M115 220H520" className="fc-rough"/>}
            <Cargo x={180+(beat==='friction'?frictionMotion(8,controls.rough?.4:.1,sceneTime).position:beat==='ghost'?ghost.current.position:forceMotion(1200,beat==='warning'?1200:sum,8,sceneTime).position)*10} y={170+(beat==='warning'?forceMotion(1200,600,0,sceneTime).position*3:0)} label="CARGO / 1200 kg"/>
            {beat==='ghost'?<><ForceLine x={180+ghost.current.position*10} y={115} force={controls.flipA?600:-600} label="A" alarm={!controls.flipA}/><ForceLine x={180+ghost.current.position*10} y={220} force={controls.flipB?-300:300} label="B" alarm={!controls.flipB}/><ForceLine x={180+ghost.current.position*10} y={260} force={controls.flipC?300:-300} label="C" alarm={!!controls.flipC}/></>:beat==='friction'?<ForceLine x={180+frictionMotion(8,controls.rough?.4:.1,sceneTime).position*10} y={230} force={frictionMotion(8,controls.rough?.4:.1,sceneTime).velocity>0?-1200*(controls.rough?4:1):0} label="FRICTION"/>:<><ForceLine x={180+forceMotion(1200,beat==='warning'?1200:sum,8,sceneTime).position*10} y={110} force={1200} label="DRIVE"/><ForceLine x={180+forceMotion(1200,beat==='warning'?1200:sum,8,sceneTime).position*10} y={beat==='warning'?180:235} force={beat==='warning'?600:-controls.left} angle={beat==='warning'?90:0} label={beat==='warning'?'SIDE MAGNET':'MAGNETS'}/></>}
          </>}
        </svg>
        <div className="fc-readout" aria-live="off">{beat==='balance'?`v ${shared.velocity.toFixed(1)} м/с · a ${shared.acceleration.toFixed(1)} м/с²`:beat==='mass'?`a LIGHT ${(controls.pulse/200).toFixed(1)} / HEAVY ${(controls.pulse/1200).toFixed(1)} м/с²`:beat==='friction'?`v ${frictionMotion(8,controls.rough?.4:.1,sceneTime).velocity.toFixed(1)} м/с · STOP ${frictionMotion(8,controls.rough?.4:.1,sceneTime).stopDistance.toFixed(1)} м`:beat==='world'?sceneTime<4?'C: ΣF=0 · v=4 м/с → · әлі қозғалады':controls.brake?'C: авариялық тежегіш → v төмендейді':'C: v=4 м/с → · қауіп сақталды':beat==='reaction'?'CARGO: +600 Н → / DRONE: −600 Н ← · бөлек денелер':beat==='warning'?'VELOCITY: RISING · SIDE MAGNET ONLY':beat==='ghost'?`ΣF ${sum} Н · LIVE VECTOR CONTROL`:'PHYSICAL RESPONSE / MAGNETIC NETWORK'}</div>
      </div>
      <section className="fc-console" aria-label="Күштерді басқару">
        {playing&&reduced&&!paused&&<button onClick={()=>tick.current(.5)}>Келесі қадам</button>}
        {beat==='warning'&&run('Бүйір магнитін қосу')}
        {beat==='lines'&&<>{slider('left','Сол магнит · Н',0,1200,300)}{run()}</>}
        {beat==='balance'&&<>{slider('left','Екі магнит · Н',0,1800,300)}{run('Күштерді теңестіру')}{solved&&<p className="fc-law">ΣF = 0 → a = 0 · v = const. Тоқтату үшін қарсы күш керек.</p>}</>}
        {beat==='mass'&&<>{slider('pulse','Ортақ force pulse · Н',0,1200,100)}{run('Екі массаны итеру')}{solved&&<p className="fc-law">Сен көрдің: F → a · a = F/m · F = ma</p>}</>}
        {beat==='split'&&<><div className="fc-controls">{slider('a','A · 800 кг · %',0,100)}{slider('b','B · 700 кг · %',0,100)}{slider('c','C · 500 кг · %',0,100)}</div><p>POWER {controls.a+controls.b+controls.c} / 100 · {splitSafe(controls.a,controls.b,controls.c)?'SAFE':'Қайта бөл'}</p>{run('Үш модульді тежеу')}</>}
        {beat==='friction'&&<><div className="fc-actions"><button aria-pressed={!controls.rough} disabled={paused||playing} onClick={()=>updateControl('rough',0)}>Тегіс rail · μ=0.1</button><button aria-pressed={!!controls.rough} disabled={paused||playing} onClick={()=>updateControl('rough',1)}>Кедір-бұдыр алаң · μ=0.4</button></div>{run('Бетке бағыттау')}{solved&&<p className="fc-law">Үйкеліс қозғалысқа қарсы. N = mg · Fүйк = μN</p>}</>}
        {beat==='reaction'&&<>{run('Дронмен итеру')}{solved&&<p className="fc-law">ӘРЕКЕТ ↔ ҚАРСЫ ӘРЕКЕТ · +600 Н / −600 Н<br/>Дрон: −8 м/с · жүк: +1 м/с. Күштер тең, үдеулер әртүрлі.</p>}</>}
        {beat==='ghost'&&<><p className="fc-remote">REMOTE AUTHORITY: GHOST</p><div className="fc-actions">{toggle('flipA','A бағытын қайтару')}{toggle('flipB','B бағытын қайтару')}{toggle('flipC','C бағытын қайтару')}</div>{run('Векторларды бақылау')}</>}
        {beat==='collision'&&<>{slider('sidePulse','Бүйір күш · Н',0,800,100)}{toggle('rough','Екінші модуль: үйкеліс')}{run('Құтқару маневрі')}<p>Бүйір ығысу: {forceMotion(1200,controls.sidePulse,0,3).position.toFixed(2)} / 2 м · {collisionSafe(controls.sidePulse,controls.rough)?'CLEAR':'COLLISION RISK'}</p></>}
        {beat==='world'&&<><div className="fc-actions">{toggle('surface','A: rough surface')}{toggle('route','B: бүйірлік жол')}{toggle('balance','C: тең күштер')}{toggle('brake','C: соңғы тежегіш')}</div>{run('Ортаны пайдалану')}{solved&&<p className="fc-law">A — үйкеліс; B — бүйір күш + авариялық тоқтату; C — тең күштер, содан кейін тежеу. Үшеуі де қауіпсіз.</p>}</>}
        {beat==='silence'&&<><p className="fc-silence">SECTOR STABLE / AUDIO: METAL ONLY</p><button disabled={paused} onClick={()=>{gesture();patch({log:1});forceCue('metal',p.muted,volumes.sfx);}}>Журналды ашу</button>{!!saved.log&&<div className="fc-log"><strong>LAW BREAKER TEST // FORCE RESPONSE</strong><p>KAI · Бізді тексеріп жүр ме?</p><p>ARIA · Мүмкін... жүйені емес. Бізді.</p></div>}</>}
        {beat==='bridge'&&<>{run('Координатаны сақтау')}{solved&&<div className="fc-log"><strong>CH05 · FALLING BRIDGE / ҚҰЛАЙТЫН КӨПІР</strong><p>Күш → қорытқы күш → инерция → масса → үдеу → үйкеліс → қарсы әсер.</p></div>}</>}
        <p className={failed?'fc-warning':'fc-feedback'} role="status">{message}</p>
      </section>
    </main>
    <footer className={`fc-dialogue fc-emotion-${line[2]}`}><StoryCharacterPortrait id={line[1]}/><div><span>{line[1].toUpperCase()} / {line[2].toUpperCase()}</span><p>{line[3]}</p><small>{line[4]}</small></div>
      {beat!=='bridge'?<button className="fc-primary" disabled={paused||playing||!solved} onClick={p.onContinue}>Жалғастыру →</button>:p.completion?<div className="fc-result"><strong>SECTOR SAVED · +{p.completion.xp} XP</strong><button onClick={p.onExit}>Картаға оралу</button>{p.onNext&&<button className="fc-primary" onClick={p.onNext}>CH05 · FALLING BRIDGE →</button>}</div>:<button className="fc-primary" disabled={paused||playing||!solved||p.finishing} onClick={p.onFinish}>{p.finishing?'Сақталуда…':'CH04 аяқтау · +80 XP'}</button>}
    </footer>
  </div>;
}
