import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, BookOpen, Check, Flame, Heart, PlayCircle, X } from 'lucide-react';
import type { KonspektTopic, LessonBlock, LessonStep, VideoLesson } from '../../data/subjects/types';
import { Visual } from './Visual';
import { AskAi, explainPrompt, whyPrompt } from './AskAi';
import { VideoCard } from './VideoCard';
import { KonspektView } from './StudyMode';
import { ReportFlag } from '../feedback/ReportFlag';
import { memeReaction } from '../memes/memeBus';

/** The question text of an exercise step, for the «Неге?» explanation. */
const promptOf = (s: LessonStep) =>
  s.kind === 'truefalse' ? s.statement : s.kind === 'fill' ? s.sentence : s.kind === 'card' ? s.text : s.prompt;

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
 * Full-screen player for a one-minute micro-lesson or a topic test.
 * Features combo streak tracking, in-lesson Konspekt cheat-sheet peek drawer,
 * single- and multiple-answer UNT items, and AI mentor explanations.
 */
export function LessonPlayer({ block, mode = 'lesson', videos = [], konspekt, onDone, onAnswer, onClose }: {
  block: LessonBlock;
  mode?: 'lesson' | 'test';
  /** The topic's video lessons: one tap away while learning. */
  videos?: VideoLesson[];
  /** Optional topic konspekt: one tap away as a cheat-sheet during lessons. */
  konspekt?: KonspektTopic;
  onDone: (score: number) => void;
  /** Test mode: called once per answered question with its step index and whether it was right. */
  onAnswer?: (step: number, ok: boolean) => void;
  onClose: () => void;
}) {
  const [video, setVideo] = useState(false);
  const [peekNotes, setPeekNotes] = useState(false);
  const [queue, setQueue] = useState<number[]>(() => block.steps.map((_, i) => i));
  const [pos, setPos] = useState(0);
  const [verdict, setVerdict] = useState<Verdict>(null);
  const [mistakes, setMistakes] = useState(0);
  const [combo, setCombo] = useState(0);
  const [finished, setFinished] = useState(false);
  const [ready, setReady] = useState(false);
  const [answer, setAnswer] = useState<() => Verdict>(() => () => null);
  const [startedAt] = useState(() => Date.now());
  const exercises = block.steps.filter((s) => s.kind !== 'card').length;
  const step = block.steps[queue[pos]];
  const score = Math.max(0, Math.round(((exercises - Math.min(mistakes, exercises)) / Math.max(1, exercises)) * 100));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (peekNotes) setPeekNotes(false);
        else if (video) setVideo(false);
        else onClose();
      }
      if (e.key === 'Enter' && !finished && !video && !peekNotes) {
        (document.querySelector('.ln-foot-inner .ln-btn') as HTMLButtonElement | null)?.click();
      }
    };
    window.addEventListener('keydown', onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = overflow; };
  }, [onClose, finished, video, peekNotes]);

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
    memeReaction(v.ok ? 'right' : 'wrong');
    if (mode === 'test') onAnswer?.(queue[pos], v.ok);
    if (v.ok) {
      setCombo((c) => c + 1);
    } else {
      setCombo(0);
      setMistakes((m) => m + 1);
      if (mode === 'lesson') setQueue((q) => [...q, queue[pos]]);
    }
    setVerdict(v);
  };

  const seconds = Math.round((Date.now() - startedAt) / 1000);
  const recap = mode === 'lesson'
    ? block.steps.flatMap((s) => s.kind === 'card' ? [{ title: s.title ?? s.text.split('.')[0], formula: s.visual?.kind === 'formula' ? s.visual.text : undefined }] : [])
    : [];
  return (
    <div className="ln-root ln-player" role="dialog" aria-modal="true" aria-label={block.title}>
      <header className="ln-player-top">
        <button type="button" className="ln-x" onClick={onClose} aria-label="Жабу"><X /></button>
        <div className="ln-bar" aria-hidden="true"><i style={{ width: `${finished ? 100 : (pos / queue.length) * 100}%` }} /></div>
        {combo >= 2 && !finished && (
          <span className="lp-combo" key={combo} aria-label={`${combo} қатар дұрыс`}>
            <Flame size={15} fill="currentColor" aria-hidden="true" />x{combo}
          </span>
        )}
        {mode === 'lesson' && konspekt && !finished && (
          <button type="button" className="gm-video-btn" onClick={() => setPeekNotes(true)} aria-label="Конспектті ашу">
            <BookOpen size={17} aria-hidden="true" /><span>Конспект</span>
          </button>
        )}
        {videos.length > 0 && (
          <button type="button" className="gm-video-btn" onClick={() => setVideo(true)} aria-label="Тақырып бойынша видеосабақ">
            <PlayCircle size={18} aria-hidden="true" /><span>Видео</span>
          </button>
        )}
        {!finished && step && (
          <ReportFlag context={{ itemType: 'lesson', itemId: `${block.id}#${queue[pos] + 1}`, topic: block.title, text: promptOf(step) }} />
        )}
        <span className="ln-hearts" aria-label={`${mistakes} қате`}><Heart size={20} fill="currentColor" aria-hidden="true" />{mistakes}</span>
      </header>

      <div className="ln-player-body">
        {!finished && step && (
          <div className="ln-step" key={`${pos}-${queue[pos]}`}>
            <StepView step={step} locked={!!verdict} onReady={(fn) => { setAnswer(() => fn); setReady(true); }} onUnready={() => setReady(false)} />
            {mode === 'lesson' && step.kind === 'card' && <AskAi prompt={explainPrompt(step.title ?? block.title, step.text)} />}
            {verdict && !verdict.ok && (
              <AskAi label="Неге бұлай? Түсіндіріп бер" prompt={whyPrompt(promptOf(step), verdict.right ?? '', verdict.explain)} />
            )}
          </div>
        )}
        {finished && (
          <div className="ln-finish">
            {score >= 80 && <div className="ln-confetti" aria-hidden="true">{Array.from({ length: 24 }, (_, i) => <i key={i} style={{ '--i': i } as React.CSSProperties} />)}</div>}
            <div className="ln-trophy" aria-hidden="true">{score >= 80 ? '🏆' : score >= 50 ? '⭐' : '💪'}</div>
            <h2>{mode === 'test' ? 'Тест аяқталды!' : 'Сабақ аяқталды!'}</h2>
            <p className="ln-copy">{block.title}</p>
            <div className="ln-finish-stats">
              <div className="ln-finish-stat" style={{ '--c': 'var(--ln-gold)' } as React.CSSProperties}>
                <small>{mode === 'test' ? 'Нәтиже' : 'Дәлдік'}</small><strong>{mode === 'test' ? `${exercises - mistakes}/${exercises}` : `${score}%`}</strong>
              </div>
              <div className="ln-finish-stat" style={{ '--c': 'var(--ln-blue)' } as React.CSSProperties}>
                <small>Уақыт</small><strong>{Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}</strong>
              </div>
            </div>
            {recap.length > 0 && (
              <div className="gm-recap">
                <span className="ln-kicker">Есте сақта</span>
                <ul>{recap.map((r, i) => <li key={i}><strong>{r.title}</strong>{r.formula && <code>{r.formula}</code>}</li>)}</ul>
              </div>
            )}
          </div>
        )}
      </div>

      {peekNotes && konspekt && (
        <div className="gm-video-wrap" onClick={(e) => e.target === e.currentTarget && setPeekNotes(false)}>
          <div className="gm-video-sheet lp-notes-drawer" role="dialog" aria-modal="true" aria-label="Конспект көмегі">
            <div className="ln-sheet-head">
              <div><span className="ln-kicker">Конспект көмегі</span><h2>{block.title}</h2></div>
              <button type="button" className="ln-x" onClick={() => setPeekNotes(false)} aria-label="Жабу"><X /></button>
            </div>
            <KonspektView topic={konspekt} compact />
          </div>
        </div>
      )}

      {video && (
        <div className="gm-video-wrap" onClick={(e) => e.target === e.currentTarget && setVideo(false)}>
          <div className="gm-video-sheet" role="dialog" aria-modal="true" aria-label="Видеосабақ">
            <div className="ln-sheet-head">
              <div><span className="ln-kicker">Видеосабақ</span><h2>{block.title}</h2></div>
              <button type="button" className="ln-x" onClick={() => setVideo(false)} aria-label="Жабу"><X /></button>
            </div>
            {videos.map((v, i) => <VideoCard key={v.youtubeId} video={v} autoPlay={i === 0} />)}
          </div>
        </div>
      )}

      <footer className="ln-player-foot" data-verdict={verdict ? (verdict.ok ? 'ok' : 'bad') : undefined}>
        <div className="ln-foot-inner">
          {finished ? (
            <>
              <span />
              <button type="button" className="ln-btn" onClick={onClose} autoFocus>Жалғастыру</button>
            </>
          ) : verdict ? (
            <>
              <div className="ln-verdict" data-ok={verdict.ok || undefined} role="status">
                <span className="ln-verdict-icon">{verdict.ok ? <Check size={30} strokeWidth={4} /> : <X size={30} strokeWidth={4} />}</span>
                <div>
                  <strong>{verdict.ok ? 'Керемет!' : 'Дұрыс жауап:'}</strong>
                  {!verdict.ok && verdict.right && <p><b>{verdict.right}</b></p>}
                  {verdict.explain && <p>{verdict.explain}</p>}
                </div>
              </div>
              <button type="button" className="ln-btn" style={verdict.ok ? undefined : { '--c': 'var(--ln-red)', '--cd': '#d33131' } as React.CSSProperties} onClick={advance} autoFocus>
                Жалғастыру
              </button>
            </>
          ) : (
            <>
              <span className="ln-kicker">{step?.kind === 'card' ? 'Оқы да, түсін' : mode === 'test' ? 'Тест' : 'Тапсырма'}</span>
              <button type="button" className="ln-btn" onClick={check} disabled={step?.kind !== 'card' && !ready}>
                {step?.kind === 'card' ? <>Түсіндім <ArrowRight size={18} aria-hidden="true" /></> : 'Тексеру'}
              </button>
            </>
          )}
        </div>
      </footer>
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
        <>
          {step.title && <h2>{step.title}</h2>}
          {step.visual && <Visual visual={step.visual} />}
          <p className="ln-copy">{step.text}</p>
        </>
      );
    case 'choice': return <Choice step={step} locked={locked} onReady={onReady} />;
    case 'multi': return <MultiChoice step={step} locked={locked} onReady={onReady} onUnready={onUnready} />;
    case 'truefalse': return <TrueFalse step={step} locked={locked} onReady={onReady} />;
    case 'fill': return <Fill step={step} locked={locked} onReady={onReady} />;
    case 'order': return <Order step={step} locked={locked} onReady={onReady} onUnready={onUnready} />;
    case 'match': return <Match step={step} locked={locked} onReady={onReady} />;
  }
}

