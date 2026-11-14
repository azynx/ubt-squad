import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { Atom, Calculator as CalcIcon, Delete, HeartPulse, X } from 'lucide-react';
import { CATEGORY_NAMES, ELEMENTS, type ChemElement } from './elements';
import { evaluate, formatNumber } from './calc';
import { ExamPulse, type PulseCheck } from '../pulse/ExamPulse';
import { usePulseText } from '../pulse/i18n';
import './tools.css';

type Tool = 'calc' | 'table' | 'pulse' | null;
/** Floating exam tools: calculator, periodic table and a pulse check, each one tap away and never covering the timer. */
export function ExamTools() {
  const [pt] = usePulseText();
  const TITLES: Record<Exclude<Tool, null>, [string, string]> = {
    calc: ['Калькулятор', 'Калькулятор'],
    table: ['Периодтық кесте', 'Менделеевтің периодтық кестесі'],
    pulse: [pt.exam.title, pt.exam.title],
  };
  const [open, setOpen] = useState<Tool>(null);
  const [pulse, setPulse] = useState<PulseCheck | null>(null);
  const closePanel = useCallback(() => setOpen(null), []);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); setOpen(null); } };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [open]);
  return (
    <>
      <div className="et-dock" role="toolbar" aria-label="Құралдар">
        <button type="button" className="et-fab" aria-pressed={open === 'calc'} onClick={() => setOpen(open === 'calc' ? null : 'calc')} title="Калькулятор">
          <CalcIcon size={20} aria-hidden="true" /><span>Калькулятор</span>
        </button>
        <button type="button" className="et-fab" aria-pressed={open === 'table'} onClick={() => setOpen(open === 'table' ? null : 'table')} title="Менделеев кестесі">
          <Atom size={20} aria-hidden="true" /><span>Менделеев</span>
        </button>
        <button type="button" className="et-fab et-fab--pulse" data-level={pulse?.level} aria-pressed={open === 'pulse'} onClick={() => setOpen(open === 'pulse' ? null : 'pulse')}
          title={pulse ? pt.exam.fabLast(pulse.bpm) : pt.exam.fabCheck}>
          <HeartPulse size={20} aria-hidden="true" /><span>{pulse ? pulse.bpm : pt.exam.fab}</span>
        </button>
      </div>
      {open && createPortal(
        <div className="et-panel" data-tool={open} role="dialog" aria-label={TITLES[open][1]}>
          <header className="et-head">
            <strong>{TITLES[open][0]}</strong>
            <button type="button" className="et-x" onClick={() => setOpen(null)} aria-label="Жабу"><X size={18} /></button>
          </header>
          {open === 'calc' ? <Calculator /> : open === 'table' ? <PeriodicTable /> : <ExamPulse onResult={setPulse} onClose={closePanel} />}
        </div>,
        document.body,
      )}
    </>
  );
}

const KEYS = ['C', '(', ')', '÷', '7', '8', '9', '×', '4', '5', '6', '−', '1', '2', '3', '+', '0', ',', '%', '='];

function Calculator() {
  const [expr, setExpr] = useState('');
  const [last, setLast] = useState<{ expr: string; value: string } | null>(null);
  const [error, setError] = useState(false);
  const preview = useMemo(() => { try { return expr ? formatNumber(evaluate(expr)) : ''; } catch { return ''; } }, [expr]);

  const press = (k: string) => {
    setError(false);
    if (k === 'C') { setExpr(''); setLast(null); return; }
    if (k === '⌫') { setExpr((e) => e.slice(0, -1)); return; }
    if (k === '=') {
      try { const v = formatNumber(evaluate(expr)); setLast({ expr, value: v }); setExpr(v); }
      catch { setError(true); }
      return;
    }
    if (k === 'x²') { setExpr((e) => `(${e})^2`); return; }
    // After a result, a digit starts a new expression; an operator continues from the result.
    setExpr((e) => (last && e === last.value && /[\d,√(]/.test(k) ? k : e + k));
    setLast(null);
  };
  useEffect(() => {
    const map: Record<string, string> = { '*': '×', '/': '÷', '-': '−', '.': ',', Enter: '=', Backspace: '⌫', Escape: '', Delete: 'C' };
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'INPUT') return;
      const k = map[e.key] ?? e.key;
      if (/^[\d+()%^,]$/.test(k) || ['×', '÷', '−', '=', '⌫', 'C'].includes(k)) { e.preventDefault(); e.stopPropagation(); press(k); }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  });

  return (
    <div className="et-calc">
      <div className="et-screen" aria-live="polite">
        <small>{last ? `${last.expr} =` : preview && preview !== expr ? `= ${preview}` : ' '}</small>
        <output data-error={error || undefined}>{error ? 'Қате өрнек' : expr || '0'}</output>
      </div>
      <div className="et-sci">
        {['√', 'x²', '^', '⌫'].map((k) => (
          <button key={k} type="button" onClick={() => press(k)} aria-label={k === '⌫' ? 'Өшіру' : k}>{k === '⌫' ? <Delete size={18} aria-hidden="true" /> : k}</button>
        ))}
      </div>
      <div className="et-keys">
        {KEYS.map((k) => (
          <button key={k} type="button" data-kind={k === '=' ? 'eq' : /[÷×−+]/.test(k) ? 'op' : k === 'C' ? 'clear' : undefined} onClick={() => press(k)}>{k}</button>
        ))}
      </div>
    </div>
  );
}

function PeriodicTable() {
  const [picked, setPicked] = useState<ChemElement>(ELEMENTS[0]);
  return (
    <div className="et-pt">
      <div className="et-pt-info" data-cat={picked.category}>
        <span className="et-pt-big"><small>{picked.z}</small><b>{picked.symbol}</b></span>
        <div>
          <strong>{picked.name}</strong>
          <small>Ar = {picked.mass.replace('.', ',')} ·{picked.period}-период{picked.group ? ` · ${picked.group}-топ` : ''}</small>
          <small>{CATEGORY_NAMES[picked.category]}</small>
        </div>
      </div>
      <div className="et-pt-scroll">
        <div className="et-pt-grid">
          {ELEMENTS.map((el) => (
            <button key={el.z} type="button" className="et-el" data-cat={el.category} aria-pressed={picked.z === el.z}
              style={{ gridRow: el.row, gridColumn: el.col }} onClick={() => setPicked(el)} aria-label={`${el.z} ${el.name}, ${el.mass}`}>
              <small>{el.z}</small><b>{el.symbol}</b><i>{el.mass.replace(/^(\d+)\.(\d).*$/, '$1,$2')}</i>
            </button>
          ))}
          <span className="et-pt-mark" style={{ gridRow: 6, gridColumn: 3 }}>57–71</span>
          <span className="et-pt-mark" style={{ gridRow: 7, gridColumn: 3 }}>89–103</span>
        </div>
      </div>
      <p className="et-pt-legend">
        {Object.entries(CATEGORY_NAMES).map(([k, v]) => <span key={k} data-cat={k}>{v}</span>)}
      </p>
    </div>
  );
}
