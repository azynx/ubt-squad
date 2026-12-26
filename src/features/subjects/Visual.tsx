import React, { Suspense, lazy } from 'react';
import type { Visual as VisualData, VisualPreset } from '../../data/subjects/types';

// Interactive visuals (3D, graphs, charts, steps…) load only when a lesson uses them.
const RichVisual = lazy(() => import('./visual/RichVisual'));

/** Small looping motion graphics drawn in SVG + CSS. Each preset is a teaching sketch, not decoration. */
function Anim({ preset }: { preset: VisualPreset }) {
  const ink = 'var(--tr-ink)';
  const common = { fill: 'none', stroke: ink, strokeWidth: 3, strokeLinecap: 'round' as const };
  switch (preset) {
    case 'motion':
      return (
        <svg viewBox="0 0 240 110">
          <line x1="10" y1="90" x2="230" y2="90" {...common} />
          <g className="sj-a-slide">
            <circle cx="30" cy="72" r="16" fill="var(--tr-yellow)" stroke={ink} strokeWidth="3" />
            <path d="M52 72h28m-8-7 8 7-8 7" {...common} />
          </g>
          <path d="M30 98v6M80 98v6M130 98v6M180 98v6" {...common} strokeWidth="2" />
        </svg>
      );
    case 'fall':
      return (
        <svg viewBox="0 0 240 140">
          <line x1="60" y1="130" x2="180" y2="130" {...common} />
          <line x1="120" y1="20" x2="120" y2="112" {...common} strokeDasharray="4 8" strokeWidth="2" />
          <circle className="sj-a-fall" cx="120" cy="22" r="13" fill="var(--tr-pink)" stroke={ink} strokeWidth="3" />
          <text x="150" y="70" fontSize="18" fontWeight="800" fill={ink}>g ↓</text>
        </svg>
      );
    case 'circle':
    case 'orbit':
      return (
        <svg viewBox="0 0 240 150">
          <circle cx="120" cy="75" r="55" {...common} strokeDasharray={preset === 'orbit' ? '6 8' : undefined} />
          <circle cx="120" cy="75" r={preset === 'orbit' ? 18 : 5} fill={preset === 'orbit' ? 'var(--tr-yellow)' : ink} stroke={ink} strokeWidth="3" />
          <g className="sj-a-spin" style={{ transformOrigin: '120px 75px' }}>
            {preset === 'circle' && <line x1="120" y1="75" x2="175" y2="75" {...common} strokeWidth="2" />}
            <circle cx="175" cy="75" r="11" fill={preset === 'orbit' ? 'var(--tr-teal)' : 'var(--tr-lime)'} stroke={ink} strokeWidth="3" />
          </g>
        </svg>
      );
    case 'wave':
      return (
        <svg viewBox="0 0 240 110">
          <line x1="0" y1="55" x2="240" y2="55" {...common} strokeWidth="1.5" strokeDasharray="3 6" />
          <g className="sj-a-wave">
            <path d="M0 55 Q 30 10 60 55 T 120 55 T 180 55 T 240 55 T 300 55 T 360 55 T 420 55 T 480 55" {...common} stroke="var(--tr-purple)" strokeWidth="5" />
          </g>
        </svg>
      );
    case 'pendulum':
      return (
        <svg viewBox="0 0 240 150">
          <line x1="70" y1="12" x2="170" y2="12" {...common} />
          <g className="sj-a-swing" style={{ transformOrigin: '120px 12px' }}>
            <line x1="120" y1="12" x2="120" y2="110" {...common} />
            <circle cx="120" cy="118" r="14" fill="var(--tr-orange)" stroke={ink} strokeWidth="3" />
          </g>
        </svg>
      );
    case 'atom':
      return (
        <svg viewBox="0 0 240 150">
          <circle cx="120" cy="75" r="12" fill="var(--tr-coral)" stroke={ink} strokeWidth="3" />
          {[0, 60, 120].map((r, i) => (
            <g key={r} transform={`rotate(${r} 120 75)`}>
              <ellipse cx="120" cy="75" rx="70" ry="24" {...common} strokeWidth="2" />
              <circle r="6" fill="var(--tr-lime)" stroke={ink} strokeWidth="2">
                <animateMotion dur="2.4s" begin={`${-i * 0.8}s`} repeatCount="indefinite" path="M50 75 a70 24 0 1 0 140 0 a70 24 0 1 0 -140 0" />
              </circle>
            </g>
          ))}
        </svg>
      );
    case 'molecule':
      return (
        <svg viewBox="0 0 240 140">
          <g className="sj-a-wobble" style={{ transformOrigin: '120px 70px' }}>
            <line x1="120" y1="70" x2="70" y2="105" {...common} />
            <line x1="120" y1="70" x2="170" y2="105" {...common} />
            <circle cx="120" cy="62" r="26" fill="var(--tr-coral)" stroke={ink} strokeWidth="3" />
            <circle cx="66" cy="108" r="16" fill="#fffdf7" stroke={ink} strokeWidth="3" />
            <circle cx="174" cy="108" r="16" fill="#fffdf7" stroke={ink} strokeWidth="3" />
          </g>
        </svg>
      );
    case 'cell':
      return (
        <svg viewBox="0 0 240 150">
          <ellipse className="sj-a-breathe" cx="120" cy="75" rx="95" ry="58" fill="var(--tr-mint, #5ee38f)" stroke={ink} strokeWidth="3" style={{ transformOrigin: '120px 75px' }} />
          <circle cx="135" cy="72" r="22" fill="var(--tr-purple)" stroke={ink} strokeWidth="3" />
          <ellipse cx="80" cy="95" rx="14" ry="7" fill="var(--tr-orange)" stroke={ink} strokeWidth="2" />
          <ellipse cx="85" cy="55" rx="10" ry="6" fill="var(--tr-yellow)" stroke={ink} strokeWidth="2" />
        </svg>
      );
    case 'dna':
      return (
        <svg viewBox="0 0 240 150">
          {Array.from({ length: 9 }, (_, i) => (
            <g key={i} className="sj-a-helix" style={{ animationDelay: `${-i * 0.18}s`, transformOrigin: `${24 + i * 24}px 75px` }}>
              <line x1={24 + i * 24} y1="35" x2={24 + i * 24} y2="115" {...common} strokeWidth="2" />
              <circle cx={24 + i * 24} cy="35" r="8" fill="var(--tr-pink)" stroke={ink} strokeWidth="2" />
              <circle cx={24 + i * 24} cy="115" r="8" fill="var(--tr-teal)" stroke={ink} strokeWidth="2" />
            </g>
          ))}
        </svg>
      );
    case 'globe':
      return (
        <svg viewBox="0 0 240 150">
          <defs><clipPath id="sj-globe"><circle cx="120" cy="75" r="58" /></clipPath></defs>
          <circle cx="120" cy="75" r="58" fill="var(--tr-teal)" stroke={ink} strokeWidth="3" />
          <g clipPath="url(#sj-globe)">
            <g className="sj-a-meridians">
              {[-80, -40, 0, 40, 80, 120, 160].map((x) => <ellipse key={x} cx={120 + x} cy="75" rx="22" ry="58" {...common} strokeWidth="2" />)}
            </g>
            <line x1="60" y1="75" x2="180" y2="75" {...common} strokeWidth="2" />
          </g>
        </svg>
      );
    case 'layers':
      return (
        <svg viewBox="0 0 240 150">
          {['var(--tr-yellow)', 'var(--tr-orange)', 'var(--tr-coral)', 'var(--tr-purple)'].map((c, i) => (
            <rect key={c} className="sj-a-rise" style={{ animationDelay: `${i * 0.25}s` }} x="40" y={20 + i * 30} width="160" height="26" rx="6" fill={c} stroke={ink} strokeWidth="3" />
          ))}
        </svg>
      );
    case 'timeline':
      return (
        <svg viewBox="0 0 240 110">
          <line x1="15" y1="60" x2="225" y2="60" {...common} />
          {[40, 95, 150, 205].map((x, i) => (
            <circle key={x} className="sj-a-pop" style={{ animationDelay: `${i * 0.35}s`, transformOrigin: `${x}px 60px` }} cx={x} cy="60" r="11" fill={['var(--tr-lime)', 'var(--tr-yellow)', 'var(--tr-pink)', 'var(--tr-teal)'][i]} stroke={ink} strokeWidth="3" />
          ))}
        </svg>
      );
    case 'scales':
      return (
        <svg viewBox="0 0 240 150">
          <line x1="120" y1="30" x2="120" y2="135" {...common} />
          <line x1="85" y1="135" x2="155" y2="135" {...common} />
          <g className="sj-a-tilt" style={{ transformOrigin: '120px 30px' }}>
            <line x1="50" y1="30" x2="190" y2="30" {...common} />
            <path d="M50 30 35 70h30zM190 30l-15 40h30z" fill="var(--tr-yellow)" stroke={ink} strokeWidth="3" strokeLinejoin="round" />
          </g>
        </svg>
      );
    case 'graph':
      return (
        <svg viewBox="0 0 240 150">
          <path d="M30 15v115h195" {...common} />
          <path className="sj-a-draw" d="M30 125 C 80 120, 110 40, 210 25" {...common} stroke="var(--tr-purple)" strokeWidth="5" pathLength={1} />
        </svg>
      );
    case 'book':
      return (
        <svg viewBox="0 0 240 140">
          <path d="M120 30v95M120 30C95 18 60 18 30 26v95c30-8 65-8 90 4M120 30c25-12 60-12 90-4v95c-30-8-65-8-90 4" fill="#fffdf7" stroke={ink} strokeWidth="3" strokeLinejoin="round" />
          <path className="sj-a-flip" d="M120 30c25-12 60-12 90-4v95c-30-8-65-8-90 4z" fill="var(--tr-yellow)" stroke={ink} strokeWidth="3" style={{ transformOrigin: '120px 75px' }} />
        </svg>
      );
    case 'chat':
      return (
        <svg viewBox="0 0 240 140">
          <rect className="sj-a-pop" x="20" y="20" width="130" height="40" rx="14" fill="var(--tr-teal)" stroke={ink} strokeWidth="3" style={{ transformOrigin: '20px 60px' }} />
          <rect className="sj-a-pop" x="90" y="80" width="130" height="40" rx="14" fill="var(--tr-yellow)" stroke={ink} strokeWidth="3" style={{ animationDelay: '.6s', transformOrigin: '220px 120px' }} />
        </svg>
      );
    case 'code':
      return (
        <svg viewBox="0 0 240 140">
          <rect x="15" y="15" width="210" height="110" rx="12" fill="var(--tr-ink)" />
          {[0, 1, 2].map((i) => <rect key={i} className="sj-a-type" style={{ animationDelay: `${i * 0.5}s` }} x={35 + i * 12} y={38 + i * 24} width={100 - i * 20} height="10" rx="5" fill={['var(--tr-lime)', 'var(--tr-pink)', 'var(--tr-teal)'][i]} />)}
          <rect className="sj-a-blink" x="35" y="110" width="12" height="4" fill="#fff" />
        </svg>
      );
    default:
      return null;
  }
}

