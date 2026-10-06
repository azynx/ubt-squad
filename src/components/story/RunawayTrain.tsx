import React, { useEffect, useRef, useState } from 'react';
import type { StoryScene, StorySceneState } from '../../types/story';
import { RUNAWAY_ENVIRONMENTS as art } from '../../data/story/runawayTrainEnvironment';
import { canSwitch, changingTelemetry, junctionTelemetry, trainBeatSolved, type RunawayBeat } from '../../utils/runawayTrain';
import './runawayTrain.css';

interface Props {
  scene: StoryScene; state: StorySceneState; index: number; paused: boolean; muted: boolean;
  completion: { xp: number } | null; finishing: boolean; saveError: string;
  onPatch: (patch: StorySceneState) => void; onGesture: () => void;
  onContinue: () => void; onFinish: () => void; onPause: () => void; onAudio: () => void; onExit: () => void; onNext?: () => void;
}
const duration: Record<RunawayBeat, number> = { route: 4, observe: 5, compare: 6, formula: 0, speed: 5, arrival: 30, changing: 10, average: 0, control: 0, junction: 12, safe: 5, chase: 5 };
const discoveries: Partial<Record<RunawayBeat, string>> = {
  route: 'BRAKE RESPONSE: NONE · Пойыз станциядан тоқтамай өтті.',
  observe: '5 секунд ішінде → 100 м. KAI · Ол тым тез қозғалып барады.',
  compare: 'ЖЫЛДАМДЫҚ · Бірдей уақытта көбірек жол жүрген дененің жылдамдығы үлкен.',
  formula: 'ЖЫЛДАМДЫҚ = ЖОЛ / УАҚЫТ · v = s / t',
  speed: '300 м / 10 с = 30 м/с. Диагностика расталды.',
  arrival: 'УАҚЫТ = ЖОЛ / ЖЫЛДАМДЫҚ · 900 / 30 = 30 с. Бұл — тұрақты жылдамдық болжамы.',
  changing: 'Тең 5 секундта: 160 м → 180 м. Жылдамдық: 30 → 34 → 38 м/с.',
  average: 'ОРТАША ЖЫЛДАМДЫҚ · Толық жол / толық уақыт = 600 / 20 = 30 м/с.',
  control: 'EXTERNAL OVERRIDE · ARIA: Біреу пойыздың басқаруына араласқан.',
  junction: 'АВАРИЯЛЫҚ ЖОЛ ҚОСЫЛДЫ · Автоматты тежеу арнасы іске қосылды.',
  safe: 'KAI · Ghost?.. Бұл кім?  ARIA · Бізді бақылап тұрған сияқты.',
};
function TrainSprite({ x, y, label = '', amber = false }: { x: number; y: number; label?: string; amber?: boolean }) {
  return <g transform={`translate(${x} ${y})`} className="rt-train"><path d="M-27 -7H12Q24 -7 27 4H-27Z" fill={amber ? '#cfac79' : '#bfd4d5'} stroke="#fff3d5" strokeWidth=".6"/><path d="M-22 -4H10Q16 -4 18 0H-22Z" fill="#1e3d4e"/>{[-19,-8,3].map(a => <path key={a} d={`M${a} -4v4`} stroke="#edc480"/>)}<path d="M-25 6H25" stroke="#f4c17d"/><text y="-15">{label}</text></g>;
}
export function RunawayTrain(p: Props) {
  const beat = p.scene.runawayTrain!, v = p.state.values || {};
  const solved = trainBeatSolved(beat, p.state);
  const [clock, setClock] = useState(beat === 'junction' ? v.arrived ? 12 : v.switched ? v.switchTime : 0 : 0);
  const clockRef = useRef(clock);
  const [playing, setPlaying] = useState(beat === 'junction' && !!v.switched && !v.arrived);
  const [hidden, setHidden] = useState(document.hidden);
  const [reduced, setReduced] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [selected, setSelected] = useState('');
  const token = useRef('');
  const [message, setMessage] = useState('');
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [fallback, setFallback] = useState(false);
  const [retry, setRetry] = useState(0);
  const [ghost, setGhost] = useState(false);
  const [missed, setMissed] = useState(false);
  const current = useRef(p); current.current = p;
  const env = ['route', 'chase'].includes(beat) ? art.city : ['formula', 'speed', 'arrival', 'average', 'control'].includes(beat) ? art.control : beat === 'junction' ? art.junction : beat === 'safe' ? art.safe : art.exterior;
  const color = ['junction'].includes(beat) ? 'red' : ['speed', 'arrival', 'changing', 'average', 'control'].includes(beat) ? 'amber' : beat === 'safe' ? 'safe' : 'blue';
  const patch = (values: Record<string, number>, extra: StorySceneState = {}) => {
    const props = current.current;
    const next = { ...props.state, ...extra, values: { ...props.state.values, ...values } };
    props.onPatch({ ...next, resolved: trainBeatSolved(beat, next) });
  };
  const finishMotion = useRef(() => {});
  finishMotion.current = () => {
    setPlaying(false);
    if (beat === 'junction') {
      if (current.current.state.values?.switched) patch({ arrived: 1 });
      else { setMissed(true); setMessage('Кеш қалдық. Телеметрияны қайта іске қосып, 7–9 с аралығын күт.'); }
    } else if (beat === 'route') patch({ passed: 1 });
    else if (beat === 'speed' || beat === 'arrival') patch({ tested: 1 });
    else if (beat === 'safe') patch({ stopped: 1 });
    else if (beat === 'chase') patch({ tracked: 1 });
    else patch({ watched: 1 });
  };
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const onMedia = () => setReduced(media.matches), onVisibility = () => setHidden(document.hidden);
    media.addEventListener('change', onMedia); document.addEventListener('visibilitychange', onVisibility);
    return () => { media.removeEventListener('change', onMedia); document.removeEventListener('visibilitychange', onVisibility); };
  }, []);
  useEffect(() => { setLoaded(false); setFallback(false); setFailed(false); }, [env.fallback, retry]);
  useEffect(() => {
    if (!playing || p.paused || hidden || reduced || !loaded) return;
    let frame = 0, previous = 0;
    const tick = (now: number) => {
      const dt = previous ? Math.min(.1, (now - previous) / 1000) : 0; previous = now;
      clockRef.current = Math.min(duration[beat], clockRef.current + dt * (beat === 'arrival' ? 3 : 1));
      setClock(clockRef.current);
      if (clockRef.current >= duration[beat]) finishMotion.current(); else frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick); return () => cancelAnimationFrame(frame);
  }, [playing, p.paused, hidden, reduced, loaded, beat]);
  useEffect(() => {
    if (!ghost || p.paused || hidden) return;
    const timer = setTimeout(() => setGhost(false), 1800); return () => clearTimeout(timer);
  }, [ghost, p.paused, hidden]);
  const start = () => { p.onGesture(); setMessage(''); setMissed(false); clockRef.current = 0; setClock(0); setPlaying(true); };
  const step = () => {
    clockRef.current = Math.min(duration[beat], clockRef.current + 1); setClock(clockRef.current);
    if (clockRef.current === duration[beat]) finishMotion.current();
  };
  const choose = (answer: string, correct: boolean, wrong: string) => {
    p.onGesture(); patch({}, { answer, attempts: (p.state.attempts || 0) + 1, mistakes: (p.state.mistakes || 0) + (correct ? 0 : 1) }); setMessage(correct ? '' : wrong);
  };
  const drop = (slot: string, id = selected) => {
    if (p.paused || solved || !id) return;
    p.onGesture();
    if (beat === 'control') {
      if (slot === 'contact' && id === 'contact') { patch({ brakes: 1 }); setMessage('BRAKES · Команда 24 V / датчик 24 V. Тізбек бүтін.'); }
      setSelected(''); return;
    }
    const expected = beat === 'formula' ? ['distance', 'time'] : ['totalDistance', 'totalTime'];
    const at = slot === 'numerator' ? 0 : 1;
    if (id !== expected[at]) { setMessage(at ? 'Уақыт ұясына бүкіл уақытты орналастыр.' : 'Жол ұясына бүкіл жолды орналастыр.'); return; }
    const order = [...(current.current.state.order || ['', ''])]; order[at] = id; patch({}, { order }); setSelected(''); setMessage('');
  };
  const chip = (id: string, label: string) => <button key={id} className="rt-chip" aria-pressed={selected === id} draggable={!p.paused} onClick={() => { token.current = id; setSelected(id); }} onDragStart={e => { token.current = id; e.dataTransfer.setData('text/plain', id); }} onPointerDown={e => { token.current = id; setSelected(id); e.currentTarget.setPointerCapture(e.pointerId); }} onPointerUp={e => { const target = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('[data-slot]'); if (target) drop(target.dataset.slot!, token.current); }}>{label}</button>;
  const slot = (id: string, label: string, filled: string) => <button data-slot={id} className="rt-slot" onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); drop(id, e.dataTransfer.getData('text/plain')); }} onClick={() => drop(id)} aria-label={label}>{filled || label}</button>;
  const motionButton = (label = 'Қозғалысты бақылау') => <button onClick={start} disabled={playing || solved}>{label}</button>;
  const telemetry = junctionTelemetry(clock);
  const done = beat === 'route' ? v.passed : ['speed', 'arrival'].includes(beat) ? v.tested : beat === 'safe' ? v.stopped : beat === 'chase' ? v.tracked : v.watched;
  const sampleTime = done && !playing ? duration[beat] : clock;
  const trainX = beat === 'changing' ? 35 + changingTelemetry(sampleTime).position / 340 * 230 : beat === 'speed' ? 35 + (v.speed || 10) * sampleTime / 200 * 230 : beat === 'safe' ? 35 + (30 * sampleTime - 3 * sampleTime * sampleTime) * 2 : beat === 'arrival' ? 35 + sampleTime / 30 * 230 : 35 + sampleTime / Math.max(1, duration[beat]) * 230;
  const openGhost = () => { p.onGesture(); setGhost(true); patch({ ghost: 1 }); };
  const switchRoute = () => {
    if (!playing || v.switched) return;
    p.onGesture();
    if (canSwitch(clockRef.current)) { patch({ switched: 1, switchTime: clockRef.current }); setMessage('Бұрылыс бекітілді. Пойыздың өтуін бақыла.'); }
    else { setPlaying(false); setMissed(true); setMessage(clockRef.current < 7 ? 'Ерте: бағыт арнасы әлі жабық. Қайта байқап көр.' : 'Кеш: қауіпсіз терезе жабылды. Қайта байқап көр.'); }
  };
  return <main className={`rt-shell rt-${color} ${p.paused || hidden ? 'rt-paused' : ''}`} data-train-beat={beat} data-playing={playing}>
    <picture className="rt-art" key={env.fallback + retry}>{!fallback && <source type="image/webp" srcSet={env.srcSet} sizes="100vw"/>}<img src={env.fallback} alt={env.alt} onLoad={() => setLoaded(true)} onError={() => { if (!fallback) setFallback(true); else setFailed(true); }} fetchPriority="high"/></picture><div className="rt-vignette"/>
    <header className="rt-header"><button onClick={p.onExit}>← NEXUS</button><div><span>PROJECT ZERO / CH02</span><strong>RUNAWAY TRAIN</strong></div><span>{String(p.index + 1).padStart(2, '0')} / 12</span><button aria-label="Дыбыс" onClick={p.onAudio}>{p.muted ? 'Дыбыс: off' : 'Дыбыс: on'}</button><button onClick={p.onPause}>{p.paused ? 'Жалғастыру' : 'Пауза'}</button></header>
    {failed && <div role="alert" className="rt-error">Көрініс жүктелмеді. <button onClick={() => setRetry(n => n + 1)}>Қайта жүктеу</button></div>}
    <section className="rt-stage"><div className="rt-eyebrow">NEXUS TRANSIT AUTHORITY · ROUTE 02</div><h1>{p.scene.title}</h1>
      {p.paused ? <div className="rt-panel"><h2>Пауза</h2><p>Телеметрия мен уақыт тоқтатылды.</p></div> : <>
        {['route', 'observe', 'compare', 'speed', 'arrival', 'changing', 'safe', 'chase'].includes(beat) && <div className="rt-telemetry">
          <div className="rt-readout"><span>{beat === 'changing' ? `${changingTelemetry(sampleTime).speed.toFixed(1)} м/с` : beat === 'speed' ? `${v.speed || 10} м/с` : beat === 'safe' ? `${Math.max(0,30-6*sampleTime).toFixed(0)} м/с` : beat === 'chase' ? 'UNKNOWN SIGNAL MOVING' : 'LIVE TELEMETRY'}</span><strong>{sampleTime.toFixed(1)} s {beat === 'arrival' ? '· Модель ×3' : ''}</strong></div>
          <svg viewBox="0 0 300 105" aria-label="Пойыз қозғалысының телеметриясы"><path d="M20 45H285" className="rt-rail"/>{beat === 'compare' && <path d="M20 82H285" className="rt-rail"/>}
            {beat === 'route' && <><path d="M170 10V55" className="rt-station"/><text x="170" y="8">STATION</text></>}
            {beat === 'chase' ? <circle cx={trainX} cy="45" r="5" fill="#a6e4df"/> : <TrainSprite x={trainX} y={beat === 'compare' ? 37 : 40} label={beat === 'compare' ? 'A' : ''}/>}
            {beat === 'compare' && <TrainSprite x={35 + sampleTime / 6 * 230 * 70 / 120} y={77} label="B" amber/>}
            {beat === 'observe' && [0, 50, 100].map((x,i)=><g key={x} role="button" tabIndex={0} aria-label={'Орын '+x+' м'} onClick={()=>{if(!v.watched&&clock===0&&x===0)patch({start:1});else if(v.watched&&x===100)patch({finish:1});else setMessage('Алдымен 0 с кезіндегі, содан кейін 5 с кезіндегі орнын белгіле.');}} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();if(x===0&&clock===0)patch({start:1});else if(v.watched&&x===100)patch({finish:1});}}}><circle cx={35+i*115} cy="67" r="12" fill="transparent"/><circle cx={35+i*115} cy="67" r="3" fill={(x===0&&v.start||x===100&&v.finish)?'#f4c07c':'#6da5b5'}/><text x={35+i*115} y="91">{x} м</text></g>)}
            {beat === 'changing' && <><path d="M143 58V78M265 58V78" className="rt-station"/><text x="143" y="93">5 s · 160 м</text><text x="262" y="93">10 s · 340 м</text></>}
          </svg>
          {beat === 'route' && (v.passed ? <p className="rt-warning">BRAKE RESPONSE: NONE</p> : motionButton('Сигналды ойнату'))}
          {beat === 'observe' && <><p>{v.watched ? '5 s · 100 м · соңғы орнын белгіле' : '0 s · бастапқы орнын белгіле'}</p><button disabled={!v.start || playing || !!v.watched} onClick={start}>5 секундты бақылау</button></>}
          {beat === 'compare' && <>{motionButton('Екі пойызды іске қосу')}{!!v.watched && <div className="rt-actions"><button onClick={()=>choose('A',true,'')}>A · 120 м / 6 с</button><button onClick={()=>choose('B',false,'Екі поезд бірдей 6 секунд қозғалды. Қайсысы көбірек жол жүрді?')}>B · 70 м / 6 с</button></div>}</>}
          {beat === 'speed' && <><p>DIAGNOSTICS · 300 м / 10 с · қауіпті учаскеге 600 м</p><label>Жылдамдық: {v.speed || 10} м/с<input type="range" aria-label="Жылдамдықты баптау" min="10" max="40" step="10" value={v.speed || 10} disabled={playing} onChange={e=>patch({speed:Number(e.target.value),tested:0})}/></label><button disabled={playing||solved} onClick={()=>{if(v.speed===30)start();else setMessage('10 секундтағы 300 метрді әр секундқа бірдей бөл.');}}>Жылдамдықты тексеру</button></>}
          {beat === 'arrival' && <><p>STATION · 900 м · 30 м/с</p><label>Перехват: {v.timer || 20} s<input type="range" aria-label="Перехват таймері" min="20" max="40" step="10" value={v.timer || 20} disabled={playing} onChange={e=>patch({timer:Number(e.target.value),tested:0})}/></label><button disabled={playing||solved} onClick={()=>{if(v.timer===30)start();else setMessage('Пойыз әр секундта 30 м жүреді. 900 метрге қанша секунд керек?');}}>Таймерді іске қосу</button></>}
          {beat === 'changing' && <>{motionButton('Телеметрияны салыстыру')}<div className="rt-intervals"><span>0–5 s · 160 м</span><span>5–10 s · 180 м</span></div></>}
          {beat === 'safe' && <>{!v.stopped ? motionButton('Аялдауды бақылау') : <><p className="rt-success">ЖОЛАУШЫЛАР ҚАУІПСІЗ</p><button onClick={openGhost}>Белгісіз файлды ашу</button></>}{ghost && <strong className="rt-ghost">GHOST</strong>}</>}
          {beat === 'chase' && <>{!solved ? motionButton('Сигнал бағытын анықтау') : <div className="rt-victory"><span>MISSION COMPLETE</span><h2>RUNAWAY TRAIN</h2><p>жол ✓ · уақыт ✓ · жылдамдық ✓<br/>орташа жылдамдық ✓ · қозғалысты болжау ✓</p><strong>ZERO SIGNAL FRAGMENT 02</strong>{p.completion && <p>+{p.completion.xp} XP{p.completion.xp===0?' · қайта ойнау':''}</p>}</div>}</>}
        </div>}
        {(beat === 'formula' || beat === 'average') && <div className="rt-panel rt-analysis"><span>ANALYSIS / {beat === 'formula' ? 'ONE SECOND' : 'FULL JOURNEY'}</span>{beat === 'average' && <div className="rt-segments"><span>A → B<br/>200 м · 10 s</span><span>B → C<br/>400 м · 10 s</span></div>}
          <div className="rt-equation"><strong>ЖЫЛДАМДЫҚ</strong><b>=</b><div>{slot('numerator','Жол ұясы',p.state.order?.[0] ? beat==='formula'?'ЖОЛ':'600 м':'')}<hr/>{slot('denominator','Уақыт ұясы',p.state.order?.[1] ? beat==='formula'?'УАҚЫТ':'20 s':'')}</div></div>
          <div className="rt-actions">{beat==='formula' ? [chip('time','УАҚЫТ'),chip('distance','ЖОЛ')] : [chip('totalTime','Барлық уақыт · 20 s'),chip('segment','Бір учаске · 200 м'),chip('totalDistance','Барлық жол · 600 м')]}</div><p>Модульді сүйре немесе модульді, содан кейін ұяны бас.</p>{solved && <div className="rt-formula">{beat==='formula'?'v = s / t':'vорташа = 600 / 20 = 30 м/с'}</div>}
        </div>}
        {beat === 'control' && <div className="rt-panel"><div className="rt-modules"><section><h2>BRAKES</h2><p>Команда 24 V ↔ датчик 24 V</p>{chip('contact','Контакт')}{slot('contact','Тежегіш контактісі',v.brakes?'CONNECTED ✓':'')}</section><section><h2>ENGINE</h2><p>Эталон: 24 V</p><label>Датчик: {v.voltage||18} V<input aria-label="Қозғалтқыш көрсеткіші" type="range" min="18" max="30" step="2" value={v.voltage||18} onChange={e=>patch({voltage:Number(e.target.value),engine:0})}/></label><button onClick={()=>{if(v.voltage===24)patch({engine:1});else setMessage('Көрсеткішті эталонмен теңестір.');}}>{v.engine?'ENGINE OK ✓':'Көрсеткіштерді салыстыру'}</button></section><section><h2>ROUTE</h2><p>Резервтік арна: 42 MHz</p><input aria-label="Бағыт арнасы" type="range" min="38" max="46" step="1" value={v.frequency||38} onChange={e=>patch({frequency:Number(e.target.value),route:0,log:0})}/><p>{v.frequency||38} MHz</p><button onClick={()=>{if(v.frequency===42)patch({route:1});else setMessage('Арнаны 42 MHz жиілігіне дәл келтір.');}}>{v.route?'CHANNEL ONLINE ✓':'Арнаны қалпына келтіру'}</button></section></div><button disabled={!v.brakes||!v.engine||!v.route} onClick={()=>patch({log:1})}>Басқару журналын ашу</button>{!!v.log && <div className="rt-log">BRAKES: OK<br/>ENGINE: OK<br/><strong>ROUTE COMMAND: EXTERNAL OVERRIDE</strong></div>}</div>}
        {beat === 'junction' && <div className="rt-panel rt-junction"><div className="rt-readout"><span>30 м/с · {telemetry.remaining.toFixed(0)} м қалды</span><strong data-testid="junction-clock">{clock.toFixed(1)} s</strong></div><svg viewBox="0 0 300 130" aria-label="Авариялық бұрылыс"><path d="M20 80H285" className="rt-blocked"/><path d="M20 80H225Q245 80 255 35H290" className={v.switched?'rt-safe-line':'rt-rail'}/><rect x="275" y="67" width="8" height="26" fill="#ed6d69"/><text x="255" y="110">CLOSED</text><text x="255" y="20">SAFE ZONE</text><TrainSprite x={clock<=10?35+clock/10*190:225+(clock-10)*22} y={v.switched&&clock>10?75-(clock-10)*22:75}/></svg><p className={telemetry.open?'rt-success':'rt-warning'}>{v.switched?'БҰРЫЛЫС БЕКІТІЛДІ':telemetry.open?'АРНА АШЫҚ · ҚАЗІР АУЫСТЫР':'АРНА ЖАБЫҚ · ТЕРЕЗЕ 7–9 s'}</p><div className="rt-actions"><button disabled={playing||solved} onClick={start}>{missed?'Қайта байқап көру':'Телеметрияны іске қосу'}</button><button className="rt-primary" disabled={!playing||!!v.switched} onClick={switchRoute}>БҰРЫЛЫСТЫ ҚОСУ</button></div></div>}
        {playing && reduced && <button className="rt-step" onClick={step}>Келесі секунд +1</button>}
      </>}
    </section>
    <footer className="rt-dialogue"><span>{p.scene.characterId?.toUpperCase()}</span><p>{beat === 'control' && !v.log ? 'Үш модульді тексерейік.' : beat === 'safe' && !v.stopped ? 'Авариялық тежеу іске қосылды.' : p.scene.speakerText}</p><small>{beat === 'safe' && !v.stopped ? 'Пойыздың толық тоқтауын күт.' : p.scene.narration?.[0]}</small><div className="rt-discovery" role="status">{solved ? discoveries[beat] : message}</div>
      {p.saveError && <p role="alert" className="rt-error">{p.saveError}</p>}
      {!p.paused && (beat === 'chase' ? <button className="rt-primary" disabled={!solved||p.finishing} onClick={p.completion ? p.onNext || p.onExit : p.onFinish}>{p.finishing?'Сақталуда…':p.completion?'CH03 · THE CHASE →':p.saveError?'Қайта сақтау':'Фрагментті сақтау · +60 XP'}</button> : <button className="rt-primary" disabled={!solved} onClick={p.onContinue}>{beat==='route'?'ПОЙЫЗҒА ҚОСЫЛУ':'Жалғастыру →'}</button>)}
    </footer>
  </main>;
}
