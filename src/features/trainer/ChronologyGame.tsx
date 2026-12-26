import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, RotateCcw, Undo2, X } from 'lucide-react';
import type { ChronoEvent } from '../../data/questionBank/historyDrill/build';
import { overlaps } from '../../data/questionBank/historyDrill/types';
import { saveBest, shuffle } from './pools';

const ROUNDS = 5;
const PER_ROUND = 4;

/** Four events whose dates do not overlap, so exactly one order is right. */
function pickRound(events: ChronoEvent[]): ChronoEvent[] | null {
  for (let attempt = 0; attempt < 40; attempt++) {
    const chosen: ChronoEvent[] = [];
    for (const e of shuffle(events)) {
      if (chosen.every((c) => !overlaps(c.range, e.range) && c.label !== e.label)) chosen.push(e);
      if (chosen.length === PER_ROUND) return chosen;
    }
  }
  return null;
}

export function ChronologyGame({ events, title, onClose }: { events: ChronoEvent[]; title: string; onClose: () => void }) {
  const [round, setRound] = useState(0);
  const [cards, setCards] = useState<ChronoEvent[] | null>(() => pickRound(events));
  const [order, setOrder] = useState<string[]>([]);
  const [checked, setChecked] = useState(false);
  const [wins, setWins] = useState(0);
  const [done, setDone] = useState(false);
  const [record, setRecord] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const sorted = useMemo(() => (cards ? [...cards].sort((a, b) => a.range[0] - b.range[0]) : []), [cards]);
  const right = checked && order.every((id, i) => sorted[i]?.id === id);

  const tap = (id: string) => {
    if (checked) return;
    setOrder((o) => (o.includes(id) ? o.filter((x) => x !== id) : [...o, id]));
  };
  const check = () => {
    setChecked(true);
    if (order.every((id, i) => sorted[i]?.id === id)) setWins((w) => w + 1);
  };
  const nextRound = () => {
    if (round + 1 >= ROUNDS) {
      setDone(true);
      setRecord(saveBest('chronology', wins));
      return;
    }
    setRound(round + 1);
    setCards(pickRound(events));
    setOrder([]);
    setChecked(false);
  };
  const restart = () => {
    setRound(0); setWins(0); setDone(false); setRecord(false);
    setCards(pickRound(events)); setOrder([]); setChecked(false);
  };

  return (
    <div className="tr-overlay" role="dialog" aria-modal="true" aria-label={title}>
      <div className="tr-sheet tr-player">
        <header className="tr-player-head">
          <div>
            <span className="tr-kicker">{title}</span>
            <strong>{done ? 'Нәтиже' : `Раунд ${round + 1} / ${ROUNDS}`}</strong>
          </div>
          <div className="tr-player-side">
            <span className="tr-pill">{wins} ✓</span>
            <button type="button" className="tr-icon" onClick={onClose} aria-label="Жабу"><X /></button>
          </div>
        </header>

        {!cards && <p className="tr-empty">Бұл бөлімде хронология үшін оқиғалар жеткіліксіз. Басқа дәуірді таңдап көр.</p>}

        {cards && !done && (
          <div className="tr-question">
            <h2>Оқиғаларды ерте болғанынан бастап ретімен басып шық.</h2>
            <div className="tr-chrono">
              {cards.map((c) => {
                const n = order.indexOf(c.id);
                const truth = sorted.findIndex((s) => s.id === c.id);
                const state = !checked ? (n >= 0 ? 'picked' : undefined) : n === truth ? 'right' : 'wrong';
                return (
                  <button key={c.id} type="button" className="tr-option tr-chrono-card" data-state={state} onClick={() => tap(c.id)} disabled={checked}>
                    <b>{n >= 0 ? n + 1 : '·'}</b>
                    <span>
                      {c.event}
                      {checked && <small>{c.label} · {truth + 1}-орын</small>}
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="tr-actions">
              {!checked ? (
                <>
                  <button type="button" className="tr-btn" data-color="paper" onClick={() => setOrder([])} disabled={!order.length}><Undo2 size={18} aria-hidden="true" />Тазарту</button>
                  <button type="button" className="tr-btn" data-color="lime" onClick={check} disabled={order.length !== cards.length}>Тексеру</button>
                </>
              ) : (
                <>
                  <p className="tr-verdict" data-ok={right || undefined} role="status">{right ? 'Дұрыс рет!' : 'Рет қате — дұрыс орындары көрсетілді.'}</p>
                  <button type="button" className="tr-btn" data-color="lime" onClick={nextRound} autoFocus>
                    {round + 1 >= ROUNDS ? 'Нәтиже' : 'Келесі раунд'} <ArrowRight size={18} aria-hidden="true" />
                  </button>
                </>
              )}
            </div>
          </div>
        )}

        {done && (
          <div className="tr-result">
            <div className="tr-result-score" data-color={wins >= 4 ? 'lime' : 'pink'}>
              <strong>{wins} / {ROUNDS}</strong>
              <span>раунд дұрыс реттелді</span>
              {record && <em>Жаңа рекорд!</em>}
            </div>
            <div className="tr-actions">
              <button type="button" className="tr-btn" data-color="lime" onClick={restart}><RotateCcw size={18} aria-hidden="true" />Қайта ойнау</button>
              <button type="button" className="tr-btn" data-color="paper" onClick={onClose}>Тренажерге қайту</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
