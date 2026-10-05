import React, { useEffect, useId, useRef, useState } from 'react';
import { StoryScene, StoryChoiceMemory } from '../../types/story';
import { formatStoryNumber, storyMetric } from '../../utils/storyPhysics';
import { TRAIN_ENVIRONMENT } from '../../data/story/trainEnvironment';

interface Props {
  scene: StoryScene; values: Record<string, number>; memory: StoryChoiceMemory;
  running: boolean; failed: boolean; onInteract: (values: Record<string, number>) => void;
}
const clamp = (x: number, min: number, max: number) => Math.max(min, Math.min(max, x));
export function StoryStage({ scene, values: p, memory, running, failed, onInteract }: Props) {
  const uid = useId().replace(/:/g, '');
  const svg = useRef<SVGSVGElement>(null);
  const [phase, setPhase] = useState(0);
  const [showForces, setShowForces] = useState(true);
  const [graph, setGraph] = useState<'velocity' | 'position'>('velocity');
  useEffect(() => {
    if (!running || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let animation = 0, start = performance.now(), previous = 0;
    const tick = (now: number) => {
      if (now - previous > 32) { setPhase(((now - start) % 6500) / 6500); previous = now; }
      animation = requestAnimationFrame(tick);
    };
    animation = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animation);
  }, [running, scene.id]);
  const world = scene.world || scene.simulation?.world || 'academy';
  const model = scene.simulation?.model;
  const { m = 5, m2 = 4, v = 8, v2 = 3, v0 = 0, a = 0, t = 6, f = 0, opposing = 0, h = 5, x = 0.1, r = 20 } = p;
  const elapsed = phase * t;
  const effectiveAcceleration = scene.simulation?.metric === 'acceleration' ? (v - v0) / t : a;
  const motionSpeed = scene.simulation?.metric === 'arrival' ? v : (p.s || 120) / t;
  const motionDuration = scene.simulation?.metric === 'arrival' && v > 0 ? (p.s || 180) / v : scene.simulation?.metric === 'averageSpeed' ? t + (p.t2 || 6) : t;
  const motionTime = phase * motionDuration;
  const motionDistance = scene.simulation?.metric === 'averageSpeed' ? Math.min(motionTime, t) * (p.s || 120) / t + Math.max(0, motionTime - t) * (p.s2 || 60) / (p.t2 || 6) : motionTime * motionSpeed;
  const orbitRadius = model === 'gravity' ? r * 25 : r * 3;
  const drift = 110 + ((phase * Math.abs(v) * 16) % 380);
  const routeY = memory.riskPreference === 'safe' && world === 'pursuit' ? 215 : 265;
  const Arrow = ({ x1, y1, x2, y2, color = '#fbbf24', label }: { x1: number; y1: number; x2: number; y2: number; color?: string; label?: string }) => <g>
    <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth="3" markerEnd={`url(#${uid}-arrow)`} />
    {label && <text x={(x1 + x2) / 2} y={Math.min(y1, y2) - 10} fill={color} textAnchor="middle" fontSize="13">{label}</text>}
  </g>;
  const Vehicle = ({ cx, cy, label, color = '#fbbf24', drone = false }: { cx: number; cy: number; label: string; color?: string; drone?: boolean }) => <g transform={`translate(${cx} ${cy})`}>
    {drone ? <><path d="M-31 0 L-12 -11 L12 -11 L31 0 L12 11 L-12 11 Z" fill="#14283a" stroke={color} strokeWidth="2" /><ellipse cx="-27" cy="-9" rx="18" ry="3" fill="none" stroke={color} /><ellipse cx="27" cy="-9" rx="18" ry="3" fill="none" stroke={color} /></> : <><rect x="-32" y="-20" width="64" height="30" rx="7" fill="#14283a" stroke={color} strokeWidth="2" /><path d="M-23 -14 H15 L25 -3 H-23Z" fill="#38bdf8" opacity=".35" /><circle cx="-21" cy="14" r="6" fill="#94a3b8" /><circle cx="21" cy="14" r="6" fill="#94a3b8" /></>}
    <circle r="3" fill={failed ? '#fb7185' : color} />
    <text y="-35" textAnchor="middle" fill={color} fontSize="12">{label}</text>
  </g>;
  const vectorControl = scene.simulation?.controls.find(c => ['f', 's2', 'length', 'x'].includes(c.key));
  const dragVector = (event: React.PointerEvent<SVGSVGElement>) => {
    if (!vectorControl || !svg.current) return;
    const rect = svg.current.getBoundingClientRect();
    const fraction = clamp((event.clientX - rect.left) / rect.width, 0, 1);
    const value = vectorControl.min + fraction * (vectorControl.max - vectorControl.min);
    onInteract({ ...p, [vectorControl.key]: clamp(Math.round(value / vectorControl.step) * vectorControl.step, vectorControl.min, vectorControl.max) });
  };
  const collision = model === 'collision';
  const closing = v - v2;
  const meeting = closing > 0 ? 80 / closing : Infinity;
  const collisionTime = phase * (Number.isFinite(meeting) ? meeting * 1.65 : 5);
  const separating = !!(p.recoil || p.reaction);
  const contact = !separating && !p.braking && collisionTime >= meeting;
  const joinedSpeed = (m * v + m2 * v2) / (m + m2);
  const after1 = p.elastic ? ((m - m2) * v + 2 * m2 * v2) / (m + m2) : joinedSpeed;
  const after2 = p.elastic ? ((m2 - m) * v2 + 2 * m * v) / (m + m2) : joinedSpeed;
  const distance1 = contact ? v * meeting + after1 * (collisionTime - meeting) : v * collisionTime;
  const distance2 = contact ? v2 * meeting + after2 * (collisionTime - meeting) : v2 * collisionTime;
  const displayVelocity1 = p.recoil ? storyMetric('recoilSpeed', p) : p.reaction ? f / m * elapsed : p.braking ? v0 + (v - v0) * phase : contact ? after1 : v;
  const displayVelocity2 = p.reaction ? -f / m2 * elapsed : contact ? after2 : v2;
  const c1 = clamp(separating ? 350 + (p.reaction ? f / m * elapsed ** 2 / 2 : displayVelocity1 * elapsed) * 4 : p.braking ? 100 + (v0 * elapsed + (v - v0) / t * elapsed ** 2 / 2) * 12 : 130 + distance1 * 3, 40, 570);
  const c2 = clamp(separating ? 280 + (p.reaction ? -f / m2 * elapsed ** 2 / 2 : v2 * elapsed) * 4 : 370 + distance2 * 3, 40, 570);
  const forceAcceleration = (f - opposing) / m;
  const energyVelocity = p.conserve ? Math.sqrt(Math.max(0, 20 * ((p.initialHeight || 10) - h))) : v;
  const potential = m * 10 * h, kinetic = m * energyVelocity ** 2 / 2;
  const dataPoints = Array.from({ length: 7 }, (_, i) => {
    const seconds = i * (model === 'motion' ? motionDuration : t) / 6;
    const isAverage = scene.simulation?.metric === 'averageSpeed';
    const position = isAverage ? Math.min(seconds, t) * (p.s || 120) / t + Math.max(0, seconds - t) * (p.s2 || 60) / (p.t2 || 6) : motionSpeed * seconds;
    const instantaneousSpeed = isAverage && seconds >= t ? (p.s2 || 60) / (p.t2 || 6) : motionSpeed;
    const value = model === 'pursuit' ? graph === 'velocity' ? v0 + effectiveAcceleration * seconds : v0 * seconds + effectiveAcceleration * seconds ** 2 / 2 : graph === 'velocity' ? instantaneousSpeed : position;
    return { seconds, value };
  });
  const maxValue = Math.max(1, ...dataPoints.map(d => Math.abs(d.value)));
  return <div className={`story-stage ${failed ? 'story-failure' : ''}`}>
    <svg ref={svg} viewBox="0 0 640 360" role="img" aria-label={`${scene.title || world}: интерактивті физика көрінісі`} onPointerDown={event => {
      if (vectorControl && event.target instanceof Element && event.target.closest('[data-vector]')) { event.currentTarget.setPointerCapture(event.pointerId); dragVector(event); }
      else onInteract(p);
    }} onPointerMove={event => { if (event.currentTarget.hasPointerCapture(event.pointerId)) dragVector(event); }} onPointerUp={event => { if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId); }}>
      <defs>
        <linearGradient id={`${uid}-sky`} x2="0" y2="1"><stop stopColor={world === 'ghost' ? '#020308' : '#06101f'} /><stop offset="1" stopColor={world === 'core' ? '#10322e' : '#152b40'} /></linearGradient>
        <radialGradient id={`${uid}-glow`}><stop stopColor={failed ? '#ef4444' : '#fbbf24'} stopOpacity=".5" /><stop offset="1" stopColor="#000" stopOpacity="0" /></radialGradient>
        <marker id={`${uid}-arrow`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10" fill="context-stroke" /></marker>
        <pattern id={`${uid}-grid`} width="32" height="32" patternUnits="userSpaceOnUse"><path d="M32 0H0V32" fill="none" stroke="#38bdf8" strokeOpacity=".06" /></pattern>
      </defs>
      <rect width="640" height="360" fill={`url(#${uid}-sky)`} />
      <rect width="640" height="360" fill={`url(#${uid}-grid)`} />
      {world === 'train' && <image href={TRAIN_ENVIRONMENT.fallback} width="640" height="360" preserveAspectRatio="xMidYMid slice" opacity=".88" />}
      <circle cx="500" cy="95" r="130" fill={`url(#${uid}-glow)`} />
      {world !== 'train' && Array.from({ length: 13 }, (_, i) => <g key={i} opacity=".45"><rect x={i * 53 - 10} y={140 - (i % 4) * 23} width="38" height={160 + (i % 4) * 23} fill="#0b1728" stroke="#2a4961" /><path d={`M${i * 53 + 3} 160v80`} stroke="#38bdf8" strokeDasharray="3 13" /></g>)}
      <path d="M0 300H640M0 320H640" stroke="#3f6078" /><text x="22" y="29" fill="#fbbf24" fontSize="13" letterSpacing="3">{world === 'train' ? 'NEXUS / TRANSIT 02' : 'NEXUS / ' + world.toUpperCase()}</text>
      <circle cx="606" cy="24" r="5" fill={failed ? '#ef4444' : '#38bdf8'} className={failed ? 'story-warning-light' : ''} />
      {(!model && world !== 'ghost' && world !== 'train') && <><Vehicle cx={drift} cy={world === 'academy' ? 268 : 195} label={world === 'academy' ? 'ACADEMY LINK LOST' : 'ZERO SIGNAL'} drone={world === 'drone'} /><path d="M48 295 L120 245 L188 295" fill="#111f31" stroke="#4b6479" /><text x="70" y="344" fill="#829db0" fontSize="11">SQUAD ACADEMY → NEXUS</text></>}
      {world === 'ghost' && <g textAnchor="middle"><circle cx="320" cy="185" r="83" fill="#050810" stroke="#be123c" strokeDasharray="8 10" /><text x="320" y="160" fill="#38bdf8" fontSize="15">USER MODEL FOUND</text><text x="320" y="194" fill="#fb7185" fontSize="15">PAST ERRORS FOUND</text><text x="320" y="229" fill="#fbbf24" fontSize="13">GHOST TRIAL</text></g>}
      {model === 'frame' && <>
        <g transform={`translate(${p.frame === 1 ? -phase * v * 12 : p.frame === 2 ? -phase * v2 * 12 : 0} 0)`}><rect x="50" y="250" width="520" height="22" fill="#2a4153" /><text x="60" y="288" fill="#94a3b8" fontSize="12">ПЛАТФОРМА x=0</text><Vehicle cx={130 + phase * v * 12} cy={150} label="ДРОН" drone /><Vehicle cx={110 + phase * v2 * 12} cy={232} label="КӨЛІК" color="#38bdf8" /><path d={`M130 150H${130 + phase * v * 12}`} stroke="#fbbf24" strokeDasharray="4 5" /></g>
        <text x="320" y="80" fill="#bae6fd" textAnchor="middle" fontSize="14">Санақ: {['ПЛАТФОРМА', 'ДРОН', 'КӨЛІК'][p.frame || 0]}</text>
      </>}
      {model === 'path' && <><path d="M110 180H470V230H270" stroke="#38bdf8" strokeWidth="2" fill="none" strokeDasharray="5 6" /><Vehicle cx={110 + clamp((p.s + p.s2) * 3, 0, 440)} cy={180} label="ДРОН" drone /><Arrow x1={110} y1={275} x2={110 + clamp((p.s + p.s2) * 3, -70, 440)} y2={275} label={`Δx: ${formatStoryNumber(p.s + p.s2)} м`} /><g data-vector="true"><circle cx="320" cy="275" r="20" fill="#fbbf24" opacity=".12" /><text x="320" y="325" fill="#fbbf24" fontSize="12" textAnchor="middle">Векторды сүйре / төменгі басқару</text></g></>}
      {(model === 'motion' || model === 'pursuit') && <>
        <path d={`M30 ${routeY + 18}H610M30 ${routeY + 26}H610`} stroke="#7e96a6" />
        <Vehicle cx={model === 'pursuit' ? clamp(70 + (v0 * elapsed + effectiveAcceleration * elapsed ** 2 / 2) * 2.4, 40, 575) : 70 + clamp(motionDistance / ((p.s || 120) + (scene.simulation?.metric === 'averageSpeed' ? p.s2 || 60 : 0)), 0, 1) * 430} cy={routeY} label={model === 'pursuit' ? `SQUAD v=${formatStoryNumber(v0 + effectiveAcceleration * elapsed)}` : 'ПОЙЫЗ'} />
        {model === 'motion' && <text x="30" y="192" fill="#fbbf24" fontSize="12">t={formatStoryNumber(motionTime)}с · қалды: {formatStoryNumber(Math.max(0, (p.s || 120) + (scene.simulation?.metric === 'averageSpeed' ? p.s2 || 60 : 0) - motionDistance))}м</text>}
        {model === 'pursuit' && <text x="30" y="192" fill="#fbbf24" fontSize="12">t={formatStoryNumber(elapsed)}с · аралық: {formatStoryNumber((p.s || 60) + v2 * elapsed - v0 * elapsed - effectiveAcceleration * elapsed ** 2 / 2)}м</text>}
        {model === 'pursuit' && <Vehicle cx={clamp(150 + v2 * elapsed * 2.4, 40, 580)} cy={routeY - 55} label="НЫСАНА" color="#fb7185" />}
        <rect x="500" y="routeY - 45" width="12" height="65" fill={failed ? '#ef4444' : '#2dd4bf'} />
        <g transform="translate(330 64)"><path d="M0 90H260M0 90V0" stroke="#6b8ba1" /><polyline points={dataPoints.map((d, i) => `${i * 40},${90 - d.value / maxValue * 70}`).join(' ')} fill="none" stroke="#38bdf8" strokeWidth="2" /><text y="-8" fill="#bae6fd" fontSize="12">{graph === 'velocity' ? 'v(t), м/с' : 's(t), м'} · t, с</text></g>
        <text x="35" y="340" fill="#94a3b8" fontSize="11">{dataPoints.filter((_, i) => i % 2 === 0).map(d => `${formatStoryNumber(d.seconds)}с: ${formatStoryNumber(d.value)}`).join('   |   ')}</text>
      </>}
      {model === 'fall' && <><path d="M110 95Q350 95 520 290" fill="none" stroke="#38bdf8" strokeDasharray="5 6" /><Vehicle cx={110 + phase * 410} cy={95 + phase ** 2 * 195} label="ФРАГМЕНТ" drone /><Arrow x1={80} y1={95} x2={80} y2={290} label={`h=${h} м`} /><text x="330" y="328" fill="#bae6fd" fontSize="12">x: бірқалыпты · y: еркін түсу · g=10 м/с²</text></>}
      {model === 'force' && <>
        <Vehicle cx={clamp(260 + v * elapsed * 3 + forceAcceleration * elapsed ** 2 * 1.5, 60, 580)} cy={250} label={`${m} кг`} />
        {showForces && <><g data-vector="true"><Arrow x1={260} y1={180} x2={260 + f * 2} y2={180} label={`Fоң ${f}Н`} /></g><Arrow x1={260} y1={215} x2={260 - opposing * 2} y2={215} color="#fb7185" label={`Fсол ${opposing}Н`} /></>}
      </>}
      {(model === 'circular' || model === 'gravity') && <><circle cx="320" cy="205" r={orbitRadius} fill="none" stroke="#38bdf8" strokeDasharray="5 7" /><circle cx="320" cy="205" r="17" fill="#164e63" stroke="#38bdf8" /><Vehicle cx={320 + Math.cos(phase * Math.PI * 2) * orbitRadius} cy={205 + Math.sin(phase * Math.PI * 2) * orbitRadius} label="МАЯК" drone /><Arrow x1={320 + Math.cos(phase * Math.PI * 2) * orbitRadius} y1={205 + Math.sin(phase * Math.PI * 2) * orbitRadius} x2={320} y2={205} label={model === 'gravity' ? 'Fg' : 'Fц'} /><text x="320" y="340" textAnchor="middle" fill="#bae6fd" fontSize="12">r екі есе → Fg төрт есе аз</text></>}
      {model === 'bridge' && <><path d={failed ? 'M65 265L320 290L575 265' : 'M65 265H575'} fill="none" stroke={failed ? '#fb7185' : '#7c9db0'} strokeWidth="12" /><path d="M100 265V325M540 265V325M180 265L100 180L60 265M460 265L540 180L580 265" fill="none" stroke="#41647b" strokeWidth="5" /><Vehicle cx={320} cy={244} label={`${m} кг`} />{showForces && <><Arrow x1={320} y1={230} x2={320} y2={300} color="#fb7185" label="mg ↓" /><Arrow x1={350} y1={230} x2={350} y2={145} color="#38bdf8" label="N / T ↑" /><Arrow x1={300} y1={215} x2={230} y2={215} label="үйкеліс" /></>}<text x="320" y="340" fill="#bae6fd" textAnchor="middle" fontSize="12">{memory.bridgeApproach === 'rescue' ? 'ҚҰТҚАРУ ТРОСЫ БЕЛСЕНДІ' : 'ТІРЕК ТЕКСЕРУ'}</text></>}
      {model === 'spring' && <><rect x="85" y="170" width="20" height="90" fill="#36556b" /><path d={Array.from({ length: 17 }, (_, i) => `${i === 0 ? 'M' : 'L'}${105 + i * (10 + x * 25)} ${215 + (i % 2 ? 15 : -15)}`).join(' ')} fill="none" stroke="#38bdf8" strokeWidth="3" /><Vehicle cx={145 + 16 * (10 + x * 25)} cy={215} label={`x=${x} м`} /><Arrow x1={320} y1={150} x2={245} y2={150} label="Fсерп" /></>}
      {model === 'lever' && <><path d="M320 240L285 300H355Z" fill="#38576b" /><g transform={`rotate(${failed ? 8 : scene.simulation?.metric === 'torque' ? clamp(storyMetric('torque', p) / 8, -12, 12) : 0} 320 240)`}><path d="M100 235H540" stroke="#94a3b8" strokeWidth="9" /><rect x={p.x !== undefined ? 100 + p.x * 80 : 310 - (p.length || 1) * 60} y="196" width="35" height="35" fill="#fbbf24" /><rect x="465" y="196" width="35" height="35" fill="#38bdf8" /><Arrow x1={130} y1={160} x2={130} y2={215} label="F₁" /><Arrow x1={490} y1={160} x2={490} y2={215} label="F₂" /></g><text x="320" y="335" fill="#bae6fd" textAnchor="middle" fontSize="12">Күш иіні / масса центрі · тірек осі</text></>}
      {model === 'fluid' && (p.hydraulic ? <><path d="M140 150V285H490V150" fill="none" stroke="#38bdf8" strokeWidth="32" /><path d="M110 160H170M430 160H550" stroke="#fbbf24" strokeWidth="9" /><Arrow x1={140} y1={85} x2={140} y2={150} label={`F₁=${f} Н`} /><Arrow x1={490} y1={225} x2={490} y2={160} label="F₂ ↑" /><text x="140" y="125" fill="#bae6fd" fontSize="12" textAnchor="middle">A₁={p.area} м²</text><text x="490" y="135" fill="#bae6fd" fontSize="12" textAnchor="middle">A₂={p.area2} м²</text><text x="320" y="330" fill="#bae6fd" textAnchor="middle" fontSize="12">ҚЫСЫМ БАРЛЫҚ БАҒЫТТА ТАРАЛАДЫ</text></> : <><rect x="160" y="90" width="320" height="210" fill="#0c4a6e" opacity=".55" stroke="#38bdf8" /><path d="M160 130H480" stroke="#7dd3fc" strokeWidth="3" /><rect x="280" y={160 + h * 10} width="80" height={Math.max(18, (p.volume || .01) * 1800)} fill="#23394e" stroke="#fbbf24" /><Arrow x1={320} y1={270} x2={320} y2={150} label="FA ↑" /><Arrow x1={380} y1={165} x2={380} y2={270} color="#fb7185" label="mg ↓" /><text x="320" y="333" fill="#bae6fd" fontSize="12" textAnchor="middle">p=ρgh: {formatStoryNumber(storyMetric('pressure', p))} Па</text></>)}
      {model === 'energy' && <><path d="M180 80V285M205 80V285" stroke="#52738b" /><rect x="155" y={275 - h * 8} width="75" height="22" fill="#142a3c" stroke="#fbbf24" /><Arrow x1={125} y1={285} x2={125} y2={275 - h * 8} label={`h=${h} м`} /><circle cx="460" cy="225" r="54" fill="#052e29" stroke="#34d399" strokeWidth="3" /><circle cx="460" cy="225" r={25 + phase * 15} fill={`url(#${uid}-glow)`} /><text x="460" y="228" fill="#6ee7b7" textAnchor="middle" fontSize="16">CORE 0</text>
        <rect x="290" y="97" width="260" height="14" rx="4" fill="#162a39" /><rect x="290" y="97" width={clamp(potential / Math.max(1, potential + kinetic) * 260, 0, 260)} height="14" fill="#38bdf8" /><text x="290" y="85" fill="#7dd3fc" fontSize="12">Ep: {formatStoryNumber(potential)} Дж</text>
        <rect x="290" y="142" width="260" height="14" rx="4" fill="#162a39" /><rect x="290" y="142" width={clamp(kinetic / Math.max(1, potential + kinetic) * 260, 0, 260)} height="14" fill="#fbbf24" /><text x="290" y="130" fill="#fbbf24" fontSize="12">Ek: {formatStoryNumber(kinetic)} Дж</text><text x="290" y="325" fill="#94a3b8" fontSize="12">{memory.energyStrategy === 'drive' ? 'ЖЕТЕК АРНАСЫ' : 'БИІКТІК РЕЗЕРВІ'} · v={formatStoryNumber(energyVelocity)} м/с</text></>}
      {model === 'flow' && <><path d="M70 150H260L350 185H570V235H350L260 270H70Z" fill="#0c4a6e" stroke="#38bdf8" strokeWidth="2" />{Array.from({ length: 9 }, (_, i) => <circle key={i} cx={70 + ((i * 55 + phase * 500) % 500)} cy={205 + (i % 3 - 1) * 15} r="3" fill="#bae6fd" />)}<text x="120" y="130" fill="#bae6fd" fontSize="14">A₁={p.area} м²</text><text x="370" y="165" fill="#bae6fd" fontSize="14">A₂={p.area2} м²</text><text x="320" y="315" textAnchor="middle" fill="#fbbf24" fontSize="12">Қысым төмендеуі: {formatStoryNumber(storyMetric('pressureDrop', p))} Па</text></>}
      {collision && <><Vehicle cx={c1} cy={250} label={`${m} кг / ${formatStoryNumber(displayVelocity1)} м/с`} />{!p.braking && <Vehicle cx={c2} cy={250} label={`${m2} кг / ${formatStoryNumber(displayVelocity2)} м/с`} color="#38bdf8" />}<Arrow x1={c1} y1={190} x2={c1 + (p.reaction ? f : p.braking ? -50 : displayVelocity1 * 10)} y2={190} label={p.reaction ? `F₁=${f}Н` : p.braking ? 'Fтежегіш' : 'p₁'} />{!p.braking && <Arrow x1={c2} y1={140} x2={c2 + (p.reaction ? -f : displayVelocity2 * 10)} y2={140} color="#38bdf8" label={p.reaction ? `F₂=${f}Н` : 'p₂'} />}{contact && <circle cx={c1} cy={250} r="46" fill={`url(#${uid}-glow)`} />}<text x="320" y="335" textAnchor="middle" fill="#bae6fd" fontSize="12">{p.recoil ? 'ҚАРСЫ БАҒЫТТА БӨЛІНУ / Σp=0' : p.reaction ? 'ТЕҢ КҮШТЕР / ӘРТҮРЛІ ДЕНЕЛЕР' : p.braking ? `ТОҚТАТУ УАҚЫТЫ ${t} С` : contact ? p.elastic ? 'СЕРПІМДІ СОҚТЫҒЫС' : 'СЦЕПКА / p САҚТАЛАДЫ' : 'СЫНАҚ МОДЕЛІ · БАҒЫТТАРДЫ ТЕКСЕР'}</text></>}
      {failed && <path d="M0 0H640V360H0Z" fill="none" stroke="#ef4444" strokeWidth="8" opacity=".6" />}
    </svg>
    {(model === 'force' || model === 'bridge') && <button className="story-stage-tool" onClick={() => { setShowForces(!showForces); onInteract(p); }}>Күштер: {showForces ? 'көрінеді' : 'жасырын'}</button>}
    {(model === 'motion' || model === 'pursuit') && <button className="story-stage-tool" onClick={() => { setGraph(graph === 'velocity' ? 'position' : 'velocity'); onInteract(p); }}>{graph === 'velocity' ? 's(t) ашу' : 'v(t) ашу'}</button>}
  </div>;
}
