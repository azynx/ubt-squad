import React, { useEffect, useRef, useState } from 'react';
import type { StoryScene, StorySceneState } from '../../types/story';
import { allocation, doorWork, energySolved, fallEnergy, heartFlow, impactEnergy, transformEnergy, ENERGY_CHAIN } from '../../utils/energyCore';
import { ENERGY_DIALOGUE } from '../../data/story/physicsProjectZero/chapters/heartOfNexus';
import { energyAudioBlocked, energyCue, energySound, energyVoice, stopEnergyAudio, unlockEnergyAudio } from '../../utils/energyAudio';
import { getStoryVolumes, setStoryVolume } from '../../utils/storyAudio';
import { BridgePortrait } from './BridgePortrait';
import { EnergyEcosystem, ENERGY_PORTS } from './EnergyEcosystem';
import './energyCore.css';
interface Props {
  scene:StoryScene;state:StorySceneState;index:number;paused:boolean;muted:boolean;completion:{xp:number}|null;finishing:boolean;saveError:string;
  onPatch:(patch:StorySceneState)=>void;onGesture:()=>void;onContinue:()=>void;onFinish:()=>void;onRetrySave:()=>void;
  onPause:()=>void;onAudio:()=>void;onExit:()=>void;onNext?:()=>void;onAttempt:(answer:string,correct:boolean,expected:string)=>void;
}
const defaults={height:4,mass:200,mode:0,force:200,distance:2,ratio:1,time:6,route:0,hospital:20,transport:10,lights:10,cooling:20,core:20,flow:.8};
const number=(n:number)=>n.toLocaleString('kk-KZ',{maximumFractionDigits:1});
export function EnergyCore(p:Props) {
  const beat=p.scene.energyCore!,line=ENERGY_DIALOGUE[beat];
  const [controls,setControls]=useState({...defaults,...p.state.values});
  const [running,setRunning]=useState(false),[elapsed,setElapsed]=useState(0),[held,setHeld]=useState(0),[message,setMessage]=useState('');
  const [hidden,setHidden]=useState(document.hidden),[reduced,setReduced]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [selected,setSelected]=useState<string|null>(null),[volumes,setVolumes]=useState(getStoryVolumes),[showAudio,setShowAudio]=useState(false);
  const current=useRef(p);current.current=p;const controlRef=useRef(controls);controlRef.current=controls;
  const timer=useRef({elapsed:0,held:0}),paused=p.paused||hidden,solved=energySolved(beat,p.state),v=p.state.values||{};
  const order=p.state.order||[],tested=v.tested===1||!!p.state.explored;
  const efficiency=beat==='catch'?(controls.mode===1?.8:0):beat==='ghost'?(controls.route===1?.85:.15):beat==='impact'?.33:.85;
  const active=running||solved;
  const fallingSound=running&&['fall','drop'].includes(beat)?Math.min(1,fallEnergy(beat==='fall'?200:controls.mass,controls.height,elapsed/1.8).speed/15):0;
  const soundFlow=['fall','drop'].includes(beat)?fallingSound:beat==='heart'&&!running&&!solved?order.length/5:active?controls.flow:0;
  const heard=useRef(false);
  const gesture=()=>{p.onGesture();unlockEnergyAudio();energySound(beat,p.muted,paused,efficiency,soundFlow,beat==='heart'&&solved);if(!heard.current&&!p.muted&&(beat!=='heart'||solved)){heard.current=true;energyVoice(line.voice);}};
  const patch=(values:Record<string,number>,extra:StorySceneState={})=>{
    const props=current.current,next={...props.state,...extra,values:{...props.state.values,...values}};
    props.onPatch({...next,resolved:energySolved(beat,next)});
  };
  const change=(key:string,value:number)=>{
    if(paused||running)return;gesture();const next={...controlRef.current,[key]:value};controlRef.current=next;setControls(next);timer.current={elapsed:0,held:0};setElapsed(0);setHeld(0);setMessage('');patch({...next,tested:0,held:0});
  };
  const result=(values:Record<string,number>,text:string,extra:StorySceneState={})=>{
    const props=current.current,next={...props.state,...extra,values:{...props.state.values,...values}},ok=energySolved(beat,next),validAction=ok||['fall','catch','ghost','impact'].includes(beat);
    patch(values,{...extra,explored:true,attempts:(props.state.attempts||0)+1,mistakes:(props.state.mistakes||0)+(validAction?0:1)});
    props.onAttempt(JSON.stringify(values),validAction,'Энергия тізбегі мен балансын қалпына келтіру');setMessage(text);setRunning(false);
    if(ok)energyCue('boost');else if(['blackout','work','debt','drop','heart'].includes(beat))energyCue('warning');
  };
  const duration=()=>beat==='fall'||beat==='drop'?fallEnergy(controlRef.current.mass,controlRef.current.height).duration*1.8:beat==='power'?Math.max(6,controlRef.current.time):beat==='heart'?12:3;
  const finishRun=()=>{
    const c=controlRef.current,t=timer.current,base={...c,tested:1};
    if(beat==='blackout'){const safe=allocation(60,[c.hospital,c.transport,c.lights],[30,15,5]).safe;result(base,safe?'Қала тыныс алды. Аурухана, көлік пен жарық қорек алды.':'Қорғаныс ағынды тоқтатты. Қор мен әр жүйенің ең аз қажеттілігін тексер.');}
    if(beat==='fall'){
      const speed=fallEnergy(200,c.height).speed,low=Math.min(v.lowHeight??c.height,c.height),high=Math.max(v.highHeight??c.height,c.height);
      result({...base,mass:200,lowHeight:low,highHeight:high,lowSpeed:fallEnergy(200,low).speed,highSpeed:fallEnergy(200,high).speed},`Жүк ${number(speed)} м/с жылдамдыққа жетті. Енді кемінде 2 м басқа биіктіктен түсір.`);
    }
    if(beat==='catch')result({...base,brakeSeen:c.mode===0?1:(v.brakeSeen||0),regenSeen:c.mode===1?1:(v.regenSeen||0)},c.mode===0?'Тежегіш қызды. Қозғалыс энергиясы ортаға жылу мен дыбыс ретінде өтті.':'Генератор айналды. 16 кДж электрге, 3,6 кДж жылуға, 0,4 кДж дыбысқа айналды.');
    if(beat==='work'){const w=doorWork(c.force,c.distance,c.ratio);result(base,w.open&&w.efficient?'Қақпа ашылды. Аз күшпен тартсаң, арқанды ұзақ жолға тартасың.':!w.open?'Қақпа толық ашылмады. Күшті немесе арқан жолын өзгерт.':'Қақпа ашылды, бірақ жетек артық энергияны жылуға айналдырды.');}
    if(beat==='power')result({...base,kaiFinished:1,ariaFinished:1},c.time<=4?'Екі жұмыс бірдей. Сенің жетегің аз уақытта орындады: қуаты жоғары.':'Жетек кешікті. Жұмысты өзгертпей, уақытты қысқарт.');
    if(beat==='ghost')result({...base,trapSeen:c.route===0?1:(v.trapSeen||0)},c.route===0?'GHOST · Іздеп жүрген энергияң осында. Қабырғаларда. ARIA · 50,4 кДж жылуға кетті!':'Айналма арна: 51 кДж пайдалы энергия. Жылу бәрібір бар — 8,4 кДж.');
    if(beat==='debt'){const a=allocation(90,[c.cooling,c.transport,c.core],[26,25,30]);result(base,a.safe?'Желдеткіш тұзақтан қалған жылуды әкетеді. Аккумулятордан кеткен энергия да балансқа кіреді.':'Бір жүйе қорексіз қалды немесе 90 кДж қордан асып кеттің.');}
    if(beat==='drop')result(base,Math.abs(fallEnergy(c.mass,c.height).total*.9-10.8)<.05?'10,8 кДж дәл жеткізілді. Қақпа қауіпсіз ашылды.':'Ағын сәйкес келмеді. Артық энергия қорғаныс тежегішінде жылуға айналады; аз ағын қақпаны аша алмайды.');
    if(beat==='heart'){const safe=heartFlow(c.flow,t.elapsed).safe&&t.held>=4;result({...base,elapsed:t.elapsed,held:t.held},safe?'KAI · Жарық! ARIA · Бес жүйе бір аккордқа қосылды. Қала қайта тыныс алды.':'Ағын тұрақсыз. Қорды тауыспай, 4,5–6 кВт ағынды ұстап тұр.');}
    if(beat==='impact')result({...base,collision:1},'Екі модуль бірікті. 200 кг × 6 м/с. Кейін: 600 кг × 2 м/с. Журналдарды салыстыр.');
  };
  const finishRef=useRef(finishRun);finishRef.current=finishRun;
  const tick=useRef((dt:number)=>{});tick.current=dt=>{
    const t=timer.current;t.elapsed+=dt;
    if(beat==='heart')t.held=heartFlow(controlRef.current.flow,t.elapsed).safe?t.held+dt:0;
    setElapsed(t.elapsed);setHeld(t.held);
    if((beat==='heart'&&t.held>=4)||t.elapsed>=duration())finishRef.current();
  };
  useEffect(()=>{if(!running||paused||reduced)return;let frame=0,last=0;const loop=(now:number)=>{if(last)tick.current(Math.min(.1,(now-last)/1000));last=now;frame=requestAnimationFrame(loop);};frame=requestAnimationFrame(loop);return()=>cancelAnimationFrame(frame);},[running,paused,reduced]);
  useEffect(()=>{
    const visibility=()=>setHidden(document.hidden),media=matchMedia('(prefers-reduced-motion: reduce)'),motion=()=>setReduced(media.matches);
    document.addEventListener('visibilitychange',visibility);media.addEventListener('change',motion);
    return()=>{document.removeEventListener('visibilitychange',visibility);media.removeEventListener('change',motion);stopEnergyAudio();};
  },[]);
  useEffect(()=>{energySound(beat,p.muted,paused,efficiency,soundFlow,beat==='heart'&&solved);},[beat,p.muted,paused,efficiency,active,controls.flow,solved,volumes,soundFlow]);
  useEffect(()=>{if(!p.muted&&!paused&&(beat!=='heart'||solved)&&energyVoice(line.voice))heard.current=true;},[line.voice,p.muted,beat==='heart'&&solved]);
  const run=()=>{if(paused)return;gesture();timer.current={elapsed:0,held:0};setElapsed(0);setHeld(0);setMessage('');patch({...controls,tested:0,held:0});setRunning(true);energyCue(beat==='ghost'?'glitch':'metal');};
  const connect=(a:string,b:string)=>{
    if(paused||running)return;gesture();setSelected(null);
    const i=ENERGY_CHAIN.indexOf(a as typeof ENERGY_CHAIN[number]),edge=a+'>'+b;
    if(i<0||ENERGY_CHAIN[i+1]!==b){energyCue('glitch');setMessage('Қорексіз арна жұмыс істемейді. Қозғалыс генераторды айналдыруы керек.');return;}
    if(!order.includes(edge))patch({tested:0},{order:[...order,edge]});setMessage('Арна қосылды. Келесі жүйеге қорек жеткіз.');
  };
  const onPort=(id:string)=>{if(selected===id){setSelected(null);return;}if(selected)connect(selected,id);else setSelected(id);};
  const slide=(key:keyof typeof defaults,label:string,min:number,max:number,step:number,unit:string)=><label className="ec-control" key={key}><span>{label}<strong>{number(controls[key])} {unit}</strong></span><input aria-label={label} type="range" min={min} max={max} step={step} value={controls[key]} disabled={paused||running} onChange={e=>change(key,Number(e.target.value))}/></label>;
  const button=(label:string,action:()=>void,disabled=false)=><button className="ec-button" disabled={paused||disabled} onClick={action}>{label}</button>;
  const choices=(key:keyof typeof defaults,items:[number,string][])=> <div className="ec-switch">{items.map(([value,label])=><button key={value} className="ec-button" aria-pressed={controls[key]===value} disabled={paused||running} onClick={()=>change(key,value)}>{label}</button>)}</div>;
  let ledger: [string,number,string][]=[];
  const progress=Math.min(1,elapsed/duration());
  if(['fall','drop'].includes(beat)){
    const f=fallEnergy(beat==='fall'?200:controls.mass,controls.height,elapsed/1.8);
    ledger=[['Биіктікте',f.potential,'potential'],['Қозғалыста',f.kinetic,'useful']];
    if(beat==='drop'&&progress>=1){const e=transformEnergy(f.total,.9,.01);ledger=[['Электр',e.useful,'useful'],['Жылу',e.heat,'heat'],['Дыбыс',e.sound,'sound']];}
  } else if(['catch','ghost','waste','heart'].includes(beat)){
    const e=beat==='heart'?heartFlow(controls.flow,elapsed):transformEnergy(beat==='catch'?20:beat==='ghost'?60:100,beat==='waste'?.82:efficiency,beat==='waste'?.03:beat==='ghost'?.01:.02);
    ledger=[['Пайдалы',e.useful,'useful'],['Ортадағы жылу',e.heat,'heat'],['Дыбыс',e.sound,'sound']];if('reserve' in e)ledger.push(['Қор',e.reserve as number,'potential']);
  } else if(beat==='work'){const w=doorWork(controls.force,controls.distance,controls.ratio);ledger=[['Қақпаға',w.useful,'useful'],['Жылу',w.heat,'heat']];}
  else if(beat==='blackout'||beat==='debt'){
    const debt=beat==='debt',a=allocation(debt?90:60,debt?[controls.cooling,controls.transport,controls.core]:[controls.hospital,controls.transport,controls.lights],debt?[26,25,30]:[30,15,5]);
    ledger=[['Бөлінген',a.used,'useful'],['Қалған',Math.max(0,a.reserve),'potential']];
  }else if(beat==='impact'){const e=impactEnergy();ledger=progress>=.5?[['Қозғалыс',e.kinetic,'useful'],['Жылу',e.heat,'heat'],['Дыбыс',e.sound,'sound']]:[['Қозғалыс',e.initial,'useful']];}
  const lift=beat==='fall'||beat==='drop'?Math.min(1,fallEnergy(beat==='fall'?200:controls.mass,controls.height,elapsed/1.8).distance/controls.height):beat==='power'?elapsed/controls.time:0;
  const worldProgress=beat==='work'?doorWork(controls.force,controls.distance,controls.ratio).distance/2*progress:beat==='power'?elapsed:progress;
  return <main className="ec-player" data-energy-beat={beat} data-running={running} data-solved={solved} data-paused={paused}>
    <header className="ec-header"><div><span className="ec-eyebrow">PROJECT ZERO / CH06</span><strong>NEXUS жүрегі</strong></div><div className="ec-header-actions"><span>{String(p.index+1).padStart(2,'0')} / 12</span><button className="ec-button" onClick={p.onPause}>{p.paused?'Жалғастыру':'Кідірту'}</button><button className="ec-button" onClick={()=>{gesture();p.onAudio();}}>{p.muted?'Дыбысты қосу':'Дыбысты өшіру'}</button><button className="ec-button" onClick={()=>setShowAudio(!showAudio)}>Дыбыс деңгейі</button><button className="ec-button" onClick={p.onExit}>Карта</button></div></header>
    <div className="ec-layout"><section className="ec-stage"><EnergyEcosystem beat={beat} efficiency={efficiency} active={active} observed={tested} paused={paused} reduced={reduced} progress={worldProgress} lift={lift} height={controls.height} mass={controls.mass} order={order} selected={selected} onPort={onPort} onConnect={connect}/>
      <div className="ec-scene-title"><span>0{Math.floor(p.index/2)+1} / ЭНЕРГИЯНЫҢ ІЗІ</span><h1>{line.title}</h1></div>
      <div className="ec-dialogue"><div className="ec-face" role="img" aria-label={line.speaker.toUpperCase()+' · '+(['urgent','worried'].includes(line.emotion)?'алаңдаулы':'зейінді')}>{line.speaker==='ghost'?<svg viewBox="0 0 80 100" aria-hidden="true"><path d="M10 92V38L26 10H54L70 38V92L52 80L40 94L28 80Z" fill="#312431" stroke="#edacda"/><path d="M23 40H35M45 40H57M30 64L40 68L50 64" stroke="#ffcded" strokeWidth="3"/></svg>:<div aria-hidden="true"><BridgePortrait id={line.speaker} emotion={solved?'calm':line.emotion}/></div>}</div><div><span className="ec-eyebrow">{line.speaker.toUpperCase()}</span><p className="ec-spoken">{beat==='heart'&&!solved?'Бұл жүрек қаланы қайта жарыққа бөлей ала ма?':line.line}</p><p>{beat==='heart'&&!solved?'ARIA · Энергияға дұрыс жол бер. Порттарды жалға: көтерілген жүк → қозғалыс → генератор → электр → қала. 4,5–6 кВт ағынды 4 секунд тұрақтандыр.':line.reply}</p></div><button className="ec-voice" aria-label="Репликаны тыңдау" disabled={paused} onClick={()=>{gesture();energyVoice(line.voice);}}>◖♪</button></div>
      <div className="ec-ledger" aria-label="Энергия балансы">{ledger.map(([label,value,color])=><div key={label} className={'ec-value '+color}><span>{label}</span><strong>{number(value)} <small>кДж</small></strong></div>)}{beat==='power'&&<><div className="ec-value"><span>KAI</span><strong>1,2 кДж / 6 с</strong></div><div className="ec-value useful"><span>ARIA</span><strong>1,2 кДж / {controls.time} с</strong></div></>}</div>
    </section><aside className="ec-console"><span className="ec-eyebrow">{solved?'АҒЫН ҚАЛПЫНА КЕЛДІ':'МЕХАНИЗМДІ БАСҚАР'}</span>
      {paused&&<div className="ec-notice">Кідіріс. Механизмдер мен дыбыс тоқтады.</div>}
      {showAudio&&<div>{(['ambient','sfx'] as const).map(kind=><label className="ec-control" key={kind}>{kind==='ambient'?'Музыка':'Әсер мен дауыс'}<input aria-label={kind==='ambient'?'Музыка деңгейі':'Әсер мен дауыс деңгейі'} type="range" min="0" max="1" step=".05" value={volumes[kind]} onChange={e=>{gesture();const n=Number(e.target.value);setStoryVolume(kind,n);setVolumes({...volumes,[kind]:n});}}/></label>)}{energyAudioBlocked()&&<p>Дыбысты қайта қосып көр.</p>}</div>}
      {beat==='pulse'&&<><h2>Қорексіз жүрек</h2><p>Тынысқа ұқсайды. Бірақ энергия қайдан келеді?</p>{button('Генераторды іске қосу',()=>{gesture();patch({emptyGenerator:1});energyCue('warning');setMessage('KAI · Онда энергия жасайық! ARIA · Энергияны жасай алмайсың. Алдымен оның көзін табу керек.');})}{button('Көтерілген жүкті зерттеу',()=>{gesture();patch({sourceFound:1});setMessage('Қоймадағы жүк бұрын көтерілген. Оның биіктігі — сақталған энергия.');},v.emptyGenerator!==1)}</>}
      {beat==='blackout'&&<><h2>60 кДж. Үш жүйе.</h2>{slide('hospital','Аурухана',0,60,1,'кДж')}{slide('transport','Көлік',0,60,1,'кДж')}{slide('lights','Жарық',0,60,1,'кДж')}</>}
      {beat==='fall'&&<><h2>Биіктікті сез</h2><p>Жүк — 200 кг. Екі түсіруді салыстыр.</p>{slide('height','Биіктік',2,12,1,'м')}<p>Қозғалыс 1,8 есе баяулатылған. g ≈ 10 м/с².</p>{v.lowHeight&&<p>Төменгі: {v.lowHeight} м → {number(v.lowSpeed)} м/с<br/>Жоғарғы: {v.highHeight} м → {number(v.highSpeed)} м/с</p>}</>}
      {beat==='catch'&&<><h2>20 кДж қозғалыс</h2>{choices('mode',[[0,'Кәдімгі тежегіш'],[1,'Рекуператор']])}<p>Екеуін де байқап, электрге жеткізетін арнаны қалдыр.</p></>}
      {beat==='work'&&<><h2>Қақпа / 600 Н / 2 м</h2>{choices('ratio',[[1,'Тікелей жетек'],[2,'2:1 блок']])}{slide('force','Тарту күші',100,800,50,'Н')}{slide('distance','Арқан жолы',1,6,.5,'м')}</>}
      {beat==='power'&&<><h2>Уақытты басқар</h2>{slide('time','Орындау уақыты',2,12,1,'с')}<p>Қуат шегі: 600 Вт. Қақпа 4 секундта жабылады.</p></>}
      {beat==='ghost'&&<><h2>Жарқыраған тұзақ</h2>{choices('route',[[0,'Жарқын арна'],[1,'Айналма арна']])}<p>Алдымен GHOST арнасын бақыла. Пайдалы энергия азайса, ол қайда кетті?</p></>}
      {beat==='debt'&&<><h2>90 кДж қосымша қор</h2>{slide('cooling','Салқындату',0,60,1,'кДж')}{slide('transport','Көлік',0,60,1,'кДж')}{slide('core','Ядро',0,60,1,'кДж')}<p>Желдеткіш 1 кДж жұмсап, тұзақтан қалған 2 кДж жылуды әкетеді.</p></>}
      {beat==='drop'&&<><h2>Мақсат: 10,8 кДж электр</h2>{slide('mass','Масса',100,300,100,'кг')}{slide('height','Биіктік',2,6,2,'м')}<p>Генератор: 90% пайдалы ағын. g ≈ 10 м/с².</p></>}
      {beat==='waste'&&<><h2>100 кДж-дың ізі</h2><div className="ec-sensors">{(['heat','sound','useful'] as const).map((key,i)=>button(['Жылу сенсоры','Дыбыс сенсоры','Пайдалы ағын сенсоры'][i],()=>{gesture();patch({}, {inspected:[...new Set([...(p.state.inspected||[]),key])]});setMessage(['Қабырғада 15 кДж жылу бар. Үйкеліс оны тудырды.','Ауа толқындарында 3 кДж бар. Дыбыс та энергия тасиды.','Қалаға 82 кДж жеткізілді. 82 + 15 + 3 = 100 кДж.'][i]);}))}</div></>}
      {beat==='heart'&&<><h2>Бес жүйе. Бір жүрек.</h2><p>Кабельді порттан портқа тарт немесе екі портты кезек түрт.</p><div className="ec-connections">{order.map(edge=><span key={edge}>{edge.split('>').map(id=>ENERGY_PORTS.find(a=>a.id===id)?.label).join(' → ')}</span>)}</div>{slide('flow','Ағын реттегіші',.2,1.4,.02,'')}<p>{number(heartFlow(controls.flow,elapsed).outputPower)} кВт / қажет: 4,5–6 кВт<br/>Тұрақтылық: {number(held)} / 4 с</p></>}
      {beat==='impact'&&<><h2>GHOST · Соңғы соққы</h2><p>Бірінші модуль: 200 кг, 6 м/с.<br/>Екінші модуль: 400 кг, тыныштықта.</p>{v.collision===1&&<>{button('Журналдарды салыстыру',()=>{gesture();patch({observed:1});setMessage('ARIA · 1200… дейін де, кейін де. CH07 · ИМПУЛЬС.');})}<p>Соқтығыстан кейін: 600 кг, 2 м/с.</p></>}</>}
      {!['pulse','waste'].includes(beat)&&(!solved||beat!=='impact')&&button(running?'Механизм жұмыс істеп тұр…':beat==='heart'?'Жүректі іске қосу':beat==='impact'?'Соқтығысты бақылау':'Механизмді іске қосу',run,running||(beat==='heart'&&order.length!==4))}
      {running&&<div className="ec-runtime" role="timer" aria-label="Модель уақыты">{number(elapsed/(beat==='fall'||beat==='drop'?1.8:1))} с{reduced&&button('Симуляцияны аяқтау',()=>{timer.current={elapsed:beat==='heart'?4:duration(),held:beat==='heart'&&heartFlow(controls.flow,4).safe?4:0};setElapsed(timer.current.elapsed);setHeld(timer.current.held);finishRef.current();})}</div>}
      {tested&&['fall','drop','work','power'].includes(beat)&&<div className="ec-discovery"><span>ӘРЕКЕТТЕН КЕЙІНГІ АШЫЛУ</span><strong>{beat==='work'?'A = F × s':beat==='power'?'P = A / t': 'Eₚ = mgh → Eₖ = mv² / 2'}</strong><p>{beat==='power'?`1 200 Дж / ${controls.time} с = ${number(1200/controls.time)} Вт`:beat==='work'?`${controls.force} Н × ${controls.distance} м = ${number(controls.force*controls.distance)} Дж`:`${beat==='fall'?200:controls.mass} кг × 10 м/с² × ${controls.height} м = ${number(fallEnergy(beat==='fall'?200:controls.mass,controls.height).total)} кДж`}</p></div>}
      {message&&<p className="ec-feedback" role="status">{message}</p>}
      {solved&&!p.completion&&<button className="ec-primary" disabled={paused||p.finishing||running} onClick={()=>{gesture();beat==='impact'?p.onFinish():p.onContinue();}}>{p.finishing?'Сақталуда…':beat==='impact'?'CH06 аяқтау · 90 XP':'Оқиғаны жалғастыру →'}</button>}
      {p.saveError&&<div className="ec-notice" role="alert">{p.saveError}{button('Сақтауды қайталау',p.onRetrySave,p.finishing)}</div>}
      {p.completion&&<div className="ec-completion"><span>NEXUS ЖАРЫҚҚА ОРАНДЫ</span><h2>{p.completion.xp>0?'+'+p.completion.xp+' XP':'90 XP сақталды'}</h2><p>CH07 ашылды · ИМПУЛЬС</p>{p.onNext&&button('CH07 · ИМПУЛЬС →',p.onNext)}{button('Картаға оралу',p.onExit)}</div>}
    </aside></div>
    <footer className="ec-footer"><span>Энергия жоғалмайды. Түрін өзгертеді.</span><div>{Array.from({length:12},(_,i)=><span key={i} className={i<=p.index?'lit':''}/>)}</div><span>CH06 / 90 XP</span></footer>
  </main>;
}