export function Visual({ visual }: { visual: VisualData }) {
  if (visual.kind !== 'anim' && visual.kind !== 'formula' && visual.kind !== 'icons' && visual.kind !== 'table') {
    return (
      <Suspense fallback={<figure className="ln-visual vz vz-loading" aria-busy="true"><span className="vz-spinner" /></figure>}>
        <RichVisual visual={visual} />
      </Suspense>
    );
  }
  if (visual.kind === 'anim') {
    return (
      <figure className="ln-visual" aria-hidden={!visual.caption}>
        <Anim preset={visual.preset} />
        {visual.caption && <figcaption>{visual.caption}</figcaption>}
      </figure>
    );
  }
  if (visual.kind === 'formula') {
    return (
      <figure className="ln-visual">
        <div className="ln-formula">{visual.text}</div>
        {visual.caption && <figcaption>{visual.caption}</figcaption>}
      </figure>
    );
  }
  if (visual.kind === 'icons') {
    return (
      <div className="ln-visual ln-icons">
        {visual.items.map((it, i) => (
          <div key={i} className="ln-icon" style={{ animationDelay: `${i * 120}ms` }}>
            <span aria-hidden="true">{it.icon}</span>
            <small>{it.label}</small>
          </div>
        ))}
      </div>
    );
  }
  return (
    <figure className="ln-visual">
      <table className="ln-table">
        <tbody>
          {visual.rows.map((row, i) => (
            <tr key={i}>
              {row.map((cell, j) => (j === 0 ? <th key={j} scope="row">{cell}</th> : <td key={j}>{cell}</td>))}
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
