import React, { useEffect, useRef } from 'react';
import { ENERGY_CHAIN, type EnergyBeat } from '../../utils/energyCore';
export const ENERGY_PORTS = [
  {id:'source',label:'Көтерілген жүк',x:90,y:85}, {id:'motion',label:'Қозғалыс',x:240,y:290},
  {id:'generator',label:'Генератор',x:405,y:330}, {id:'electric',label:'Электр',x:570,y:220}, {id:'city',label:'Қала',x:710,y:95},
];
interface Props {beat:EnergyBeat; efficiency:number;active:boolean;observed:boolean;paused:boolean;reduced:boolean;progress:number;lift:number;height:number;mass:number;order:string[];selected:string|null;onPort:(id:string)=>void;onConnect:(a:string,b:string)=>void;}
function LivingParticles({efficiency,active,observed,paused,reduced}:Pick<Props,'efficiency'|'active'|'observed'|'paused'|'reduced'>) {
  const canvas=useRef<HTMLCanvasElement>(null),model=useRef({efficiency,active,observed});model.current={efficiency,active,observed};
  const clock=useRef(0);
  useEffect(()=>{
    const el=canvas.current,ctx=el?.getContext('2d');if(!el||!ctx)return;
    el.width=1600;el.height=880;ctx.scale(2,2);
    let frame=0,last=0;
    const draw=(now:number)=>{
      if(!paused&&!reduced)clock.current+=last?Math.max(0,Math.min(.05,(now-last)/1000)):0;last=now;
      const {efficiency:eta,active:on,observed:seen}=model.current,t=clock.current;
      ctx.clearRect(0,0,800,440);ctx.globalCompositeOperation='lighter';
      // Particles account for one complete input packet: delivered + heat + sound.
      for(let i=0;i<80;i++){
        const phase=(i/80+t*(on ? .22 : 0))%1,segment=Math.min(3,Math.floor(phase*4)),u=(phase*4)%1;
        const a=ENERGY_PORTS[segment],b=ENERGY_PORTS[segment+1];
        let x=a.x+(b.x-a.x)*u,y=a.y+(b.y-a.y)*u,color=segment<1?'#ffc38a':'#a6ffe2',opacity=.85;
        const lost=i/80>eta;
        if(!on&&!seen){x=90+Math.cos(i*2.399)*15;y=85+Math.sin(i*2.399)*15;color='#ffc38a';}
        if((on||seen)&&lost&&segment>=2){const radius=30+u*180,angle=i*2.399+t*.2;x=405+Math.cos(angle)*radius;y=330+Math.sin(angle)*radius;color='#ff795b';opacity=.7;}
        ctx.globalAlpha=opacity*(on?1:.45);ctx.fillStyle=color;ctx.shadowBlur=on?12:4;ctx.shadowColor=color;
        ctx.beginPath();ctx.ellipse(x,y,segment===0&&!lost?2+u*2:2,1.7,i*.17,0,Math.PI*2);ctx.fill();
        if(segment===0&&on&&!lost){ctx.strokeStyle=color;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-5,y-8*u);ctx.stroke();}
      }
      ctx.shadowBlur=0;ctx.globalAlpha=(on||seen)?.25*(1-eta):0;ctx.strokeStyle='#dfbfff';
      for(let i=0;i<3;i++){const radius=20+((t*28+i*30)%90);ctx.beginPath();ctx.arc(405,330,radius,0,Math.PI*2);ctx.stroke();}
      ctx.globalAlpha=1;
      if(!paused&&!reduced)frame=requestAnimationFrame(draw);
    };draw(performance.now());return()=>cancelAnimationFrame(frame);
  },[paused,reduced,active,observed,efficiency]);
  return <canvas ref={canvas} className="ec-particles" aria-hidden="true"/>;
}
export function EnergyEcosystem(p:Props) {
  const drag=useRef<string|null>(null),shaft=['fall','drop','work','power'].includes(p.beat);
  // Fixed spatial scale: a higher release starts higher and ends faster.
  const weightY=['fall','drop'].includes(p.beat)?240-(1-p.lift)*p.height*15:60;
  return <div className={'ec-world '+(shaft?'ec-shaft':'')+(p.paused?' ec-frozen':'')} data-energy-world={p.beat}>
    <img className="ec-art" src={'/story/project-zero/ch06/art/'+(shaft?'shaft':'heart')+'.webp'} alt={shaft?'Көне энергия қоймасы мен ауыр механизмдер':'Көпір астындағы NEXUS ядросы: мыс сақиналар мен тірі ағындар'}/>
    <div className="ec-vignette"/>
    <svg className="ec-machine" viewBox="0 0 800 440" preserveAspectRatio="none" aria-label="Энергия экожүйесі" role="img">
      <defs><linearGradient id="ecCopper"><stop stopColor="#6c4735"/><stop offset=".5" stopColor="#ffc28f"/><stop offset="1" stopColor="#3b2926"/></linearGradient></defs>
      {ENERGY_PORTS.slice(0,-1).map((a,i)=>{const b=ENERGY_PORTS[i+1],connected=p.beat!=='heart'||p.order.includes(a.id+'>'+b.id);return <path key={a.id} d={`M${a.x} ${a.y} Q${a.x} ${b.y} ${b.x} ${b.y}`} fill="none" stroke={connected?'#8cdbb9':'#4d5551'} strokeWidth={connected?7:3} opacity={connected?.6:.4} strokeDasharray={connected?'':'8 10'}/>;})}
      <path d="M90 35V270M72 35H110M70 275H113" stroke="url(#ecCopper)" strokeWidth="6"/>
      <rect data-testid="energy-weight" x="66" y={weightY} width="48" height={p.beat==='drop'?20+p.mass/20:36} rx="4" fill="#4f3831" stroke="#ffd2ac" strokeWidth="2"/>
      <path d={`M90 35V${weightY}`} stroke="#ead0a6" strokeWidth="2"/>
      <g transform={`translate(240 290) rotate(${p.progress*720})`}><circle r="32" fill="#12211e" stroke="url(#ecCopper)" strokeWidth="8"/>{[0,60,120].map(a=><path key={a} transform={`rotate(${a})`} d="M-26 0H26" stroke="#dfb38a" strokeWidth="4"/>)}</g>
      <g transform="translate(405 330)"><circle r="35" fill="#13221e" stroke="#d79974" strokeWidth="5"/><circle r="18" fill="#8bedc3" opacity={p.active?.8:.15}/><path d="M-28 -10H28M-28 10H28" stroke="#d79974" strokeWidth="3"/></g>
      <path d="M560 180L578 205L564 224L580 252" fill="none" stroke="#ceffe5" strokeWidth="5"/>
      {Array.from({length:7},(_,i)=><g key={i}><rect x={655+i*14} y={65-(i%3)*12} width="11" height={55+(i%3)*12} fill="#142b29" stroke="#857262"/>{Array.from({length:4},(_,j)=><rect key={j} x={658+i*14} y={73+j*10-(i%3)*10} width="4" height="4" fill={p.active&&p.efficiency>.7?'#c9ffe3':'#393d3b'}/>)}</g>)}
      {p.beat==='work'&&<g><rect x="300" y={130-p.progress*75} width="160" height="120" rx="4" fill="#202c26" stroke="#dbab82" strokeWidth="4"/><path d="M320 145H440M320 165H440M320 185H440M320 205H440" stroke="#5f6654" strokeWidth="8"/></g>}
      {p.beat==='power'&&<g><path d="M140 130H660M140 165H660" stroke="#d5c6a2" strokeWidth="2"/><rect x={140+Math.min(1,p.progress/6)*500} y="112" width="22" height="22" fill="#ffc18c"/><rect x={140+Math.min(1,p.lift)*500} y="148" width="22" height="22" fill="#a7ffe5"/><text x="105" y="128">KAI</text><text x="95" y="164">ARIA</text></g>}
      {p.beat==='impact'&&<g><path d="M100 175H700" stroke="#d7b897" strokeWidth="3"/><rect x={p.progress<.5?100+p.progress*500:350+(p.progress-.5)*500/3} y="135" width="45" height="35" fill="#f29673"/><rect x={p.progress<.5?395:395+(p.progress-.5)*500/3} y="125" width="75" height="45" fill="#8adaaf"/></g>}
      {ENERGY_PORTS.map(a=><text key={a.id} x={a.x} y={a.y+57} textAnchor="middle">{a.label}</text>)}
    </svg>
    <LivingParticles efficiency={p.efficiency} active={p.active} observed={p.observed} paused={p.paused} reduced={p.reduced}/>
    {p.beat==='heart'&&<div className="ec-ports">{ENERGY_PORTS.map(a=><button key={a.id} className={'ec-port '+(p.selected===a.id?'selected':'')} style={{left:a.x/8+'%',top:a.y/4.4+'%'}} disabled={p.paused} aria-label={a.label+' порты'} aria-pressed={p.selected===a.id} onClick={()=>p.onPort(a.id)} onPointerDown={()=>{drag.current=a.id;}} onPointerUp={()=>{if(drag.current&&drag.current!==a.id){p.onConnect(drag.current,a.id);drag.current=null;}}} onPointerCancel={()=>{drag.current=null;}}><span>＋</span><span>{a.label}</span></button>)}</div>}
    <div className="ec-world-tag">{p.beat==='ghost'?'GHOST · ЖАЛҒАН АРНА':p.beat==='impact'?'МАССА × ЖЫЛДАМДЫҚ':'NEXUS · ЭНЕРГИЯ ЭКОЖҮЙЕСІ'}</div>
    <div className="ec-legend"><span>● Потенциалдық</span><span>● Электр / қозғалыс</span><span>● Жылу</span><span>◌ Дыбыс</span></div>
  </div>;
}
