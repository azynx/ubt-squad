/**
 * Safe arithmetic for the exam calculator (no eval): + − × ÷ ^, brackets, √, % and unary minus.
 * Grammar: expr = term (± term)*; term = power (×÷ power)*; power = unary (^ power)?;
 * unary = −unary | √unary | postfix; postfix = primary %?; primary = number | ( expr ).
 */
export function evaluate(input: string): number {
  const src = input.replace(/\s+/g, '').replace(/,/g, '.').replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-');
  let i = 0;
  const peek = () => src[i];
  const fail = (): never => { throw new Error('syntax'); };

  function primary(): number {
    if (peek() === '(') {
      i++;
      const v = expr();
      if (peek() === ')') i++; // a missing closing bracket is forgiven at the end
      return v;
    }
    const m = /^\d*\.?\d+(e[+-]?\d+)?|^\d+\./i.exec(src.slice(i));
    if (!m) return fail();
    i += m[0].length;
    return parseFloat(m[0]);
  }
  function postfix(): number {
    let v = primary();
    while (peek() === '%') { i++; v /= 100; }
    return v;
  }
  function unary(): number {
    if (peek() === '-') { i++; return -unary(); }
    if (peek() === '+') { i++; return unary(); }
    if (peek() === '√') { i++; const v = unary(); if (v < 0) fail(); return Math.sqrt(v); }
    return postfix();
  }
  function power(): number {
    const base = unary();
    if (peek() === '^') { i++; return base ** power(); }
    return base;
  }
  function term(): number {
    let v = power();
    for (;;) {
      if (peek() === '*') { i++; v *= power(); }
      else if (peek() === '/') { i++; const d = power(); if (d === 0) fail(); v /= d; }
      else if (peek() === '(' || peek() === '√') v *= power(); // 2(3+1), 2√9
      else return v;
    }
  }
  function expr(): number {
    let v = term();
    for (;;) {
      if (peek() === '+') { i++; v += term(); }
      else if (peek() === '-') { i++; v -= term(); }
      else return v;
    }
  }
  const v = expr();
  if (i < src.length || !Number.isFinite(v)) fail();
  return v;
}

/** 12 significant digits, no float noise, comma as the decimal mark. */
export const formatNumber = (v: number) => {
  const s = Math.abs(v) >= 1e12 || (Math.abs(v) < 1e-9 && v !== 0) ? v.toExponential(6) : String(parseFloat(v.toPrecision(12)));
  return s.replace('.', ',');
};
