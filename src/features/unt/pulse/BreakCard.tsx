import React, { useEffect, useState } from 'react';
import { Shuffle } from 'lucide-react';
import { MEMES, pick } from './calm';
import { usePulseText } from './i18n';

const CYCLE_S = 10; // breathe in 4 s, out 6 s: a longer exhale slows the heart

/** One-minute break: a meme to laugh the tension off, then paced breathing with a growing and shrinking orb. */
export function BreakCard({ onDone, seconds = 60, doneLabel }: { onDone: () => void; seconds?: number; doneLabel?: string }) {
  const [t, lang] = usePulseText();
  const [meme, setMeme] = useState(() => pick(MEMES));
  const [left, setLeft] = useState(seconds);
  useEffect(() => {
    if (left <= 0) return;
    const timer = window.setTimeout(() => setLeft((l) => l - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [left]);
  const inCycle = (seconds - left) % CYCLE_S;
  const breathingIn = inCycle < 4;
  const finished = left <= 0;
  const [top, bottom] = meme.text[lang];

  return (
    <div className="br">
      <figure className="br-meme" style={{ '--tone': meme.tone } as React.CSSProperties}>
        <figcaption>{top}</figcaption>
        <div className="br-art" aria-hidden="true">{meme.art}</div>
        <figcaption>{bottom}</figcaption>
        <button type="button" className="br-shuffle" onClick={() => setMeme((m) => pick(MEMES, m))} aria-label={t.brk.nextMeme} title={t.brk.nextMeme}><Shuffle size={16} aria-hidden="true" /></button>
      </figure>

      <div className="br-breath" data-done={finished || undefined}>
        <div className="br-orb" aria-hidden="true"><i /></div>
        <div className="br-cue" aria-live="polite">
          <strong>{finished ? t.brk.done : breathingIn ? t.brk.inhale : t.brk.exhale}{!finished && <span className="br-count">{breathingIn ? 4 - inCycle : CYCLE_S - inCycle}</span>}</strong>
          <small>{finished ? t.brk.doneSub : t.brk.left(left)}</small>
        </div>
      </div>

      <button type="button" className="br-done" data-ready={finished || undefined} onClick={onDone}>
        {finished ? doneLabel ?? t.brk.ready : t.brk.endEarly}
      </button>
    </div>
  );
}
