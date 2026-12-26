import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Minus, Plus, X } from 'lucide-react';
import { useSatText } from '../i18n';
import { compile, keyPoints, type Angle, type Fn } from './expression';

const COLORS = ['#2f63e0', '#e4505d', '#1f9d63'];
const WIDTH = 340;
const HEIGHT = 240;

function Graph({ fns, angle, span }: { fns: Array<{ fn: Fn; color: string }>; angle: Angle; span: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = canvas.current;
    const g = el?.getContext('2d');
    if (!el || !g) return;
    const scale = window.devicePixelRatio || 1;
    el.width = WIDTH * scale;
    el.height = HEIGHT * scale;
    g.setTransform(scale, 0, 0, scale, 0, 0);
    g.fillStyle = '#fffdf8';
    g.fillRect(0, 0, WIDTH, HEIGHT);

    const unit = WIDTH / (span * 2);
    const step = [1, 2, 5, 10, 20, 50].find((size) => size * unit >= 22) ?? 50;
    const cx = WIDTH / 2;
    const cy = HEIGHT / 2;
    g.font = '10px Manrope, sans-serif';
    g.lineWidth = 1;
    for (let k = -Math.ceil(span / step); k <= Math.ceil(span / step); k++) {
      const x = cx + k * step * unit;
      const y = cy - k * step * unit;
      g.strokeStyle = k ? '#dde5f2' : '#6b7280';
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x, HEIGHT);
      g.moveTo(0, y);
      g.lineTo(WIDTH, y);
      g.stroke();
      if (!k) continue;
      g.fillStyle = '#6b7280';
      g.fillText(String(k * step), x + 2, cy + 11);
      g.fillText(String(k * step), cx + 3, y - 2);
    }

    g.lineWidth = 2.2;
    for (const { fn, color } of fns) {
      g.strokeStyle = color;
      g.beginPath();
      let drawing = false;
      let previous = 0;
      for (let px = 0; px <= WIDTH; px++) {
        const y = fn((px - cx) / unit, angle);
        const py = cy - y * unit;
        // Break the line where it leaves the window or jumps across an asymptote.
        if (!Number.isFinite(py) || Math.abs(py) > HEIGHT * 20) {
          drawing = false;
          continue;
        }
        if (drawing && Math.abs(py - previous) < HEIGHT * 1.5) g.lineTo(px, py);
        else g.moveTo(px, py);
        drawing = true;
        previous = py;
      }
      g.stroke();
    }
  }, [fns, angle, span]);

  return <canvas ref={canvas} className="st-graph" style={{ aspectRatio: `${WIDTH} / ${HEIGHT}` }} aria-hidden="true" />;
}

/** A scientific and graphing calculator, available for every Math question like on the test. */
export function Calculator({ onClose }: { onClose: () => void }) {
  const { t } = useSatText();
  const [rows, setRows] = useState(['', '', '']);
  const [degrees, setDegrees] = useState(true);
  const [span, setSpan] = useState(10);
  const first = useRef<HTMLInputElement>(null);

  useEffect(() => first.current?.focus(), []);

  const angle = useMemo(() => ({ degrees }), [degrees]);
  const parsed = useMemo(() => rows.map((row) => (row.trim() ? compile(row) : null)), [rows]);
  const graphs = useMemo(
    () => parsed.flatMap((item, i) => (item?.usesX ? [{ fn: item.fn, color: COLORS[i] }] : [])),
    [parsed],
  );
  const points = useMemo(() => keyPoints(graphs.map((item) => item.fn), angle, -span, span), [graphs, angle, span]);

  return (
    <aside className="st-calc" aria-label={t('calculator')}>
      <header>
        <b>{t('calculator')}</b>
        <label>
          <input type="checkbox" checked={degrees} onChange={(event) => setDegrees(event.target.checked)} />
          {t('degrees')}
        </label>
        <button type="button" className="st-icon" onClick={onClose} aria-label={t('exit')}><X aria-hidden="true" /></button>
      </header>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, padding: '0 10px 6px' }}>
        {[
          { label: 'System', exprs: ['2x + 1', '-x + 7', ''] },
          { label: 'Vertex', exprs: ['x^2 - 4x + 3', '0', ''] },
          { label: 'Parabola∩Line', exprs: ['x^2 - 3', '2x', ''] },
          { label: 'Trig', exprs: ['sin(x)', '0.5', ''] },
        ].map((preset) => (
          <button
            key={preset.label}
            type="button"
            onClick={() => setRows(preset.exprs)}
            style={{
              fontSize: 11,
              fontWeight: 700,
              padding: '3px 8px',
              borderRadius: 999,
              border: '1px solid #cbd5e1',
              background: '#f8fafc',
              color: '#1e293b',
              cursor: 'pointer',
            }}
          >
            {preset.label}
          </button>
        ))}
      </div>

      <div className="st-calc-rows">
        {rows.map((row, i) => {
          const item = parsed[i];
          const value = item && !item.usesX ? item.fn(0, angle) : null;
          return (
            <div className="st-calc-row" key={i}>
              <i style={{ background: COLORS[i] }} aria-hidden="true" />
              <input
                ref={i === 0 ? first : undefined}
                value={row}
                maxLength={120}
                onChange={(event) => setRows(rows.map((old, k) => (k === i ? event.target.value : old)))}
                placeholder={['2x + 1', '(3 + 4)^2 / 7', 'x^2 - 4'][i]}
                aria-label={`${t('compute')} ${i + 1}`}
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
              />
              {row.trim() && !item && <small className="st-calc-bad" title={t('badExpression')}>?</small>}
              {value !== null && <output>{Number.isFinite(value) ? String(Math.round(value * 1e8) / 1e8) : '–'}</output>}
            </div>
          );
        })}
      </div>

      {graphs.length > 0 && (
        <>
          <div className="st-graph-wrap">
            <Graph fns={graphs} angle={angle} span={span} />
            <div className="st-zoom">
              <button type="button" onClick={() => setSpan(Math.max(2.5, span / 2))} aria-label="+"><Plus aria-hidden="true" /></button>
              <button type="button" onClick={() => setSpan(Math.min(160, span * 2))} aria-label="−"><Minus aria-hidden="true" /></button>
            </div>
          </div>
          {points.length > 0 && (
            <p className="st-points">
              <span>{t('points')}:</span>
              {points.map((point) => <code key={`${point.x},${point.y}`}>({point.x}, {point.y})</code>)}
            </p>
          )}
        </>
      )}
    </aside>
  );
}
