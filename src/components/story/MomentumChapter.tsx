import React, {useEffect,useRef,useState} from 'react';
import type {StoryScene,StorySceneState,UserStoryProgress} from '../../types/story';
import {brake,collide,deflect,intercept,MOMENTUM_DEFAULTS,momentumArchive,momentumSolved,stormThreats,type MomentumControls} from '../../utils/momentum';
import {MOMENTUM_DIALOGUE} from '../../data/story/physicsProjectZero/chapters/momentumLastImpact';
import {SEASON_1_MECHANICS} from '../../data/story/physicsProjectZero/season1Mechanics';
import {momentumAudio,momentumAudioBlocked,momentumImpact,momentumVoice,stopMomentumAudio,unlockMomentumAudio} from '../../utils/momentumAudio';
import {getStoryVolumes,setStoryVolume} from '../../utils/storyAudio';
import {BridgePortrait} from './BridgePortrait';
import {MomentumWorld} from './MomentumWorld';
import './momentum.css';

interface Props {
  scene:StoryScene;state:StorySceneState;index:number;history:UserStoryProgress['chapterStates'];paused:boolean;muted:boolean;finishing:boolean;completion:{xp:number}|null;saveError:string;
  onPatch:(patch:StorySceneState)=>void;onGesture:()=>void;onContinue:()=>void;onFinish:()=>void;onRetrySave:()=>void;onPause:()=>void;onAudio:()=>void;onExit:()=>void;onAttempt:(answer:string,correct:boolean,expected:string)=>void;
}
const num=(n:number)=>n.toLocaleString('kk-KZ',{maximumFractionDigits:1});
export function MomentumChapter(p:Props) {
  const beat=p.scene.momentum!,dialogue=MOMENTUM_DIALOGUE[beat],v=p.state.values||{},seen=p.state.inspected||[];
  const [c,setC]=useState<MomentumControls>(()=>({...MOMENTUM_DEFAULTS,...(beat==='mass'?{mass:50}:beat==='stick'?{targetMass:100}:{}),...v}));
  const [running,setRunning]=useState(false),[time,setTime]=useState(v.tested===1?beat==='shuttle'?3:beat==='billiards'?3.8:beat==='trial'?1.5:['impulse','cushion'].includes(beat)?c.time:5:0),[message,setMessage]=useState('');
  const [hidden,setHidden]=useState(document.hidden),[reduced,setReduced]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches),[audioPanel,setAudioPanel]=useState(false),[volumes,setVolumes]=useState(getStoryVolumes);
  const current=useRef(p);current.current=p;const controls=useRef(c);controls.current=c;
  const clock=useRef(time),sounded=useRef(false),heard=useRef(false),paused=p.paused||hidden,solved=momentumSolved(beat,p.state,p.history),archive=momentumArchive(p.history);
  const duration=['impulse','cushion'].includes(beat)?c.time:beat==='shuttle'?3:beat==='billiards'?3.8:beat==='trial'?1.5:5;
  const gesture=()=>{p.onGesture();unlockMomentumAudio();momentumAudio(beat,p.muted,paused);if(!heard.current&&!p.muted){heard.current=momentumVoice(beat);}};
  const patch=(values:Record<string,number>,extra:StorySceneState={})=>{const props=current.current,next={...props.state,...extra,values:{...props.state.values,...values}};props.onPatch({...next,resolved:momentumSolved(beat,next,props.history)});};
  const change=(key:keyof MomentumControls,value:number)=>{if(paused||running)return;gesture();const next={...controls.current,[key]:value};controls.current=next;setC(next);clock.current=0;setTime(0);setMessage('');patch({...next,tested:0});};
  const result=(values:Record<string,number>,text:string,extra:StorySceneState={})=>{
    const props=current.current,next={...props.state,...extra,values:{...props.state.values,...values}},ok=momentumSolved(beat,next,props.history);
    const exploration=['aftershock','mass','stick','rebound','impulse','trial'].includes(beat)||beat==='shuttle'&&values.route===0;
    patch(values,{...extra,explored:true,attempts:(props.state.attempts||0)+1,mistakes:(props.state.mistakes||0)+(!ok&&!exploration?1:0)});
    props.onAttempt(JSON.stringify(values),ok||exploration,'Қозғалысқа қауіпсіз жол беру');setMessage(text);setRunning(false);
  };
  const finishRun=()=>{
    const c=controls.current,props=current.current,old=props.state.values||{},base={...c,tested:1},previous=props.state.inspected||[];
    if(beat==='aftershock'){const r=collide(600,2,200,0,1);result({...base,afterA:r.a,afterB:r.b},'Жұп баяулады. Бос модуль қозғала бастады. Соққыға дейін және кейін журналдарды аш.');}
    if(beat==='mass'){const speed=Math.max(0,6-150/c.mass);result({...base,speed:6,lightSeen:c.mass===50?1:old.lightSeen||0,heavySeen:c.mass===400?1:old.heavySeen||0},`${c.mass} кг: тежегеннен кейін ${num(speed)} м/с. Жерге 150 Н·с импульс өтті. Екінші массаны да сына.`);}
    if(beat==='transfer'){const r=collide(200,8,c.targetMass,0,1);result({...base,afterA:r.a,afterB:r.b},c.timing!==2?'Модуль түйіске уақытында келмеді. Жүк қорғаныс торына өтті; қауіпсіз модель қайта іске қосылады.':c.targetMass===200?'Бірінші тоқтады. Бос модуль 8 м/с жылдамдықпен қоймаға кетеді.':'Бірінші модуль де қозғалады. Қабылдағыш массасын ретте.');}
    if(beat==='billiards')result({...base,chainSeen:1},c.route===1&&c.timing===2?'Соңғы капсула бос қоймаға бұрылды. Жерге өткен импульсті сенсормен тексер.':'C капсуласы қауіпті жолға өтті. Бағыттағышты соңғы соққыға дейін, 2 с сәтінде қос.');
    if(beat==='stick'){const r=collide(200,6,c.targetMass,0,0);result({...base,afterA:r.a,lightSeen:c.targetMass===100?1:old.lightSeen||0,heavySeen:c.targetMass===400?1:old.heavySeen||0},`Бірге: ${num(r.a)} м/с. Ортаға ${num(r.heat/1000)} кДж өтті. Екі массаны салыстыр, жылуды зертте.`);}
    if(beat==='rebound'){const r=collide(200,6,400,0,c.elastic);result({...base,afterA:r.a,afterB:r.b,coupledSeen:c.elastic===0?1:old.coupledSeen||0,elasticSeen:c.elastic===1?1:old.elasticSeen||0},c.elastic===1?'Бірінші модуль кері кетті, екіншісі алға. Серпімді модельде қозғалыс энергиясы да сақталды.':'Модульдер бірікті. Енді магниттік буферді сына.');}
    if(beat==='shuttle'){const r=deflect(400,8,c.route);result({...base,brakeSeen:c.route===0?1:old.brakeSeen||0,earthX:r.earth.x,earthY:r.earth.y},c.route===0?'3 с кейін жүк әлі 5 м/с келеді. Тежеу жеткіліксіз. Симуляция қалпына келді — бос жолға бағытта.':c.timing>=1&&c.timing<=2?'Шаттл аман. Жүк бос жолда. Тірек қарсы импульс алды.':'Бағыттағыш кешікті. Оны 1–2 с аралығында қос.');}
    if(beat==='impulse'){const b=brake(200,6,c.time);result({...base,peak:b.peak,shortSeen:c.time<=1?1:old.shortSeen||0},`${num(c.time)} с: ${num(b.peak)} Н. Қозғалыс өзгерісі бірдей — 1200 Н·с. ${b.peak>400?'Күш шегінен асып кетті.':'Қауіпсіз күш.'}`);}
    if(beat==='cushion'){const b=brake(400,8,c.time,true);result({...base,peak:b.peak,distance:b.distance},b.peak<=900&&b.distance<=c.sections*4?'Модуль жұмсақ тоқтады. Жылу сенсоры қозғалыс энергиясының қайда кеткенін көрсетеді.':'Қорғаныс қосылды: ең жоғары күш немесе тежеу жолы шектен асты. Уақыт пен секцияларды бірге ретте.');}
    if(beat==='intercept'){const r=intercept(c.acceleration,c.timing,c.targetMass);result({...base,distance:r.distance,afterA:r.impact.a,afterB:r.impact.b},r.safe?'Қабылдағыш дәл келді. Құлып GHOST жүгімен бірге қозғалысты бос жолға әкетті.':'Қабылдағыштың орны, жылдамдығы, массасы немесе жетек күші сәйкес емес. Түйіске дәл кел, жүктің өзін қауіпсіз қабылда.');}
    if(beat==='trial')result(base,Math.abs(c.mass*c.speed-600)<.001?'Екі модульдің жылдамдықтары әртүрлі. Қозғалыс іздерінің салмағы бірдей. Енді өз журналыңдағы байланыстарды аш.':'Жылдамдық жалғыз өзі жеткіліксіз. Массаны бірге ретте. Іздерді салыстыр.');
    if(!sounded.current){momentumImpact(beat==='cushion'?3200:beat==='mass'?c.mass*6:1200);sounded.current=true;}
    if(['billiards','shuttle'].includes(beat)&&!previous.includes('earth'))setMessage(m=>m+' Тірек сенсоры қолжетімді.');
  };
  const finishRef=useRef(finishRun);finishRef.current=finishRun;
  const tick=useRef((dt:number)=>{});tick.current=dt=>{clock.current+=dt;setTime(clock.current);if(!sounded.current&&clock.current>=(['impulse','cushion'].includes(beat)?c.time/2:beat==='intercept'?4:2)){const mass=beat==='aftershock'?600:beat==='mass'?c.mass:beat==='shuttle'||beat==='cushion'?400:200,speed=beat==='aftershock'?2:beat==='transfer'||beat==='shuttle'||beat==='cushion'?8:6;momentumImpact(mass*speed,-.7,.7,beat==='stick'||beat==='cushion'?mass*speed*speed/4:0);sounded.current=true;}if(clock.current>=duration){clock.current=duration;setTime(duration);finishRef.current();}};
  useEffect(()=>{if(!running||paused||reduced)return;let frame=0,last=0;const loop=(now:number)=>{if(last)tick.current(Math.min(.08,(now-last)/1000));last=now;frame=requestAnimationFrame(loop);};frame=requestAnimationFrame(loop);return()=>cancelAnimationFrame(frame);},[running,paused,reduced]);
  useEffect(()=>{const visibility=()=>setHidden(document.hidden),media=matchMedia('(prefers-reduced-motion: reduce)'),motion=()=>setReduced(media.matches);document.addEventListener('visibilitychange',visibility);media.addEventListener('change',motion);return()=>{document.removeEventListener('visibilitychange',visibility);media.removeEventListener('change',motion);stopMomentumAudio();};},[]);
  useEffect(()=>{momentumAudio(beat,p.muted,paused,running&&time>=1.8&&time<=3.3);},[beat,p.muted,paused,running,time>=1.8&&time<=3.3,volumes]);
  const run=()=>{if(paused)return;gesture();sounded.current=false;clock.current=0;setTime(0);setMessage('');patch({...c,tested:0});setRunning(true);};
  const inspect=(id:string)=>{
    if(paused||v.tested!==1)return;gesture();patch({}, {inspected:[...new Set([...seen,id])]});
    const record=archive.find(r=>r.id===id),mass=v.mass||c.mass,speed=v.speed||c.speed;
    if(record){
      const topic=record.chapterId==='ch_06_energy'?`Энергияны жаңа жағдайда тексер: көк модульде 3,6 кДж, сарыда ${num(mass*speed*speed/2000)} кДж. Бірдей импульс бірдей энергия дегенді білдірмейді.`
        :['ch_01_motion','ch_02_velocity','ch_03_acceleration'].includes(record.chapterId)?`Қозғалысты жаңа жағдайда тексер: 3 с ішінде көк модуль 36 м, сары модуль ${num(speed*3)} м өтеді. Бірдей импульс бірдей жылдамдық немесе жол дегенді білдірмейді.`
        :`Күшті жаңа жағдайда тексер: екі модульді 2 с ішінде тоқтатуға тиісінше 300 Н және ${num(mass*speed/2)} Н орташа күш қажет. Масса мен жылдамдықты бірге қарастыр.`;
      setMessage(topic+' Бұл — журналдағы қайта қаралған заңға арналған жаңа тәжірибе.');return;
    }
    setMessage(id==='earth'?'Тірек пен Жер қарсы импульс алды. Жүк жеке өзі тұйық жүйе емес.':id==='heat'?'Қозғалыс энергиясы жылуға, деформацияға және дыбысқа айналды. Импульс пен энергия — екі бөлек есеп.':'Журнал ашылды. Өзара әсерге дейінгі және кейінгі қозғалысты салыстыр.');
  };
  const routeStorm=(id:string)=>{
    if(paused||solved)return;gesture();const props=current.current,order=props.state.order||[],next=[...order,id];if(order.includes(id))return;
    const o=stormThreats().find(o=>o.id===id)!,when=order.length*1.5,missed=stormThreats().some(o=>!next.includes(o.id)&&o.arrival<when+1.5)||when>o.arrival;
    setTime(when);clock.current=when;momentumImpact(o.momentum,o.speed>0?-.7:.7,0);
    if(missed){result({tested:1,redirected:0},'Жылдам модуль түйіске ертерек жетті. Қалған жолды ескер. Қауіпсіз симуляция қайта басталды.',{order:[]});return;}
    const complete=next.length===3;patch({tested:complete?1:0,redirected:next.length},{order:next,explored:true});setMessage(complete?'Үш бағыт қауіпсіз. Қала сақинасы тұрақталды.':'Бағыттағыш қосылды. Келесі арна 1,5 с кейін дайын болады.');
  };
  const slider=(key:keyof MomentumControls,label:string,min:number,max:number,step:number,unit:string)=><label className="mp-control"><span>{label}<strong>{num(c[key])} {unit}</strong></span><input type="range" aria-label={label} min={min} max={max} step={step} value={c[key]} disabled={paused||running} onChange={e=>change(key,Number(e.target.value))}/></label>;
  const button=(label:string,action:()=>void,disabled=false)=><button className="mp-button" disabled={paused||disabled} onClick={action}>{label}</button>;
  const switches=(key:keyof MomentumControls,items:[number,string][])=> <div className="mp-switches">{items.map(([value,label])=><button key={value} className="mp-button" aria-pressed={c[key]===value} disabled={paused||running} onClick={()=>change(key,value)}>{label}</button>)}</div>;
  const journalNames:Record<string,string>={ch_00_prologue:'ZERO EVENT',ch_01_motion:'LOST DRONE',ch_02_velocity:'RUNAWAY TRAIN',ch_03_acceleration:'THE CHASE',ch_04_newton:'FORCE COLLISION',ch_05_forces:'FALLING BRIDGE',ch_06_energy:'HEART OF NEXUS',ch_07_momentum:'СОҢҒЫ СОҚТЫҒЫС'};
  return <main className="mp-player" data-momentum-beat={beat} data-running={running} data-paused={paused} data-solved={solved}>
    <header className="mp-header"><div><span className="mp-kicker">PROJECT ZERO / CH07</span><strong>СОҢҒЫ СОҚТЫҒЫС</strong></div><div className="mp-actions"><span>{String(p.index+1).padStart(2,'0')} / 12</span><button className="mp-button" onClick={p.onPause}>{p.paused?'Жалғастыру':'Кідірту'}</button><button className="mp-button" onClick={()=>{gesture();p.onAudio();}}>{p.muted?'Дыбысты қосу':'Дыбысты өшіру'}</button><button className="mp-button" onClick={()=>setAudioPanel(!audioPanel)}>Дыбыс деңгейі</button><button className="mp-button" onClick={p.onExit}>Карта</button></div></header>
    <div className="mp-layout"><section className="mp-cinema"><div className="mp-title"><span className="mp-kicker">MOMENTUM ECHO / {String(p.index+1).padStart(2,'0')}</span><h1>{dialogue.title}</h1><span>Қозғалыс жоғалмайды. Ол із қалдырады.</span></div>
      <MomentumWorld beat={beat} controls={c} time={time} paused={paused} reduced={reduced} selected={p.state.order||[]} onRoute={routeStorm}/>
      <div className="mp-dialogue"><div className="mp-face" role="img" aria-label={dialogue.speaker.toUpperCase()+' · '+(dialogue.emotion==='urgent'?'алаңдаулы':'зейінді')}>{dialogue.speaker==='ghost'?<svg viewBox="0 0 80 100" aria-hidden="true"><path d="M10 92V36L26 10H54L70 36V92L53 80L40 94L27 80Z" fill="#211a35" stroke="#d0b6f8"/><path d="M23 40H35M45 40H57M29 65L40 70L51 65" stroke="#ece3ff" strokeWidth="3"/></svg>:<div aria-hidden="true"><BridgePortrait id={dialogue.speaker} emotion={solved?'calm':dialogue.emotion}/></div>}</div><div><span className="mp-kicker">{dialogue.speaker.toUpperCase()}</span><p className="mp-line">{dialogue.line}</p></div><button className="mp-button mp-voice" aria-label="Репликаны тыңдау" disabled={paused} onClick={()=>{gesture();momentumVoice(beat);}}>◖♪</button></div>
      <div className="mp-telemetry"><span role="timer">{num(time)} с</span><span>{paused?'МЕХАНИЗМДЕР ТОҚТАДЫ':solved?'ҚАУІПСІЗ ЖОЛ ТАБЫЛДЫ':'БАҒЫТТЫ БАҚЫЛА'}</span><span>→ оң · ← теріс</span></div>
    </section><aside className="mp-console"><span className="mp-kicker">{solved?'ІЗДІ ТҮСІНДІҢ':'ҚОЗҒАЛЫСҚА ЖОЛ БЕР'}</span><h2>{dialogue.title}</h2><p>{dialogue.task}</p>
      {audioPanel&&<div>{(['ambient','sfx'] as const).map(kind=><label className="mp-control" key={kind}>{kind==='ambient'?'Музыка':'Әсер мен дауыс'}<input type="range" aria-label={kind==='ambient'?'Музыка деңгейі':'Әсер мен дауыс деңгейі'} min="0" max="1" step=".05" value={volumes[kind]} onChange={e=>{gesture();const n=Number(e.target.value);setStoryVolume(kind,n);setVolumes({...volumes,[kind]:n});}}/></label>)}{momentumAudioBlocked()&&<p>Дыбысты қайта қосып көр.</p>}</div>}
      {beat==='mass'&&switches('mass',[[50,'50 кг дрон'],[400,'400 кг жүк']])}
      {['transfer','stick'].includes(beat)&&slider('targetMass','Қабылдағыш массасы',beat==='stick'?100:100,600,100,'кг')}
      {['transfer','billiards','shuttle','intercept'].includes(beat)&&slider('timing',beat==='intercept'?'Жетекті қосу сәті':'Бағыттағышты қосу сәті',0,3,.5,'с')}
      {['billiards','shuttle'].includes(beat)&&switches('route',[[0,beat==='shuttle'?'Тежегішті сынау':'Тура жол'],[1,'Бос жолға бұру']])}
      {beat==='rebound'&&switches('elastic',[[0,'Біріктіру құлпы'],[1,'Магниттік буфер']])}
      {['impulse','cushion'].includes(beat)&&slider('time','Тежеу уақыты',beat==='cushion'?2:.5,beat==='cushion'?12:4,.5,'с')}
      {beat==='cushion'&&slider('sections','Амортизатор секциялары',2,10,1,'× 4 м')}
      {beat==='intercept'&&<>{slider('targetMass','Қабылдағыш массасы',200,600,200,'кг')}{slider('acceleration','Жетек үдеуі',.5,3,.5,'м/с²')}</>}
      {beat==='trial'&&<>{slider('mass','Модуль массасы',100,400,50,'кг')}{slider('speed','Модуль жылдамдығы',1,8,.5,'м/с')}</>}
      {beat!=='storm'&&button(running?'Қозғалыс жүріп жатыр…':'Қозғалысты іске қосу',run,running)}
      {running&&reduced&&button('Симуляцияны аяқтау',()=>{clock.current=duration;setTime(duration);finishRun();})}
      {v.tested===1&&beat==='aftershock'&&<div className="mp-switches">{button((seen.includes('before')?'✓ ':'')+'Соққыға дейінгі журнал',()=>inspect('before'))}{button((seen.includes('after')?'✓ ':'')+'Соққыдан кейінгі журнал',()=>inspect('after'))}</div>}
      {v.tested===1&&['billiards','shuttle'].includes(beat)&&button((seen.includes('earth')?'✓ ':'')+'Тірек сенсоры',()=>inspect('earth'))}
      {v.tested===1&&['stick','cushion'].includes(beat)&&button((seen.includes('heat')?'✓ ':'')+'Жылу сенсоры',()=>inspect('heat'))}
      {v.tested===1&&beat==='trial'&&<div className="mp-archive"><h3>Сенің нақты журналың</h3>{archive.length?archive.map((r,i)=><button className="mp-button" key={r.id} disabled={paused} onClick={()=>inspect(r.id)} aria-label={'Журнал '+(i+1)}>{seen.includes(r.id)?'✓ ':''}{journalNames[r.chapterId]}<small>{SEASON_1_MECHANICS.chapters.find(ch=>ch.id===r.chapterId)?.scenes.find(s=>s.id===r.sceneId)?.title||'Қайта қаралған шешім'} · {r.mistakes} қайта қаралған әрекет</small></button>):button((seen.includes('clean-record')?'✓ ':'')+'Журналды ашу',()=>inspect('clean-record'))}<p>{archive.length?'Бұл жазбалар сақталған әрекеттерден алынған. Қайталау — жеңіліс емес.':'Сақталған журналда қателер тіркелмеген. GHOST жаңа болжамыңды тексеріп жатыр.'}</p></div>}
      {v.tested===1&&<div className="mp-discovery"><span className="mp-kicker">ӘРЕКЕТТЕН КЕЙІН АШЫЛДЫ</span><p>{dialogue.discovery}</p>{['aftershock','transfer','stick','rebound'].includes(beat)&&<p>A: {num(v.afterA||0)} м/с · B: {num(v.afterB||0)} м/с</p>}{['impulse','cushion'].includes(beat)&&<p>Ең жоғары күш: {num(brake(beat==='cushion'?400:200,beat==='cushion'?8:6,c.time,beat==='cushion').peak)} Н · Жол: {num(brake(beat==='cushion'?400:200,beat==='cushion'?8:6,c.time,beat==='cushion').distance)} м</p>}{beat==='intercept'&&<p>Қабылдағыш: {num(intercept(c.acceleration,c.timing,c.targetMass).distance)} м · {num(intercept(c.acceleration,c.timing,c.targetMass).speed)} м/с · {num(c.targetMass*c.acceleration)} Н · {num(intercept(c.acceleration,c.timing,c.targetMass).energy/1000)} кДж</p>}</div>}
      {message&&<p className="mp-feedback" role="status">{message}</p>}{paused&&<p className="mp-feedback">Кідіріс. Қозғалыс пен дыбыс тоқтады.</p>}
      {p.saveError&&<div className="mp-error" role="alert"><p>{p.saveError}</p>{button('Сақтауды қайталау',p.onRetrySave,p.finishing)}</div>}
      {solved&&beat!=='trial'&&button('Оқиғаны жалғастыру →',p.onContinue,running)}
      {solved&&beat==='trial'&&(p.completion?<div className="mp-ending"><strong>✓ CH07 сақталды · 100 XP</strong><h3>CH08 — GHOST TRIAL</h3><p>Сынақ ашылды. Жалғасы дайындалуда.</p>{button('NEXUS картасына оралу',p.onExit)}</div>:button(p.finishing?'Сақталуда…':'CH07 аяқтау · 100 XP',p.onFinish,p.finishing))}
    </aside></div>
  </main>;
}
