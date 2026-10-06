import React, { useEffect, useRef, useState } from 'react';
import type { StoryScene, StorySceneState } from '../../types/story';
import { BUS_CROSSING_SECONDS, BUS_DEADLINE_SECONDS, bridgeLoads, bridgeSolved, busReady, supportBalance } from '../../utils/fallingBridge';
import { BRIDGE_DIALOGUE } from '../../data/story/physicsProjectZero/chapters/fallingBridge';
import { bridgeCue, configureBridgeAudio, stopBridgeAudio, unlockBridgeAudio } from '../../utils/bridgeAudio';
import { getStoryVolumes, setStoryVolume } from '../../utils/storyAudio';
import { BridgePortrait } from './BridgePortrait';
import './fallingBridge.css';

interface Props {
  scene:StoryScene;state:StorySceneState;index:number;paused:boolean;muted:boolean;
  completion:{xp:number}|null;finishing:boolean;saveError:string;
  counterweight?:StorySceneState;
  onPatch:(patch:StorySceneState)=>void;onGesture:()=>void;onContinue:()=>void;onFinish:()=>void;
  onPause:()=>void;onAudio:()=>void;onExit:()=>void;onRetrySave:()=>void;onNext?:()=>void;
  onAttempt:(answer:string,correct:boolean,expected:string)=>void;
}
const initial = {cargoX:6,arm:1,left:60,right:100,ballast:0,support:0,isolated:1,blockMass:2,blockX:-2,anchor:0,viewX:1};
const clamp=(n:number,a:number,b:number)=>Math.max(a,Math.min(b,n));
const px=(x:number)=>400+x*40;
const n=(value:number)=>value.toFixed(1);

