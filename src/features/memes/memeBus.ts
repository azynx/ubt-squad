import { useEffect, useState } from 'react';

/**
 * Memes after answers: on by default, switchable in the account menu. Not every answer gets one:
 * a meme appears at most every 25 seconds, more often after a mistake than after a right answer.
 */

const KEY = 'squad-memes';
const ADULT = 'squad-adult';
const EVENT = 'squad-memes-change';
export const MEME_EVENT = 'squad-meme';

export const memesEnabled = () => { try { return localStorage.getItem(KEY) !== 'off'; } catch { return true; } };
export function setMemesEnabled(on: boolean) {
  try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch { /* not saved */ }
  window.dispatchEvent(new Event(EVENT));
}
/** Set when the student confirmed they are 18+ (in the IELTS call): unlocks memes with swearing. */
export const adultMemesOk = () => { try { return localStorage.getItem(ADULT) === '1'; } catch { return false; } };
export const markAdult = () => { try { localStorage.setItem(ADULT, '1'); } catch { /* not saved */ } };

let last = 0;
/** Call after an answer is checked. */
export function memeReaction(kind: 'wrong' | 'right') {
  if (typeof window === 'undefined' || !memesEnabled()) return;
  const now = Date.now();
  if (now - last < 25_000) return;
  if (Math.random() > (kind === 'wrong' ? 0.55 : 0.2)) return;
  last = now;
  window.dispatchEvent(new CustomEvent(MEME_EVENT, { detail: kind }));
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
