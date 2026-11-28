import React, { useEffect, useState } from 'react';
import { CheckCircle2, RotateCcw, Sparkles, XCircle } from 'lucide-react';
import type { OmniDrillQuestion, OmniLang, OmniVisual } from './types';

interface Props {
  visual?: OmniVisual | null;
  drill?: OmniDrillQuestion[];
  language: OmniLang;
  onDrillPass?: () => void;
}

const GraphBoard: React.FC<{
  vis: Extract<OmniVisual, { kind: 'graph' }>;
  language: OmniLang;
}> = ({ vis, language }) => {
  const tr = (kk: string, ru: string) => (language === 'ru' ? ru : kk);
  const [a, setA] = useState(vis.a);
  const [b, setB] = useState(vis.b);
  const [c, setC] = useState(vis.c);

  useEffect(() => {
    setA(vis.a);
    setB(vis.b);
    setC(vis.c);
  }, [vis.a, vis.b, vis.c]);

  const evalFn = (x: number) => {
    if (vis.fnType === 'linear') return a * x + b;
    if (vis.fnType === 'sin') return a * Math.sin(b * x) + c;
    return a * x * x + b * x + c;
  };

  const toSvgX = (x: number) => 170 + x * 24;
  const toSvgY = (y: number) => 110 - y * 14;

  const pts: string[] = [];
  for (let x = -6.5; x <= 6.5; x += 0.2) {
    const y = evalFn(x);
    if (y >= -10 && y <= 10) {
      pts.push(`${toSvgX(x).toFixed(1)},${toSvgY(y).toFixed(1)}`);
    }
  }

  return (
    <div className="omni-holo">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-extrabold text-sky-300 flex items-center gap-1.5">
          <Sparkles size={13} /> {vis.title}
        </span>
        <button
          type="button"
          className="omni-cancel-btn"
          onClick={() => {
            setA(vis.a);
            setB(vis.b);
            setC(vis.c);
          }}
        >
          <RotateCcw size={11} className="inline mr-1" /> Reset
        </button>
      </div>

      <svg viewBox="0 0 340 220" className="w-full max-w-md mx-auto h-auto rounded-xl bg-black border border-slate-800">
        {/* Axes */}
        <line x1="10" y1="110" x2="330" y2="110" stroke="#334155" strokeWidth="1" />
        <line x1="170" y1="10" x2="170" y2="210" stroke="#334155" strokeWidth="1" />
        <polyline fill="none" stroke="#60a5fa" strokeWidth="2.5" points={pts.join(' ')} />
      </svg>

      <div className="grid grid-cols-3 gap-2 text-[11px] font-mono text-slate-300">
        <label className="flex flex-col">
          a = {a}
          <input type="range" min={-3} max={3} step={0.5} value={a} onChange={(e) => setA(Number(e.target.value))} />
        </label>
        <label className="flex flex-col">
          b = {b}
          <input type="range" min={-6} max={6} step={0.5} value={b} onChange={(e) => setB(Number(e.target.value))} />
        </label>
        <label className="flex flex-col">
          c = {c}
          <input type="range" min={-6} max={6} step={0.5} value={c} onChange={(e) => setC(Number(e.target.value))} />
        </label>
      </div>

      {vis.note && <div className="text-[11px] text-amber-200">{tr('Түйін:', 'Факт:')} {vis.note}</div>}
    </div>
  );
};

export const OmniHoloBoard: React.FC<Props> = ({ visual, drill, language, onDrillPass }) => {
  const tr = (kk: string, ru: string) => (language === 'ru' ? ru : kk);
  const [chosenMap, setChosenMap] = useState<Record<number, number>>({});

  return (
    <div className="space-y-2.5">
      {visual?.kind === 'graph' && <GraphBoard vis={visual} language={language} />}

      {visual?.kind === 'timeline' && (
        <div className="omni-holo">
          <div className="text-xs font-extrabold text-amber-200">🌌 {visual.title}</div>
          <div className="space-y-2 border-l-2 border-sky-400/50 pl-3 ml-1">
            {visual.events.map((ev, i) => (
              <div key={i} className="text-xs">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded-full bg-sky-500/20 border border-sky-400/40 text-sky-300 font-black">
                    {ev.year}
                  </span>
                  <strong className="text-white">{ev.title}</strong>
                </div>
                <p className="m-0 mt-0.5 text-slate-300">{ev.detail}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {visual?.kind === 'steps' && (
        <div className="omni-holo">
          <div className="text-xs font-extrabold text-sky-300">📐 {visual.title}</div>
          {visual.formula && (
            <div className="font-mono text-xs bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-amber-200">
              {visual.formula}
            </div>
          )}
          <div className="space-y-1.5">
            {visual.steps.map((st, idx) => (
              <div key={idx} className="text-xs rounded-lg bg-slate-950/90 border border-slate-800/90 px-3 py-2">
                <strong className="text-emerald-300">{st.label}:</strong>{' '}
                <span className="text-slate-200">{st.detail}</span>
              </div>
            ))}
          </div>
          <div className="text-xs font-black text-emerald-300 bg-emerald-500/10 border border-emerald-400/35 rounded-lg px-3 py-1.5">
            ✓ {tr('Жауабы:', 'Ответ:')} {visual.answer}
          </div>
        </div>
      )}

      {drill &&
        drill.map((q, qIdx) => {
          const picked = chosenMap[qIdx];
          return (
            <div key={qIdx} className="omni-drill">
              <div className="text-xs font-extrabold text-emerald-300">
                ⚡ {tr('Өзіңді тексер (+10 XP)', 'Мини-проверка (+10 XP)')}
              </div>
              <div className="text-xs font-semibold text-white">{q.question}</div>
              <div className="flex flex-col gap-1.5">
                {q.options.map((opt, oIdx) => {
                  let st: 'correct' | 'wrong' | undefined;
                  if (picked !== undefined) {
                    if (oIdx === q.answerIndex) st = 'correct';
                    else if (oIdx === picked) st = 'wrong';
                  }
                  return (
                    <button
                      key={oIdx}
                      type="button"
                      className="omni-drill-opt flex items-center justify-between gap-2"
                      data-state={st}
                      onClick={() => {
                        if (picked !== undefined) return;
                        setChosenMap((m) => ({ ...m, [qIdx]: oIdx }));
                        if (oIdx === q.answerIndex) onDrillPass?.();
                      }}
                    >
                      <span>{opt}</span>
                      {st === 'correct' && <CheckCircle2 size={14} className="text-emerald-300 shrink-0" />}
                      {st === 'wrong' && <XCircle size={14} className="text-rose-300 shrink-0" />}
                    </button>
                  );
                })}
              </div>
              {picked !== undefined && <p className="m-0 text-[11.5px] text-sky-200">{q.explanation}</p>}
            </div>
          );
        })}
    </div>
  );
};
// source of truth: main (squad-omni-1.0)
