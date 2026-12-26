import React, { useEffect, useRef, useState } from 'react';
import { useShellLanguage } from '../../components/shell/navigation';
import { MEME_EVENT, adultMemesOk, setMemesEnabled, type MemeDetail } from './memeBus';
import { playMemeSound } from './memeSound';
import type { MemeImage } from './types';
import './memes.css';

let images: Promise<MemeImage[]> | null = null;
const loadImages = () => (images ||= import('./memeImages').then((m) => m.MEME_IMAGES));

const WORDS = {
  ru: { right: ['Верно!', 'Красава!', 'Так держать!', 'Точно в цель!'], wrong: ['Неверно', 'Мимо!', 'Ой-ой…', 'Почти!'],
    streak: (n: number) => `🔥 ${n} подряд`, done: 'Тест сдан!', good: 'Огонь результат', bad: 'Есть куда расти',
    tap: 'Нажми, чтобы продолжить', off: 'Выключить мемы', close: 'Закрыть' },
  kk: { right: ['Дұрыс!', 'Жарайсың!', 'Керемет!', 'Дәл таптың!'], wrong: ['Қате', 'Тимеді!', 'Ой-ой…', 'Сәл қалды!'],
    streak: (n: number) => `🔥 ${n} қатарынан`, done: 'Тест тапсырылды!', good: 'Мықты нәтиже', bad: 'Әлі өсетін жер бар',
    tap: 'Жалғастыру үшін бас', off: 'Мемдерді өшіру', close: 'Жабу' },
};
const HIDE_AFTER = { full: 1900, finale: 5200, toast: 3200 } as const;
const pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];

interface Shown extends MemeDetail { meme: MemeImage; title: string; confetti: { x: number; d: number; c: string; r: number }[] }

/** Mounted once in the app: shows a meme with a sound when memeReaction() or memeFinale() fires. */
export function MemePopup() {
  const [lang] = useShellLanguage();
  const w = lang === 'ru' ? WORDS.ru : WORDS.kk;
  const [shown, setShown] = useState<Shown | null>(null);
  const [leaving, setLeaving] = useState(false);
  const timer = useRef(0);
  const lastId = useRef('');
  const words = useRef(w);
  words.current = w;

  useEffect(() => {
    const on = async (e: Event) => {
      const d = (e as CustomEvent<MemeDetail>).detail;
      const all = await loadImages();
      const pool = all.filter((m) => (m.mood === d.kind || m.mood === 'any') && (!m.adult || adultMemesOk()) && m.id !== lastId.current);
      if (!pool.length) return;
      const meme = pick(pool);
      lastId.current = meme.id;
      const party = d.style === 'finale' ? d.kind === 'right' : d.streak >= 3 && d.streak % 3 === 0;
      const colors = ['#ffd24a', '#ff5c8a', '#4ade80', '#60a5fa', '#c084fc', '#fb923c'];
      const confetti = party ? Array.from({ length: 28 }, () => ({ x: Math.random() * 100, d: Math.random() * 0.6, c: pick(colors), r: Math.random() * 720 - 360 })) : [];
      window.clearTimeout(timer.current);
      setLeaving(false);
      setShown({ ...d, meme, confetti, title: pick(d.kind === 'right' ? words.current.right : words.current.wrong) });
      playMemeSound(d.kind, d.style, d.streak);
      timer.current = window.setTimeout(() => setLeaving(true), HIDE_AFTER[d.style]);
    };
    window.addEventListener(MEME_EVENT, on);
    return () => { window.removeEventListener(MEME_EVENT, on); window.clearTimeout(timer.current); };
  }, []);

  useEffect(() => {
    if (!shown || shown.style === 'toast') return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); setLeaving(true); } };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [shown]);

  if (!shown) return null;
  const { meme } = shown;
  const close = () => setLeaving(true);
  const gone = (e: React.AnimationEvent) => { if (leaving && e.target === e.currentTarget) { setShown(null); setLeaving(false); } };
  const off = (e: React.MouseEvent) => { e.stopPropagation(); setMemesEnabled(false); close(); };

  if (shown.style === 'toast') {
    return (
      <div className={`sq-meme${leaving ? ' is-leaving' : ''}`} role="status" aria-live="polite" onAnimationEnd={gone}>
        <button type="button" className="sq-meme__close" onClick={close} aria-label={w.close}>×</button>
        <img src={meme.src} width={meme.w} height={meme.h} alt={meme.alt} onClick={close} />
        <button type="button" className="sq-meme__off" onClick={off}>{w.off}</button>
      </div>
    );
  }

  const finale = shown.style === 'finale';
  return (
    <div className={`sq-mfull${leaving ? ' is-leaving' : ''}`} data-kind={shown.kind} data-finale={finale || undefined}
      role="status" aria-live="assertive" onClick={close} onAnimationEnd={gone}>
      {shown.confetti.map((p, i) => (
        <i key={i} className="sq-mfull__bit" style={{ left: `${p.x}%`, background: p.c, animationDelay: `${p.d}s`, ['--r' as any]: `${p.r}deg` }} />
      ))}
      <div className="sq-mfull__card">
        {finale ? (
          <>
            <div className="sq-mfull__title">{w.done}</div>
            <div className="sq-mfull__score">{Math.round((shown.score ?? 0) * 100)}%</div>
            <div className="sq-mfull__sub">{shown.kind === 'right' ? w.good : w.bad}</div>
          </>
        ) : (
          <>
            <div className="sq-mfull__title">{shown.title}</div>
            {shown.kind === 'right' && shown.streak >= 2 && <div className="sq-mfull__streak">{w.streak(shown.streak)}</div>}
          </>
        )}
        <img className="sq-mfull__img" src={meme.src} width={meme.w} height={meme.h} alt={meme.alt} />
        <div className="sq-mfull__foot">
          <span>{w.tap}</span>
          <button type="button" onClick={off}>{w.off}</button>
        </div>
      </div>
    </div>
  );
}
