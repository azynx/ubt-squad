import React, { useEffect, useRef, useState } from 'react';
import type { StoryScene, StorySceneState } from '../../types/story';
import { EPISODE_ZERO_ENVIRONMENTS as art } from '../../data/story/episodeZeroEnvironment';
import { clampEpisodePoint, connectEpisodeModule, episodeAtTarget, episodeRoute, EPISODE_START, EPISODE_TARGET, HOTSPOTS, isEpisodeReconstruction, POWER_SEQUENCE, type EpisodePoint } from '../../utils/episodeZero';
import './episodeZero.css';

interface Props {
  scene: StoryScene; state: StorySceneState; index: number; paused: boolean; muted: boolean;
  finishing: boolean; completion: { xp: number } | null; saveError: string;
  onPatch: (patch: StorySceneState) => void; onAttempt: (answer: string, correct: boolean, expected: string) => void;
  onGesture: () => void; onContinue: () => void; onFinish: () => void; onRetrySave: () => void;
  onPause: () => void; onAudio: () => void; onExit: () => void; onNext?: () => void;
}
type Motion = 'reboot' | 'lift' | 'straight' | 'curve' | 'anomaly' | 'zero';
const durations: Record<Motion, number> = { reboot: 22, lift: 3, straight: 7, curve: 9, anomaly: 8, zero: 7 };
const hotspotData = [
  { id: 'window', name: 'Терезе', x: 47, y: 31, line: 'NEXUS әлі тыныш. Бірақ алыстағы бір сектордың шамдары сөнген.' },
  { id: 'console', name: 'Консоль', x: 13, y: 48, line: 'Консоль жауап бермейді. Қуат тізбегінде үш бос ұя бар.' },
  { id: 'desk', name: 'Үстел', x: 75, y: 70, line: 'Үш қуат модулі осында. Әрқайсысының пішіні өз ұясына сәйкес келеді.' },
  { id: 'drone', name: 'Дрон', x: 88, y: 60, line: 'Кішкентай серігіміз ұйықтап жатыр. Алдымен қуатты қайтарайық.' },
];
const modules: Record<string, { symbol: string; name: string }> = { cell: { symbol: '●', name: 'Қуат ұяшығы' }, link: { symbol: '◆', name: 'Жалғағыш' }, core: { symbol: '▲', name: 'Басқару модулі' } };
const fragments = [{ id: 'position', label: 'Орны өзгерді' }, { id: 'start', label: 'Бастапқы орын' }, { id: 'finish', label: 'Соңғы орын' }];
function routePath(curve: boolean) {
  return Array.from({ length: 61 }, (_, i) => { const p = episodeRoute(i / 60, curve); return `${i ? 'L' : 'M'}${p.x * 10},${p.y * 5.6}`; }).join(' ');
}
function DroneArt() {
  return <svg viewBox="0 0 130 90" aria-hidden="true"><ellipse cx="65" cy="80" rx="28" ry="5" fill="#081726" opacity=".6"/><path d="M35 50L8 35L3 39L30 59M95 50L122 35L127 39L100 59" stroke="#b7b0a0" strokeWidth="7"/><ellipse cx="17" cy="33" rx="15" ry="7" fill="#172a38" stroke="#d9b982" strokeWidth="3"/><ellipse cx="113" cy="33" rx="15" ry="7" fill="#172a38" stroke="#d9b982" strokeWidth="3"/><path d="M29 43Q32 17 65 16Q98 17 101 43L92 63Q65 75 38 63Z" fill="#ddd4bb" stroke="#6d7e88" strokeWidth="2"/><path d="M35 45Q65 55 95 45L91 58Q65 69 39 58Z" fill="#243b4b"/><ellipse cx="65" cy="43" rx="17" ry="10" fill="#172e3b"/><ellipse cx="65" cy="43" rx="10" ry="5" fill="#a0ece6"/><path d="M49 23Q65 20 81 23" fill="none" stroke="#fff7dc" strokeWidth="3"/><path d="M45 66L41 74M85 66L89 74" stroke="#d9b982" strokeWidth="4"/></svg>;
}
export function EpisodeZero(props: Props) {
  const { scene, state, paused, muted, completion, finishing, onPatch, onAttempt, onGesture } = props;
  const beat = scene.episodeZero!;
  const stored = state.values || {};
  const [loaded, setLoaded] = useState(false);
  const [failedImage, setFailedImage] = useState(false);
  const [imageRetry, setImageRetry] = useState(0);
  const [focus, setFocus] = useState<string | null>(null);
  const [selectedModule, setSelectedModule] = useState<string | null>(null);
  const [slot, setSlot] = useState(0);
  const [message, setMessage] = useState('');
  const [route, setRoute] = useState<'straight' | 'curve'>(stored.curve ? 'curve' : 'straight');
  const [scrub, setScrub] = useState(stored.straight || stored.curve ? 1 : 0);
  const [position, setPosition] = useState<EpisodePoint>(() => clampEpisodePoint({ x: stored.x ?? EPISODE_START.x, y: stored.y ?? EPISODE_START.y }));
  const [selectedDrone, setSelectedDrone] = useState(false);
  const [motion, setMotion] = useState<Motion | null>(null);
  const [clock, setClock] = useState(0);
  const clockRef = useRef(0);
  const field = useRef<HTMLDivElement>(null);
  const drag = useRef(false);
  const dragOrigin = useRef({ x: 0, y: 0 });
  const dragMoved = useRef(false);
  const [hidden, setHidden] = useState(document.hidden);
  const [reduced, setReduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const stopped = paused || hidden;
  const callbacks = useRef(props); callbacks.current = props;
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const change = () => setReduced(media.matches), visibility = () => setHidden(document.hidden);
    media.addEventListener('change', change); document.addEventListener('visibilitychange', visibility);
    return () => { media.removeEventListener('change', change); document.removeEventListener('visibilitychange', visibility); };
  }, []);
  const patch = (values: Record<string, number>, extra: StorySceneState = {}) => onPatch({ values: { ...stored, ...values }, ...extra });
  const motionEnd = useRef<(kind: Motion) => void>(() => {});
  motionEnd.current = kind => {
    const next = callbacks.current;
    const values = next.state.values || {};
    if (kind === 'reboot' || kind === 'lift' || kind === 'anomaly' || kind === 'zero') next.onPatch({ resolved: true, values: { ...values, watched: 1 } });
    else if (beat === 'observe') next.onPatch({ values: { ...values, observed: 1 } });
    else {
      const both = !!values[kind === 'straight' ? 'curve' : 'straight'];
      next.onPatch({ values: { ...values, [kind]: 1 }, resolved: both });
      if (both) setMessage('Соңғы орны бірдей. Бірақ жүрген жолы мен траекториясы әртүрлі.');
    }
    setMotion(null); setScrub(1);
  };
  useEffect(() => {
    if (!motion || stopped || !loaded) return;
    if (reduced) { clockRef.current = 1; setClock(1); motionEnd.current(motion); return; }
    let frame = 0, previous: number | undefined;
    const tick = (now: number) => {
      if (previous !== undefined) clockRef.current = Math.min(1, clockRef.current + Math.min(now - previous, 100) / (durations[motion] * 1000));
      previous = now; setClock(clockRef.current);
      if (clockRef.current === 1) motionEnd.current(motion);
      else frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [motion, stopped, loaded, reduced]);
  const start = (kind: Motion) => { onGesture(); setMessage(''); clockRef.current = 0; setClock(0); setScrub(0); setMotion(kind); };
  useEffect(() => {
    if (loaded && !state.resolved && !motion && (beat === 'blackout' || beat === 'zero')) {
      clockRef.current = 0; setClock(0); setMotion(beat === 'blackout' ? 'reboot' : 'zero');
    }
  }, [loaded, beat, state.resolved]);
  const skip = () => { if (!motion) return; onGesture(); clockRef.current = 1; setClock(1); motionEnd.current(motion); };
  const attempt = (answer: string, correct: boolean, expected: string, extra: StorySceneState = {}) => {
    onGesture(); onAttempt(answer, correct, expected);
    onPatch({ attempts: (state.attempts || 0) + 1, mistakes: (state.mistakes || 0) + (correct ? 0 : 1), answer, ...extra });
  };
  const connect = (moduleId: string, target: number) => {
    if (stopped || state.resolved) return;
    const order = state.order || [];
    const next = target === order.length ? connectEpisodeModule(order, moduleId) : null;
    if (!next) { setMessage('Бұл ұяға басқа пішін керек. Жарық белгіге қарап, солдан оңға жалға.'); attempt(moduleId, false, POWER_SEQUENCE[order.length]); return; }
    onGesture(); onPatch({ order: next, explored: true }); setSelectedModule(null); setMessage(next.length === 3 ? 'Үш байланыс дайын. Қуатты қос.' : 'Байланыс орнықты. Келесі ұяны жалға.');
  };
  const inspect = (id: string) => {
    if (stopped) return;
    onGesture(); setFocus(id); setMessage(hotspotData.find(h => h.id === id)!.line);
    const inspected = [...new Set([...(state.inspected || []), id])];
    onPatch({ inspected, resolved: HOTSPOTS.every(h => inspected.includes(h)) });
  };
  const moveTo = (point: EpisodePoint, check: boolean) => {
    const next = clampEpisodePoint(point); setPosition(next);
    if (check) {
      const correct = episodeAtTarget(next);
      const saved = correct ? EPISODE_TARGET : next;
      setPosition(saved); setSelectedDrone(false);
      attempt(`${next.x.toFixed(1)},${next.y.toFixed(1)}`, correct, `${EPISODE_TARGET.x},${EPISODE_TARGET.y}`, { values: { ...stored, ...saved }, resolved: correct });
      setMessage(correct ? 'Жетті. Бастапқы орыннан соңғы орынға бағытталған жебе — орын ауыстыру бағыты.' : 'Дрон қозғалды, бірақ белгіге әлі жеткен жоқ. Жарық нүктеге қарай жылжыт.');
    }
  };
  const pointFromEvent = (event: React.PointerEvent): EpisodePoint => {
    const box = field.current!.getBoundingClientRect();
    return { x: (event.clientX - box.left) / box.width * 100, y: (event.clientY - box.top) / box.height * 100 };
  };
  const trace = (value: number) => {
    if (stopped || motion) return;
    onGesture(); const t = Math.max(0, Math.min(1, value)); setScrub(t);
    if (t >= .99) motionEnd.current(route);
  };
  const place = (id: string, target = slot) => {
    if (stopped || state.resolved || !fragments.some(f => f.id === id)) return;
    onGesture(); const order = Array.from({ length: 3 }, (_, i) => state.order?.[i] || '');
    const previous = order.indexOf(id); if (previous >= 0) order[previous] = order[target]; order[target] = id;
    onPatch({ order }); setSlot(Math.min(2, target + 1)); setMessage('');
  };
  const isBay = ['activate', 'observe', 'paths', 'drag', 'challenge'].includes(beat);
  const envKey = focus === 'window' ? 'window' : focus === 'drone' ? 'bay' : isBay ? 'bay' : ['anomaly', 'zero'].includes(beat) ? 'alert' : 'room';
  const environment = art[envKey];
  const showDrone = ['activate', 'observe', 'paths', 'drag', 'anomaly', 'zero'].includes(beat);
  const t = motion ? clock : ((beat === 'observe' && stored.observed) || (['activate', 'anomaly'].includes(beat) && state.resolved)) ? 1 : scrub;
  let drone = beat === 'drag' ? position : beat === 'activate' ? { x: 22, y: 56 - t * 8 } : beat === 'zero' ? { x: 64, y: 45 } : episodeRoute(t, route === 'curve');
  if (beat === 'anomaly') drone = { x: 20 + t * 55, y: 58 - (t > .42 ? 16 : 0) };
  const powerOn = beat === 'power' && state.resolved;
  const dark = beat === 'blackout' ? (state.resolved ? 0 : 1 - Math.max(0, (clock - .18) / .82)) : beat === 'look' || (beat === 'power' && !powerOn) ? .25 : 0;
  let dialogue = message || scene.speakerText;
  let speaker = scene.characterId?.toUpperCase();
  if (beat === 'blackout' && (clock > .55 || state.resolved)) { speaker = 'KAI'; dialogue = 'Естіп тұрсың ба? Жақсы. Бізде кішкентай проблема бар.'; }
  if (beat === 'observe' && state.resolved) dialogue = 'Дронның түсі сол қалпында. Оның орны өзгерді — біз қозғалысты байқадық.';
  if (beat === 'paths' && state.resolved) dialogue = 'Соңғы орны бірдей. Бірақ жүрген жолы мен траекториясы әртүрлі.';
  if (beat === 'anomaly' && state.resolved) { speaker = 'ARIA'; dialogue = 'Қозғалыс пен навигация сигналы сәйкес емес. Физика заңдары емес, жүйе көрсеткіші бұзылған.'; }
  const environmentView = <div className={`ep-environment ${focus ? 'ep-focus-' + focus : ''}`}>
        <picture key={environment.src + imageRetry}><source type="image/webp" srcSet={environment.srcSet} sizes={beat === 'look' && !focus ? '(max-width: 800px) 1200px, 100vw' : '100vw'}/><img src={environment.fallback} sizes={beat === 'look' && !focus ? '(max-width: 800px) 1200px, 100vw' : '100vw'} alt={environment.alt} draggable={false} fetchPriority="high" onLoad={() => { setLoaded(true); setFailedImage(false); }} onError={() => { setFailedImage(true); setLoaded(false); }}/></picture>
      </div>;
  return <div className={`episode-zero ep-scene-${beat} ${stopped ? 'ep-stopped' : ''} ${reduced ? 'ep-reduced' : ''}`} data-episode-beat={beat}>
    <header className="ep-hud"><div className="ep-brand"><span>PROJECT ZERO</span><small>EPISODE 00 <i/> {String(props.index + 1).padStart(2, '0')} / 10</small></div><div className="ep-hud-actions"><button onClick={props.onAudio} aria-label={muted ? 'Дыбысты қосу' : 'Дыбысты өшіру'} aria-pressed={!muted}>{muted ? '♪ Өшірулі' : '♪ Қосулы'}</button><button onClick={props.onPause} aria-label={paused ? 'Жалғастыру' : 'Пауза'}>{paused ? '▶' : 'Ⅱ'}</button></div><div className="ep-progress" aria-label={`Эпизод барысы: ${props.index + 1}/10`}><span style={{ width: `${(props.index + 1) * 10}%` }}/></div></header>
    <main className="ep-stage" aria-label={scene.title}>
      {beat === 'look' && !focus ? <div className="ep-room-pan" aria-label="Бөлмені көлденең сырғытып қара" tabIndex={0}><div className="ep-room-surface">{environmentView}<div className="ep-hotspots">{hotspotData.map(h => <button key={h.id} style={{ left: h.x + '%', top: h.y + '%' }} className="ep-hotspot" aria-label={h.name} onClick={() => inspect(h.id)}><b>{state.inspected?.includes(h.id) ? '✓' : '+'}</b><span>{h.name}</span></button>)}</div></div></div> : environmentView}
      <div className="ep-shade"/>
      <div className="ep-blackout" style={{ opacity: dark }}/>
      {!loaded && !failedImage && <div className="ep-loading" role="status">Модульге қосылу…</div>}
      {failedImage && <div className="ep-loading" role="alert">Көрініс жүктелмеді.<button onClick={() => { setFailedImage(false); setImageRetry(n => n + 1); }}>Қайта жүктеу</button></div>}
      <div className="ep-scene-caption"><span>NEXUS / ЗЕРТТЕУ МОДУЛІ 03</span><h1>{scene.title}</h1></div>
      {loaded && <>
        {beat === 'blackout' && <div className="ep-reboot" aria-hidden="true"><span>03</span><p>{clock < .55 && !state.resolved ? 'БАЙЛАНЫС ҚАЛПЫНА КЕЛУДЕ' : 'БАЙЛАНЫС ОРНАТЫЛДЫ'}</p><div><i style={{ width: `${state.resolved ? 100 : clock * 100}%` }}/></div></div>}
        {beat === 'look' && !focus && <span className="ep-pan-hint">← Бөлмені сырғытып қара →</span>}
        {beat === 'look' && focus && <button className="ep-back-to-room" onClick={() => { setFocus(null); setMessage('Бөлмедегі басқа нысандарды да қарап шық.'); }}>← Бөлмеге оралу</button>}
        {beat === 'power' && <section className={'ep-power ' + (powerOn ? 'ep-powered' : '')} aria-label="Қуат тізбегі">
          <div className="ep-connection-line"/><div className="ep-sockets">{POWER_SEQUENCE.map((id, i) => <button key={id} className={'ep-socket ' + (state.order?.includes(id) ? 'ep-connected' : '')} data-power-slot={i} aria-label={`Қуат ұясы ${i + 1}`} disabled={stopped || state.resolved} onClick={() => selectedModule && connect(selectedModule, i)}><small>0{i + 1}</small><b>{modules[id].symbol}</b><span>{state.order?.includes(id) ? 'Қосылды' : 'Бос ұя'}</span></button>)}</div>
          {!powerOn && <div className="ep-modules">{['core', 'cell', 'link'].map(id => <button key={id} className="ep-module" disabled={state.order?.includes(id) || stopped} aria-pressed={selectedModule === id} aria-label={modules[id].name} onClick={() => setSelectedModule(id)} onPointerDown={e => { setSelectedModule(id); e.currentTarget.setPointerCapture(e.pointerId); }} onPointerUp={e => { const target = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('[data-power-slot]'); if (target) connect(id, Number(target.dataset.powerSlot)); }}><b>{modules[id].symbol}</b><span>{modules[id].name}</span></button>)}</div>}
          <button className="ep-power-switch" disabled={state.order?.length !== 3 || stopped || powerOn} onClick={() => { onGesture(); patch({ powered: 1 }, { resolved: true }); setMessage('KAI: Міне, жақсырақ! Жүйе тұрақтанып келеді.'); }}>⏻ {powerOn ? 'ҚУАТ БАР' : 'ҚУАТТЫ ҚОСУ'}</button>
        </section>}
        {showDrone && <div className="ep-flight-field" ref={field}>
          {['observe', 'paths', 'drag', 'anomaly'].includes(beat) && <svg className="ep-route-lines" viewBox="0 0 1000 560" preserveAspectRatio="none" aria-hidden="true">
            {beat !== 'drag' && <path d={routePath(false)} className="ep-guide"/>}
            {(beat === 'paths' || beat === 'anomaly') && <path d={routePath(true)} className="ep-guide"/>}
            {(stored.straight || (motion === 'straight') || (beat === 'observe' && stored.observed)) && <path d={routePath(false)} className="ep-trace" pathLength="1" strokeDasharray={motion === 'straight' ? 1 : undefined} strokeDashoffset={motion === 'straight' ? 1 - clock : undefined}/>}
            {(stored.curve || motion === 'curve') && <path d={routePath(true)} className="ep-trace ep-curve" pathLength="1" strokeDasharray={motion === 'curve' ? 1 : undefined} strokeDashoffset={motion === 'curve' ? 1 - clock : undefined}/>}
            {beat === 'drag' && <><defs><marker id="ep-direction" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><polygon points="0,0 10,5 0,10" fill="#83d9d2"/></marker></defs><path d={`M200 324.8 L${position.x * 10} ${position.y * 5.6}`} className="ep-trace" markerEnd="url(#ep-direction)"/></>}
            {beat === 'anomaly' && (motion || state.resolved) && <path d="M200 325L390 325L445 233L750 233" className="ep-fault-trace"/>}
          </svg>}
          {['observe', 'paths', 'drag'].includes(beat) && <><span className="ep-marker ep-start" style={{ left: '20%', top: '58%' }}>A<small>Бастау</small></span><button className="ep-marker ep-target" aria-label="Мақсат белгісі" style={{ left: (beat === 'drag' ? EPISODE_TARGET.x : 79) + '%', top: (beat === 'drag' ? EPISODE_TARGET.y : 58) + '%' }} onClick={() => { if (beat === 'drag' && selectedDrone && !stopped && !state.resolved) moveTo(EPISODE_TARGET, true); }}><b>◎</b><small>{beat === 'drag' ? 'Мақсат' : 'Мәре'}</small></button></>}
          <button className={'ep-drone ' + (motion === 'lift' ? 'ep-lifting' : '')} data-testid="episode-drone" data-x={drone.x.toFixed(2)} data-y={drone.y.toFixed(2)} style={{ left: drone.x + '%', top: drone.y + '%' }} aria-label={beat === 'activate' ? 'Дронды іске қосу' : 'Дрон'} aria-pressed={beat === 'drag' ? selectedDrone : undefined} disabled={stopped || !!motion || ((beat === 'drag' || beat === 'activate') && !!state.resolved)} onClick={() => { if (beat === 'activate') start('lift'); else if (beat === 'drag') setSelectedDrone(true); }} onPointerDown={e => { if (!['drag', 'paths'].includes(beat) || motion || stopped || state.resolved) return; onGesture(); drag.current = true; dragMoved.current = false; dragOrigin.current = { x: e.clientX, y: e.clientY }; e.currentTarget.setPointerCapture(e.pointerId); }} onPointerMove={e => { if (!drag.current || stopped) return; if (Math.hypot(e.clientX - dragOrigin.current.x, e.clientY - dragOrigin.current.y) > 5) dragMoved.current = true; if (!dragMoved.current) return; const p = pointFromEvent(e); if (beat === 'drag') moveTo(p, false); else trace((p.x - 20) / 59); }} onPointerUp={e => { if (!drag.current) return; drag.current = false; if (stopped || !dragMoved.current) return; const p = pointFromEvent(e); if (beat === 'drag') moveTo(p, true); else trace((p.x - 20) / 59); }} onPointerCancel={() => { drag.current = false; }} onKeyDown={e => { if (beat !== 'drag' || state.resolved || stopped) return; const delta: Record<string, EpisodePoint> = { ArrowLeft: { x: -5, y: 0 }, ArrowRight: { x: 5, y: 0 }, ArrowUp: { x: 0, y: -5 }, ArrowDown: { x: 0, y: 5 } }; if (delta[e.key]) { e.preventDefault(); moveTo({ x: position.x + delta[e.key].x, y: position.y + delta[e.key].y }, false); } if (e.key === 'Enter') { e.preventDefault(); moveTo(position, true); } }}><DroneArt/></button>
          {beat === 'activate' && !state.resolved && !motion && <span className="ep-object-hint">Платформаны түрт</span>}
          {beat === 'paths' && <div className="ep-route-controls"><div><button aria-pressed={route === 'straight'} disabled={!!motion || stopped} onClick={() => { setRoute('straight'); setScrub(0); }}>Түзу жол {stored.straight ? '✓' : ''}</button><button aria-pressed={route === 'curve'} disabled={!!motion || stopped} onClick={() => { setRoute('curve'); setScrub(0); }}>Доға жол {stored.curve ? '✓' : ''}</button></div><label>Дронды маршрутпен жүргіз<input type="range" min="0" max="100" step="1" aria-label="Маршрутпен жүргізу" disabled={!!motion || stopped} value={Math.round(t * 100)} onChange={e => trace(Number(e.target.value) / 100)}/></label></div>}
        </div>}
        {beat === 'challenge' && <section className="ep-reconstruction" aria-label="Қозғалысты қалпына келтіру"><div className="ep-proof-diagram"><span>A</span><i>→</i><span>B</span></div><div className="ep-proof-slots">{[0, 1, 2].map(i => <button key={i} aria-label={`Дәлел ұясы ${i + 1}`} aria-pressed={slot === i} disabled={stopped || state.resolved} onClick={() => setSlot(i)} onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); place(e.dataTransfer.getData('text/plain'), i); }}><small>0{i + 1}</small>{fragments.find(f => f.id === state.order?.[i])?.label || 'Үзінді қой'}</button>)}</div><div className="ep-proof-pieces">{fragments.map(f => <button key={f.id} draggable={!state.resolved && !stopped} disabled={stopped || state.resolved} onDragStart={e => e.dataTransfer.setData('text/plain', f.id)} onClick={() => place(f.id)}>{f.label}</button>)}</div></section>}
        {beat === 'anomaly' && state.resolved && <div className="ep-anomaly-label"><span>СИГНАЛ СӘЙКЕС ЕМЕС</span><small>Навигация арнасы үзілді</small></div>}
        {beat === 'zero' && <div className="ep-zero-title"><span>СӘЙКЕССІЗДІК АНЫҚТАЛДЫ</span><h2>ZERO<br/>EVENT</h2><p>PROJECT ZERO ІСКЕ ҚОСЫЛДЫ</p></div>}
      </>}
      {paused && <div className="ep-pause" role="dialog" aria-modal="true" aria-label="Эпизод кідіртілді"><span>EPISODE 00</span><h2>Бір тыныс ал.</h2><p>Модуль осы жерден жалғасады.</p><button className="ep-primary" onClick={props.onPause}>Жалғастыру</button><button onClick={props.onExit}>Картаға оралу</button></div>}
    </main>
    <footer className="ep-dialogue">
      <div className="ep-voice"><span className={'ep-avatar ep-avatar-' + speaker?.toLowerCase()}>{speaker === 'KAI' ? 'K' : 'A'}</span><div><span className="ep-speaker">{speaker}</span><p role="status">{dialogue}</p></div></div>
      {props.saveError && <div className="ep-save-error" role="alert">{props.saveError}<button disabled={finishing} onClick={props.onRetrySave}>Қайта сақтау</button></div>}
      <div className="ep-actions" inert={paused || !loaded}>
        {motion && <button className="ep-quiet" onClick={skip}>Анимацияны өткізу</button>}
        {beat === 'look' && <span className="ep-counter">{state.inspected?.length || 0} / 4 нысан</span>}
        {beat === 'activate' && !state.resolved && !motion && <button className="ep-primary" onClick={() => start('lift')}>Дронды іске қосу</button>}
        {beat === 'observe' && !motion && <><button onClick={() => start('straight')}>{stored.observed ? 'Қайта бақылау' : 'Қозғалысты бақылау'}</button>{!!stored.observed && !state.resolved && ['Орны', 'Түсі', 'Дыбысы'].map((label, i) => <button key={label} onClick={() => { attempt(label, i === 0, 'Орны', { resolved: i === 0 }); setMessage(i === 0 ? '' : 'Дронның түсі мен дыбысы өзгерген жоқ. Ол енді басқа жерде тұр. A мен B белгілерін салыстыр.'); }}>{label}</button>)}</>}
        {beat === 'paths' && !motion && !state.resolved && <button onClick={() => start(route)}>Маршрутты ойнату</button>}
        {beat === 'drag' && !state.resolved && <span className="ep-tip">Сүйре немесе дронды, кейін мақсатты түрт. Пернетақта: ← ↑ → ↓, Enter.</span>}
        {beat === 'challenge' && !state.resolved && <button className="ep-primary" disabled={!state.order || state.order.filter(Boolean).length !== 3} onClick={() => { const correct = isEpisodeReconstruction(state.order || []); attempt((state.order || []).join(' → '), correct, 'start → finish → position', { resolved: correct }); setMessage(correct ? 'Дәлел дайын: дрон A нүктесінен B нүктесіне өтті. Оның орны өзгерді.' : 'Алдымен дрон қайда болды? Содан кейін қайда келді? Қорытындыны соңына қой.'); }}>Дәлелді тексеру</button>}
        {beat === 'anomaly' && !motion && !state.resolved && <button className="ep-primary" onClick={() => start('anomaly')}>Сынақты қайта қосу</button>}
        {beat === 'zero' ? (state.resolved && !motion && (completion ? <><span className="ep-counter">✓ Эпизод сақталды · +{completion.xp} XP</span>{props.onNext && <button className="ep-primary" onClick={props.onNext}>Келесі миссия: Lost Drone →</button>}<button onClick={props.onExit}>Картаға оралу</button></> : <button className="ep-primary" disabled={finishing} onClick={props.onFinish}>{finishing ? 'Сақталуда…' : 'Эпизодты аяқтау'}</button>)) : state.resolved && !motion && (!focus || beat !== 'look') && <button className="ep-primary" onClick={props.onContinue}>{beat === 'blackout' ? 'Айналаға қарау →' : beat === 'anomaly' ? 'Сигналды ашу →' : 'Жалғастыру →'}</button>}
      </div>
    </footer>
  </div>;
}
