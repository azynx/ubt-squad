import React, { useId, useMemo, useRef } from 'react';
import { dragPointer, pointIn } from '../motion';

export interface View {
  x: [number, number];
  y: [number, number];
}

export interface Curve {
  id: string;
  f: (x: number) => number;
  /** Draw only from here, starting exactly on this x. */
  from?: number;
  kind?: 'main' | 'ghost' | 'parent';
}

export interface Handle {
  id: string;
  label: string;
  x: number;
  y: number;
  kind: 'move' | 'stretch';
  onMove: (x: number, y: number) => void;
}

interface Props {
  view: View;
  label: string;
  curves: Curve[];
  handles?: Handle[];
  vertical?: number[];
  horizontal?: number[];
  children?: (at: { sx: (x: number) => number; sy: (y: number) => number }) => React.ReactNode;
}

const UNIT = 40;
const PAD = 12;

export function curvePath(f: (x: number) => number, view: View, sx: (x: number) => number, sy: (y: number) => number, from?: number): string {
  const [x0, x1] = view.x;
  const [y0, y1] = view.y;
  const height = y1 - y0;
  const xs: number[] = [];
  if (from !== undefined && from >= x0 && from <= x1) {
    xs.push(from);
    // Roots and logs rise almost vertically at their first point.
    for (let k = 14; k >= 1; k--) xs.push(from + 0.06 / 2 ** k);
  }
  const start = Math.max(x0, from ?? x0);
  for (let i = 0; i <= 420; i++) {
    const x = x0 + (i / 420) * (x1 - x0);
    if (x >= start && (from === undefined || x > from + 0.03)) xs.push(x);
  }

  let d = '';
  let previous: number | null = null;
  for (const x of xs) {
    const y = f(x);
    if (!Number.isFinite(y)) {
      previous = null;
      continue;
    }
    const clamped = Math.max(y0 - height, Math.min(y1 + height, y));
    // A leap from one edge to the other is an asymptote, not a line.
    const joins = previous !== null && Math.abs(clamped - previous) < height * 1.2;
    d += `${joins ? 'L' : 'M'}${sx(x).toFixed(1)} ${sy(clamped).toFixed(1)}`;
    previous = clamped;
  }
  return d;
}

