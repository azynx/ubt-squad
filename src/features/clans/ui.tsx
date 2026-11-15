// Small shared pieces for the clan screens.
import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { TIER_LABEL, clanLevel, type Clan, type LeagueTier } from './model';

export type Lang = 'kk' | 'ru';
export const pick = (lang: Lang) => (kk: string, ru: string) => (lang === 'ru' ? ru : kk);

export function Coin({ size = 18 }: { size?: number }) {
  return (
    <span className="cl-coin" style={{ width: size, height: size, fontSize: size * 0.58 }} aria-hidden>
      ₳
    </span>
  );
}

/** Counts up to the value, so numbers feel alive when they change. */
export function useCountUp(value: number, ms = 700) {
  const [shown, setShown] = useState(value);
  useEffect(() => {
    const from = shown;
    if (from === value) return;
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setShown(value);
      return;
    }
    const start = performance.now();
    let raf = 0;
    const step = (t: number) => {
      const k = Math.min(1, (t - start) / ms);
      setShown(Math.round(from + (value - from) * (1 - (1 - k) ** 3)));
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
  return shown;
}

export function Num({ value }: { value: number }) {
  const v = useCountUp(value);
  return <>{v.toLocaleString('ru-RU')}</>;
}

export function TierBadge({ tier, lang }: { tier: LeagueTier; lang: Lang }) {
  const t = TIER_LABEL[tier] ?? TIER_LABEL.bronze;
  return (
    <span className="cl-tier" data-tier={tier}>
      <span aria-hidden>{t.emoji}</span> {lang === 'ru' ? t.ru : t.kk}
    </span>
  );
}

export function Emblem({ clan, size = 64 }: { clan: Pick<Clan, 'emblem' | 'color' | 'perks'>; size?: number }) {
  return (
    <span
      className="cl-emblem"
      data-gold={clan.perks?.includes('banner-gold') || undefined}
      data-crown={clan.perks?.includes('crown') || undefined}
      style={{ ['--c' as string]: clan.color, width: size, height: size, fontSize: size * 0.5 }}
      aria-hidden
    >
      {clan.emblem}
    </span>
  );
}

export function LevelRing({ xpTotal, size = 74 }: { xpTotal: number; size?: number }) {
  const lv = clanLevel(xpTotal);
  const r = size / 2 - 6;
  const c = 2 * Math.PI * r;
  return (
    <span className="cl-ring" style={{ width: size, height: size }}>
      <svg viewBox={`0 0 ${size} ${size}`} aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} className="cl-ring-bg" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          className="cl-ring-fg"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - lv.progress)}
        />
      </svg>
      <b>{lv.level}</b>
    </span>
  );
}

export function Toast({ text, tone, onDone }: { text: string; tone: 'ok' | 'err'; onDone: () => void }) {
  useEffect(() => {
    const t = setTimeout(onDone, 3200);
    return () => clearTimeout(t);
  }, [text, onDone]);
  return createPortal(
    <div className="cl cl-toast" data-tone={tone} role="status">
      {text}
    </div>,
    document.body,
  );
}

export function Confirm({ text, yes, no, onYes, onNo }: { text: string; yes: string; no: string; onYes: () => void; onNo: () => void }) {
  return (
    <div className="cl-confirm" role="alertdialog" aria-label={text}>
      <p>{text}</p>
      <div>
        <button type="button" className="cl-btn cl-btn--ghost" onClick={onNo}>{no}</button>
        <button type="button" className="cl-btn cl-btn--danger" onClick={onYes}>{yes}</button>
      </div>
    </div>
  );
}
