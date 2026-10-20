import React from 'react';

interface MathFormulaProps {
  formula: string;
  block?: boolean;
  className?: string;
}

/**
 * Renders mathematical expressions cleanly and safely with clear math typography.
 * Supports inline equations, fractions (e.g. a/b), superscripts (^2), subscripts (_0),
 * Greek symbols, and formatted expressions.
 */
export const MathFormula: React.FC<MathFormulaProps> = ({
  formula,
  block = false,
  className = ''
}) => {
  // Clean format replacements for common mathematical expressions
  const formatted = formula
    .replace(/\^2/g, '²')
    .replace(/\^3/g, '³')
    .replace(/\^n/g, 'ⁿ')
    .replace(/\^x/g, 'ˣ')
    .replace(/\^y/g, 'ʸ')
    .replace(/_0/g, '₀')
    .replace(/_1/g, '₁')
    .replace(/_2/g, '₂')
    .replace(/_i/g, 'ᵢ')
    .replace(/_n/g, 'ₙ')
    .replace(/sqrt\(([^)]+)\)/g, '√($1)')
    .replace(/pi/g, 'π')
    .replace(/alpha/g, 'α')
    .replace(/beta/g, 'β')
    .replace(/theta/g, 'θ')
    .replace(/lambda/g, 'λ')
    .replace(/delta/g, 'Δ')
    .replace(/sum/g, '∑')
    .replace(/int/g, '∫')
    .replace(/<=/g, '≤')
    .replace(/>=/g, '≥')
    .replace(/!=/g, '≠')
    .replace(/\+-/g, '±')
    .replace(/\*/g, ' · ');

  if (block) {
    return (
      <div
        className={`my-3 p-3.5 rounded-xl bg-slate-900/80 border border-indigo-500/20 text-center font-serif text-lg tracking-wide text-indigo-200 select-all overflow-x-auto ${className}`}
      >
        <span className="kw-math-font italic">{formatted}</span>
      </div>
    );
  }

  return (
    <span
      className={`inline-block px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-300 font-serif italic tracking-wide text-[0.95em] ${className}`}
    >
      {formatted}
    </span>
  );
};
