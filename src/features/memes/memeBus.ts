import { useEffect, useState } from 'react';

/**
 * Memes after answers: on by default, switchable in the account menu.
 * Quiz style: every answer gets a full-screen meme with a "right / wrong" banner and the streak,
 * and finishing a test gets a big final meme with the score. Fast modes (blitz) get a small corner meme instead.
 */

const KEY = 'squad-memes';
const ADULT = 'squad-adult';
const EVENT = 'squad-memes-change';
export const MEME_EVENT = 'squad-meme';

export type MemeStyle = 'full' | 'toast' | 'finale';
export interface MemeDetail {
  kind: 'wrong' | 'right';
  style: MemeStyle;
  /** Right answers in a row, counting this one. */
  streak: number;
  /** Share of points for a finished test, 0..1. */
  score?: number;
}

export const memesEnabled = () => { try { return localStorage.getItem(KEY) !== 'off'; } catch { return true; } };
export function setMemesEnabled(on: boolean) {
  try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch { /* not saved */ }
  window.dispatchEvent(new Event(EVENT));
}
/** Set when the student confirmed they are 18+ (in the IELTS call): unlocks memes with swearing. */
export const adultMemesOk = () => { try { return localStorage.getItem(ADULT) === '1'; } catch { return false; } };
export const markAdult = () => { try { localStorage.setItem(ADULT, '1'); } catch { /* not saved */ } };

let streak = 0;
let lastToast = 0;
const send = (detail: MemeDetail) => window.dispatchEvent(new CustomEvent<MemeDetail>(MEME_EVENT, { detail }));

/** Call after an answer is checked. */
export function memeReaction(kind: 'wrong' | 'right', style: 'full' | 'toast' = 'full') {
  if (typeof window === 'undefined') return;
  streak = kind === 'right' ? streak + 1 : 0;
  if (!memesEnabled()) return;
  if (style === 'toast') {
    // The corner meme stays rare so a fast round is not interrupted.
    const now = Date.now();
    if (now - lastToast < 25_000 || Math.random() > (kind === 'wrong' ? 0.55 : 0.2)) return;
    lastToast = now;
  }
  send({ kind, style, streak });
}

/** Call once when a whole test is finished; score is the share of points (0..1). */
export function memeFinale(score: number) {
  if (typeof window === 'undefined') return;
  streak = 0;
  if (!memesEnabled()) return;
  const s = Math.max(0, Math.min(1, Number.isFinite(score) ? score : 0));
  send({ kind: s >= 0.6 ? 'right' : 'wrong', style: 'finale', streak: 0, score: s });
}

export function useMemesEnabled(): [boolean, (on: boolean) => void] {
  const [on, setOn] = useState(memesEnabled);
  useEffect(() => {
    const sync = () => setOn(memesEnabled());
    window.addEventListener(EVENT, sync);
    window.addEventListener('storage', sync);
    return () => { window.removeEventListener(EVENT, sync); window.removeEventListener('storage', sync); };
  }, []);
  return [on, setMemesEnabled];
}