type ReadyProps = { locked: boolean; onReady: (check: () => Verdict) => void };
const stateOf = (locked: boolean, isPicked: boolean, isRight: boolean) =>
  !locked ? (isPicked ? 'picked' : undefined) : isRight ? 'right' : isPicked ? 'wrong' : 'dim';

function Choice({ step, locked, onReady }: ReadyProps & { step: Extract<LessonStep, { kind: 'choice' }> }) {
  const order = useMemo(() => shuffle(step.options.map((_, i) => i)), [step]);
  const [picked, setPicked] = useState<number | null>(null);
  const pick = (i: number) => {
    if (locked) return;
    setPicked(i);
    onReady(() => ({ ok: i === step.answer, explain: step.explain, right: step.options[step.answer] }));
  };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { const n = Number(e.key); if (n >= 1 && n <= order.length) pick(order[n - 1]); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });
  return (
    <>
      <span className="ln-tag">Дұрыс жауапты таңда</span>
      <h2>{step.prompt}</h2>
      <div className="ln-options">
        {order.map((i, n) => (
          <button key={i} type="button" className="ln-option" data-state={stateOf(locked, picked === i, i === step.answer)} onClick={() => pick(i)} disabled={locked}>
            <kbd>{n + 1}</kbd><span>{step.options[i]}</span>
          </button>
        ))}
      </div>
    </>
  );
}

