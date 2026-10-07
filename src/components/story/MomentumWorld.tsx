import React from 'react';
import { brakeAt, collide, intercept, stormThreats, type MomentumBeat, type MomentumControls } from '../../utils/momentum';

export type EchoBody={id:string;x:number;y:number;mass:number;velocity:number;vertical?:boolean;color:string};
export function momentumBodies(beat:MomentumBeat,c:MomentumControls,t:number):EchoBody[] {
  const body=(id:string,x:number,mass:number,velocity:number,y=230,color='#ffd88e'):EchoBody=>({id,x,y,mass,velocity,color});
  if(beat==='storm')return stormThreats().map(o=>body(o.id,o.speed>0?140+o.speed*t*25:740+o.speed*t*25,o.mass,o.speed,120+o.lane*105,['#ffd88e','#b5efff','#d5bcff'][o.lane]));
  if(beat==='mass'){const speed=t<=2?6:Math.max(0,6-300*Math.min(.5,t-2)/c.mass),distance=6*Math.min(t,2)+(t>2?6*Math.min(t-2,.5)-150*Math.min(t-2,.5)**2/c.mass+speed*Math.max(0,t-2.5):0);return [body('A',170+distance*14,c.mass,speed)];}
  if(beat==='impulse'||beat==='cushion'){const mass=beat==='cushion'?400:200,speed=beat==='cushion'?8:6,b=brakeAt(mass,speed,c.time,t,beat==='cushion');return [body('A',150+b.distance*14,mass,b.speed)];}
  if(beat==='trial')return [body('A',200+c.speed*t*14,c.mass,c.speed,180),body('B',200+12*t*14,50,12,300,'#b5efff')];
  if(beat==='shuttle'){
    const routed=c.route===1&&c.timing>=1&&c.timing<=2&&t>=c.timing;
    const braking=c.route===0,bt=Math.min(t,3),velocity=braking?Math.max(0,8-bt):8,distance=braking?8*bt-bt*bt/2:8*t;
    const a=body('A',routed?170+8*c.timing*14:170+distance*14,400,velocity,routed?230+(t-c.timing)*8*14:230);a.vertical=routed;
    return [a,body('Шаттл',570,800,0,230,'#b5efff')];
  }
  if(beat==='billiards'){
    const first=Math.min(2,t),second=Math.max(0,Math.min(1,t-2)),third=Math.max(0,t-3);
    const diverted=c.route===1&&c.timing===2;
    const last=body('C',612+(diverted?0:6*third*14),200,t>=3?6:0,diverted?230+6*third*14:230,'#d5bcff');last.vertical=diverted&&t>=3;
    return [body('A',232+6*first*14,200,t<2?6:0),body('B',464+6*second*14,200,t>=2&&t<3?6:0,230,'#b5efff'),last];
  }
  if(beat==='intercept'){
    const f=intercept(c.acceleration,c.timing,c.targetMass),dt=Math.max(0,Math.min(t,4)-c.timing),a=body('A',160+8*Math.min(t,4)*14,200,t<4?8:f.safe?f.impact.a:0),b=body('B',560+c.acceleration*dt*dt*7,c.targetMass,t<4?c.acceleration*dt:f.safe?f.impact.b:0,230,'#b5efff');
    if(t>4&&f.safe){a.x+=f.impact.a*(t-4)*14;b.x+=f.impact.b*(t-4)*14;}return [a,b];
  }
  if(beat==='transfer'&&c.timing!==2)return [body('A',176+8*Math.min(t,3)*14,200,t<3?8:0),body('B',464,c.targetMass,0,140,'#b5efff')];
  const m1=beat==='aftershock'?600:200,v1=beat==='aftershock'?2:beat==='transfer'?8:6,m2=beat==='aftershock'?200:beat==='rebound'?400:c.targetMass,e=beat==='stick'?0:beat==='rebound'?c.elastic:1,result=collide(m1,v1,m2,0,e),after=Math.max(0,t-2);
  return [body('A',400-v1*Math.max(0,2-t)*14+result.a*after*14,m1,t<2?v1:result.a),body('B',464+result.b*after*14,m2,t<2?0:result.b,230,'#b5efff')];
}
export function MomentumWorld({beat,controls,time,paused,reduced,selected,onRoute}:{beat:MomentumBeat;controls:MomentumControls;time:number;paused:boolean;reduced:boolean;selected:string[];onRoute:(id:string)=>void}) {
  const bodies=momentumBodies(beat,controls,time),route=['shuttle','billiards'].includes(beat),braking=['impulse','cushion'].includes(beat);
  return <div className={'mp-world '+(beat==='trial'?'mp-trial-world':'')} data-testid="momentum-world" data-time={time.toFixed(3)}>
    <img className="mp-backdrop" src="/story/project-zero/ch07/art/transport-ring.webp" alt="NEXUS көлік сақинасы: магниттік жолдар мен апаттық жарық"/>
    <svg viewBox="0 0 900 430" role="img" aria-label="Модульдердің қозғалысы мен импульс іздері" className={paused||reduced?'mp-frozen':''}>
      <defs><linearGradient id="mp-rail"><stop stopColor="#ffcf87"/><stop offset=".5" stopColor="#ecddff"/><stop offset="1" stopColor="#adf0fa"/></linearGradient><filter id="mp-bloom"><feGaussianBlur stdDeviation="4"/></filter><linearGradient id="mp-shell" x2="0" y2="1"><stop stopColor="#4d485f"/><stop offset="1" stopColor="#171522"/></linearGradient></defs>
      <path d="M30 262H870M30 274H870" stroke="url(#mp-rail)" strokeWidth="3" opacity=".75"/>
      {route&&<><path d={`M${beat==='shuttle'?170+8*controls.timing*14:612} 270V420`} fill="none" stroke={controls.route===1?'#ace6dd':'#64516c'} strokeWidth="5"/><text x="635" y="392" className="mp-world-label">БОС ЖОЛ</text></>}
      {beat==='storm'&&[120,225,330].map(y=><path key={y} d={`M30 ${y+40}H870`} stroke="url(#mp-rail)" strokeWidth="2" opacity=".65"/>)}
      {braking&&Array.from({length:beat==='cushion'?controls.sections:6},(_,i)=><g key={i} transform={`translate(${155+i*56} 280)`}><path d="M0 0v26h34V0" fill="#343042" stroke="#c1a2e0"/><path d="M6 6l6 12 6-12 6 12" fill="none" stroke="#ffd393" opacity={time>i?1:.25}/></g>)}
      {bodies.map(b=>{
        const redirected=selected.includes(b.id),x=redirected?760:b.x,y=redirected?380:b.y,momentum=b.mass*b.velocity,length=Math.min(200,Math.abs(momentum)/18),weight=Math.min(16,2+Math.abs(momentum)/240),direction=Math.sign(b.velocity)||1;
        return <g key={b.id} data-testid={'momentum-body-'+b.id} data-momentum={momentum.toFixed(3)} data-x={x.toFixed(3)} transform={`translate(${x} ${y})`}>
          {Math.abs(momentum)>.01&&<g transform={b.vertical?'rotate(90)':''}>{[1,.7,.4].map((opacity,i)=><path key={i} d={`M-20 10h${-direction*length*(1+i*.12)}`} stroke={b.color} strokeWidth={weight/(i+1)} opacity={opacity*.45} strokeLinecap="round" className="mp-echo"/>)}</g>}
          <rect x="-28" y="-18" width="56" height="46" rx="9" fill="url(#mp-shell)" stroke={b.color} strokeWidth="2"/>
          <path d="M-21-11h42M-21 18h42" stroke={b.color} opacity=".5"/><circle cx="-17" cy="30" r="6" fill="#101018" stroke={b.color}/><circle cx="17" cy="30" r="6" fill="#101018" stroke={b.color}/>
          <text y="-32" textAnchor="middle" className="mp-world-label">{b.mass} кг · {b.velocity.toFixed(1)} м/с</text><text y="9" textAnchor="middle" fill={b.color} fontSize="14">{b.id}</text>
        </g>;
      })}
      {time>=2&&['stick','rebound','aftershock','transfer'].includes(beat)&&<g transform="translate(430 230)"><circle r={Math.min(70,(time-2)*65)} fill="none" stroke="#ffe8ac" opacity={Math.max(0,1-(time-2)/1.5)} strokeWidth="3"/>{beat==='stick'&&Array.from({length:9},(_,i)=><circle key={i} cx={Math.cos(i*2.4)*(time-2)*22} cy={Math.sin(i*2.4)*(time-2)*22} r="3" fill="#e7a066" opacity=".5"/>)}</g>}
      {time>=2&&(beat==='stick'||beat==='rebound'&&controls.elastic===0)&&<path d={`M${bodies[0].x+28} 240H${bodies[1].x-28}`} stroke="#fff1bc" strokeWidth="6"/>}
      {beat==='intercept'&&<><path d="M610 70V350" stroke="#ffdd99" strokeDasharray="4 8" opacity=".7"/><text x="625" y="90" className="mp-world-label">ТҮЙІС · 4 с</text></>}
      <text x="35" y="407" className="mp-world-label">{paused?'КІДІРІС':'ҚОЗҒАЛЫСТЫҢ ІЗІ'} · БАҒЫТ + МАССА + ЖЫЛДАМДЫҚ</text>
    </svg>
    {beat==='storm'&&<div className="mp-world-switches">{stormThreats().map((o,i)=><button key={o.id} disabled={paused||selected.includes(o.id)} onClick={()=>onRoute(o.id)} aria-label={['Ауыр жүкті бағыттау','Жылдам жүкті бағыттау','Кері жүкті бағыттау'][i]}>{selected.includes(o.id)?'✓ ':''}{o.mass} кг · {o.speed>0?'+':''}{o.speed} м/с <small>{o.distance} м / {o.arrival} с</small></button>)}</div>}
  </div>;
}