export function FallingBridge(p:Props) {
  const beat=p.scene.fallingBridge!, line=BRIDGE_DIALOGUE[beat];
  const [controls,setControls]=useState({...initial,...(beat==='balance'?p.counterweight?.values:{}),...p.state.values});
  const [volumes,setVolumes]=useState(getStoryVolumes),[audioPanel,setAudioPanel]=useState(false);
  const [hidden,setHidden]=useState(document.hidden);
  const [reduced,setReduced]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [running,setRunning]=useState(false),[failed,setFailed]=useState(false);
  const [clock,setClock]=useState(0),[crossing,setCrossing]=useState(0),[held,setHeld]=useState(0);
  const [message,setMessage]=useState(''),[quiet,setQuiet]=useState(false);
  const current=useRef(p);current.current=p;
  const controlRef=useRef(controls);controlRef.current=controls;
  const timer=useRef({elapsed:0,crossing:0,held:0,quiet:0});
  const drag=useRef<{pointer:number;svg:SVGSVGElement}|null>(null);
  const paused=p.paused||hidden, solved=bridgeSolved(beat,p.state);
  const values=p.state.values||{};
  const gesture=()=>{p.onGesture();unlockBridgeAudio();configureBridgeAudio(beat,p.muted,paused,volumes,quiet);};
  const patch=(v:Record<string,number>,extra:StorySceneState={})=>{
    const props=current.current,next={...props.state,...extra,values:{...props.state.values,...v}};
    props.onPatch({...next,resolved:bridgeSolved(beat,next)});
  };
  const change=(key:string,value:number)=>{
    if(paused||quiet)return;
    const next={...controlRef.current,[key]:value};
    if(beat==='counterweight'&&['blockX','blockMass'].includes(key)){next.anchor=0;}
    controlRef.current=next;setControls(next);
    patch({...next,tested:0,held:0,heldSeconds:0});
  };
  const attempt=(v:Record<string,number>,expected:string)=>{
    gesture();const props=current.current,next={...props.state,values:{...props.state.values,...v}};
    const ok=bridgeSolved(beat,next),attempts=(props.state.attempts||0)+1;
    patch(v,{attempts,mistakes:(props.state.mistakes||0)+(ok?0:1),answer:JSON.stringify(v)});
    props.onAttempt(JSON.stringify(v),ok,expected);bridgeCue(ok?'click':'warning',props.muted,volumes.sfx);
    setMessage(ok?(beat==='load'?'KAI · О! Тоқтады! ARIA · Жүктің орны өзгерді. Сондықтан әсері де өзгерді.':'ARIA · Тұрақтандыру расталды.'):beat==='balance'?'ARIA · Күштер қосындысын да, моментті де теңгер.':'ARIA · Қауіпті әсер қалды. Тірек, жүк орны және күш бағытын тексер.');
  };
  useEffect(()=>{
    const visibility=()=>setHidden(document.hidden);document.addEventListener('visibilitychange',visibility);
    const media=matchMedia('(prefers-reduced-motion: reduce)'),motion=()=>setReduced(media.matches);media.addEventListener('change',motion);
    return()=>{document.removeEventListener('visibilitychange',visibility);media.removeEventListener('change',motion);stopBridgeAudio();};
  },[]);
  useEffect(()=>{configureBridgeAudio(beat,p.muted,paused,volumes,quiet);return stopBridgeAudio;},[beat,p.muted,paused,volumes,quiet]);
  useEffect(()=>{if(beat==='cable'||beat==='ghost')bridgeCue(beat==='cable'?'warning':'glitch',p.muted,volumes.sfx);},[beat]);
  const tick=useRef((dt:number)=>{});
  tick.current=(dt:number)=>{
    const c=controlRef.current,t=timer.current;t.elapsed+=dt;
    if(beat==='bus'){
      const safe=busReady(c.ballast,c.support,c.isolated);
      if(safe)t.crossing=Math.min(BUS_CROSSING_SECONDS,t.crossing+dt);
      setClock(Math.min(BUS_DEADLINE_SECONDS,t.elapsed));setCrossing(t.crossing);
      if(t.crossing>=BUS_CROSSING_SECONDS){setRunning(false);setFailed(false);attempt({...c,rescued:1,rescueTime:t.elapsed},'safe counterload + isolated relay + auxiliary support, crossing within 40 s');setMessage('KAI · Өтті! Бәрі қауіпсіз!');}
      else if(t.elapsed>=40){setRunning(false);setFailed(true);attempt({...c,rescued:0,rescueTime:40},'safe crossing within 40 s');setMessage('ARIA · Қорғаныс модульді ұстап қалды. Қайта тұрақтандырып көр.');}
    }
    if(beat==='balance'){
      const balanced=supportBalance([{mass:4,x:6},{mass:c.blockMass,x:c.blockX}],c.left,c.right).safe;
      t.held=balanced?Math.min(3,t.held+dt):0;setHeld(t.held);
      if(t.held>=3){
        if(reduced){patch({...c,held:1,heldSeconds:3});p.onAttempt(JSON.stringify(c),true,'ΣF = 0 and ΣM = 0 for 3 s');setRunning(false);setMessage('ARIA · Тепе-теңдік қалпына келді.');return;}
        if(t.quiet===0){setQuiet(true);patch({...c,held:1,heldSeconds:3});p.onAttempt(JSON.stringify(c),true,'ΣF = 0 and ΣM = 0 for 3 s');}
        t.quiet+=dt;
        if(t.quiet>=1.5){setRunning(false);setQuiet(false);setMessage('ARIA · Тепе-теңдік қалпына келді.');}
      }
    }
  };
  useEffect(()=>{
    if(!running||paused||reduced)return;
    let frame=0,previous=performance.now();
    const animate=(now:number)=>{const dt=Math.min(.1,(now-previous)/1000);previous=now;tick.current(dt);frame=requestAnimationFrame(animate);};
    frame=requestAnimationFrame(animate);return()=>cancelAnimationFrame(frame);
  },[running,paused,reduced]);
  const start=()=>{
    gesture();timer.current={elapsed:0,crossing:0,held:0,quiet:0};setClock(0);setCrossing(0);setHeld(0);setFailed(false);setMessage('');setRunning(true);
    patch({rescued:0,held:0,heldSeconds:0});
  };

  let loads=[{mass:4,x:controls.cargoX},{mass:2,x:6}];
  if(beat==='tilt')loads=[{mass:4,x:controls.viewX}];
  if(beat==='load')loads=[{mass:4,x:controls.cargoX},{mass:2,x:4}];
  if(beat==='lever')loads=[{mass:4,x:6}];
  if(beat==='cable')loads=[{mass:4,x:2},{mass:4,x:0}];
  if(beat==='bus')loads=[{mass:4,x:6-crossing*12/BUS_CROSSING_SECONDS},{mass:2,x:controls.ballast}];
  if(beat==='counterweight')loads=[{mass:4,x:6},{mass:controls.blockMass,x:controls.blockX}];
  if(beat==='balance')loads=[{mass:4,x:6},{mass:controls.blockMass,x:controls.blockX}];
  if(['ghost','stakes','log','below'].includes(beat))loads=[{mass:4,x:4},{mass:4,x:0}];
  if(['log','below'].includes(beat)&&p.counterweight?.values){const c=p.counterweight.values;loads=[{mass:4,x:6},{mass:c.blockMass,x:c.blockX}];}
  const load=bridgeLoads(loads);
  const balance=supportBalance(loads,controls.left,controls.right);
  const residual=['log','below'].includes(beat)?0:beat==='lever'?load.moment-40*controls.arm:beat==='cable'||beat==='balance'?-balance.netMoment:load.moment;
  const angle=beat==='ghost'&&!values.emergency?12:beat==='bus'&&busReady(controls.ballast,controls.support,controls.isolated)?1:beat==='balance'&&solved?0:clamp(residual/28,-14,14);
  const stability=beat==='counterweight'?Math.round(clamp(100-Math.abs(load.moment)/5,41,100)):beat==='balance'?Math.round(clamp(100-Math.abs(balance.netMoment)/5-Math.abs(balance.netForce),20,100)):Math.round(clamp(100-Math.abs(residual)/5,41,100));
  const cargoKey=beat==='counterweight'?'blockX':beat==='bus'?'ballast':'cargoX';
  const move=(event:React.PointerEvent<SVGSVGElement>)=>{
    if(!drag.current||paused||quiet)return;
    const svg=event.currentTarget,point=svg.createSVGPoint();point.x=event.clientX;point.y=event.clientY;
    const matrix=svg.getScreenCTM();if(!matrix)return;
    // Invert the deck rotation as well as the responsive SVG transform.
    const local=point.matrixTransform(matrix.inverse()),rad=-angle*Math.PI/180;
    const deckX=400+(local.x-400)*Math.cos(rad)-(local.y-205)*Math.sin(rad);
    change(cargoKey,Math.round(clamp((deckX-400)/40,-6,beat==='bus'||beat==='counterweight'?0:6)*2)/2);
  };
  const slider=(key:string,label:string,min:number,max:number,step=1)=><label className="fb-slider" key={key}><span>{label}<b>{controls[key as keyof typeof controls]} {key==='left'||key==='right'?'кН':'м'}</b></span><input type="range" aria-label={label} min={min} max={max} step={step} value={controls[key as keyof typeof controls]} disabled={paused||quiet||(running&&beat==='balance'&&solved)} onChange={e=>{gesture();change(key,Number(e.target.value));}}/></label>;
  const button=(name:string,fn:()=>void,disabled=false)=><button type="button" disabled={paused||quiet||disabled} onClick={()=>{gesture();fn();}}>{name}</button>;
  const inspect=(key:string)=>{patch({[key]:1});bridgeCue('click',p.muted,volumes.sfx);};
  const color=stability>=90?'#82edcf':stability>=70?'#ffd08a':'#ff806e';
  const hinged=['tilt','load','lever','core'].includes(beat);

  return <div className={`fb-shell fb-${beat} ${quiet?'fb-quiet':''} ${paused?'fb-paused':''}`} data-bridge-beat={beat} data-running={running} data-rescued={solved}>
    <header className="fb-header"><button onClick={p.onExit}>← Карта</button><span>PROJECT ZERO <b>CH05 / FALLING BRIDGE</b></span><small>{String(p.index+1).padStart(2,'0')} / 12</small><button aria-label={p.paused?'Жалғастыру':'Пауза'} onClick={()=>{gesture();p.onPause();}}>{p.paused?'▶':'Ⅱ'}</button><button aria-label="Дыбыс" onClick={()=>setAudioPanel(!audioPanel)}>♪</button></header>
    {audioPanel&&<div className="fb-audio"><button onClick={p.onAudio}>{p.muted?'Дыбысты қосу':'Дыбысты өшіру'}</button>{(['ambient','sfx'] as const).map(kind=><label key={kind}>{kind==='ambient'?'Музыка':'Әсерлер'}<input aria-label={kind==='ambient'?'Музыка дыбысы':'Әсерлер дыбысы'} type="range" min="0" max="1" step=".05" value={volumes[kind]} onChange={e=>{gesture();const value=Number(e.target.value);setStoryVolume(kind,value);setVolumes(v=>({...v,[kind]:value}));}}/></label>)}</div>}
    <main className="fb-main">
      <div className="fb-heading"><div><small>NEXUS / SECTOR 05</small><h1>{line.title}</h1></div><div className="fb-stability" style={{color}}><span>BRIDGE STABILITY</span><strong data-testid="bridge-stability">{beat==='tilt'?41:stability}%</strong></div></div>
      <div className="fb-world">
        <svg viewBox="0 0 800 390" role="img" aria-label="NEXUS көпірі: жүктер, тіректер және BALANCE CORE" onPointerMove={move} onPointerUp={e=>{drag.current=null;if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId);}} onPointerCancel={()=>{drag.current=null;}}>
          <defs><linearGradient id="fb-sky" x2="0" y2="1"><stop stopColor="#172c42"/><stop offset="1" stopColor="#06131e"/></linearGradient><radialGradient id="fb-glow"><stop stopColor="#8ef5db" stopOpacity=".5"/><stop offset="1" stopColor="#8ef5db" stopOpacity="0"/></radialGradient></defs>
          <rect width="800" height="390" fill="url(#fb-sky)"/>
          <circle cx="650" cy="58" r="23" fill="#bedce2" opacity=".12"/>
          {Array.from({length:24},(_,i)=><g key={i} opacity={i%2?.3:.5}><rect x={i*35-15} y={155-(i*37%95)} width="26" height="220" fill="#244253"/><path d={`M${i*35-4} ${164-(i*37%95)}v8m0 14v8m0 14v8`} stroke="#79b3b8" strokeWidth="2"/></g>)}
          <path d="M0 348H800M0 360H800" stroke="#51b3ad" opacity=".17"/>
          <path d="M0 334H300L320 310H495L510 334H800" stroke="#eec284" strokeWidth="3" fill="none" opacity=".4"/>
          <text x="20" y="378" fill="#b6b6a2" fontSize="10">NEXUS ENERGY GRID / КӨПІР АСТЫНДА</text>
          <path d="M225 130V315L210 336H270L255 315V130M545 130V315L530 336H590L575 315V130" fill="#294858" stroke="#63808d" opacity={hinged?.25:1}/>
          {hinged&&<g><path d="M400 213L381 243H419Z" fill="#66b7bc"/><path d="M386 243V332H414V243" fill="#315968"/><circle cx="400" cy="209" r="6" fill="#c4efe0"/></g>}
          <g className="fb-deck" style={{transform:`${['cable','balance'].includes(beat)?`translateY(${clamp(-balance.netForce/5,-8,12)}px) `:''}rotate(${angle}deg)`,transformOrigin:'400px 205px'}}>
            <path d="M72 209L94 179H703L728 209Z" fill="#365865" stroke="#7f9fa9"/>
            <path d="M72 209L728 209L710 240H90Z" fill="#203f50" stroke="#8cabb4" strokeWidth="2"/>
            <path d="M85 224H715M125 211L145 240L165 211L185 240L205 211L225 240L245 211L265 240L285 211L305 240L325 211L345 240L365 211L385 240L405 211L425 240L445 211L465 240L485 211L505 240L525 211L545 240L565 211L585 240L605 211L625 240L645 211L665 240" stroke="#587c89" fill="none"/>
            <path d="M90 199H710" stroke="#bacccc" strokeDasharray="14 10" opacity=".3"/>
            <rect x={beat==='core'?396:240} y="204" width={beat==='core'?8:320} height="8" fill="#63d7b5" opacity=".35"/>
            {loads.map((item,i)=><g key={i} transform={`translate(${px(item.x)} 187)`} className={i===0?'fb-module':'fb-ballast'} data-testid={i===0?'bridge-module':'bridge-ballast'} onPointerDown={e=>{
              if(paused||quiet||!['load','core','counterweight','bus'].includes(beat)||((beat==='counterweight'||beat==='bus')?i!==1:i!==0))return;
              gesture();const svg=e.currentTarget.ownerSVGElement!;drag.current={pointer:e.pointerId,svg};svg.setPointerCapture(e.pointerId);
            }}><rect x="-26" y="-16" width="52" height="28" rx="5" fill={i===0?'#dbad7e':'#509eab'} stroke="#ddede6"/><path d="M-17-10H17V0H-17Z" fill="#172e41"/><circle cx="-15" cy="13" r="5" fill="#0c1924"/><circle cx="15" cy="13" r="5" fill="#0c1924"/><text y="-23" textAnchor="middle" fill="#f3ebd9" fontSize="11">{item.mass} т / {n(item.x)} м</text></g>)}
            {['core','counterweight','balance','bus'].includes(beat)&&<g className="fb-balance-core" transform={`translate(${px(load.center)} 201)`}><circle r="35" fill="url(#fb-glow)"/><circle r="7" fill="#a5ffe5"/><path d="M-12 0H12M0-12V12" stroke="#f2fffb"/><text y="60" textAnchor="middle" fill="#b8f2e2" fontSize="11">BALANCE CORE · {n(load.center)} м</text></g>}
            {beat==='lever'&&<g><path d={`M400 263H${px(controls.arm)}`} stroke="#efc28a"/><path d={`M${px(controls.arm)} 280V216l-5 9m5-9l5 9`} stroke="#86e9d4" strokeWidth="3"/><text x={px(controls.arm)} y="300" textAnchor="middle" fill="#86e9d4" fontSize="12">F ↑ 40 кН</text><text x="440" y="258" fill="#efc28a" fontSize="12">d = {controls.arm} м</text></g>}
          </g>
          {['cable','ghost','bus','balance'].includes(beat)&&<g fill="none" strokeWidth="3"><path d={`M240 100V${205-160*Math.sin(angle*Math.PI/180)}`} strokeWidth={beat==='cable'?Math.max(1,controls.left/30):3} stroke={beat==='cable'&&controls.left<load.left?'#ff806e':'#80ded0'}/><path className={beat==='cable'&&controls.right>120?'fb-overload':''} d={`M560 100V${205+160*Math.sin(angle*Math.PI/180)}`} strokeWidth={beat==='cable'?Math.max(1,controls.right/30):3} stroke={beat==='ghost'&&!values.emergency?'#ff806e':beat==='cable'&&(controls.right>120||controls.right<load.right)?'#ff806e':'#80ded0'}/>{beat==='cable'&&<path d="M395 97L405 130M405 146L395 178" stroke="#ff806e"/>}</g>}
          {beat==='ghost'&&<text x="400" y="90" textAnchor="middle" fill="#ff9683" fontSize="16">REMOTE AUTHORITY: {values.isolated?'ISOLATED':'GHOST'}</text>}
          <g fill="#adc6ca" fontSize="11">{hinged?<text x="400" y="350" textAnchor="middle">АЙНАЛУ ОСІ / x = 0</text>:<><text x="240" y="350" textAnchor="middle">x = −4 м</text><text x="560" y="350" textAnchor="middle">x = +4 м</text><text x="400" y="350" textAnchor="middle">ТІРЕКТЕР</text></>}</g>
          {beat==='bus'&&<g><path d="M670 160H745" stroke="#f37d66" strokeWidth="5"/><text x="745" y="145" textAnchor="end" fill="#ffb6a0" fontSize="11">АРТҚА ЖОЛ ЖАБЫҚ</text></g>}
          {beat==='below'&&values.coreFound===1&&<g className="fb-energy-reveal"><rect width="800" height="390" fill="#06131c" opacity=".92"/><circle cx="400" cy="300" r="130" fill="url(#fb-glow)"/><circle cx="400" cy="300" r="65" fill="none" stroke="#87e9ce" strokeWidth="2"/><path d="M400 230L460 300L400 370L340 300Z" fill="none" stroke="#c4f7e7"/><text x="400" y="110" textAnchor="middle" fill="#a5ffe5" fontSize="16">ANOMALOUS ENERGY CORE DETECTED</text><text x="400" y="143" textAnchor="middle" fill="#efc58e" fontSize="12">CH06 / ENERGY CORE</text></g>}
        </svg>
        {paused&&<div className="fb-pause-overlay">ПАУЗА</div>}
        <div className="fb-telemetry"><span>НАКЛОН / КӨЛБЕУ <b>{n(angle)}°</b></span><span>МASS <b>{load.mass} т</b></span>{['lever','counterweight','balance'].includes(beat)&&<span>NET MOMENT <b>{n(beat==='balance'?balance.netMoment:residual)} кН·м</b></span>}{['cable','balance'].includes(beat)&&<span>ΣF <b>{n(balance.netForce)} кН</b></span>}{beat==='bus'&&<span>ҚАЛҒАН УАҚЫТ <b data-testid="bridge-clock">{n(40-clock)} s</b></span>}</div>
      </div>
      <div className="fb-console">
        <div className="fb-controls">
          {beat==='tilt'&&<>{button('Жүк тірекке жақын',()=>{change('viewX',1);inspect('nearSeen');})}{button('Сол жүк шетте',()=>{change('viewX',6);inspect('farSeen');})}<p>Бір жүк. Бір күш. Орны басқа → айналу әсері басқа.</p></>}
          {['load','core'].includes(beat)&&<>{slider('cargoX','Жүк орны',-6,6,.5)}<p>Модульді суретте сүйреуге де болады. {beat==='core'?'Қауіпсіз аймақ: центрден ±0.1 м.':'Оң жақтағы модуль әсерін сол жақтағы жүкпен теңгер.'}</p>{button('Тұрақтылықты тексеру',()=>attempt({...controls,tested:1},beat==='load'?'cargo at −2 m or farther left':'center within ±0.1 m'))}{beat==='core'&&solved&&<p className="fb-law">АУЫРЛЫҚ ОРТАЛЫҒЫ / МАССА ЦЕНТРІ<br/>Біртекті ауырлық өрісінде бұл нүктелер сәйкес келеді.</p>}</>}
          {beat==='lever'&&<>{slider('arm','Әсер нүктесі',1,6,.5)}{button('Итергішті қосу',()=>attempt({...controls,tested:1},'40 kN × 6 m = 240 kN·m'))}{solved&&<p className="fb-law">КҮШ МОМЕНТІ · M = F · d<br/>d — осьтен күштің әсер сызығына перпендикуляр қашықтық.</p>}</>}
          {beat==='cable'&&<>{slider('left','Сол трос',40,140,5)}{slider('right','Оң трос',40,140,5)}<p>Салмақ: {load.weight} кН. Қажетті сол / оң: {n(load.left)} / {n(load.right)} кН. Трос тек тартады.</p>{button('Тростарды теңгеру',()=>attempt({...controls,tested:1},'left 90 kN / right 110 kN; right ≤120'))}</>}
          {beat==='ghost'&&<>{button(values.isolated?'GHOST оқшауланды':'GHOST басқаруын оқшаулау',()=>{inspect('isolated');bridgeCue('glitch',p.muted,volumes.sfx);},values.isolated===1)}{button(values.emergency?'Резервтік тірек қосулы':'Резервтік тіректі қосу',()=>inspect('emergency'),values.isolated!==1||values.emergency===1)}</>}
          {beat==='bus'&&<>{slider('ballast','Қарсы жүк орны',-6,0,.5)}{button(controls.support?'Қарсы тірек қосулы':'Қарсы тіректі қосу',()=>change('support',1),controls.support===1)}<p>Резервтік жүйе: 160 кН / тірек. Қазір {n(load.left)} / {n(load.right)} кН. Өтуге 30 s керек; қорғаныс терезесі — 40 s. Жол тек тұрақты кезде ашылады.</p>{button(failed?'Қайта құтқару':'Құтқаруды бастау',start,running||solved)}<progress aria-label="Жолаушы модулінің өтуі" value={crossing} max={BUS_CROSSING_SECONDS}/>{running&&<small>{busReady(controls.ballast,controls.support,controls.isolated)?'ЖОЛ АШЫҚ · МОДУЛЬ ӨТІП ЖАТЫР':'ЖОЛ ЖАБЫҚ · АЛДЫМЕН ТЕҢГЕР'}</small>}</>}
          {beat==='stakes'&&<>{button('Төмендегі энергия желісін қарау',()=>inspect('gridSeen'))}<p>NEXUS / ЕКІ СЕКТОРДЫҢ ЭНЕРГИЯ ЖЕЛІСІ</p></>}
          {beat==='counterweight'&&<><div className="fb-blocks">{[2,4,6].map(m=><button key={m} disabled={paused} aria-pressed={controls.blockMass===m} onClick={()=>{gesture();change('blockMass',m);}}>{m} т блок</button>)}</div>{slider('blockX','Блок орны',-6,0,.5)}{button(controls.anchor?'Блок бекітілді':'Блокты бекіту',()=>{change('anchor',1);attempt({...controlRef.current,tested:1,anchor:1},'mass × distance = 24 t·m; anchored on left');})}<p>Бекітпе тек палубаның сол бөлігінде. Жүкті өзгерткенде қайта бекіт.</p></>}
          {beat==='balance'&&<>{slider('left','Сол тірек',40,140,5)}{slider('right','Оң тірек',40,140,5)}{button('Синхрондауды бастау',start,running||solved)}<progress aria-label="Тепе-теңдікті ұстау" value={held} max={3}/><p>Сенің қарсы салмағың: {controls.blockMass} т / {controls.blockX} м. Салмақ: {load.weight} кН. ΣF ≈ 0 және ΣM ≈ 0 · {n(held)} / 3 s</p></>}
          {beat==='log'&&<>{(['massLog','positionLog','failureLog'] as const).map((key,i)=><button key={key} disabled={paused||values[key]===1} onClick={()=>{gesture();inspect(key);}}>{values[key]===1?'✓ ':''}{['Масса есебі','Жүк орындары','Апат нүктелері'][i]}</button>)}<p>GHOST болжамы: құлау. Нақты нәтиже: адамдар мен желі сақталды.</p></>}
          {beat==='below'&&<>{button('Энергия көзін ашу',()=>inspect('coreFound'),solved)}{solved&&<p className="fb-law">Сен көпірді ұстап қалдың: M = F · d · ΣF = 0 · ΣM = 0<br/>Ауырлық центрінің проекциясы тірек аймағында.</p>}</>}
          {reduced&&running&&button('Келесі секунд',()=>tick.current(1))}
        </div>
        <div className="fb-comms"><div className={`fb-dialogue fb-emotion-${line.emotion}`}><BridgePortrait id={line.speaker} emotion={line.emotion}/><div><small>{line.speaker.toUpperCase()} / LIVE</small><p>{line.line}</p></div></div><div className="fb-reply"><BridgePortrait id={line.speaker==='kai'?'aria':'kai'} emotion={solved?'calm':'focused'}/><p>{line.reply}</p></div><p role="status" className="fb-feedback">{message|| (solved?'ТЕКСЕРІЛДІ · ЖАЛҒАСТЫРУҒА БОЛАДЫ':'Әрекет жаса. Көпірдің жауабын бақыла.')}</p></div>
      </div>
    </main>
    <footer className="fb-footer"><span>{p.index<2?'STRUCTURAL LOAD ANOMALY':beat==='bus'?'PASSENGERS FIRST':'BALANCE CORE / ONLINE'}</span>{beat==='below'?p.completion?<><strong>CH05 аяқталды · +{p.completion.xp} XP</strong>{p.onNext&&<button onClick={p.onNext}>CH06 · ENERGY CORE →</button>}</>:<button disabled={!solved||paused||p.finishing} onClick={p.onFinish}>{p.finishing?'Сақтау…':'CH05 аяқтау · +80 XP'}</button>:<button disabled={!solved||paused||quiet||running} onClick={p.onContinue}>Жалғастыру →</button>}</footer>
    {p.saveError&&<div className="fb-save" role="alert">{p.saveError}<button onClick={p.onRetrySave}>Қайта сақтау</button></div>}
  </div>;
}
