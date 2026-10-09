import React, { useState } from 'react';
import type { ChronicleInteraction, ChronicleMapLayer } from '../../../types/chronicle';
import type { StorySceneState } from '../../../types/story';
import { placeChronicleItem } from '../../../utils/chronicle';

export function ChronicleLandscape() {
  return <svg className="chronicle-landscape" viewBox="0 0 1000 260" role="img" aria-label="Дала көрінісінің көркем сызбасы">
    <circle cx="770" cy="82" r="45" fill="#d3b06b" opacity=".5"/>
    <path d="M0 150L90 125L190 153L310 104L450 150L575 111L720 156L850 110L1000 150V260H0Z" fill="#605d4a"/>
    <path d="M0 175Q180 120 365 184T700 170T1000 185V260H0Z" fill="#3f4a40"/>
    <path d="M0 212Q230 175 450 219T1000 205V260H0Z" fill="#28392f"/>
    <path d="M650 239Q660 185 695 184Q733 185 744 239Z" fill="#aca18a" opacity=".55"/>
    <path d="M693 217V239M685 184H707" stroke="#22372d" strokeWidth="5"/>
  </svg>;
}
export function ChronicleMap({ layers, selected, disabled, onSelect }: { layers: ChronicleMapLayer[]; selected?: string; disabled: boolean; onSelect: (id: string) => void }) {
  const [layerIndex, setLayerIndex] = useState(0);
  const layer = layers[layerIndex];
  return <section className="chronicle-map" aria-label="Тарихи сызба карта">
    <div className="chronicle-tabs">{layers.map((item, i) => <button key={item.id} aria-pressed={i === layerIndex} onClick={() => setLayerIndex(i)}>{item.label}</button>)}</div>
    <svg viewBox="0 0 640 310" role="group" aria-label={layer.label}>
      <path d="M0 75Q150 15 310 75T640 70M0 260Q170 190 320 260T640 250" fill="none" stroke="#857858" strokeDasharray="4 9"/>
      <text x="25" y="40" fill="#b6b6a3" fontSize="14">БАТЫС</text><text x="545" y="40" fill="#b6b6a3" fontSize="14">ШЫҒЫС</text>
      {!layer.regions.length && <text x="320" y="155" textAnchor="middle" fill="#ead8ad" fontSize="20">552 · Түрік қағанаты құрылды</text>}
      {layer.regions.map(region => <g key={region.id} role="button" tabIndex={disabled ? -1 : 0} aria-label={region.label} aria-pressed={selected === region.id} aria-disabled={disabled} onClick={() => !disabled && onSelect(region.id)} onKeyDown={e => { if (!disabled && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); onSelect(region.id); } }}>
        <path d={region.path} fill={selected === region.id ? '#8b733b' : '#3e4c3b'} stroke={selected === region.id ? '#efd392' : '#a4a581'} strokeWidth="2"/>
        <text x={region.x} y={region.y} textAnchor="middle" fill="#fff4d8" fontSize="19">{region.label}</text>
        {selected === region.id && <text x={region.x} y={region.y + 28} textAnchor="middle" fill="#fff4d8">✓</text>}
      </g>)}
      {layer.centers?.map(center => <g key={center.label} pointerEvents="none"><circle cx={center.x} cy={center.y} r="5" fill="#efcf8c"/><text x={center.x + 12} y={center.y + 4} fill="#fff4d8" fontSize="16">{center.label}</text></g>)}
      {layer.routes?.map(route => <g key={route.label}><path d={route.path} fill="none" stroke="#efcf8c" strokeWidth="3" strokeDasharray="8 5"/><title>{route.label}</title></g>)}
    </svg>
    <p>{layer.caption}</p><small>Оқу сызбасы. Нақты тарихи шекаралар көрсетілмеген.</small>
    <div className="chronicle-tabs">{layer.regions.map(region => <button key={region.id} disabled={disabled} aria-pressed={selected === region.id} onClick={() => onSelect(region.id)}>{region.label}</button>)}</div>
  </section>;
}
export function ChronicleTimeline({ task, order, disabled, onChange }: { task: ChronicleInteraction; order: string[]; disabled: boolean; onChange: (order: string[]) => void }) {
  const [slot, setSlot] = useState(0);
  const place = (id: string, index = slot) => {
    if (disabled || !task.items.some(item => item.id === id)) return;
    onChange(placeChronicleItem(order, index, id, task.slots.length));
    setSlot(Math.min(index + 1, task.slots.length - 1));
  };
  return <div className="chronicle-timeline">
    <div className="chronicle-slots">{task.slots.map((label, i) => <button key={label} disabled={disabled} aria-pressed={slot === i} aria-label={`Ұяшық ${i + 1}: ${label}`} onClick={() => setSlot(i)} onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); place(e.dataTransfer.getData('text/plain'), i); }}><small>{label}</small><strong key={order[i] || 'empty'}>{task.items.find(item => item.id === order[i])?.label || '＋ Үзіндіні орналастыр'}</strong></button>)}</div>
    <div className="chronicle-pieces" aria-label="Мұрағат үзінділері">{task.items.map(item => <button key={item.id} disabled={disabled} draggable={!disabled} onDragStart={e => e.dataTransfer.setData('text/plain', item.id)} onClick={() => place(item.id)} aria-pressed={order.includes(item.id)}>{item.label}</button>)}</div>
    {!disabled && <button className="chronicle-clear" onClick={() => { onChange([]); setSlot(0); }}>Ретті тазарту</button>}
  </div>;
}
export function ChronicleInteractionView({ task, state, feedback, onPatch, onSubmit, onRetry, onContinue }: {
  task: ChronicleInteraction; state: StorySceneState; feedback: 'wrong' | 'correct' | null;
  onPatch: (patch: StorySceneState) => void; onSubmit: () => void; onRetry: () => void; onContinue: () => void;
}) {
  const [open, setOpen] = useState<string | null>(null);
  const inspected = state.inspected || [];
  const hint = state.hintLevel || 0;
  const locked = !!state.resolved || !!feedback;
  return <section className="chronicle-investigation">
    <p className="chronicle-prompt">{task.prompt}</p>
    <div className="chronicle-evidence" aria-label="Дәлелдерді зерттеу">{task.evidence.map((fragment, i) => <React.Fragment key={fragment.id}>
      <button className={hint > 0 && i === 0 ? 'chronicle-highlight' : ''} aria-expanded={open === fragment.id} onClick={() => { setOpen(open === fragment.id ? null : fragment.id); if (!inspected.includes(fragment.id)) onPatch({ inspected: [...inspected, fragment.id] }); }}><span>{inspected.includes(fragment.id) ? '✓' : '◇'}</span>{fragment.label}<small>Дәлел {i + 1}</small></button>
      {open === fragment.id && <article><strong>Жарияланған оқу дерегі</strong><p>{fragment.detail}</p><small>Жоба сұрақтар банкі · {fragment.sourceId}. Бұл — оқу түсіндірмесі, тарихи дәйексөз емес.</small></article>}
    </React.Fragment>)}</div>
    {task.kind === 'map' && task.layers ? <ChronicleMap layers={task.layers} selected={state.order?.[0]} disabled={locked} onSelect={id => onPatch({ order: [id] })}/> : <ChronicleTimeline task={task} order={state.order || []} disabled={locked} onChange={order => onPatch({ order })}/>}
    <div className="chronicle-confidence" role="status">{state.resolved ? '✓ Дәлелмен қалпына келді' : feedback === 'wrong' ? '↺ Байланысты қайта тексер' : '◇ Болжам · әлі тексерілмеген'}</div>
    <details className="chronicle-era"><summary>Дәуірді ашу / жинау · VI–VII ғасырлар</summary><p>Бұл тапсырмалар Түрік және Батыс Түрік қағанаттарына арналған. Әр байланысты жоғарыдағы оқу деректерімен тексер.</p></details>
    {hint > 0 && <p className="chronicle-hint" role="status">ЗЕРДЕ · {hint}/4: {task.hints[hint - 1]}</p>}
    {(feedback || state.resolved) && <div role="status" className={'chronicle-feedback ' + (state.resolved ? 'is-restored' : '')}>{state.resolved ? task.conclusion : task.inconsistency}</div>}
    <div className="chronicle-actions">{state.resolved ? <button className="chronicle-primary" onClick={onContinue}>Оқиғаны жалғастыру →</button> : feedback === 'wrong' ? <button className="chronicle-primary" onClick={() => { setOpen(task.evidence[0].id); onRetry(); }}>Дәлелді қайта қарау</button> : <>
      <button disabled={hint >= 4} onClick={() => onPatch({ hintLevel: Math.min(4, hint + 1) })}>{hint === 3 ? 'Бірге қалпына келтірейік' : 'ЗЕРДЕ көмегі'} · {hint}/4</button>
      <button className="chronicle-primary" disabled={!inspected.length || !task.answer.every((_, i) => !!state.order?.[i])} onClick={onSubmit}>Байланысты тексеру</button>
    </>}</div>
    {!inspected.length && <small>Алдымен кемінде бір дәлелді ашып зертте.</small>}
  </section>;
}
