// A tiny, safe math expression compiler for lesson graphs: no eval, no access to anything
// but numbers, x, the slider parameters and a few functions.
// Grammar: expr = term (('+'|'-') term)*; term = unary (('*'|'/') unary)* with implicit
// multiplication ("2x", "3(x+1)"); unary = '-' unary | power; power = atom ('^' unary)?.

type Node = (vars: Record<string, number>) => number;

const FN: Record<string, (v: number) => number> = {
  sin: Math.sin, cos: Math.cos, tan: Math.tan, sqrt: Math.sqrt, abs: Math.abs,
  ln: Math.log, log: Math.log10, exp: Math.exp, floor: Math.floor,
};
const CONST: Record<string, number> = { pi: Math.PI, e: Math.E };

export function compile(src: string, names: string[] = []): Node {
  const s = src.replace(/\s+/g, '').replace(/·/g, '*').replace(/−/g, '-').replace(/π/g, 'pi').replace(/√/g, 'sqrt');
  let i = 0;
  const peek = () => s[i];
  const fail = (m: string): never => { throw new Error(`${m} at ${i} in "${src}"`); };

  const atom = (): Node => {
    const c = peek();
    if (c === '(') { i++; const n = expr(); if (peek() !== ')') fail('missing )'); i++; return n; }
    const num = /^\d+(?:[.,]\d+)?/.exec(s.slice(i));
    if (num) { i += num[0].length; const v = Number(num[0].replace(',', '.')); return () => v; }
    const id = /^[a-zA-Z]+/.exec(s.slice(i));
    if (id) {
      const name = id[0];
      i += name.length;
      if (FN[name]) {
        if (peek() !== '(') fail(`${name} needs (`);
        const arg = atom();
        const f = FN[name];
        return (v) => f(arg(v));
      }
      if (name in CONST) { const v = CONST[name]; return () => v; }
      if (name === 'x' || names.includes(name)) return (v) => v[name] ?? 0;
      // implicit product of single-letter names, e.g. "kx"
      if ([...name].every((ch) => ch === 'x' || names.includes(ch))) {
        const parts = [...name];
        return (v) => parts.reduce((p, ch) => p * (v[ch] ?? 0), 1);
      }
      fail(`unknown name ${name}`);
    }
    return fail('unexpected symbol');
  };
  const power = (): Node => {
    const base = atom();
    if (peek() === '^') { i++; const ex = unary(); return (v) => Math.pow(base(v), ex(v)); }
    return base;
  };
  const unary = (): Node => {
    if (peek() === '-') { i++; const n = unary(); return (v) => -n(v); }
    if (peek() === '+') { i++; return unary(); }
    return power();
  };
  const term = (): Node => {
    let left = unary();
    for (;;) {
      const c = peek();
      if (c === '*' || c === '/') {
        i++;
        const right = unary();
        const l = left;
        left = c === '*' ? (v) => l(v) * right(v) : (v) => l(v) / right(v);
      } else if (c && /[a-zA-Z(\d]/.test(c)) {
        const right = unary();
        const l = left;
        left = (v) => l(v) * right(v);
      } else return left;
    }
  };
  const expr = (): Node => {
    let left = term();
    for (;;) {
      const c = peek();
      if (c !== '+' && c !== '-') return left;
      i++;
      const right = term();
      const l = left;
      left = c === '+' ? (v) => l(v) + right(v) : (v) => l(v) - right(v);
    }
  };
  const root = expr();
  if (i < s.length) fail('unexpected end');
  return root;
}

/** Compiles or returns null, so a bad formula in lesson data never breaks the lesson. */
export function tryCompile(src: string, names: string[] = []): Node | null {
  try { return compile(src, names); } catch { return null; }
}
