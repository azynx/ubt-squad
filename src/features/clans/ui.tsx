// Shared pieces for the clan screens: logo, tier, stats, coin, toast, confirm.
import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { TIER_LABEL, clanLevel, type Clan, type LeagueTier } from './model';
import { EmblemIcon, TierCrest } from './icons';
import { logoUrl } from './data';

export type Lang = 'kk' | 'ru';
export const pick = (lang: Lang) => (kk: string, ru: string) => (lang === 'ru' ? ru : kk);

/** Gold coin for Алтын, drawn in SVG. */
export function Coin({ size = 18 }: { size?: number }) {
  return (
    <svg className="cl-coin" width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <defs>
        <radialGradient id="clcoin" cx="35%" cy="30%" r="75%">
          <stop offset="0" stopColor="#fff7c2" />
          <stop offset=".5" stopColor="#ffd34d" />
          <stop offset="1" stopColor="#c98a00" />
        </radialGradient>
      </defs>
      <circle cx="12" cy="12" r="11" fill="url(#clcoin)" stroke="#8a5a00" strokeWidth="1.2" />
      <circle cx="12" cy="12" r="7.5" fill="none" stroke="#a86f00" strokeWidth="1" opacity=".7" />
      <path d="M12 6.8 15.2 12 12 17.2 8.8 12z" fill="#a86f00" opacity=".85" />
    </svg>
  );
}

/** Counts up to the value so numbers feel alive when they change. */
export function useCountUp(value: number, ms = 700) {
  const [shown, setShown] = useState(value);
  useEffect(() => {
    const from = shown;
    if (from === value) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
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
  return <>{useCountUp(value).toLocaleString('ru-RU')}</>;
}

export function TierBadge({ tier, lang, size = 22 }: { tier: LeagueTier; lang: Lang; size?: number }) {
  const t = TIER_LABEL[tier] ?? TIER_LABEL.bronze;
  return (
    <span className="cl-tier" data-tier={tier}>
      <TierCrest tier={tier} size={size} />
      {lang === 'ru' ? t.ru : t.kk}
    </span>
  );
}

/** The clan's uploaded logo, or its emblem on a crest in the clan colour. */
export function ClanLogo({ clan, size = 64, shape = 'square', src: override }: { clan: Pick<Clan, 'id' | 'emblem' | 'color' | 'perks' | 'logoV'>; size?: number; shape?: 'square' | 'angled'; src?: string | null }) {
  const [broken, setBroken] = useState(false);
  const src = override ?? (!broken && clan.id ? logoUrl(clan.id, clan.logoV) : null);
  useEffect(() => setBroken(false), [clan.logoV]);
  return (
    <span
      className="cl-logo"
      data-shape={shape}
      data-gold={clan.perks?.includes('banner-gold') || undefined}
      style={{ ['--c' as string]: clan.color, width: size, height: size }}
    >
      {src ? (
        <img src={src} alt="" loading="lazy" decoding="async" onError={() => setBroken(true)} />
      ) : (
        <span className="cl-logo-mark"><EmblemIcon id={clan.emblem} size={Math.round(size * 0.46)} /></span>
      )}
    </span>
  );
}

export function LevelBar({ xpTotal, lang }: { xpTotal: number; lang: Lang }) {
  const lv = clanLevel(xpTotal);
  const L = pick(lang);
  return (
    <div className="cl-levelbar">
      <span className="cl-levelbar-tag">{L('ДЕҢГЕЙ', 'УРОВЕНЬ')} {lv.level}</span>
      <span className="cl-levelbar-track"><i style={{ width: `${Math.round(lv.progress * 100)}%` }} /></span>
      <span className="cl-levelbar-pct">{lv.to === null ? 'MAX' : `${Math.round(lv.progress * 100)}%`}</span>
    </div>
  );
}

/** Big number with a small caption, like a game HUD. */
export function Stat({ value, of, label, hint, accent }: { value: React.ReactNode; of?: React.ReactNode; label: string; hint?: React.ReactNode; accent?: boolean }) {
  return (
    <div className="cl-stat" data-accent={accent || undefined}>
      <b>
        {value}
        {of !== undefined && <span className="cl-stat-of"> / {of}</span>}
      </b>
      <span className="cl-stat-label">{label}</span>
      {hint && <span className="cl-stat-hint">{hint}</span>}
    </div>
  );
}

export function Toast({ text, tone, onDone }: { text: string; tone: 'ok' | 'err'; onDone: () => void }) {
  useEffect(() => {
    const t = setTimeout(onDone, 3400);
    return () => clearTimeout(t);
  }, [text, onDone]);
  return createPortal(
    <div className="cl cl-toast" data-tone={tone} role="status">
      <i aria-hidden />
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
        <button type="button" className="cl-btn cl-btn--ghost" onClick={onNo}><span>{no}</span></button>
        <button type="button" className="cl-btn cl-btn--danger" onClick={onYes}><span>{yes}</span></button>
      </div>
    </div>
  );
}
