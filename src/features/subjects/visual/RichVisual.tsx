// Interactive lesson visuals: rotatable 3D solids and molecules, graphs with sliders, charts,
// step-by-step solutions, timelines and Venn diagrams. All drawn in SVG, no 3D library.
// Loaded lazily from Visual.tsx, so lessons without them stay small.
import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import type { Visual } from '../../../data/subjects/types';
import { tryCompile } from './expr';
import { ATOM_STYLE, MOLECULES } from './molecules';
import { buildSolid, faceInfo, project, radius, type Mesh, type Vec } from './solids';

const INK = 'var(--tr-ink, #141414)';
const PALETTE = ['var(--tr-yellow, #ffe14d)', 'var(--tr-teal, #3fd3c4)', 'var(--tr-pink, #ff7ac6)', 'var(--tr-lime, #b6f24a)', 'var(--tr-purple, #a98bff)', 'var(--tr-orange, #ff9a3c)'];
const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

// ---------- shared: drag to rotate, slow spin, fullscreen ----------

function useOrbit() {
  const [angle, setAngle] = useState<[number, number]>([0.6, 0.35]);
  const drag = useRef<{ x: number; y: number; a: [number, number] } | null>(null);
  const idle = useRef(true);
  useEffect(() => {
    if (reducedMotion()) return;
    let raf = 0;
    let last = performance.now();
    const tick = (t: number) => {
      const dt = Math.min(64, t - last); last = t;
      if (idle.current) setAngle(([y, p]) => [y + dt * 0.00035, p]);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  const handlers = {
    onPointerDown: (e: React.PointerEvent) => {
      (e.currentTarget as Element).setPointerCapture(e.pointerId);
      drag.current = { x: e.clientX, y: e.clientY, a: angle };
      idle.current = false;
    },
    onPointerMove: (e: React.PointerEvent) => {
      const d = drag.current;
      if (!d) return;
      const yaw = d.a[0] + (e.clientX - d.x) * 0.012;
      const pitch = Math.max(-1.3, Math.min(1.3, d.a[1] + (e.clientY - d.y) * 0.012));
      setAngle([yaw, pitch]);
    },
    onPointerUp: () => { drag.current = null; window.setTimeout(() => { idle.current = true; }, 2500); },
  };
  return { angle, handlers };
}

function Frame({ caption, hint, children, wide }: { caption?: string; hint?: string; children: React.ReactNode; wide?: boolean }) {
  const [full, setFull] = useState(false);
  useEffect(() => {
    if (!full) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setFull(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [full]);
  return (
    <figure className="ln-visual vz" data-full={full || undefined} data-wide={wide || undefined}>
      <button type="button" className="vz-full" onClick={() => setFull((f) => !f)} aria-label={full ? 'Жабу' : 'Толық экран'}>{full ? '✕' : '⛶'}</button>
      {children}
      {hint && <span className="vz-hint">{hint}</span>}
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}

// ---------- 3D solid ----------

const shade = (base: [number, number, number], light: number) =>
  `rgb(${base.map((c) => Math.round(c * (0.55 + 0.45 * light))).join(',')})`;
const SOLID_RGB: Record<string, [number, number, number]> = {
  cube: [255, 225, 77], cuboid: [255, 225, 77], prism3: [63, 211, 196], prism6: [63, 211, 196], pyramid4: [255, 154, 60],
  pyramid3: [255, 154, 60], tetra: [255, 154, 60], cylinder: [169, 139, 255], cone: [255, 122, 198], frustum: [255, 122, 198], sphere: [182, 242, 74],
};

function SolidView({ v }: { v: Extract<Visual, { kind: 'solid' }> }) {
  const mesh: Mesh = useMemo(() => buildSolid(v.shape, v.dims), [v.shape, v.dims]);
  const { angle, handlers } = useOrbit();
  const size = 240, scale = (size * 0.36) / radius(mesh);
  const pts = mesh.verts.map((p) => project(p, angle[0], angle[1], scale, size / 2, size / 2));
  const rgb = SOLID_RGB[v.shape] ?? [255, 225, 77];
  const info = faceInfo(mesh, angle[0], angle[1]);
  const faces = mesh.faces.map((f, k) => ({ f, ...info[k] }));
  const visible = faces.filter((x) => x.visible).sort((p, q) => p.depth - q.depth);

  // Edges: every edge of a flat solid; for round ones only the rims of the caps and the outline.
  const edgeMap = new Map<string, { a: number; b: number; faces: number[] }>();
  mesh.faces.forEach((f, fi) => f.forEach((a, k) => {
    const b = f[(k + 1) % f.length];
    const key = a < b ? `${a}-${b}` : `${b}-${a}`;
    const e = edgeMap.get(key) ?? { a, b, faces: [] };
    e.faces.push(fi);
    edgeMap.set(key, e);
  }));
  const edges = [...edgeMap.values()].flatMap((e) => {
    const vis = e.faces.map((fi) => info[fi].visible);
    const onCap = e.faces.some((fi) => mesh.faces[fi].length > 4);
    const outline = vis.some(Boolean) && vis.some((x) => !x);
    if (mesh.smooth && !onCap && !outline) return [];
    return [{ ...e, shown: vis.some(Boolean) }];
  });

  // Teaching guides: height (dashed) and radius for solids with a base.
  const centerOf = (f: number[]): Vec => f.reduce<Vec>((s, i) => [s[0] + mesh.verts[i][0] / f.length, s[1] + mesh.verts[i][1] / f.length, s[2] + mesh.verts[i][2] / f.length], [0, 0, 0]);
  const lowY = Math.min(...mesh.verts.map((p) => p[1]));
  const highY = Math.max(...mesh.verts.map((p) => p[1]));
  const base = mesh.faces[0];
  const guide = ['cone', 'cylinder', 'frustum', 'pyramid4', 'pyramid3', 'prism3', 'prism6'].includes(v.shape) && base ? (() => {
    const c = centerOf(base);
    const top: Vec = [c[0], highY, c[2]];
    const bottom: Vec = [c[0], lowY, c[2]];
    const P = (p: Vec) => project(p, angle[0], angle[1], scale, size / 2, size / 2);
    const round = ['cone', 'cylinder', 'frustum'].includes(v.shape);
    return { b: P(bottom), t: P(top), r: round ? P(mesh.verts[base[0]]) : null };
  })() : null;

  return (
    <Frame caption={v.caption} hint="👆 Айналдыр">
      <svg className="vz-3d" viewBox={`0 0 ${size} ${size}`} {...handlers} role="img" aria-label={v.caption ?? v.shape}>
        {visible.map(({ f, light }, k) => (
          <polygon key={k} points={f.map((i) => `${pts[i][0]},${pts[i][1]}`).join(' ')}
            fill={shade(rgb, 0.35 + light * 0.75)} stroke={shade(rgb, 0.35 + light * 0.75)} strokeWidth="0.8" strokeLinejoin="round" />
        ))}
        {edges.filter((e) => !e.shown).map((e, k) => (
          <line key={`h${k}`} x1={pts[e.a][0]} y1={pts[e.a][1]} x2={pts[e.b][0]} y2={pts[e.b][1]} stroke={INK} strokeWidth="1.8" strokeDasharray="5 5" opacity="0.6" strokeLinecap="round" />
        ))}
        {edges.filter((e) => e.shown).map((e, k) => (
          <line key={`v${k}`} x1={pts[e.a][0]} y1={pts[e.a][1]} x2={pts[e.b][0]} y2={pts[e.b][1]} stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
        ))}
        {guide && (
          <g className="vz-guide">
            <line x1={guide.b[0]} y1={guide.b[1]} x2={guide.t[0]} y2={guide.t[1]} stroke="#e23b5a" strokeWidth="2.4" strokeDasharray="6 5" strokeLinecap="round" />
            <text x={(guide.b[0] + guide.t[0]) / 2 + 7} y={(guide.b[1] + guide.t[1]) / 2} fontSize="15" fontWeight="900" fill="#e23b5a">h</text>
            {guide.r && (
              <>
                <line x1={guide.b[0]} y1={guide.b[1]} x2={guide.r[0]} y2={guide.r[1]} stroke="#1f6fe0" strokeWidth="2.4" strokeLinecap="round" />
                <text x={(guide.b[0] + guide.r[0]) / 2} y={(guide.b[1] + guide.r[1]) / 2 - 6} fontSize="15" fontWeight="900" fill="#1f6fe0">r</text>
              </>
            )}
            <circle cx={guide.b[0]} cy={guide.b[1]} r="3" fill={INK} />
          </g>
        )}
      </svg>
      {v.labels?.length ? <div className="vz-labels">{v.labels.map((l) => <span key={l}>{l}</span>)}</div> : null}
    </Frame>
  );
}

// ---------- 3D molecule ----------

function MoleculeView({ v }: { v: Extract<Visual, { kind: 'molecule' }> }) {
  const mol = MOLECULES[v.name];
  const { angle, handlers } = useOrbit();
  const size = 240;
  const r = Math.max(1.2, ...mol.atoms.map((a) => Math.hypot(...a.p) + 0.6));
  const scale = (size * 0.4) / r;
  const pts = mol.atoms.map((a) => project(a.p, angle[0], angle[1], scale, size / 2, size / 2));
  const order = mol.atoms.map((_, i) => i).sort((a, b) => pts[a][2] - pts[b][2]);
  const elements = [...new Set(mol.atoms.map((a) => a.el))];
  const gid = `vzg-${v.name}`;
  return (
    <Frame caption={v.caption ?? mol.title} hint="👆 Айналдыр">
      <svg className="vz-3d" viewBox={`0 0 ${size} ${size}`} {...handlers} role="img" aria-label={mol.title}>
        <defs>
          {elements.map((el) => (
            <radialGradient key={el} id={`${gid}-${el}`} cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#fff" stopOpacity="0.9" />
              <stop offset="45%" stopColor={ATOM_STYLE[el]?.color ?? '#999'} />
              <stop offset="100%" stopColor={ATOM_STYLE[el]?.color ?? '#999'} stopOpacity="0.85" />
            </radialGradient>
          ))}
        </defs>
        {mol.bonds.map(([a, b, n], k) => {
          const [x1, y1] = pts[a], [x2, y2] = pts[b];
          const len = Math.hypot(x2 - x1, y2 - y1) || 1;
          const ox = (-(y2 - y1) / len) * 4, oy = ((x2 - x1) / len) * 4;
          const offsets = n === 1 ? [0] : n === 2 ? [-0.6, 0.6] : [-1, 0, 1];
          return <g key={k}>{offsets.map((o, j) => <line key={j} x1={x1 + ox * o} y1={y1 + oy * o} x2={x2 + ox * o} y2={y2 + oy * o} stroke={INK} strokeWidth="3.5" strokeLinecap="round" />)}</g>;
        })}
        {order.map((i) => {
          const a = mol.atoms[i];
          const st = ATOM_STYLE[a.el] ?? { color: '#999', r: 0.5 };
          const persp = 6 / (6 - pts[i][2]);
          const rr = st.r * scale * (mol.atoms.length > 12 ? 0.42 : 0.8) * persp;
          return (
            <g key={i}>
              <circle cx={pts[i][0]} cy={pts[i][1]} r={rr} fill={`url(#${gid}-${a.el})`} stroke={INK} strokeWidth="2.5" />
              <text x={pts[i][0]} y={pts[i][1] + 4} textAnchor="middle" fontSize={Math.max(9, rr * 0.75)} fontWeight="800" fill={a.el === 'C' ? '#fff' : INK}>{a.el}</text>
            </g>
          );
        })}
      </svg>
    </Frame>
  );
}

// ---------- graph with sliders ----------

function PlotView({ v }: { v: Extract<Visual, { kind: 'plot' }> }) {
  const params = v.params ?? [];
  const [vals, setVals] = useState<Record<string, number>>(() => Object.fromEntries(params.map((p) => [p.name, p.value])));
  const fns = (Array.isArray(v.fn) ? v.fn : [v.fn]).map((f) => ({ src: f, run: tryCompile(f, params.map((p) => p.name)) }));
  const [x0, x1] = v.x ?? [-6, 6];
  const [y0, y1] = v.y ?? [-6, 6];
  const W = 300, H = 220;
  const sx = (x: number) => ((x - x0) / (x1 - x0)) * W;
  const sy = (y: number) => H - ((y - y0) / (y1 - y0)) * H;
  const paths = fns.map(({ run }) => {
    if (!run) return '';
    let d = '', pen = false;
    for (let k = 0; k <= 240; k++) {
      const x = x0 + ((x1 - x0) * k) / 240;
      const y = run({ ...vals, x });
      if (!Number.isFinite(y) || y < y0 - (y1 - y0) || y > y1 + (y1 - y0)) { pen = false; continue; }
      d += `${pen ? 'L' : 'M'}${sx(x).toFixed(1)} ${sy(y).toFixed(1)} `;
      pen = true;
    }
    return d;
  });
  const ticks = (a: number, b: number) => { const out: number[] = []; for (let t = Math.ceil(a); t <= Math.floor(b); t++) out.push(t); return out; };
  const clip = `vzc${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  /** "a*(x - m)^2 + n" with a = 1, m = 0, n = -2 → "x² − 2". */
  const shown = (src: string) => params
    .reduce((t, p) => t.replace(new RegExp(`\\b${p.name}\\b`, 'g'), `(${vals[p.name]})`), src)
    .replace(/\s+/g, ' ')
    .replace(/\((-?\d+(?:\.\d+)?)\)/g, '$1')
    .replace(/\+ -/g, '− ').replace(/- -/g, '+ ').replace(/ - /g, ' − ')
    .replace(/(^|[^\d.])1 ?\* ?(?=[a-z(])/g, '$1').replace(/(^|[^\d.])-1 ?\* ?(?=[a-z(])/g, '$1−')
    .replace(/\*/g, '·').replace(/\^2/g, '²').replace(/\^3/g, '³')
    .replace(/\(x − 0\)/g, 'x').replace(/ \+ 0(?![\d.])/g, '').replace(/ − 0(?![\d.])/g, '')
    .replace(/(\d)·(?=[a-z(])/g, '$1')
    .replace(/^-/, '−');
  return (
    <Frame caption={v.caption} wide>
      <svg className="vz-plot" viewBox={`-6 -6 ${W + 12} ${H + 12}`} role="img" aria-label={fns.map((f) => `y = ${f.src}`).join(', ')}>
        <rect x="0" y="0" width={W} height={H} fill="#fffdf7" stroke={INK} strokeWidth="2" rx="8" />
        {ticks(x0, x1).map((t) => <line key={`gx${t}`} x1={sx(t)} y1={0} x2={sx(t)} y2={H} stroke="#e6dcc6" strokeWidth="1" />)}
        {ticks(y0, y1).map((t) => <line key={`gy${t}`} x1={0} y1={sy(t)} x2={W} y2={sy(t)} stroke="#e6dcc6" strokeWidth="1" />)}
        {x0 < 0 && x1 > 0 && <line x1={sx(0)} y1={0} x2={sx(0)} y2={H} stroke={INK} strokeWidth="2" />}
        {y0 < 0 && y1 > 0 && <line x1={0} y1={sy(0)} x2={W} y2={sy(0)} stroke={INK} strokeWidth="2" />}
        <clipPath id={clip}><rect x="0" y="0" width={W} height={H} rx="8" /></clipPath>
        {paths.map((d, k) => <path key={k} clipPath={`url(#${clip})`} d={d} fill="none" stroke={['#7b4dff', '#ff4b8b', '#16a39a'][k % 3]} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />)}
        {(v.points ?? []).map(([x, y], k) => <circle key={k} cx={sx(x)} cy={sy(y)} r="6" fill="var(--tr-yellow, #ffe14d)" stroke={INK} strokeWidth="2.5" />)}
        {x0 < 0 && x1 > 0 && <text x={sx(0) + 6} y={14} fontSize="12" fontWeight="800" fill={INK}>y</text>}
        {y0 < 0 && y1 > 0 && <text x={W - 12} y={sy(0) - 6} fontSize="12" fontWeight="800" fill={INK}>x</text>}
      </svg>
      <div className="vz-formula">{fns.map((f, k) => <span key={k} style={{ color: ['#7b4dff', '#ff4b8b', '#16a39a'][k % 3] }}>y = {shown(f.src)}</span>)}</div>
      {params.length > 0 && (
        <div className="vz-sliders">
          {params.map((p) => (
            <label key={p.name}>
              <b>{p.name} = {vals[p.name]}</b>
              <input type="range" min={p.min} max={p.max} step={p.step ?? 0.5} value={vals[p.name]} onChange={(e) => setVals((s) => ({ ...s, [p.name]: Number(e.target.value) }))} />
            </label>
          ))}
        </div>
      )}
    </Frame>
  );
}

// ---------- charts ----------

function ChartView({ v }: { v: Extract<Visual, { kind: 'chart' }> }) {
  const max = Math.max(...v.data.map(([, n]) => n), 1);
  const total = v.data.reduce((s, [, n]) => s + n, 0) || 1;
  if (v.chart === 'pie') {
    let a0 = -Math.PI / 2;
    return (
      <Frame caption={v.caption}>
        <div className="vz-pie">
          <svg viewBox="0 0 200 200" role="img" aria-label={v.caption ?? 'diagram'}>
            {v.data.map(([label, n], k) => {
              const a1 = a0 + (n / total) * Math.PI * 2;
              const large = a1 - a0 > Math.PI ? 1 : 0;
              const p = (a: number) => `${100 + 86 * Math.cos(a)} ${100 + 86 * Math.sin(a)}`;
              const d = v.data.length === 1 ? 'M100 14 A86 86 0 1 1 99.9 14 Z' : `M100 100 L${p(a0)} A86 86 0 ${large} 1 ${p(a1)} Z`;
              a0 = a1;
              return <path key={label} className="vz-grow" style={{ animationDelay: `${k * 90}ms` }} d={d} fill={PALETTE[k % PALETTE.length]} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />;
            })}
          </svg>
          <ul>{v.data.map(([label, n], k) => <li key={label}><i style={{ background: PALETTE[k % PALETTE.length] }} />{label}: <b>{n}{v.unit ?? ''}</b></li>)}</ul>
        </div>
      </Frame>
    );
  }
  const W = 300, H = 180, bw = W / v.data.length;
  return (
    <Frame caption={v.caption} wide>
      <svg className="vz-plot" viewBox={`-4 -18 ${W + 8} ${H + 46}`} role="img" aria-label={v.caption ?? 'diagram'}>
        <line x1="0" y1={H} x2={W} y2={H} stroke={INK} strokeWidth="2.5" />
        {v.chart === 'bar'
          ? v.data.map(([label, n], k) => {
            const h = (n / max) * (H - 10);
            return (
              <g key={label}>
                <rect className="vz-bar" style={{ animationDelay: `${k * 80}ms` }} x={k * bw + bw * 0.18} y={H - h} width={bw * 0.64} height={h} rx="5" fill={PALETTE[k % PALETTE.length]} stroke={INK} strokeWidth="2.5" />
                <text x={k * bw + bw / 2} y={H - h - 6} textAnchor="middle" fontSize="12" fontWeight="800" fill={INK}>{n}{v.unit ?? ''}</text>
                <text x={k * bw + bw / 2} y={H + 16} textAnchor="middle" fontSize="11" fontWeight="700" fill="#4a463f">{label}</text>
              </g>
            );
          })
          : (
            <>
              <path className="vz-draw" pathLength={1} d={v.data.map(([, n], k) => `${k ? 'L' : 'M'}${k * bw + bw / 2} ${H - (n / max) * (H - 10)}`).join(' ')} fill="none" stroke="#7b4dff" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" />
              {v.data.map(([label, n], k) => (
                <g key={label}>
                  <circle cx={k * bw + bw / 2} cy={H - (n / max) * (H - 10)} r="5.5" fill="var(--tr-yellow, #ffe14d)" stroke={INK} strokeWidth="2.5" />
                  <text x={k * bw + bw / 2} y={H - (n / max) * (H - 10) - 10} textAnchor="middle" fontSize="12" fontWeight="800" fill={INK}>{n}{v.unit ?? ''}</text>
                  <text x={k * bw + bw / 2} y={H + 16} textAnchor="middle" fontSize="11" fontWeight="700" fill="#4a463f">{label}</text>
                </g>
              ))}
            </>
          )}
      </svg>
    </Frame>
  );
}

// ---------- step-by-step solution ----------

function StepsView({ v }: { v: Extract<Visual, { kind: 'steps' }> }) {
  const [shown, setShown] = useState(1);
  const done = shown >= v.frames.length;
  return (
    <Frame caption={v.caption} wide>
      <ol className="vz-steps">
        {v.frames.slice(0, shown).map((f, k) => <li key={k} data-last={k === shown - 1 || undefined}><span>{k + 1}</span>{f}</li>)}
      </ol>
      <div className="vz-steps-nav">
        <span className="vz-dots" aria-hidden="true">{v.frames.map((_, k) => <i key={k} data-on={k < shown || undefined} />)}</span>
        {done
          ? <button type="button" className="vz-btn vz-btn--ghost" onClick={() => setShown(1)}>↺ Қайта</button>
          : <button type="button" className="vz-btn" onClick={() => setShown((s) => s + 1)}>Келесі қадам ▶</button>}
      </div>
    </Frame>
  );
}

// ---------- timeline ----------

function TimelineView({ v }: { v: Extract<Visual, { kind: 'timeline' }> }) {
  return (
    <Frame caption={v.caption} wide>
      <div className="vz-timeline" role="list">
        {v.events.map(([when, what], k) => (
          <div key={k} role="listitem" className="vz-tl-item" style={{ animationDelay: `${k * 110}ms` }}>
            <b>{when}</b>
            <i style={{ background: PALETTE[k % PALETTE.length] }} />
            <span>{what}</span>
          </div>
        ))}
      </div>
    </Frame>
  );
}

// ---------- Venn diagram ----------

function VennView({ v }: { v: Extract<Visual, { kind: 'venn' }> }) {
  const list = (items: string[] | undefined, x: number) => (items ?? []).slice(0, 5).map((t, k, all) => (
    <text key={t} x={x} y={110 - ((all.length - 1) * 16) / 2 + k * 16} textAnchor="middle" fontSize="12" fontWeight="700" fill={INK}>{t}</text>
  ));
  return (
    <Frame caption={v.caption} wide>
      <svg className="vz-plot" viewBox="0 0 300 220" role="img" aria-label={`${v.a} ∩ ${v.b}`}>
        <circle cx="115" cy="110" r="82" fill="var(--tr-teal, #3fd3c4)" fillOpacity="0.45" stroke={INK} strokeWidth="2.5" />
        <circle cx="185" cy="110" r="82" fill="var(--tr-pink, #ff7ac6)" fillOpacity="0.45" stroke={INK} strokeWidth="2.5" />
        <text x="70" y="20" textAnchor="middle" fontSize="14" fontWeight="900" fill={INK}>{v.a}</text>
        <text x="230" y="20" textAnchor="middle" fontSize="14" fontWeight="900" fill={INK}>{v.b}</text>
        {list(v.onlyA, 78)}
        {list(v.both, 150)}
        {list(v.onlyB, 222)}
      </svg>
    </Frame>
  );
}

// ---------- Interactive Geographic & Historical Map (Kazakhstan & World) ----------

function MapView({ v }: { v: Extract<Visual, { kind: 'map' }> }) {
  const [selected, setSelected] = useState(0);
  const markers = v.markers.slice(0, 10);
  const active = markers[selected] ?? markers[0];
  const isKz = v.region === 'kazakhstan';
  const W = 520;
  const H = isKz ? 290 : 275;
  const px = (x: number) => (x / 100) * W;
  const py = (y: number) => (y / 100) * H;

  return (
    <Frame caption={v.caption} hint="🗺️ Нүктені бас / Нажми на точку" wide>
      <div className="vz-map">
        <svg className="vz-map-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={v.caption ?? (isKz ? 'Қазақстан картасы' : 'Әлем картасы')}>
          <defs>
            <linearGradient id={`vz-sea-${v.region}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#dff1fb" />
              <stop offset="100%" stopColor="#c5e4f7" />
            </linearGradient>
            <linearGradient id={`vz-land-${v.region}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#f8f2d8" />
              <stop offset="55%" stopColor="#ece2ba" />
              <stop offset="100%" stopColor="#dfd19d" />
            </linearGradient>
          </defs>

          {/* Subtle ocean / map backdrop + lat/lon grid */}
          <rect x="0" y="0" width={W} height={H} rx="14" fill={`url(#vz-sea-${v.region})`} stroke={INK} strokeWidth="2" />
          {[20, 40, 60, 80].map((g) => (
            <g key={g} opacity="0.22">
              <line x1={px(g)} y1="0" x2={px(g)} y2={H} stroke="#3b6e8c" strokeWidth="1" strokeDasharray="4 4" />
              <line x1="0" y1={py(g)} x2={W} y2={py(g)} stroke="#3b6e8c" strokeWidth="1" strokeDasharray="4 4" />
            </g>
          ))}

          {isKz ? (
            <g>
              {/* Stylized accurate silhouette of Kazakhstan */}
              <path
                d="M 48 118 L 72 86 L 104 72 L 156 58 L 214 38 L 266 26 L 326 30 L 372 48 L 424 68 L 474 96 L 486 128 L 468 158 L 444 196 L 404 224 L 352 238 L 298 242 L 266 254 L 244 234 L 210 214 L 166 206 L 126 218 L 86 232 L 58 214 L 54 176 L 38 150 Z"
                fill={`url(#vz-land-${v.region})`}
                stroke={INK}
                strokeWidth="2.6"
                strokeLinejoin="round"
              />
              {/* Caspian Sea (West), Aral Sea (SW), Lake Balkhash (SE) */}
              <path d="M 10 120 C 32 135, 52 162, 54 202 C 56 234, 42 268, 22 284 L 8 284 Z" fill="#8fd0f2" stroke="#2c6f96" strokeWidth="1.6" />
              <ellipse cx="164" cy="212" rx="18" ry="12" fill="#7ec6ec" stroke="#2c6f96" strokeWidth="1.4" />
              <path d="M 332 184 Q 368 172, 396 178 Q 374 192, 336 192 Z" fill="#7ec6ec" stroke="#2c6f96" strokeWidth="1.4" />
              {/* Major rivers: Irtysh, Syrdarya, Ural, Ili */}
              <path d="M 464 114 Q 408 88, 356 44" fill="none" stroke="#3688ba" strokeWidth="2.1" strokeLinecap="round" opacity="0.8" />
              <path d="M 278 244 Q 230 222, 178 210" fill="none" stroke="#3688ba" strokeWidth="2.1" strokeLinecap="round" opacity="0.8" />
              <path d="M 106 72 Q 92 114, 72 146" fill="none" stroke="#3688ba" strokeWidth="1.9" strokeLinecap="round" opacity="0.75" />
              <path d="M 432 204 Q 396 198, 368 186" fill="none" stroke="#3688ba" strokeWidth="1.8" strokeLinecap="round" opacity="0.75" />
              {/* Mountain triangles: Altai (E) & Tian-Shan (SE) */}
              <g fill="#c9a86a" stroke="#6f5830" strokeWidth="1.2" opacity="0.85">
                <polygon points="444,104 452,90 460,104" />
                <polygon points="456,118 465,102 474,118" />
                <polygon points="366,228 375,212 384,228" />
                <polygon points="384,224 394,207 404,224" />
                <polygon points="402,214 412,198 422,214" />
              </g>
              {/* Water labels */}
              <text x="26" y="218" fontSize="9.5" fontWeight="800" fill="#1e597c" transform="rotate(-82 26 218)">КАСПИЙ</text>
              <text x="164" y="233" textAnchor="middle" fontSize="9" fontWeight="700" fill="#1e597c">Арал</text>
              <text x="366" y="172" textAnchor="middle" fontSize="9" fontWeight="700" fill="#1e597c">Балқаш</text>
              <text x="274" y="122" textAnchor="middle" fontSize="11" fontWeight="800" fill="#6b5c3e" opacity="0.48" letterSpacing="3">САРЫАРҚА</text>
            </g>
          ) : (
            <g>
              {/* Stylized world continents */}
              {/* North America */}
              <path d="M 44 52 L 108 38 L 154 62 L 138 106 L 104 128 L 86 146 L 68 122 L 46 86 Z" fill={`url(#vz-land-${v.region})`} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
              {/* South America */}
              <path d="M 106 152 L 146 158 L 166 192 L 144 246 L 122 252 L 114 204 L 98 176 Z" fill={`url(#vz-land-${v.region})`} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
              {/* Europe */}
              <path d="M 228 54 L 274 40 L 298 62 L 292 94 L 258 102 L 232 94 L 222 74 Z" fill={`url(#vz-land-${v.region})`} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
              {/* Africa */}
              <path d="M 232 108 L 284 106 L 312 138 L 302 188 L 276 232 L 254 222 L 244 176 L 222 146 Z" fill={`url(#vz-land-${v.region})`} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
              {/* Asia */}
              <path d="M 294 44 L 386 38 L 456 58 L 468 104 L 434 148 L 388 158 L 352 146 L 314 126 L 290 96 Z" fill={`url(#vz-land-${v.region})`} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
              {/* Australia */}
              <path d="M 412 186 L 464 184 L 478 214 L 456 236 L 418 228 L 406 206 Z" fill={`url(#vz-land-${v.region})`} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
              {/* Ocean labels */}
              <text x="192" y="138" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#235c7d" opacity="0.72">Атлант</text>
              <text x="352" y="198" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#235c7d" opacity="0.72">Үнді мұхиты</text>
              <text x="488" y="148" textAnchor="middle" fontSize="9" fontWeight="700" fill="#235c7d" opacity="0.72">Тынық</text>
            </g>
          )}

          {/* Optional trade / historical routes */}
          {(v.routes ?? []).map((route, ri) => (
            <path
              key={ri}
              d={route.map(([x, y], i) => `${i === 0 ? 'M' : 'L'} ${px(x)} ${py(y)}`).join(' ')}
              fill="none"
              stroke="#d9462f"
              strokeWidth="2.4"
              strokeDasharray="6 5"
              strokeLinecap="round"
              opacity="0.85"
            />
          ))}

          {/* Interactive clickable pins */}
          {markers.map((m, idx) => {
            const isSel = idx === selected;
            const cx = px(m.x);
            const cy = py(m.y);
            return (
              <g
                key={`${m.label}-${idx}`}
                className="vz-map-pin"
                data-active={isSel || undefined}
                onClick={() => setSelected(idx)}
                style={{ cursor: 'pointer' }}
              >
                {isSel && <circle cx={cx} cy={cy} r="14" fill="#ff5c3a" opacity="0.25" />}
                <circle
                  cx={cx}
                  cy={cy}
                  r={isSel ? 7.5 : 5.8}
                  fill={isSel ? '#ff5c3a' : PALETTE[idx % PALETTE.length]}
                  stroke={INK}
                  strokeWidth="2.2"
                />
                <rect
                  x={Math.max(6, Math.min(W - 96, cx - 44))}
                  y={cy > 34 ? cy - 26 : cy + 12}
                  width="88"
                  height="17"
                  rx="6"
                  fill={isSel ? '#141414' : 'rgba(255,253,247,0.92)'}
                  stroke={INK}
                  strokeWidth="1.2"
                />
                <text
                  x={Math.max(50, Math.min(W - 52, cx))}
                  y={cy > 34 ? cy - 14.5 : cy + 23.5}
                  textAnchor="middle"
                  fontSize="9.5"
                  fontWeight="800"
                  fill={isSel ? '#ffe14d' : '#141414'}
                >
                  {m.label.length > 13 ? `${m.label.slice(0, 12)}…` : m.label}
                </text>
              </g>
            );
          })}
        </svg>

        {markers.length > 1 && (
          <div className="vz-map-chips">
            {markers.map((m, idx) => (
              <button
                key={`${m.label}-${idx}`}
                type="button"
                className="vz-map-chip"
                data-active={idx === selected || undefined}
                onClick={() => setSelected(idx)}
              >
                <span className="vz-map-dot" style={{ background: idx === selected ? '#ff5c3a' : PALETTE[idx % PALETTE.length] }} />
                {m.label}
              </button>
            ))}
          </div>
        )}

        {active && (
          <div className="vz-map-card">
            <div className="vz-map-card-head">
              <strong>📍 {active.label}</strong>
              {active.tag && <span className="vz-map-tag">{active.tag}</span>}
            </div>
            <p>{active.note}</p>
          </div>
        )}
      </div>
    </Frame>
  );
}

export default function RichVisual({ visual }: { visual: Visual }) {
  switch (visual.kind) {
    case 'solid': return <SolidView v={visual} />;
    case 'molecule': return <MoleculeView v={visual} />;
    case 'plot': return <PlotView v={visual} />;
    case 'chart': return <ChartView v={visual} />;
    case 'steps': return <StepsView v={visual} />;
    case 'timeline': return <TimelineView v={visual} />;
    case 'venn': return <VennView v={visual} />;
    case 'map': return <MapView v={visual} />;
    default: return null;
  }
}

export type { Vec };
// ai-studio-resync: 2026-12-14
