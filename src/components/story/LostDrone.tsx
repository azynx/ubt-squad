import React, { useEffect, useRef, useState } from 'react';
import type { StoryScene, StorySceneState } from '../../types/story';
import { LOST_DRONE_ENVIRONMENTS as art } from '../../data/story/lostDroneEnvironment';
import { lostDroneSolved, ROUTE_POINTS, validRoute } from '../../utils/lostDrone';
import './lostDrone.css';

interface Props {
  scene: StoryScene; state: StorySceneState; index: number; paused: boolean; muted: boolean;
  finishing: boolean; completion: { xp: number } | null; saveError: string;
  onPatch: (patch: StorySceneState) => void; onGesture: () => void;
  onContinue: () => void; onFinish: () => void; onPause: () => void; onAudio: () => void;
  onExit: () => void; onNext?: () => void;
}
const discoveries: Record<string, string> = {
  search: 'ОРЫН / POSITION · Нысанның орнын анықтадық.',
  coordinate: 'КООРДИНАТА · Нүктенің сандық орны: x = 40 м.',
  moved: 'ҚОЗҒАЛЫС · Орынның уақыт бойынша өзгеруі: 40 м → 70 м.',
  trail: 'ТРАЕКТОРИЯ · Дене қозғалғанда сызып өтетін сызық.',
  routes: 'ЖОЛ · Траекторияның ұзындығы: 120 м және 190 м.',
  displacement: 'ОРЫН АУЫСТЫРУ · A → D: 120 м оңға. Жол ≠ орын ауыстыру.',
  platform: 'САНАҚ ДЕНЕСІ · Қозғалысты белгілі бір денеге қатысты қарастырамыз.',
  track: 'МАРШРУТ ТАБЫЛДЫ · Ғимаратқа қатысты: жол 190 м, орын ауыстыру 120 м оңға.',
  repair: 'ЖАД ҚАЛПЫНА КЕЛДІ · ZERO EVENT журналы ашылды.',
};
const poly = (ids: string[]) => ids.map(id => ROUTE_POINTS[id]?.join(',')).join(' ');
function Drone({ x, y }: { x: number; y: number }) {
  return <g transform={`translate(${x} ${y})`} className="ld-drone"><path d="M-10 0H10M-6 1L-10 5M6 1L10 5" stroke="#d8c6a3" strokeWidth="2"/><ellipse cx="0" cy="0" rx="6" ry="3.5" fill="#e8dec3"/><ellipse cx="0" cy="0" rx="2.5" ry="1.5" fill="#73eee5"/></g>;
}
export function LostDrone(p: Props) {
  const { scene, state, paused } = p, beat = scene.lostDrone!;
  const v = state.values || {};
  const [message, setMessage] = useState('');
  const [route, setRoute] = useState<string[]>([]);
  const routeRef = useRef<string[]>([]);
  const [detour, setDetour] = useState(false);
  const [mark, setMark] = useState<'start' | 'finish' | null>(null);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const panStart = useRef<{ x: number; y: number; px: number; py: number } | null>(null);
  const [clock, setClock] = useState(0);
  const [hidden, setHidden] = useState(document.hidden);
  const [failed, setFailed] = useState(false);
  const [retry, setRetry] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [reduced, setReduced] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  const dragging = useRef(false);
  const svg = useRef<SVGSVGElement>(null);
  const solved = lostDroneSolved(beat, state);
  const env = beat === 'signal' ? art.room : beat === 'platform' ? art.platform : beat === 'repair' ? (v.panel ? art.recovery : art.sector) : ['recording', 'complete'].includes(beat) ? art.sector : art.city;
  useEffect(() => { setFailed(false); setLoaded(false); }, [env.src, retry]);
  useEffect(() => {
    const visibility = () => setHidden(document.hidden), media = matchMedia('(prefers-reduced-motion: reduce)'), change = () => setReduced(media.matches);
    document.addEventListener('visibilitychange', visibility); media.addEventListener('change', change);
    return () => { document.removeEventListener('visibilitychange', visibility); media.removeEventListener('change', change); };
  }, []);
  useEffect(() => {
    if (paused || hidden || reduced || !loaded) return;
    const timer = setInterval(() => setClock(t => (t + .04) % 24), 40);
    return () => clearInterval(timer);
  }, [paused, hidden, reduced, loaded]);
  const patch = (values: Record<string, number>, extra: StorySceneState = {}) => {
    const next = { ...state, ...extra, values: { ...v, ...values } };
    p.onPatch({ ...next, resolved: lostDroneSolved(beat, next) });
  };
  const answer = (id: string, correct: boolean, feedback: string) => {
    p.onGesture(); patch({}, { answer: id, attempts: (state.attempts || 0) + 1, mistakes: (state.mistakes || 0) + (correct ? 0 : 1) }); setMessage(feedback);
  };
  const startRoute = () => { routeRef.current = []; setRoute([]); setMessage(''); };
  const routePoint = (id: string) => {
    if (paused || solved) return;
    p.onGesture();
    if (beat === 'track' && mark) {
      const correct = id === (mark === 'start' ? 'A' : 'D');
      patch({ [mark]: correct ? 1 : 0 }); setMessage(correct ? 'Орын белгіленді.' : 'Жазба A-дан басталып, D-да аяқталады. Қайта белгіле.'); setMark(null); return;
    }
    const vector = beat === 'displacement' || (beat === 'track' && !!v.route);
    const expected = vector || !detour && beat === 'routes' ? ['A', 'D'] : ['A', 'B', 'C', 'D'];
    if (id === 'A' && routeRef.current.length >= 2) routeRef.current = [];
    const current = routeRef.current;
    if (current.at(-1) === id) return;
    if (id !== expected[current.length]) { startRoute(); setMessage('Алдымен A. Уақыт пен бағытты тексеріп, қайта жүргіз.'); return; }
    const next = [...current, id]; routeRef.current = next; setRoute(next);
    if (next.length === expected.length) {
      if (vector) patch({ vector: 1 });
      else if (beat === 'track') patch({ route: 1 });
      else if (validRoute(next, detour)) patch({ [detour ? 'detour' : 'direct']: 1 });
      setMessage(vector ? 'Бастапқы орыннан соңғы орынға — бір жебе.' : (detour || beat === 'track' ? 'Айналма маршрут: 190 м.' : 'Тік маршрут: 120 м.'));
    }
  };
  const pointerPoint = (e: React.PointerEvent<SVGSVGElement>) => {
    const matrix = svg.current?.getScreenCTM(); if (!matrix) return;
    const point = new DOMPoint(e.clientX, e.clientY).matrixTransform(matrix.inverse());
    const nearest = Object.entries(ROUTE_POINTS).find(([, [x, y]]) => Math.hypot(x - point.x, y - point.y) < 12);
    if (nearest) routePoint(nearest[0]);
  };
  const showRoutes = ['trail', 'routes', 'displacement', 'track'].includes(beat);
  const cinematic = ['signal', 'recording', 'complete'].includes(beat);
  const cameraPlatform = v.camera === 2;
  const position = 25 + clock % 8 * 12;
  return <main className={'ld-shell ' + (paused || hidden ? 'ld-paused' : '')} data-beat={beat}>
    <picture className="ld-environment" key={env.src + retry}>
      <source type="image/webp" srcSet={env.srcSet} sizes="100vw"/>
      <img src={env.fallback} alt={env.alt} onLoad={() => setLoaded(true)} onError={() => setFailed(true)} fetchPriority="high"/>
    </picture>
    <div className="ld-shade"/>
    <header className="ld-header"><button onClick={p.onExit}>← NEXUS</button><div><span>PROJECT ZERO / CH01</span><strong>LOST DRONE</strong></div><span className="ld-count">{String(p.index + 1).padStart(2, '0')} / 12</span><button onClick={p.onAudio} aria-label="Дыбыс">{p.muted ? 'Дыбыс: off' : 'Дыбыс: on'}</button><button onClick={p.onPause}>{paused ? 'Жалғастыру' : 'Пауза'}</button></header>
    {failed && <div className="ld-alert" role="alert">Көрініс жүктелмеді. <button onClick={() => setRetry(n => n + 1)}>Қайта жүктеу</button></div>}
    <section className="ld-content" aria-label={scene.title}>
      <div className="ld-kicker">NEXUS · ZERO EVENT + 00:04</div><h1>{scene.title}</h1>
      {paused ? <div className="ld-pause"><h2>Пауза</h2><p>Маршрут осы жерден жалғасады.</p></div> : <>
        {cinematic && <div className={'ld-cinematic ld-' + beat}>
          {beat === 'signal' ? <><div className="ld-signal-orbit">◉<span>DRONE / OFFLINE</span></div><p>LAST CONTACT · LOWER NEXUS</p></> : <><span className="ld-fragment">{beat === 'complete' ? 'FRAGMENT 01 / RECOVERED' : 'ZERO EVENT / 00:00:03'}</span><div className="ld-rail"><i/></div><h2>TRANSIT NETWORK<br/>ROUTE 02</h2>{beat === 'complete' && <p>координата ✓ · траектория ✓ · жол ✓<br/>орын ауыстыру ✓ · санақ денесі ✓</p>}</>}
        </div>}
        {beat === 'search' && <div className="ld-map" onPointerDown={e => { if ((e.target as HTMLElement).closest('button')) return; e.currentTarget.setPointerCapture(e.pointerId); panStart.current = { x: e.clientX, y: e.clientY, px: pan.x, py: pan.y }; }} onPointerMove={e => { const a = panStart.current; if (a) setPan({ x: Math.max(-70, Math.min(70, a.px + e.clientX - a.x)), y: Math.max(-40, Math.min(40, a.py + e.clientY - a.y)) }); }} onPointerUp={() => { panStart.current = null; }} onPointerCancel={() => { panStart.current = null; }}>
          <div className="ld-map-grid" style={{ transform: `translate(${pan.x}px,${pan.y}px)` }}><div className="ld-map-road"/><div className="ld-map-buildings" aria-hidden="true">{[[15,25],[38,45],[52,70],[73,21],[85,48]].map(([x,y],i)=><i key={i} style={{left:x+'%',top:y+'%',height:25+i*7}}/>)}<b/></div>{[{ id: 'transport', x: 22, y: 60, label: '01' }, { id: 'drone', x: 63, y: 35, label: '02' }, { id: 'relay', x: 78, y: 73, label: '03' }].map(s => <button key={s.id} style={{ left: s.x + '%', top: s.y + '%' }} aria-label={'Сигнал ' + s.label} onClick={() => answer(s.id, s.id === 'drone', s.id === 'drone' ? 'Нысан табылды.' : s.id === 'transport' ? 'Транспорт модулі. Бұл дрон емес.' : 'Бұл қалалық байланыс ретрансляторы.')} className={'ld-signal ' + (state.answer === s.id ? 'active' : '')}>◉<small>{s.label}</small></button>)}</div><button className="ld-center" onClick={() => setPan({ x: 0, y: 0 })}>Картаны ортаға</button>
        </div>}
        {['coordinate', 'moved'].includes(beat) && <div className="ld-board">
          <svg viewBox="0 0 180 100" aria-label="Көше бойындағы дрон"><path d="M20 65H160" stroke="#dbc7a0" strokeWidth="1"/>{[0, 20, 40, 60, 80, 100].map(n => <g key={n}><path d={`M${20 + n * 1.4} 62v6`} stroke="#dbc7a0"/><text x={20 + n * 1.4} y="76">{n}</text></g>)}<Drone x={20 + (beat === 'moved' && v.watched ? 70 : 40) * 1.4} y={53}/>{beat === 'coordinate' && <path d={`M${20 + (v.x || 0) * 1.4} 80v-35`} stroke="#f9b366" strokeWidth="1.5"/>}</svg>
          {beat === 'coordinate' ? <><input aria-label="Көшедегі маркер" type="range" min="0" max="100" step="10" value={v.x || 0} onChange={e => patch({ x: Number(e.target.value) })}/><p>{solved ? 'x = 40 м' : 'Маркерді дронның астына қой'}</p></> : <><p>{v.watched ? 't₂ · x = 70 м' : 't₁ · x = 40 м'}</p><button onClick={() => { p.onGesture(); patch({ watched: 1 }); }}>Келесі сигналды қабылдау</button></>}
        </div>}
        {showRoutes && <div className="ld-board">
          {beat === 'track' && <div className="ld-tools"><button aria-pressed={v.camera === 1} onClick={() => patch({ camera: 1 })}>Ғимарат камерасы</button><button aria-pressed={v.camera === 2} onClick={() => patch({ camera: 2 })}>Платформа камерасы</button><button aria-pressed={mark === 'start'} onClick={() => setMark('start')}>Бастапқы орынды белгіле {v.start ? '✓' : ''}</button><button aria-pressed={mark === 'finish'} onClick={() => setMark('finish')}>Соңғы орынды белгіле {v.finish ? '✓' : ''}</button></div>}
          <svg ref={svg} viewBox="0 0 180 115" role="group" aria-label="Дрон маршруты" className="ld-route" onPointerDown={e => { if (beat === 'trail') return; dragging.current = true; e.currentTarget.setPointerCapture(e.pointerId); pointerPoint(e); }} onPointerMove={e => { if (dragging.current) pointerPoint(e); }} onPointerUp={() => { dragging.current = false; }} onPointerCancel={() => { dragging.current = false; }}>
            <defs><marker id="ld-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10Z" fill="#f6bc78"/></marker></defs>
            <rect x="52" y="57" width="77" height="20" rx="2" fill="#112b38" stroke="#897c64" strokeDasharray="2 2"/><text x="90" y="69">CLOSED SECTOR</text>
            <polyline points={poly(['A', 'B', 'C', 'D'])} className="ld-path-base"/><path d="M30 85H150" className="ld-path-base"/>
            {(v.detour || v.route || beat === 'displacement') && <polyline points={poly(['A', 'B', 'C', 'D'])} className="ld-drawn"/>}
            {(v.direct || beat === 'displacement') && <path d="M30 85H150" className="ld-drawn"/>}
            <polyline points={poly(beat === 'trail' ? state.order || [] : route)} className="ld-drawn"/>
            <Drone x={ROUTE_POINTS[(beat === 'trail' ? state.order : route)?.at(-1) || 'A'][0]} y={ROUTE_POINTS[(beat === 'trail' ? state.order : route)?.at(-1) || 'A'][1] - 9}/>
            {v.vector === 1 && <path d="M30 85H150" className="ld-vector" markerEnd="url(#ld-arrow)"/>}
            {Object.entries(ROUTE_POINTS).map(([id, [x, y]]) => <g key={id} role="button" tabIndex={0} aria-label={'Нүкте ' + id} onClick={() => beat !== 'trail' && routePoint(id)} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); routePoint(id); } }}><circle cx={x} cy={y} r="10" fill="transparent"/><circle cx={x} cy={y} r="3.5" fill="#8ce8dd"/><text x={x} y={y + 15}>{id}</text></g>)}
          </svg>
          {beat === 'trail' ? <><div className="ld-tools">{['C', 'A', 'D', 'B'].map(id => <button key={id} disabled={state.order?.includes(id)} onClick={() => { const order = [...(state.order || []), id]; patch({}, { order }); setMessage(order.length === 4 && order.join('') !== 'ABCD' ? 'Уақыт ретін тексер. Кадрларды қайта жина.' : ''); }}>Камера {id} · 00:0{'ABCD'.indexOf(id) + 1}</button>)}</div><button onClick={() => patch({}, { order: [] })}>Кадрларды тазарту</button></> : <>
            {beat === 'routes' && <div className="ld-tools"><button aria-pressed={!detour} onClick={() => { setDetour(false); startRoute(); }}>Тік көше {v.direct ? '✓ 120 м' : ''}</button><button aria-pressed={detour} onClick={() => { setDetour(true); startRoute(); }}>Айналма жол {v.detour ? '✓ 190 м' : ''}</button></div>}
            <p>{beat === 'track' && v.route ? 'Енді A → D жебесін жүргіз.' : 'Нүктелерді ретімен бас немесе саусақпен жүргіз.'}</p><button onClick={startRoute}>Сызықты қайта жүргізу</button>
          </>}
          {beat === 'routes' && !!v.direct && !!v.detour && <div className="ld-tools"><button onClick={() => answer('path', true, 'Иә. Жүрген жолы әртүрлі.')}>Жүрген жолы әртүрлі</button><button onClick={() => answer('finish', false, 'Финишке қара: екеуі де D нүктесінде.')}>Соңғы орны әртүрлі</button></div>}
          {beat === 'displacement' && !!v.vector && <div className="ld-tools"><button onClick={() => answer('curve', false, 'Бұл — жүрген маршрут. Бастапқы және соңғы орынды ғана қосатын жебені ізде.')}>Орын ауыстыру — иілген сызық</button><button onClick={() => answer('arrow', true, 'Жол — маршрут ұзындығы. Орын ауыстыру — A → D векторы.')}>Орын ауыстыру — A → D жебесі</button></div>}
        </div>}
        {beat === 'platform' && <div className="ld-board"><div className="ld-tools"><button aria-pressed={!cameraPlatform} onClick={() => patch({ camera: 1, building: 1 })}>Ғимараттан қарау</button><button aria-pressed={cameraPlatform} onClick={() => patch({ camera: 2, platform: 1 })}>Платформадан қарау</button></div>
          <svg viewBox="0 0 180 100" aria-label={cameraPlatform ? 'Платформаға қатысты дрон тыныштықта' : 'Ғимаратқа қатысты дрон қозғалады'}><g transform={`translate(${cameraPlatform ? -(position - 55) : 0} 0)`}>{[10, 55, 100, 145, 190, 235].map(x => <path key={x} d={`M${x} 68V20h12v48`} fill="#698187" opacity=".5"/>)}</g><g transform={`translate(${cameraPlatform ? 55 : position} 0)`}><rect x="-20" y="69" width="44" height="8" rx="3" fill="#e4b672"/><Drone x={0} y={48}/></g></svg><p>{cameraPlatform ? 'Дрон ↔ платформа: 0 м/с' : 'Дрон: 12 м/с → · платформа: 12 м/с →'}</p>
          {reduced && <button onClick={() => setClock(t => t + 1)}>Келесі уақыт сәті</button>}
          {!!v.building && !!v.platform && <div className="ld-tools"><button onClick={() => answer('always', false, 'Платформа камерасында арақашықтық өзгерді ме?')}>Барлық камерада қозғалады</button><button onClick={() => answer('observer', true, 'Бақылаушыға байланысты.')}>Бақылаушыға байланысты</button></div>}
        </div>}
        {beat === 'repair' && <div className="ld-repair">{!v.panel && <svg viewBox="0 0 80 40" width="200" aria-label="Зақымданған дрон"><Drone x={40} y={20}/></svg>}<div className="ld-panel-light"/><button disabled={!!v.panel} onClick={() => { p.onGesture(); patch({ panel: 1 }); }}>01 · Панельді ашу {v.panel ? '✓' : ''}</button><button disabled={!v.panel || !!v.contact} onClick={() => { p.onGesture(); patch({ contact: 1 }); }}>02 · Контактіні жалғау {v.contact ? '✓' : ''}</button><button disabled={!v.contact || !!v.memory} onClick={() => { p.onGesture(); patch({ memory: 1 }); }}>03 · Жадты іске қосу {v.memory ? '✓' : ''}</button></div>}
      </>}
    </section>
    <footer className="ld-dialogue"><span>{scene.characterId?.toUpperCase()}</span><p>{scene.speakerText}</p><small>{scene.narration?.[0]}</small>
      <div role="status" className="ld-discovery">{solved ? discoveries[beat] : message}</div>
      {p.saveError && <div role="alert">{p.saveError}</div>}
      {!paused && (beat === 'complete' ? <button className="ld-primary" disabled={p.finishing} onClick={p.completion ? p.onNext || p.onExit : p.onFinish}>{p.finishing ? 'Сақталуда…' : p.completion ? 'CH02 · RUNAWAY TRAIN →' : p.saveError ? 'Қайта сақтау' : 'Фрагментті сақтау'}</button> : <button className="ld-primary" disabled={!cinematic && !solved} onClick={() => { p.onGesture(); if (cinematic) p.onPatch({ resolved: true }); p.onContinue(); }}>{beat === 'signal' ? 'Сигналды бақылау' : beat === 'recording' ? 'Пойыз желісіне →' : 'Жалғастыру →'}</button>)}
    </footer>
  </main>;
}