function MultiChoice({ step, locked, onReady, onUnready }: ReadyProps & { onUnready: () => void; step: Extract<LessonStep, { kind: 'multi' }> }) {
  const order = useMemo(() => shuffle(step.options.map((_, i) => i)), [step]);
  const [picked, setPicked] = useState<number[]>([]);
  const rightSet = useMemo(() => new Set(step.answers), [step]);

  const toggle = (i: number) => {
    if (locked) return;
    const next = picked.includes(i) ? picked.filter((x) => x !== i) : [...picked, i];
    setPicked(next);
    if (next.length > 0) {
      onReady(() => {
        const ok = next.length === rightSet.size && next.every((x) => rightSet.has(x));
        const right = step.answers.map((idx) => step.options[idx]).join('; ');
        return { ok, explain: step.explain, right };
      });
    } else {
      onUnready();
    }
  };

  return (
    <>
      <span className="ln-tag">Бірнеше дұрыс жауапты таңда ({step.answers.length} жауап)</span>
      <h2>{step.prompt}</h2>
      <div className="ln-options">
        {order.map((i) => {
          const isPicked = picked.includes(i);
          return (
            <button
              key={i}
              type="button"
              className="ln-option"
              data-state={stateOf(locked, isPicked, rightSet.has(i))}
              onClick={() => toggle(i)}
              disabled={locked}
            >
              <kbd>{isPicked ? '✓' : '·'}</kbd><span>{step.options[i]}</span>
            </button>
          );
        })}
      </div>
    </>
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
    <>
      <span className="ln-tag">Дұрыс па, қате ме?</span>
      <h2>{step.statement}</h2>
      <div className="ln-options ln-options--two">
        {[true, false].map((v) => (
          <button key={String(v)} type="button" className="ln-option ln-option--center" data-state={stateOf(locked, picked === v, v === step.answer)} onClick={() => pick(v)} disabled={locked}>
            <span>{v ? '👍 Дұрыс' : '👎 Қате'}</span>
          </button>
        ))}
      </div>
    </>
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
    <>
      <span className="ln-tag">Бос орынды толтыр</span>
      <h2 className="ln-fill">
        {before}
        <span className="ln-gap" data-state={locked ? (picked === step.answer ? 'right' : 'wrong') : undefined}>{picked ?? ' '}</span>
        {after}
      </h2>
      <div className="ln-chips">
        {words.map((w) => <button key={w} type="button" className="ln-chip" aria-pressed={picked === w} onClick={() => pick(w)} disabled={locked}>{w}</button>)}
      </div>
    </>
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
    <>
      <span className="ln-tag">Ретімен басып шық</span>
      <h2>{step.prompt}</h2>
      <div className="ln-options">
        {pool.map((i) => {
          const n = chosen.indexOf(i);
          return (
            <button key={i} type="button" className="ln-option" data-state={locked ? (n === i ? 'right' : 'wrong') : n >= 0 ? 'picked' : undefined} onClick={() => toggle(i)} disabled={locked}>
              <kbd>{n >= 0 ? n + 1 : '·'}</kbd><span>{step.items[i]}</span>
            </button>
          );
        })}
      </div>
    </>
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
      if (next.length === step.pairs.length) onReady(() => ({ ok: miss <= 1, explain: miss ? `Жұп табуда ${miss} рет қателестің.` : undefined }));
    } else {
      setMiss((m) => m + 1);
      setFlash(i);
      window.setTimeout(() => setFlash(null), 450);
    }
  };
  return (
    <>
      <span className="ln-tag">Жұбын тап</span>
      <h2>{step.prompt}</h2>
      <div className="ln-match">
        <div>
          {step.pairs.map(([a], i) => (
            <button key={i} type="button" className="ln-option" data-state={done.includes(i) ? 'right' : left === i ? 'picked' : undefined}
              onClick={() => !locked && !done.includes(i) && setLeft(i)} disabled={locked || done.includes(i)}>{a}</button>
          ))}
        </div>
        <div>
          {right.map((i) => (
            <button key={i} type="button" className="ln-option" data-state={done.includes(i) ? 'right' : flash === i ? 'wrong' : undefined}
              onClick={() => tapRight(i)} disabled={locked || done.includes(i)}>{step.pairs[i][1]}</button>
          ))}
        </div>
      </div>
    </>
  );
}
