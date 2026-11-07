import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Check, RotateCcw, X } from 'lucide-react';
import type { LessonBlock, LessonStep } from '../../data/subjects/types';
import { Visual } from './Visual';

const shuffle = <T,>(xs: readonly T[]): T[] => {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

type Verdict = { ok: boolean; explain?: string; right?: string } | null;

/**
 * One-minute micro-lesson. Cards explain, exercises check; a missed exercise comes back
 * at the end of the run, so the block always finishes with every exercise answered right.
 */
export function LessonPlayer({ block, accent, onDone, onClose }: {
  block: LessonBlock;
  accent: string;
  onDone: (score: number) => void;
  onClose: () => void;
}) {
  const [queue, setQueue] = useState<number[]>(() => block.steps.map((_, i) => i));
  const [pos, setPos] = useState(0);
  const [verdict, setVerdict] = useState<Verdict>(null);
  const [mistakes, setMistakes] = useState(0);
  const [finished, setFinished] = useState(false);
  const [ready, setReady] = useState(false);
  const [answer, setAnswer] = useState<() => Verdict>(() => () => null);
  const exercises = block.steps.filter((s) => s.kind !== 'card').length;
  const step = block.steps[queue[pos]];
  const score = Math.max(0, Math.round(((exercises - Math.min(mistakes, exercises)) / Math.max(1, exercises)) * 100));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const advance = () => {
    setVerdict(null);
    setReady(false);
    if (pos + 1 < queue.length) setPos(pos + 1);
    else { setFinished(true); onDone(score); }
  };
  const check = () => {
    if (step.kind === 'card') return advance();
    const v = answer();
    if (!v) return;
    if (!v.ok) { setMistakes((m) => m + 1); setQueue((q) => [...q, queue[pos]]); }
    setVerdict(v);
  };
  const restart = () => {
    setQueue(block.steps.map((_, i) => i)); setPos(0); setVerdict(null); setMistakes(0); setFinished(false); setReady(false);
  };

  return (
    <div className="tr-overlay" role="dialog" aria-modal="true" aria-label={block.title}>
      <div className="tr-sheet tr-player sj-lesson" style={{ '--sj-accent': accent } as React.CSSProperties}>
        <header className="sj-lesson-head">
          <button type="button" className="tr-icon" onClick={onClose} aria-label="Жабу"><X /></button>
          <div className="tr-bar sj-lesson-bar" aria-hidden="true"><i style={{ width: `${finished ? 100 : (pos / queue.length) * 100}%` }} /></div>
          <span className="tr-pill" aria-label={`${mistakes} қате`}>✗ {mistakes}</span>
        </header>

        {!finished && step && (
          <div className="sj-step" key={`${pos}-${queue[pos]}`}>
            <StepView step={step} locked={!!verdict} onReady={(fn) => { setAnswer(() => fn); setReady(true); }} onUnready={() => setReady(false)} />
          </div>
        )}

        {!finished && step && (
          <footer className="sj-lesson-foot" data-verdict={verdict ? (verdict.ok ? 'ok' : 'bad') : undefined}>
            {verdict && (
              <div className="sj-verdict" role="status">
                <strong>{verdict.ok ? 'Керемет!' : 'Әзірге қате'}</strong>
                {!verdict.ok && verdict.right && <p>Дұрыс жауап: <b>{verdict.right}</b></p>}
                {verdict.explain && <p>{verdict.explain}</p>}
                {!verdict.ok && <p className="sj-again">Бұл тапсырма сабақтың соңында қайта келеді.</p>}
              </div>
            )}
            {verdict ? (
              <button type="button" className="tr-btn tr-btn--big" data-color={verdict.ok ? 'lime' : 'pink'} onClick={advance} autoFocus>
                Жалғастыру <ArrowRight size={18} aria-hidden="true" />
              </button>
            ) : (
              <button type="button" className="tr-btn tr-btn--big" data-color="lime" onClick={check} disabled={step.kind !== 'card' && !ready}>
                {step.kind === 'card' ? <>Түсіндім <ArrowRight size={18} aria-hidden="true" /></> : <>Тексеру <Check size={18} aria-hidden="true" /></>}
              </button>
            )}
          </footer>
        )}

        {finished && (
          <div className="tr-result sj-finish">
            <div className="sj-burst" aria-hidden="true">{Array.from({ length: 12 }, (_, i) => <i key={i} style={{ '--i': i } as React.CSSProperties} />)}</div>
            <div className="tr-result-score" data-color={score >= 80 ? 'lime' : 'yellow'}>
              <strong>{score}%</strong>
              <span>«{block.title}» аяқталды</span>
              <em>{mistakes ? `${mistakes} қатені түзеттің` : 'Бір де қатесіз!'}</em>
            </div>
            <div className="tr-actions">
              <button type="button" className="tr-btn" data-color="paper" onClick={restart}><RotateCcw size={18} aria-hidden="true" />Қайталау</button>
              <button type="button" className="tr-btn" data-color="lime" onClick={onClose}>Келесі блокқа <ArrowRight size={18} aria-hidden="true" /></button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/** Renders one step; exercises report a checker through onReady once the learner has answered. */
function StepView({ step, locked, onReady, onUnready }: {
  step: LessonStep;
  locked: boolean;
  onReady: (check: () => Verdict) => void;
  onUnready: () => void;
}) {
  switch (step.kind) {
    case 'card':
      return (
        <div className="sj-card">
          {step.title && <h2>{step.title}</h2>}
          {step.visual && <Visual visual={step.visual} />}
          <p>{step.text}</p>
        </div>
      );
    case 'choice': return <Choice step={step} locked={locked} onReady={onReady} />;
    case 'truefalse': return <TrueFalse step={step} locked={locked} onReady={onReady} />;
    case 'fill': return <Fill step={step} locked={locked} onReady={onReady} />;
    case 'order': return <Order step={step} locked={locked} onReady={onReady} onUnready={onUnready} />;
    case 'match': return <Match step={step} locked={locked} onReady={onReady} />;
  }
}

type ReadyProps = { locked: boolean; onReady: (check: () => Verdict) => void };

function Choice({ step, locked, onReady }: ReadyProps & { step: Extract<LessonStep, { kind: 'choice' }> }) {
  const order = useMemo(() => shuffle(step.options.map((_, i) => i)), [step]);
  const [picked, setPicked] = useState<number | null>(null);
  const pick = (i: number) => {
    if (locked) return;
    setPicked(i);
    onReady(() => ({ ok: i === step.answer, explain: step.explain, right: step.options[step.answer] }));
  };
  return (
    <div className="sj-ex">
      <h2>{step.prompt}</h2>
      <div className="tr-options">
        {order.map((i, n) => {
          const state = !locked ? (picked === i ? 'picked' : undefined) : i === step.answer ? 'right' : i === picked ? 'wrong' : 'dim';
          return (
            <button key={i} type="button" className="tr-option" data-state={state} onClick={() => pick(i)} disabled={locked}>
              <b>{n + 1}</b><span>{step.options[i]}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function TrueFalse({ step, locked, onReady }: ReadyProps & { step: Extract<LessonStep, { kind: 'truefalse' }> }) {
  const [picked, setPicked] = useState<boolean | null>(null);
  const pick = (v: boolean) => {
    if (locked) return;
    setPicked(v);
    onReady(() => ({ ok: v === step.answer, explain: step.explain, right: step.answer ? 'Дұрыс' : 'Қате' }));
  };
  return (
    <div className="sj-ex">
      <span className="tr-chip">Дұрыс па, қате ме?</span>
      <h2>{step.statement}</h2>
      <div className="sj-tf">
        {[true, false].map((v) => {
          const state = !locked ? (picked === v ? 'picked' : undefined) : v === step.answer ? 'right' : v === picked ? 'wrong' : 'dim';
          return (
            <button key={String(v)} type="button" className="tr-option sj-tf-btn" data-state={state} onClick={() => pick(v)} disabled={locked}>
              <span>{v ? '👍 Дұрыс' : '👎 Қате'}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Fill({ step, locked, onReady }: ReadyProps & { step: Extract<LessonStep, { kind: 'fill' }> }) {
  const words = useMemo(() => shuffle(step.options), [step]);
  const [picked, setPicked] = useState<string | null>(null);
  const [before, after] = step.sentence.split('___');
  const pick = (w: string) => {
    if (locked) return;
    setPicked(w);
    onReady(() => ({ ok: w === step.answer, right: step.answer }));
  };
  return (
    <div className="sj-ex">
      <span className="tr-chip">Бос орынды толтыр</span>
      <h2 className="sj-fill">
        {before}
        <span className="sj-gap" data-state={locked ? (picked === step.answer ? 'right' : 'wrong') : picked ? 'picked' : undefined}>{picked ?? ' '}</span>
        {after}
      </h2>
      <div className="sj-words">
        {words.map((w) => (
          <button key={w} type="button" className="sj-word" aria-pressed={picked === w} onClick={() => pick(w)} disabled={locked}>{w}</button>
        ))}
      </div>
    </div>
  );
}

function Order({ step, locked, onReady, onUnready }: ReadyProps & { onUnready: () => void; step: Extract<LessonStep, { kind: 'order' }> }) {
  const pool = useMemo(() => {
    let s = shuffle(step.items.map((_, i) => i));
    if (s.every((v, i) => v === i)) s = [...s.slice(1), s[0]];
    return s;
  }, [step]);
  const [chosen, setChosen] = useState<number[]>([]);
  const toggle = (i: number) => {
    if (locked) return;
    const next = chosen.includes(i) ? chosen.filter((x) => x !== i) : [...chosen, i];
    setChosen(next);
    if (next.length === step.items.length) onReady(() => ({ ok: next.every((v, k) => v === k), right: step.items.join(' → ') }));
    else onUnready();
  };
  return (
    <div className="sj-ex">
      <span className="tr-chip">Ретімен орналастыр</span>
      <h2>{step.prompt}</h2>
      <div className="tr-options">
        {pool.map((i) => {
          const n = chosen.indexOf(i);
          const state = locked ? (n === i ? 'right' : 'wrong') : n >= 0 ? 'picked' : undefined;
          return (
            <button key={i} type="button" className="tr-option" data-state={state} onClick={() => toggle(i)} disabled={locked}>
              <b>{n >= 0 ? n + 1 : '·'}</b><span>{step.items[i]}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Match({ step, locked, onReady }: ReadyProps & { step: Extract<LessonStep, { kind: 'match' }> }) {
  const right = useMemo(() => shuffle(step.pairs.map((_, i) => i)), [step]);
  const [left, setLeft] = useState<number | null>(null);
  const [done, setDone] = useState<number[]>([]);
  const [miss, setMiss] = useState(0);
  const [flash, setFlash] = useState<number | null>(null);
  const tapRight = (i: number) => {
    if (locked || left === null || done.includes(i)) return;
    if (i === left) {
      const next = [...done, i];
      setDone(next);
      setLeft(null);
      if (next.length === step.pairs.length) onReady(() => ({ ok: miss <= 1, explain: miss ? `Жұптарды табуда ${miss} рет қателестің.` : undefined }));
    } else {
      setMiss((m) => m + 1);
      setFlash(i);
      window.setTimeout(() => setFlash(null), 450);
    }
  };
  return (
    <div className="sj-ex">
      <span className="tr-chip">Жұбын тап</span>
      <h2>{step.prompt}</h2>
      <div className="sj-match">
        <div>
          {step.pairs.map(([a], i) => (
            <button key={i} type="button" className="tr-option sj-match-btn" data-state={done.includes(i) ? 'right' : left === i ? 'picked' : undefined}
              onClick={() => !locked && !done.includes(i) && setLeft(i)} disabled={locked || done.includes(i)}>
              <span>{a}</span>
            </button>
          ))}
        </div>
        <div>
          {right.map((i) => (
            <button key={i} type="button" className="tr-option sj-match-btn" data-state={done.includes(i) ? 'right' : flash === i ? 'wrong' : undefined}
              onClick={() => tapRight(i)} disabled={locked || done.includes(i)}>
              <span>{step.pairs[i][1]}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