/** Graph paper with curves and dots that can be dragged or moved with the arrow keys. */
export function Plane({ view, label, curves, handles = [], vertical = [], horizontal = [], children }: Props) {
  const svg = useRef<SVGSVGElement>(null);
  const uid = useId().replace(/:/g, '');
  const [x0, x1] = view.x;
  const [y0, y1] = view.y;
  const width = (x1 - x0) * UNIT + PAD * 2;
  const height = (y1 - y0) * UNIT + PAD * 2;

  const sx = useMemo(() => (x: number) => PAD + (x - x0) * UNIT, [x0]);
  const sy = useMemo(() => (y: number) => PAD + (y1 - y) * UNIT, [y1]);

  const drag = (handle: Handle) => (event: React.PointerEvent<SVGGElement>) => {
    const el = svg.current;
    if (!el) return;
    const [startX, startY] = pointIn(el, event.clientX, event.clientY);
    const offsetX = sx(handle.x) - startX;
    const offsetY = sy(handle.y) - startY;
    const clampX = (value: number) => Math.max(x0, Math.min(x1, value));
    const clampY = (value: number) => Math.max(y0, Math.min(y1, value));
    dragPointer(event, (e) => {
      const [px, py] = pointIn(el, e.clientX, e.clientY);
      handle.onMove(clampX(x0 + (px + offsetX - PAD) / UNIT), clampY(y1 - (py + offsetY - PAD) / UNIT));
    });
  };

  const keys = (handle: Handle) => (event: React.KeyboardEvent) => {
    const move = { ArrowLeft: [-0.5, 0], ArrowRight: [0.5, 0], ArrowUp: [0, 0.5], ArrowDown: [0, -0.5] }[event.key];
    if (!move) return;
    event.preventDefault();
    handle.onMove(handle.x + move[0], handle.y + move[1]);
  };

  const xs: number[] = [];
  for (let x = Math.ceil(x0); x <= x1; x++) xs.push(x);
  const ys: number[] = [];
  for (let y = Math.ceil(y0); y <= y1; y++) ys.push(y);
  const axisX = sx(Math.max(x0, Math.min(x1, 0)));
  const axisY = sy(Math.max(y0, Math.min(y1, 0)));

  return (
    <svg ref={svg} className="lab-plane" viewBox={`0 0 ${width} ${height}`} role="group" aria-label={label}>
      <defs>
        <clipPath id={`clip${uid}`}><rect x={PAD} y={PAD} width={width - PAD * 2} height={height - PAD * 2} /></clipPath>
      </defs>
      <g className="lab-grid" aria-hidden="true">
        {xs.map((x) => <line key={`x${x}`} x1={sx(x)} x2={sx(x)} y1={PAD} y2={height - PAD} />)}
        {ys.map((y) => <line key={`y${y}`} y1={sy(y)} y2={sy(y)} x1={PAD} x2={width - PAD} />)}
      </g>
      <g className="lab-axis" aria-hidden="true">
        <line x1={PAD} x2={width - PAD} y1={axisY} y2={axisY} />
        <path d={`M${width - PAD - 9} ${axisY - 5}L${width - PAD} ${axisY}L${width - PAD - 9} ${axisY + 5}`} />
        <line x1={axisX} x2={axisX} y1={PAD} y2={height - PAD} />
        <path d={`M${axisX - 5} ${PAD + 9}L${axisX} ${PAD}L${axisX + 5} ${PAD + 9}`} />
        {xs.filter((x) => x && x < x1 && x > x0).map((x) => <text key={x} x={sx(x)} y={axisY + 16} textAnchor="middle">{x}</text>)}
        {ys.filter((y) => y && y < y1 && y > y0).map((y) => <text key={y} x={axisX - 7} y={sy(y) + 4} textAnchor="end">{y}</text>)}
        <text className="lab-axis-name" x={width - PAD - 6} y={axisY - 10}>x</text>
        <text className="lab-axis-name" x={axisX + 10} y={PAD + 12}>y</text>
      </g>

      <g clipPath={`url(#clip${uid})`} aria-hidden="true">
        {vertical.map((x, i) => <line key={`v${i}`} className="lab-asymptote" x1={sx(x)} x2={sx(x)} y1={PAD} y2={height - PAD} />)}
        {horizontal.map((y, i) => <line key={`h${i}`} className="lab-asymptote" y1={sy(y)} y2={sy(y)} x1={PAD} x2={width - PAD} />)}
        {curves.map((curve) => (
          <path key={curve.id} className="lab-curve" data-kind={curve.kind ?? 'main'} d={curvePath(curve.f, view, sx, sy, curve.from)} />
        ))}
      </g>

      {children?.({ sx, sy })}

      {/* A dot past the edge waits on the edge: removing it would end the drag. */}
      {handles.filter((h) => Number.isFinite(h.y)).map((handle) => (
        <g
          key={handle.id}
          className="lab-handle"
          data-kind={handle.kind}
          tabIndex={0}
          role="button"
          aria-label={`${handle.label}: ${handle.x.toFixed(1)}, ${handle.y.toFixed(1)}`}
          transform={`translate(${sx(Math.max(x0, Math.min(x1, handle.x)))} ${sy(Math.max(y0, Math.min(y1, handle.y)))})`}
          onPointerDown={drag(handle)}
          onKeyDown={keys(handle)}
        >
          <circle className="lab-handle-hit" r="26" />
          <circle className="lab-handle-dot" r="10" />
        </g>
      ))}
    </svg>
  );
}
