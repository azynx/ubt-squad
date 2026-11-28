import React, { useMemo } from 'react';

interface Props {
  active?: boolean;
  light?: boolean;
}

const LEFT_GLYPHS = [
  'π', '∑', '1465', 'F=ma', '∫', 'Δ', 'λ', 'sin α',
  'Ω', '√x', 'E=hν', '1511', '∂', 'μ', 'logₐ', '∞',
  '±', '1917', 'pV=νRT', 'θ', 'c²', '1771', '≠', 'α',
];

const RIGHT_GLYPHS = [
  'x₀=-b/2a', 'H₂O', 'C₁H₂', '∞', '→', 'eˣ', '16.12', 'cos β',
  'ATФ', '38', 'Φ', 'pH=7', 'I=U/R', 'Δt', '∑n', '≈',
  'CₙH₂ₙ', 'λ₀', 'ln x', 'Band 9', 'OVR 99', '1869', '⊕', '✦',
];

/**
 * Dual-caustic monospace glyph aura (Ref 1): warm molten ember halo on the left,
 * cool cobalt ice halo on the right, gently breathing without heavy canvas loops.
 */
export const OmniGlyphAura: React.FC<Props> = ({ active = false, light = false }) => {
  const leftNodes = useMemo(
    () =>
      LEFT_GLYPHS.map((g, i) => ({
        g,
        top: `${6 + ((i * 19) % 86)}%`,
        left: `${3 + ((i * 13) % 34)}%`,
        delay: `${(i % 7) * 0.45}s`,
        op: 0.24 + (i % 4) * 0.14,
      })),
    [],
  );

  const rightNodes = useMemo(
    () =>
      RIGHT_GLYPHS.map((g, i) => ({
        g,
        top: `${8 + ((i * 23) % 84)}%`,
        right: `${3 + ((i * 17) % 34)}%`,
        delay: `${(i % 6) * 0.5}s`,
        op: 0.24 + (i % 4) * 0.14,
      })),
    [],
  );

  return (
    <div
      className={`om2-glyph-aura ${active ? 'is-streaming' : ''} ${light ? 'is-light' : ''}`}
      aria-hidden="true"
    >
      <div className="om2-caustic-left" />
      <div className="om2-caustic-right" />
      <div className="om2-glyph-col om2-glyph-col--left">
        {leftNodes.map((n, i) => (
          <span
            key={i}
            style={{ top: n.top, left: n.left, animationDelay: n.delay, opacity: n.op }}
          >
            {n.g}
          </span>
        ))}
      </div>
      <div className="om2-glyph-col om2-glyph-col--right">
        {rightNodes.map((n, i) => (
          <span
            key={i}
            style={{ top: n.top, right: n.right, animationDelay: n.delay, opacity: n.op }}
          >
            {n.g}
          </span>
        ))}
      </div>
    </div>
  );
};
