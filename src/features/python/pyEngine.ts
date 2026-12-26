import type {
  AiVisual,
  BiText,
  CanvasCommand,
  GameConfig,
  LessonTestCase,
  LessonTestResult,
  PyErrorInfo,
  PyRunResult,
  TraceStep,
} from './types';

/* ────────────────────────────── Runtime Value Types ────────────────────────────── */

interface PyTuple {
  __pyType: 'tuple';
  items: PyVal[];
}

interface PySet {
  __pyType: 'set';
  items: PyVal[];
}

interface PyDict {
  __pyType: 'dict';
  entries: Array<{ key: PyVal; val: PyVal }>;
}

interface PyClass {
  __pyType: 'class';
  name: string;
  methods: Record<string, PyFunction>;
}

interface PyInstance {
  __pyType: 'instance';
  cls: PyClass;
  attrs: Record<string, PyVal>;
}

interface PyFunction {
  __pyType: 'fn';
  name: string;
  params: Array<{ name: string; defaultNode?: Expr }>;
  body: Stmt[];
  closure: Env;
}

interface PyLambda {
  __pyType: 'lambda';
  params: string[];
  expr: Expr;
  closure: Env;
}

interface PyBoundMethod {
  __pyType: 'bound';
  target: PyVal;
  name: string;
  fn?: PyFunction;
}

interface PyBuiltin {
  __pyType: 'builtin';
  name: string;
  call: (args: PyVal[], kwargs: Record<string, PyVal>, ctx: ExecContext, line: number) => PyVal;
}

interface PyModule {
  __pyType: 'module';
  name: string;
  members: Record<string, PyVal>;
}

type PyVal =
  | number
  | string
  | boolean
  | null
  | PyVal[]
  | PyTuple
  | PySet
  | PyDict
  | PyClass
  | PyInstance
  | PyFunction
  | PyLambda
  | PyBoundMethod
  | PyBuiltin
  | PyModule;

class PyRuntimeError extends Error {
  pyType: string;
  line: number | null;
  constructor(pyType: string, message: string, line: number | null = null) {
    super(message);
    this.pyType = pyType;
    this.line = line;
  }
}

class ReturnSignal {
  value: PyVal;
  constructor(value: PyVal) {
    this.value = value;
  }
}

class BreakSignal {}
class ContinueSignal {}

/* ────────────────────────────── Scope & Context ────────────────────────────── */

class Env {
  vars: Record<string, PyVal> = {};
  globalsDeclared = new Set<string>();
  parent: Env | null;
  constructor(parent: Env | null = null) {
    this.parent = parent;
  }
  getRoot(): Env {
    let cur: Env = this;
    while (cur.parent) cur = cur.parent;
    return cur;
  }
  hasOwn(name: string): boolean {
    return Object.prototype.hasOwnProperty.call(this.vars, name);
  }
  get(name: string, line: number): PyVal {
    if (this.hasOwn(name)) return this.vars[name];
    let cur = this.parent;
    while (cur) {
      if (cur.hasOwn(name)) return cur.vars[name];
      cur = cur.parent;
    }
    throw new PyRuntimeError('NameError', `name '${name}' is not defined`, line);
  }
  set(name: string, val: PyVal): void {
    if (this.globalsDeclared.has(name)) {
      this.getRoot().vars[name] = val;
      return;
    }
    this.vars[name] = val;
  }
}

interface ExecContext {
  rootEnv: Env;
  inputs: string[];
  inputIdx: number;
  stdout: string[];
  canvasOps: CanvasCommand[];
  gameConfig: GameConfig | null;
  aiVisuals: AiVisual[];
  trace: TraceStep[];
  steps: number;
  maxSteps: number;
  maxOutputLines: number;
  callDepth: number;
  rngState: number | null;
  nextRandom: () => number;
  traceEnv: (line: number, env: Env) => void;
  stepTick: (line: number) => void;
  printLine: (text: string, end?: string) => void;
  stdoutBuffer: string;
}

/* ────────────────────────────── Value Helpers ────────────────────────────── */

function isTuple(v: PyVal): v is PyTuple {
  return !!v && typeof v === 'object' && !Array.isArray(v) && (v as any).__pyType === 'tuple';
}
function isSet(v: PyVal): v is PySet {
  return !!v && typeof v === 'object' && !Array.isArray(v) && (v as any).__pyType === 'set';
}
function isDict(v: PyVal): v is PyDict {
  return !!v && typeof v === 'object' && !Array.isArray(v) && (v as any).__pyType === 'dict';
}
function isClass(v: PyVal): v is PyClass {
  return !!v && typeof v === 'object' && !Array.isArray(v) && (v as any).__pyType === 'class';
}
function isInstance(v: PyVal): v is PyInstance {
  return !!v && typeof v === 'object' && !Array.isArray(v) && (v as any).__pyType === 'instance';
}
function isFunction(v: PyVal): v is PyFunction {
  return !!v && typeof v === 'object' && !Array.isArray(v) && (v as any).__pyType === 'fn';
}
function isLambda(v: PyVal): v is PyLambda {
  return !!v && typeof v === 'object' && !Array.isArray(v) && (v as any).__pyType === 'lambda';
}
function isBound(v: PyVal): v is PyBoundMethod {
  return !!v && typeof v === 'object' && !Array.isArray(v) && (v as any).__pyType === 'bound';
}
function isBuiltin(v: PyVal): v is PyBuiltin {
  return !!v && typeof v === 'object' && !Array.isArray(v) && (v as any).__pyType === 'builtin';
}
function isModule(v: PyVal): v is PyModule {
  return !!v && typeof v === 'object' && !Array.isArray(v) && (v as any).__pyType === 'module';
}

function pyTypeName(v: PyVal): string {
  if (v === null) return 'NoneType';
  if (typeof v === 'boolean') return 'bool';
  if (typeof v === 'number') return Number.isInteger(v) ? 'int' : 'float';
  if (typeof v === 'string') return 'str';
  if (Array.isArray(v)) return 'list';
  if (isTuple(v)) return 'tuple';
  if (isSet(v)) return 'set';
  if (isDict(v)) return 'dict';
  if (isClass(v)) return 'type';
  if (isInstance(v)) return v.cls.name;
  if (isFunction(v) || isLambda(v) || isBound(v) || isBuiltin(v)) return 'function';
  if (isModule(v)) return 'module';
  return 'object';
}

function pyTruthy(v: PyVal): boolean {
  if (v === null || v === false) return false;
  if (typeof v === 'number') return v !== 0;
  if (typeof v === 'string') return v.length > 0;
  if (Array.isArray(v)) return v.length > 0;
  if (isTuple(v) || isSet(v)) return v.items.length > 0;
  if (isDict(v)) return v.entries.length > 0;
  return true;
}

function pyEquals(a: PyVal, b: PyVal): boolean {
  if (a === b) return true;
  if (a === null || b === null) return a === b;
  if (typeof a === 'boolean' && typeof b === 'number') return (a ? 1 : 0) === b;
  if (typeof a === 'number' && typeof b === 'boolean') return a === (b ? 1 : 0);
  if (Array.isArray(a) && Array.isArray(b)) {
    return a.length === b.length && a.every((item, i) => pyEquals(item, b[i]));
  }
  if (isTuple(a) && isTuple(b)) {
    return a.items.length === b.items.length && a.items.every((item, i) => pyEquals(item, b.items[i]));
  }
  if (isSet(a) && isSet(b)) {
    return a.items.length === b.items.length && a.items.every((item) => b.items.some((x) => pyEquals(x, item)));
  }
  if (isDict(a) && isDict(b)) {
    if (a.entries.length !== b.entries.length) return false;
    return a.entries.every((e) => {
      const match = b.entries.find((be) => pyEquals(be.key, e.key));
      return !!match && pyEquals(e.val, match.val);
    });
  }
  return false;
}

function pyNum(v: PyVal): number {
  if (typeof v === 'boolean') return v ? 1 : 0;
  if (typeof v === 'number') return v;
  throw new PyRuntimeError('TypeError', `expected number, got ${pyTypeName(v)}`);
}

function pyRepr(v: PyVal, depth = 0): string {
  if (depth > 4) return '...';
  if (v === null) return 'None';
  if (typeof v === 'boolean') return v ? 'True' : 'False';
  if (typeof v === 'number') {
    if (Object.is(v, -0)) return '0';
    return String(v);
  }
  if (typeof v === 'string') return `'${v.replace(/'/g, "\\'")}'`;
  if (Array.isArray(v)) return `[${v.map((x) => pyRepr(x, depth + 1)).join(', ')}]`;
  if (isTuple(v)) {
    if (v.items.length === 1) return `(${pyRepr(v.items[0], depth + 1)},)`;
    return `(${v.items.map((x) => pyRepr(x, depth + 1)).join(', ')})`;
  }
  if (isSet(v)) {
    if (v.items.length === 0) return 'set()';
    return `{${v.items.map((x) => pyRepr(x, depth + 1)).join(', ')}}`;
  }
  if (isDict(v)) {
    return `{${v.entries.map((e) => `${pyRepr(e.key, depth + 1)}: ${pyRepr(e.val, depth + 1)}`).join(', ')}}`;
  }
  if (isClass(v)) return `<class '${v.name}'>`;
  if (isInstance(v)) return `<${v.cls.name} object>`;
  if (isFunction(v)) return `<function ${v.name}>`;
  if (isLambda(v)) return `<function <lambda>>`;
  if (isBuiltin(v)) return `<built-in function ${v.name}>`;
  if (isBound(v)) return `<bound method ${v.name}>`;
  if (isModule(v)) return `<module '${v.name}'>`;
  return String(v);
}

function pyStr(v: PyVal): string {
  if (typeof v === 'string') return v;
  return pyRepr(v);
}

function pyToPlainJs(v: PyVal, depth = 0): unknown {
  if (depth > 5) return null;
  if (v === null || typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean') return v;
  if (Array.isArray(v)) return v.map((x) => pyToPlainJs(x, depth + 1));
  if (isTuple(v) || isSet(v)) return v.items.map((x) => pyToPlainJs(x, depth + 1));
  if (isDict(v)) {
    const out: Record<string, unknown> = {};
    for (const e of v.entries) out[pyStr(e.key)] = pyToPlainJs(e.val, depth + 1);
    return out;
  }
  if (isInstance(v)) {
    const out: Record<string, unknown> = { __class__: v.cls.name };
    for (const [k, val] of Object.entries(v.attrs)) out[k] = pyToPlainJs(val, depth + 1);
    return out;
  }
  return pyRepr(v);
}

function pyLen(v: PyVal, line: number): number {
  if (typeof v === 'string' || Array.isArray(v)) return v.length;
  if (isTuple(v) || isSet(v)) return v.items.length;
  if (isDict(v)) return v.entries.length;
  throw new PyRuntimeError('TypeError', `object of type '${pyTypeName(v)}' has no len()`, line);
}

function pyIter(v: PyVal, line: number): PyVal[] {
  if (Array.isArray(v)) return [...v];
  if (isTuple(v) || isSet(v)) return [...v.items];
  if (typeof v === 'string') return Array.from(v);
  if (isDict(v)) return v.entries.map((e) => e.key);
  throw new PyRuntimeError('TypeError', `'${pyTypeName(v)}' object is not iterable`, line);
}

function pyContains(container: PyVal, item: PyVal, line: number): boolean {
  if (typeof container === 'string') {
    if (typeof item !== 'string') throw new PyRuntimeError('TypeError', `'in <string>' requires string as left operand`, line);
    return container.includes(item);
  }
  if (Array.isArray(container)) return container.some((x) => pyEquals(x, item));
  if (isTuple(container) || isSet(container)) return container.items.some((x) => pyEquals(x, item));
  if (isDict(container)) return container.entries.some((e) => pyEquals(e.key, item));
  throw new PyRuntimeError('TypeError', `argument of type '${pyTypeName(container)}' is not iterable`, line);
}

function pyCompare(a: PyVal, b: PyVal, op: string, line: number): boolean {
  if (op === '==') return pyEquals(a, b);
  if (op === '!=') return !pyEquals(a, b);
  if (op === 'is') return a === b;
  if (op === 'is not') return a !== b;
  if (op === 'in') return pyContains(b, a, line);
  if (op === 'not in') return !pyContains(b, a, line);

  if ((typeof a === 'number' || typeof a === 'boolean') && (typeof b === 'number' || typeof b === 'boolean')) {
    const na = pyNum(a);
    const nb = pyNum(b);
    if (op === '<') return na < nb;
    if (op === '<=') return na <= nb;
    if (op === '>') return na > nb;
    if (op === '>=') return na >= nb;
  }
  if (typeof a === 'string' && typeof b === 'string') {
    if (op === '<') return a < b;
    if (op === '<=') return a <= b;
    if (op === '>') return a > b;
    if (op === '>=') return a >= b;
  }
  if ((Array.isArray(a) && Array.isArray(b)) || (isTuple(a) && isTuple(b))) {
    const la = Array.isArray(a) ? a : a.items;
    const lb = Array.isArray(b) ? b : b.items;
    const minLen = Math.min(la.length, lb.length);
    for (let i = 0; i < minLen; i++) {
      if (!pyEquals(la[i], lb[i])) return pyCompare(la[i], lb[i], op, line);
    }
    return pyCompare(la.length, lb.length, op, line);
  }
  throw new PyRuntimeError('TypeError', `'${op}' not supported between '${pyTypeName(a)}' and '${pyTypeName(b)}'`, line);
}

/* ────────────────────────────── Expression Tokenizer & AST ────────────────────────────── */

type TokenKind = 'num' | 'str' | 'fstr' | 'id' | 'op' | 'eof';

interface Token {
  kind: TokenKind;
  value: string;
}

const MULTI_OPS = ['**', '//', '==', '!=', '<=', '>=', '+=', '-=', '*=', '/=', '%=', '<<', '>>', '->'];
const SINGLE_OPS = new Set(['+', '-', '*', '/', '%', '<', '>', '=', '(', ')', '[', ']', '{', '}', ':', ',', '.', '|', '^', '&', '~']);
const KEYWORDS = new Set([
  'True',
  'False',
  'None',
  'and',
  'or',
  'not',
  'in',
  'is',
  'if',
  'else',
  'for',
  'lambda',
]);

function readQuotedString(src: string, startQuoteIdx: number): { value: string; nextIdx: number } {
  const quote = src[startQuoteIdx];
  const isTriple = src.slice(startQuoteIdx, startQuoteIdx + 3) === quote.repeat(3);
  const delim = isTriple ? quote.repeat(3) : quote;
  let i = startQuoteIdx + delim.length;
  let out = '';
  while (i < src.length) {
    if (isTriple) {
      if (src.slice(i, i + 3) === delim) {
        return { value: out, nextIdx: i + 3 };
      }
      if (src[i] === '\\' && i + 1 < src.length) {
        out += decodeEscape(src[i + 1]);
        i += 2;
        continue;
      }
      out += src[i++];
    } else {
      if (src[i] === delim) {
        return { value: out, nextIdx: i + 1 };
      }
      if (src[i] === '\\' && i + 1 < src.length) {
        out += decodeEscape(src[i + 1]);
        i += 2;
        continue;
      }
      out += src[i++];
    }
  }
  throw new PyRuntimeError('SyntaxError', 'unterminated string literal');
}

function decodeEscape(ch: string): string {
  switch (ch) {
    case 'n':
      return '\n';
    case 't':
      return '\t';
    case 'r':
      return '\r';
    case '\\':
      return '\\';
    case "'":
      return "'";
    case '"':
      return '"';
    default:
      return ch;
  }
}

function tokenizeExpr(src: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  while (i < src.length) {
    const ch = src[i];
    if (ch === ' ' || ch === '\t' || ch === '\r' || ch === '\n') {
      i++;
      continue;
    }
    if ((ch === 'f' || ch === 'F') && (src[i + 1] === '"' || src[i + 1] === "'")) {
      const { value, nextIdx } = readQuotedString(src, i + 1);
      tokens.push({ kind: 'fstr', value });
      i = nextIdx;
      continue;
    }
    if ((ch === 'r' || ch === 'R') && (src[i + 1] === '"' || src[i + 1] === "'")) {
      const { value, nextIdx } = readQuotedString(src, i + 1);
      tokens.push({ kind: 'str', value });
      i = nextIdx;
      continue;
    }
    if (ch === '"' || ch === "'") {
      const { value, nextIdx } = readQuotedString(src, i);
      tokens.push({ kind: 'str', value });
      i = nextIdx;
      continue;
    }
    if (/[0-9]/.test(ch) || (ch === '.' && /[0-9]/.test(src[i + 1] || ''))) {
      let j = i;
      let hasDot = false;
      while (j < src.length) {
        const c = src[j];
        if (/[0-9_]/.test(c)) {
          j++;
        } else if (c === '.' && !hasDot && src[j + 1] !== '.') {
          hasDot = true;
          j++;
        } else if ((c === 'e' || c === 'E') && j > i) {
          j++;
          if (src[j] === '+' || src[j] === '-') j++;
        } else {
          break;
        }
      }
      tokens.push({ kind: 'num', value: src.slice(i, j).replace(/_/g, '') });
      i = j;
      continue;
    }
    if (/[A-Za-z_\u0080-\uFFFF]/.test(ch)) {
      let j = i;
      while (j < src.length && /[A-Za-z0-9_\u0080-\uFFFF]/.test(src[j])) j++;
      const word = src.slice(i, j);
      tokens.push({ kind: 'id', value: word });
      i = j;
      continue;
    }
    const two = src.slice(i, i + 2);
    if (MULTI_OPS.includes(two)) {
      tokens.push({ kind: 'op', value: two });
      i += 2;
      continue;
    }
    if (SINGLE_OPS.has(ch)) {
      tokens.push({ kind: 'op', value: ch });
      i++;
      continue;
    }
    throw new PyRuntimeError('SyntaxError', `unexpected character '${ch}'`);
  }
  tokens.push({ kind: 'eof', value: '' });
  return tokens;
}

type Expr =
  | { t: 'lit'; val: number | string | boolean | null }
  | { t: 'fstr'; raw: string }
  | { t: 'id'; name: string }
  | { t: 'list'; items: Expr[] }
  | { t: 'tuple'; items: Expr[] }
  | { t: 'set'; items: Expr[] }
  | { t: 'dict'; entries: Array<{ k: Expr; v: Expr }> }
  | { t: 'comp'; elem: Expr; clauses: Array<{ target: string[]; iter: Expr; cond?: Expr }> }
  | { t: 'unary'; op: string; right: Expr }
  | { t: 'bin'; op: string; left: Expr; right: Expr }
  | { t: 'cmp'; first: Expr; ops: Array<{ op: string; right: Expr }> }
  | { t: 'ifexpr'; body: Expr; cond: Expr; orelse: Expr }
  | { t: 'lambda'; params: string[]; body: Expr }
  | { t: 'call'; fn: Expr; args: Array<{ name?: string; expr: Expr }> }
  | { t: 'attr'; obj: Expr; attr: string }
  | { t: 'sub'; obj: Expr; index: Expr }
  | { t: 'slice'; obj: Expr; start?: Expr; stop?: Expr; step?: Expr };

class ExprParser {
  tokens: Token[];
  pos = 0;
  constructor(tokens: Token[]) {
    this.tokens = tokens;
  }
  peek(offset = 0): Token {
    return this.tokens[this.pos + offset] || { kind: 'eof', value: '' };
  }
  consume(): Token {
    return this.tokens[this.pos++] || { kind: 'eof', value: '' };
  }
  matchOp(op: string): boolean {
    const tok = this.peek();
    if ((tok.kind === 'op' || tok.kind === 'id') && tok.value === op) {
      this.pos++;
      return true;
    }
    return false;
  }
  expectOp(op: string): void {
    if (!this.matchOp(op)) {
      const got = this.peek().value || 'EOF';
      throw new PyRuntimeError('SyntaxError', `expected '${op}', got '${got}'`);
    }
  }
  parseTupleOrExpr(): Expr {
    const first = this.parseExpr();
    if (!this.matchOp(',')) return first;
    const items = [first];
    while (this.peek().kind !== 'eof' && !this.isClosingDelim(this.peek())) {
      items.push(this.parseExpr());
      if (!this.matchOp(',')) break;
    }
    return { t: 'tuple', items };
  }
  isClosingDelim(tok: Token): boolean {
    return tok.kind === 'op' && (tok.value === ')' || tok.value === ']' || tok.value === '}' || tok.value === ':');
  }
  parseExpr(): Expr {
    const tok = this.peek();
    if (tok.kind === 'id' && tok.value === 'lambda') {
      this.consume();
      const params: string[] = [];
      if (!(this.peek().kind === 'op' && this.peek().value === ':')) {
        while (true) {
          const p = this.consume();
          if (p.kind !== 'id') throw new PyRuntimeError('SyntaxError', 'invalid lambda parameter');
          params.push(p.value);
          if (!this.matchOp(',')) break;
        }
      }
      this.expectOp(':');
      return { t: 'lambda', params, body: this.parseExpr() };
    }
    const body = this.parseOr();
    if (this.peek().kind === 'id' && this.peek().value === 'if') {
      this.consume();
      const cond = this.parseOr();
      if (!(this.peek().kind === 'id' && this.peek().value === 'else')) {
        throw new PyRuntimeError('SyntaxError', "expected 'else' in conditional expression");
      }
      this.consume();
      const orelse = this.parseExpr();
      return { t: 'ifexpr', body, cond, orelse };
    }
    return body;
  }
  parseOr(): Expr {
    let left = this.parseAnd();
    while (this.peek().kind === 'id' && this.peek().value === 'or') {
      this.consume();
      left = { t: 'bin', op: 'or', left, right: this.parseAnd() };
    }
    return left;
  }
  parseAnd(): Expr {
    let left = this.parseNot();
    while (this.peek().kind === 'id' && this.peek().value === 'and') {
      this.consume();
      left = { t: 'bin', op: 'and', left, right: this.parseNot() };
    }
    return left;
  }
  parseNot(): Expr {
    if (this.peek().kind === 'id' && this.peek().value === 'not' && !(this.peek(1).kind === 'id' && this.peek(1).value === 'in')) {
      this.consume();
      return { t: 'unary', op: 'not', right: this.parseNot() };
    }
    return this.parseCmp();
  }
  parseCmp(): Expr {
    const first = this.parseBitOr();
    const ops: Array<{ op: string; right: Expr }> = [];
    while (true) {
      const t0 = this.peek();
      const t1 = this.peek(1);
      let op: string | null = null;
      if (t0.kind === 'op' && ['==', '!=', '<', '<=', '>', '>='].includes(t0.value)) {
        this.consume();
        op = t0.value;
      } else if (t0.kind === 'id' && t0.value === 'in') {
        this.consume();
        op = 'in';
      } else if (t0.kind === 'id' && t0.value === 'not' && t1.kind === 'id' && t1.value === 'in') {
        this.consume();
        this.consume();
        op = 'not in';
      } else if (t0.kind === 'id' && t0.value === 'is') {
        this.consume();
        if (this.peek().kind === 'id' && this.peek().value === 'not') {
          this.consume();
          op = 'is not';
        } else {
          op = 'is';
        }
      }
      if (!op) break;
      ops.push({ op, right: this.parseBitOr() });
    }
    if (ops.length === 0) return first;
    return { t: 'cmp', first, ops };
  }
  parseBitOr(): Expr {
    let left = this.parseBitXor();
    while (this.matchOp('|')) left = { t: 'bin', op: '|', left, right: this.parseBitXor() };
    return left;
  }
  parseBitXor(): Expr {
    let left = this.parseBitAnd();
    while (this.matchOp('^')) left = { t: 'bin', op: '^', left, right: this.parseBitAnd() };
    return left;
  }
  parseBitAnd(): Expr {
    let left = this.parseAdd();
    while (this.matchOp('&')) left = { t: 'bin', op: '&', left, right: this.parseAdd() };
    return left;
  }
  parseAdd(): Expr {
    let left = this.parseMul();
    while (this.peek().kind === 'op' && (this.peek().value === '+' || this.peek().value === '-')) {
      const op = this.consume().value;
      left = { t: 'bin', op, left, right: this.parseMul() };
    }
    return left;
  }
  parseMul(): Expr {
    let left = this.parseUnary();
    while (this.peek().kind === 'op' && ['*', '/', '//', '%'].includes(this.peek().value)) {
      const op = this.consume().value;
      left = { t: 'bin', op, left, right: this.parseUnary() };
    }
    return left;
  }
  parseUnary(): Expr {
    if (this.peek().kind === 'op' && (this.peek().value === '+' || this.peek().value === '-' || this.peek().value === '~')) {
      const op = this.consume().value;
      return { t: 'unary', op, right: this.parseUnary() };
    }
    return this.parsePow();
  }
  parsePow(): Expr {
    const left = this.parsePostfix();
    if (this.matchOp('**')) {
      return { t: 'bin', op: '**', left, right: this.parseUnary() };
    }
    return left;
  }
  parsePostfix(): Expr {
    let expr = this.parseAtom();
    while (true) {
      if (this.matchOp('(')) {
        const args: Array<{ name?: string; expr: Expr }> = [];
        while (!(this.peek().kind === 'op' && this.peek().value === ')')) {
          if (this.peek().kind === 'id' && this.peek(1).kind === 'op' && this.peek(1).value === '=') {
            const name = this.consume().value;
            this.consume(); // =
            args.push({ name, expr: this.parseExpr() });
          } else {
            const argExpr = this.parseExpr();
            if (args.length === 0 && this.peek().kind === 'id' && this.peek().value === 'for') {
              const clauses = this.parseCompClauses();
              args.push({ expr: { t: 'comp', elem: argExpr, clauses } });
            } else {
              args.push({ expr: argExpr });
            }
          }
          if (!this.matchOp(',')) break;
        }
        this.expectOp(')');
        expr = { t: 'call', fn: expr, args };
      } else if (this.matchOp('[')) {
        // Slice or index
        let start: Expr | undefined;
        let stop: Expr | undefined;
        let step: Expr | undefined;
        let isSlice = false;
        if (this.peek().kind === 'op' && this.peek().value === ':') {
          isSlice = true;
        } else {
          start = this.parseExpr();
        }
        if (this.matchOp(':')) {
          isSlice = true;
          if (!(this.peek().kind === 'op' && (this.peek().value === ':' || this.peek().value === ']'))) {
            stop = this.parseExpr();
          }
          if (this.matchOp(':')) {
            if (!(this.peek().kind === 'op' && this.peek().value === ']')) {
              step = this.parseExpr();
            }
          }
        }
        this.expectOp(']');
        expr = isSlice ? { t: 'slice', obj: expr, start, stop, step } : { t: 'sub', obj: expr, index: start! };
      } else if (this.matchOp('.')) {
        const attr = this.consume();
        if (attr.kind !== 'id') throw new PyRuntimeError('SyntaxError', 'expected attribute name');
        expr = { t: 'attr', obj: expr, attr: attr.value };
      } else {
        break;
      }
    }
    return expr;
  }
  parseAtom(): Expr {
    const tok = this.consume();
    if (tok.kind === 'num') return { t: 'lit', val: Number(tok.value) };
    if (tok.kind === 'str') return { t: 'lit', val: tok.value };
    if (tok.kind === 'fstr') return { t: 'fstr', raw: tok.value };
    if (tok.kind === 'id') {
      if (tok.value === 'True') return { t: 'lit', val: true };
      if (tok.value === 'False') return { t: 'lit', val: false };
      if (tok.value === 'None') return { t: 'lit', val: null };
      if (KEYWORDS.has(tok.value)) throw new PyRuntimeError('SyntaxError', `unexpected keyword '${tok.value}'`);
      return { t: 'id', name: tok.value };
    }
    if (tok.kind === 'op' && tok.value === '(') {
      if (this.matchOp(')')) return { t: 'tuple', items: [] };
      const first = this.parseExpr();
      if (this.peek().kind === 'id' && this.peek().value === 'for') {
        const clauses = this.parseCompClauses();
        this.expectOp(')');
        return { t: 'comp', elem: first, clauses };
      }
      if (this.matchOp(',')) {
        const items = [first];
        while (!(this.peek().kind === 'op' && this.peek().value === ')')) {
          items.push(this.parseExpr());
          if (!this.matchOp(',')) break;
        }
        this.expectOp(')');
        return { t: 'tuple', items };
      }
      this.expectOp(')');
      return first;
    }
    if (tok.kind === 'op' && tok.value === '[') {
      if (this.matchOp(']')) return { t: 'list', items: [] };
      const first = this.parseExpr();
      if (this.peek().kind === 'id' && this.peek().value === 'for') {
        const clauses = this.parseCompClauses();
        this.expectOp(']');
        return { t: 'comp', elem: first, clauses };
      }
      const items = [first];
      while (this.matchOp(',')) {
        if (this.peek().kind === 'op' && this.peek().value === ']') break;
        items.push(this.parseExpr());
      }
      this.expectOp(']');
      return { t: 'list', items };
    }
    if (tok.kind === 'op' && tok.value === '{') {
      if (this.matchOp('}')) return { t: 'dict', entries: [] };
      const first = this.parseExpr();
      if (this.matchOp(':')) {
        const firstVal = this.parseExpr();
        const entries = [{ k: first, v: firstVal }];
        while (this.matchOp(',')) {
          if (this.peek().kind === 'op' && this.peek().value === '}') break;
          const k = this.parseExpr();
          this.expectOp(':');
          const v = this.parseExpr();
          entries.push({ k, v });
        }
        this.expectOp('}');
        return { t: 'dict', entries };
      }
      const items = [first];
      while (this.matchOp(',')) {
        if (this.peek().kind === 'op' && this.peek().value === '}') break;
        items.push(this.parseExpr());
      }
      this.expectOp('}');
      return { t: 'set', items };
    }
    throw new PyRuntimeError('SyntaxError', `unexpected token '${tok.value || 'EOF'}'`);
  }
  parseCompClauses(): Array<{ target: string[]; iter: Expr; cond?: Expr }> {
    const clauses: Array<{ target: string[]; iter: Expr; cond?: Expr }> = [];
    while (this.peek().kind === 'id' && this.peek().value === 'for') {
      this.consume();
      const target: string[] = [];
      while (true) {
        const t = this.consume();
        if (t.kind !== 'id') throw new PyRuntimeError('SyntaxError', 'invalid comprehension variable');
        target.push(t.value);
        if (!this.matchOp(',')) break;
      }
      if (!(this.peek().kind === 'id' && this.peek().value === 'in')) {
        throw new PyRuntimeError('SyntaxError', "expected 'in' in comprehension");
      }
      this.consume();
      const iter = this.parseOr();
      let cond: Expr | undefined;
      if (this.peek().kind === 'id' && this.peek().value === 'if') {
        this.consume();
        cond = this.parseOr();
      }
      clauses.push({ target, iter, cond });
    }
    return clauses;
  }
}

function parseExprStr(raw: string, line: number): Expr {
  try {
    const parser = new ExprParser(tokenizeExpr(raw));
    const expr = parser.parseTupleOrExpr();
    if (parser.peek().kind !== 'eof') {
      throw new PyRuntimeError('SyntaxError', `invalid syntax near '${parser.peek().value}'`, line);
    }
    return expr;
  } catch (e) {
    if (e instanceof PyRuntimeError) {
      if (e.line === null) e.line = line;
      throw e;
    }
    throw new PyRuntimeError('SyntaxError', String(e), line);
  }
}

function parseSingleExprStr(raw: string, line: number): Expr {
  try {
    const parser = new ExprParser(tokenizeExpr(raw));
    const expr = parser.parseExpr();
    if (parser.peek().kind !== 'eof') {
      throw new PyRuntimeError('SyntaxError', `invalid syntax near '${parser.peek().value}'`, line);
    }
    return expr;
  } catch (e) {
    if (e instanceof PyRuntimeError) {
      if (e.line === null) e.line = line;
      throw e;
    }
    throw new PyRuntimeError('SyntaxError', String(e), line);
  }
}

/* ────────────────────────────── Statement Preprocessor & Block Parser ────────────────────────────── */

interface LogicalLine {
  indent: number;
  text: string;
  line: number;
}

type Stmt =
  | { k: 'pass'; line: number }
  | { k: 'break'; line: number }
  | { k: 'continue'; line: number }
  | { k: 'return'; line: number; value?: Expr }
  | { k: 'global'; line: number; names: string[] }
  | { k: 'import'; line: number; module: string; alias?: string; names?: Array<{ name: string; alias: string }> }
  | { k: 'assert'; line: number; test: Expr; msg?: Expr }
  | { k: 'assign'; line: number; targets: string[]; value: Expr }
  | { k: 'assign_target'; line: number; lhs: Expr; op: string; value: Expr }
  | { k: 'aug'; line: number; target: string; op: string; value: Expr }
  | { k: 'expr'; line: number; expr: Expr }
  | { k: 'if'; line: number; branches: Array<{ cond?: Expr; body: Stmt[] }> }
  | { k: 'for'; line: number; targets: string[]; iter: Expr; body: Stmt[] }
  | { k: 'while'; line: number; cond: Expr; body: Stmt[] }
  | { k: 'def'; line: number; name: string; params: Array<{ name: string; defaultNode?: Expr }>; body: Stmt[] }
  | { k: 'class'; line: number; name: string; body: Stmt[] }
  | { k: 'try'; line: number; tryBody: Stmt[]; exceptBody: Stmt[] };

function stripCommentOutsideStrings(lineStr: string): string {
  let i = 0;
  let quote: string | null = null;
  while (i < lineStr.length) {
    const ch = lineStr[i];
    if (quote) {
      if (ch === '\\') {
        i += 2;
        continue;
      }
      if (ch === quote) quote = null;
      i++;
    } else {
      if (ch === '"' || ch === "'") quote = ch;
      else if (ch === '#') return lineStr.slice(0, i);
      i++;
    }
  }
  return lineStr;
}

function bracketBalance(s: string): number {
  let depth = 0;
  let quote: string | null = null;
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (quote) {
      if (ch === '\\') {
        i++;
        continue;
      }
      if (ch === quote) quote = null;
    } else {
      if (ch === '"' || ch === "'") quote = ch;
      else if (ch === '(' || ch === '[' || ch === '{') depth++;
      else if (ch === ')' || ch === ']' || ch === '}') depth = Math.max(0, depth - 1);
    }
  }
  return depth;
}

function preprocessLines(code: string): LogicalLine[] {
  const rawLines = code.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');
  const out: LogicalLine[] = [];
  let idx = 0;

  while (idx < rawLines.length) {
    const raw = rawLines[idx].replace(/\t/g, '    ');
    const indentMatch = raw.match(/^( *)/);
    const indent = indentMatch ? indentMatch[1].length : 0;
    const withoutComment = stripCommentOutsideStrings(raw);
    const trimmed = withoutComment.trim();

    if (!trimmed) {
      idx++;
      continue;
    }

    const startLine = idx + 1;
    let combined = trimmed;
    let depth = bracketBalance(combined);

    // Handle explicit trailing backslash or open brackets
    while ((depth > 0 || combined.endsWith('\\')) && idx + 1 < rawLines.length) {
      if (combined.endsWith('\\')) combined = combined.slice(0, -1).trimEnd() + ' ';
      idx++;
      const nextClean = stripCommentOutsideStrings(rawLines[idx]).trim();
      if (nextClean) {
        combined += ' ' + nextClean;
        depth = bracketBalance(combined);
      }
    }

    if (depth > 0) {
      throw new PyRuntimeError('SyntaxError', 'unclosed bracket or parenthesis', startLine);
    }

    out.push({ indent, text: combined, line: startLine });
    idx++;
  }
  return out;
}

function splitTopLevelColonHeader(text: string): { header: string; inline?: string } {
  let depth = 0;
  let quote: string | null = null;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quote) {
      if (ch === '\\') {
        i++;
        continue;
      }
      if (ch === quote) quote = null;
    } else {
      if (ch === '"' || ch === "'") quote = ch;
      else if (ch === '(' || ch === '[' || ch === '{') depth++;
      else if (ch === ')' || ch === ']' || ch === '}') depth--;
      else if (ch === ':' && depth === 0) {
        const after = text.slice(i + 1).trim();
        return { header: text.slice(0, i).trim(), inline: after || undefined };
      }
    }
  }
  throw new PyRuntimeError('SyntaxError', `expected ':' in block header`);
}

function findTopLevelAssign(text: string): { lhs: string; op: string; rhs: string } | null {
  let depth = 0;
  let quote: string | null = null;
  const augOps = ['+=', '-=', '*=', '/=', '//=', '%=', '**='];
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quote) {
      if (ch === '\\') {
        i++;
        continue;
      }
      if (ch === quote) quote = null;
    } else {
      if (ch === '"' || ch === "'") quote = ch;
      else if (ch === '(' || ch === '[' || ch === '{') depth++;
      else if (ch === ')' || ch === ']' || ch === '}') depth--;
      else if (depth === 0) {
        for (const aop of augOps) {
          if (text.startsWith(aop, i)) {
            return { lhs: text.slice(0, i).trim(), op: aop, rhs: text.slice(i + aop.length).trim() };
          }
        }
        if (ch === '=' && text[i + 1] !== '=' && text[i - 1] !== '!' && text[i - 1] !== '<' && text[i - 1] !== '>') {
          return { lhs: text.slice(0, i).trim(), op: '=', rhs: text.slice(i + 1).trim() };
        }
      }
    }
  }
  return null;
}

function splitTopLevelParams(raw: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let quote: string | null = null;
  let start = 0;
  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if (quote) {
      if (ch === '\\') {
        i++;
        continue;
      }
      if (ch === quote) quote = null;
    } else {
      if (ch === '"' || ch === "'") quote = ch;
      else if (ch === '(' || ch === '[' || ch === '{') depth++;
      else if (ch === ')' || ch === ']' || ch === '}') depth--;
      else if (ch === ',' && depth === 0) {
        const piece = raw.slice(start, i).trim();
        if (piece) parts.push(piece);
        start = i + 1;
      }
    }
  }
  const tail = raw.slice(start).trim();
  if (tail) parts.push(tail);
  return parts;
}

function parseSimpleStmt(text: string, line: number): Stmt {
  if (text === 'pass') return { k: 'pass', line };
  if (text === 'break') return { k: 'break', line };
  if (text === 'continue') return { k: 'continue', line };
  if (text === 'return') return { k: 'return', line };
  if (text.startsWith('return ')) return { k: 'return', line, value: parseExprStr(text.slice(7).trim(), line) };
  if (text.startsWith('global ')) {
    const names = text
      .slice(7)
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    return { k: 'global', line, names };
  }
  if (text.startsWith('import ')) {
    const rest = text.slice(7).trim();
    const m = rest.match(/^([A-Za-z_][A-Za-z0-9_]*)(?:\s+as\s+([A-Za-z_][A-Za-z0-9_]*))?$/);
    if (!m) throw new PyRuntimeError('SyntaxError', 'invalid import statement', line);
    return { k: 'import', line, module: m[1], alias: m[2] || m[1] };
  }
  if (text.startsWith('from ')) {
    const m = text.match(/^from\s+([A-Za-z_][A-Za-z0-9_]*)\s+import\s+(.+)$/);
    if (!m) throw new PyRuntimeError('SyntaxError', 'invalid from-import statement', line);
    const names = m[2].split(',').map((item) => {
      const asMatch = item.trim().match(/^([A-Za-z_][A-Za-z0-9_*]*)(?:\s+as\s+([A-Za-z_][A-Za-z0-9_]*))?$/);
      if (!asMatch) throw new PyRuntimeError('SyntaxError', `invalid import name '${item}'`, line);
      return { name: asMatch[1], alias: asMatch[2] || asMatch[1] };
    });
    return { k: 'import', line, module: m[1], names };
  }
  if (text.startsWith('assert ')) {
    const parts = splitTopLevelParams(text.slice(7).trim());
    if (parts.length === 0) throw new PyRuntimeError('SyntaxError', 'invalid assert statement', line);
    return {
      k: 'assert',
      line,
      test: parseSingleExprStr(parts[0], line),
      msg: parts[1] ? parseSingleExprStr(parts[1], line) : undefined,
    };
  }

  const assign = findTopLevelAssign(text);
  if (assign) {
    if (!assign.rhs) throw new PyRuntimeError('SyntaxError', 'missing value after assignment', line);
    if (assign.op === '=') {
      const rawTargets = assign.lhs.split(',').map((s) => s.trim()).filter(Boolean);
      if (rawTargets.every((t) => /^[A-Za-z_][A-Za-z0-9_]*$/.test(t))) {
        return { k: 'assign', line, targets: rawTargets, value: parseExprStr(assign.rhs, line) };
      }
      return { k: 'assign_target', line, lhs: parseSingleExprStr(assign.lhs, line), op: '=', value: parseExprStr(assign.rhs, line) };
    }
    if (/^[A-Za-z_][A-Za-z0-9_]*$/.test(assign.lhs)) {
      return { k: 'aug', line, target: assign.lhs, op: assign.op, value: parseExprStr(assign.rhs, line) };
    }
    return { k: 'assign_target', line, lhs: parseSingleExprStr(assign.lhs, line), op: assign.op, value: parseExprStr(assign.rhs, line) };
  }

  return { k: 'expr', line, expr: parseExprStr(text, line) };
}

function parseBlock(lines: LogicalLine[], startIdx: number, expectedIndent: number): { stmts: Stmt[]; nextIdx: number } {
  const stmts: Stmt[] = [];
  let i = startIdx;

  while (i < lines.length) {
    const cur = lines[i];
    if (cur.indent < expectedIndent) break;
    if (cur.indent > expectedIndent) {
      throw new PyRuntimeError('IndentationError', 'unexpected indent', cur.line);
    }

    const txt = cur.text;

    if (txt.startsWith('if ') || txt.startsWith('if(')) {
      const branches: Array<{ cond?: Expr; body: Stmt[] }> = [];
      let headerInfo: { header: string; inline?: string };
      try {
        headerInfo = splitTopLevelColonHeader(txt);
      } catch (e) {
        if (e instanceof PyRuntimeError) e.line = cur.line;
        throw e;
      }
      const condText = headerInfo.header.slice(2).trim();
      const firstCond = parseSingleExprStr(condText, cur.line);
      if (headerInfo.inline) {
        branches.push({ cond: firstCond, body: [parseSimpleStmt(headerInfo.inline, cur.line)] });
        i++;
      } else {
        i++;
        if (i >= lines.length || lines[i].indent <= expectedIndent) {
          throw new PyRuntimeError('IndentationError', "expected an indented block after 'if'", cur.line);
        }
        const sub = parseBlock(lines, i, lines[i].indent);
        branches.push({ cond: firstCond, body: sub.stmts });
        i = sub.nextIdx;
      }

      while (i < lines.length && lines[i].indent === expectedIndent) {
        const nextLine = lines[i];
        if (nextLine.text.startsWith('elif ') || nextLine.text.startsWith('elif(')) {
          let h: { header: string; inline?: string };
          try {
            h = splitTopLevelColonHeader(nextLine.text);
          } catch (e) {
            if (e instanceof PyRuntimeError) e.line = nextLine.line;
            throw e;
          }
          const c = parseSingleExprStr(h.header.slice(4).trim(), nextLine.line);
          if (h.inline) {
            branches.push({ cond: c, body: [parseSimpleStmt(h.inline, nextLine.line)] });
            i++;
          } else {
            i++;
            if (i >= lines.length || lines[i].indent <= expectedIndent) {
              throw new PyRuntimeError('IndentationError', "expected an indented block after 'elif'", nextLine.line);
            }
            const sub = parseBlock(lines, i, lines[i].indent);
            branches.push({ cond: c, body: sub.stmts });
            i = sub.nextIdx;
          }
        } else if (/^else\s*:/.test(nextLine.text)) {
          let h: { header: string; inline?: string };
          try {
            h = splitTopLevelColonHeader(nextLine.text);
          } catch (e) {
            if (e instanceof PyRuntimeError) e.line = nextLine.line;
            throw e;
          }
          if (h.inline) {
            branches.push({ body: [parseSimpleStmt(h.inline, nextLine.line)] });
            i++;
          } else {
            i++;
            if (i >= lines.length || lines[i].indent <= expectedIndent) {
              throw new PyRuntimeError('IndentationError', "expected an indented block after 'else'", nextLine.line);
            }
            const sub = parseBlock(lines, i, lines[i].indent);
            branches.push({ body: sub.stmts });
            i = sub.nextIdx;
          }
          break;
        } else {
          break;
        }
      }
      stmts.push({ k: 'if', line: cur.line, branches });
      continue;
    }

    if (txt.startsWith('elif ') || /^else\s*:/.test(txt)) {
      throw new PyRuntimeError('SyntaxError', `'${txt.split(/[\s:]/)[0]}' without matching 'if'`, cur.line);
    }

    if (txt.startsWith('for ')) {
      let h: { header: string; inline?: string };
      try {
        h = splitTopLevelColonHeader(txt);
      } catch (e) {
        if (e instanceof PyRuntimeError) e.line = cur.line;
        throw e;
      }
      const m = h.header.match(/^for\s+(.+?)\s+in\s+(.+)$/);
      if (!m) throw new PyRuntimeError('SyntaxError', 'invalid for loop header', cur.line);
      const targets = m[1].split(',').map((s) => s.trim()).filter(Boolean);
      const iter = parseExprStr(m[2], cur.line);
      if (h.inline) {
        stmts.push({ k: 'for', line: cur.line, targets, iter, body: [parseSimpleStmt(h.inline, cur.line)] });
        i++;
      } else {
        i++;
        if (i >= lines.length || lines[i].indent <= expectedIndent) {
          throw new PyRuntimeError('IndentationError', "expected an indented block after 'for'", cur.line);
        }
        const sub = parseBlock(lines, i, lines[i].indent);
        stmts.push({ k: 'for', line: cur.line, targets, iter, body: sub.stmts });
        i = sub.nextIdx;
      }
      continue;
    }

    if (txt.startsWith('while ') || txt.startsWith('while(')) {
      let h: { header: string; inline?: string };
      try {
        h = splitTopLevelColonHeader(txt);
      } catch (e) {
        if (e instanceof PyRuntimeError) e.line = cur.line;
        throw e;
      }
      const cond = parseSingleExprStr(h.header.slice(5).trim(), cur.line);
      if (h.inline) {
        stmts.push({ k: 'while', line: cur.line, cond, body: [parseSimpleStmt(h.inline, cur.line)] });
        i++;
      } else {
        i++;
        if (i >= lines.length || lines[i].indent <= expectedIndent) {
          throw new PyRuntimeError('IndentationError', "expected an indented block after 'while'", cur.line);
        }
        const sub = parseBlock(lines, i, lines[i].indent);
        stmts.push({ k: 'while', line: cur.line, cond, body: sub.stmts });
        i = sub.nextIdx;
      }
      continue;
    }

    if (txt.startsWith('def ')) {
      let h: { header: string; inline?: string };
      try {
        h = splitTopLevelColonHeader(txt);
      } catch (e) {
        if (e instanceof PyRuntimeError) e.line = cur.line;
        throw e;
      }
      const m = h.header.match(/^def\s+([A-Za-z_][A-Za-z0-9_]*)\s*\((.*)\)$/);
      if (!m) throw new PyRuntimeError('SyntaxError', 'invalid function definition', cur.line);
      const fnName = m[1];
      const rawParams = splitTopLevelParams(m[2]);
      const params = rawParams.map((p) => {
        const eqIdx = p.indexOf('=');
        if (eqIdx === -1) return { name: p };
        const name = p.slice(0, eqIdx).trim();
        const defaultNode = parseSingleExprStr(p.slice(eqIdx + 1).trim(), cur.line);
        return { name, defaultNode };
      });
      if (h.inline) {
        stmts.push({ k: 'def', line: cur.line, name: fnName, params, body: [parseSimpleStmt(h.inline, cur.line)] });
        i++;
      } else {
        i++;
        if (i >= lines.length || lines[i].indent <= expectedIndent) {
          throw new PyRuntimeError('IndentationError', "expected an indented block after 'def'", cur.line);
        }
        const sub = parseBlock(lines, i, lines[i].indent);
        stmts.push({ k: 'def', line: cur.line, name: fnName, params, body: sub.stmts });
        i = sub.nextIdx;
      }
      continue;
    }

    if (txt.startsWith('class ')) {
      let h: { header: string; inline?: string };
      try {
        h = splitTopLevelColonHeader(txt);
      } catch (e) {
        if (e instanceof PyRuntimeError) e.line = cur.line;
        throw e;
      }
      const m = h.header.match(/^class\s+([A-Za-z_][A-Za-z0-9_]*)(?:\s*\(.*\))?$/);
      if (!m) throw new PyRuntimeError('SyntaxError', 'invalid class definition', cur.line);
      const className = m[1];
      i++;
      if (i >= lines.length || lines[i].indent <= expectedIndent) {
        throw new PyRuntimeError('IndentationError', "expected an indented block after 'class'", cur.line);
      }
      const sub = parseBlock(lines, i, lines[i].indent);
      stmts.push({ k: 'class', line: cur.line, name: className, body: sub.stmts });
      i = sub.nextIdx;
      continue;
    }

    if (/^try\s*:/.test(txt)) {
      i++;
      if (i >= lines.length || lines[i].indent <= expectedIndent) {
        throw new PyRuntimeError('IndentationError', "expected an indented block after 'try'", cur.line);
      }
      const subTry = parseBlock(lines, i, lines[i].indent);
      i = subTry.nextIdx;
      let exceptBody: Stmt[] = [];
      if (i < lines.length && lines[i].indent === expectedIndent && /^except\b.*:/.test(lines[i].text)) {
        i++;
        if (i >= lines.length || lines[i].indent <= expectedIndent) {
          throw new PyRuntimeError('IndentationError', "expected an indented block after 'except'", lines[i - 1].line);
        }
        const subEx = parseBlock(lines, i, lines[i].indent);
        exceptBody = subEx.stmts;
        i = subEx.nextIdx;
      }
      stmts.push({ k: 'try', line: cur.line, tryBody: subTry.stmts, exceptBody });
      continue;
    }

    stmts.push(parseSimpleStmt(txt, cur.line));
    i++;
  }

  return { stmts, nextIdx: i };
}

/* ────────────────────────────── Built-in Modules: math, random, canvas, game, ai ────────────────────────────── */

function formatNumber(n: number, spec: string): string {
  const m = spec.match(/\.(\d+)f$/);
  if (m) return n.toFixed(Number(m[1]));
  if (spec.endsWith('%')) {
    const dec = spec.match(/\.(\d+)%$/)?.[1];
    return (n * 100).toFixed(dec ? Number(dec) : 1) + '%';
  }
  return String(n);
}

function formatFString(raw: string, env: Env, ctx: ExecContext, line: number): string {
  let out = '';
  let i = 0;
  while (i < raw.length) {
    if (raw[i] === '{') {
      if (raw[i + 1] === '{') {
        out += '{';
        i += 2;
        continue;
      }
      let depth = 1;
      let j = i + 1;
      let quote: string | null = null;
      while (j < raw.length && depth > 0) {
        const c = raw[j];
        if (quote) {
          if (c === '\\') {
            j += 2;
            continue;
          }
          if (c === quote) quote = null;
        } else {
          if (c === '"' || c === "'") quote = c;
          else if (c === '{') depth++;
          else if (c === '}') depth--;
        }
        if (depth > 0) j++;
      }
      if (depth !== 0) throw new PyRuntimeError('SyntaxError', "unclosed '{' in f-string", line);
      const inner = raw.slice(i + 1, j);
      // Split top-level format spec after ':'
      let colonIdx = -1;
      let subDepth = 0;
      let q2: string | null = null;
      for (let k = 0; k < inner.length; k++) {
        const c = inner[k];
        if (q2) {
          if (c === '\\') {
            k++;
            continue;
          }
          if (c === q2) q2 = null;
        } else {
          if (c === '"' || c === "'") q2 = c;
          else if (c === '(' || c === '[' || c === '{') subDepth++;
          else if (c === ')' || c === ']' || c === '}') subDepth--;
          else if (c === ':' && subDepth === 0) {
            colonIdx = k;
            break;
          }
        }
      }
      const exprText = (colonIdx >= 0 ? inner.slice(0, colonIdx) : inner).trim();
      const fmtSpec = colonIdx >= 0 ? inner.slice(colonIdx + 1).trim() : '';
      const val = evalExpr(parseSingleExprStr(exprText, line), env, ctx, line);
      if (fmtSpec && typeof val === 'number') {
        out += formatNumber(val, fmtSpec);
      } else {
        out += pyStr(val);
      }
      i = j + 1;
      continue;
    }
    if (raw[i] === '}' && raw[i + 1] === '}') {
      out += '}';
      i += 2;
      continue;
    }
    out += raw[i++];
  }
  return out;
}

const POSITIVE_WORDS = [
  'супер',
  'отлич',
  'класс',
  'крут',
  'любл',
  'обожа',
  'побед',
  'успех',
  'грант',
  '140',
  'молод',
  'кайф',
  'топ',
  'керемет',
  'тамаша',
  'үздік',
  'жеңіс',
  'күшті',
  'жақсы',
  'рахмет',
  'awesome',
  'great',
  'love',
  'good',
  'best',
  'win',
  'happy',
  'wow',
  'fire',
];

const NEGATIVE_WORDS = [
  'плох',
  'ужас',
  'скучн',
  'сложн',
  'ошиб',
  'баг',
  'ненавиж',
  'груст',
  'провал',
  'слаб',
  'туп',
  'нашар',
  'жаман',
  'қиын',
  'қате',
  'ренж',
  'жеңілдім',
  'bad',
  'worst',
  'hate',
  'terrible',
  'fail',
  'bug',
  'sad',
  'angry',
  'hard',
];

const NEGATION_WORDS = new Set(['не', 'нет', 'ни', 'емес', 'жоқ', 'not', 'no', "don't", 'never']);

function createBuiltinsAndModules(ctx: ExecContext): { builtins: Record<string, PyBuiltin>; modules: Record<string, PyModule> } {
  const b = (name: string, call: PyBuiltin['call']): PyBuiltin => ({ __pyType: 'builtin', name, call });

  const mathMod: PyModule = {
    __pyType: 'module',
    name: 'math',
    members: {
      pi: Math.PI,
      e: Math.E,
      sqrt: b('sqrt', ([x], _, __, line) => {
        const n = pyNum(x);
        if (n < 0) throw new PyRuntimeError('ValueError', 'math domain error for sqrt', line);
        return Math.sqrt(n);
      }),
      sin: b('sin', ([x]) => Math.sin(pyNum(x))),
      cos: b('cos', ([x]) => Math.cos(pyNum(x))),
      tan: b('tan', ([x]) => Math.tan(pyNum(x))),
      floor: b('floor', ([x]) => Math.floor(pyNum(x))),
      ceil: b('ceil', ([x]) => Math.ceil(pyNum(x))),
      fabs: b('fabs', ([x]) => Math.abs(pyNum(x))),
      pow: b('pow', ([x, y]) => Math.pow(pyNum(x), pyNum(y))),
      log: b('log', ([x, base]) => (base !== undefined ? Math.log(pyNum(x)) / Math.log(pyNum(base)) : Math.log(pyNum(x)))),
      log2: b('log2', ([x]) => Math.log2(pyNum(x))),
      log10: b('log10', ([x]) => Math.log10(pyNum(x))),
      gcd: b('gcd', ([x, y]) => {
        let a = Math.abs(Math.trunc(pyNum(x)));
        let c = Math.abs(Math.trunc(pyNum(y)));
        while (c !== 0) [a, c] = [c, a % c];
        return a;
      }),
      factorial: b('factorial', ([x], _, __, line) => {
        const n = pyNum(x);
        if (!Number.isInteger(n) || n < 0 || n > 170) throw new PyRuntimeError('ValueError', 'factorial invalid argument', line);
        let acc = 1;
        for (let i = 2; i <= n; i++) acc *= i;
        return acc;
      }),
    },
  };

  const randomMod: PyModule = {
    __pyType: 'module',
    name: 'random',
    members: {
      random: b('random', () => ctx.nextRandom()),
      randint: b('randint', ([lo, hi]) => {
        const a = Math.trunc(pyNum(lo));
        const c = Math.trunc(pyNum(hi));
        return Math.floor(ctx.nextRandom() * (c - a + 1)) + a;
      }),
      uniform: b('uniform', ([lo, hi]) => {
        const a = pyNum(lo);
        const c = pyNum(hi);
        return a + ctx.nextRandom() * (c - a);
      }),
      choice: b('choice', ([seq], _, __, line) => {
        const items = pyIter(seq, line);
        if (items.length === 0) throw new PyRuntimeError('IndexError', 'Cannot choose from an empty sequence', line);
        return items[Math.floor(ctx.nextRandom() * items.length)];
      }),
      shuffle: b('shuffle', ([arr], _, __, line) => {
        if (!Array.isArray(arr)) throw new PyRuntimeError('TypeError', 'shuffle expects a list', line);
        for (let i = arr.length - 1; i > 0; i--) {
          const j = Math.floor(ctx.nextRandom() * (i + 1));
          [arr[i], arr[j]] = [arr[j], arr[i]];
        }
        return null;
      }),
    },
  };

  const canvasMod: PyModule = {
    __pyType: 'module',
    name: 'canvas',
    members: {
      clear: b('clear', ([color = '#070b14']) => {
        ctx.canvasOps.push({ type: 'clear', color: pyStr(color) });
        return null;
      }),
      rect: b('rect', ([x, y, w, h, color = '#22d3ee', fill = true], kw) => {
        ctx.canvasOps.push({
          type: 'rect',
          x: pyNum(x),
          y: pyNum(y),
          w: pyNum(w),
          h: pyNum(h),
          color: kw.color !== undefined ? pyStr(kw.color) : pyStr(color),
          fill: kw.fill !== undefined ? pyTruthy(kw.fill) : pyTruthy(fill),
        });
        return null;
      }),
      circle: b('circle', ([x, y, r, color = '#a855f7', fill = true], kw) => {
        ctx.canvasOps.push({
          type: 'circle',
          x: pyNum(x),
          y: pyNum(y),
          r: pyNum(r),
          color: kw.color !== undefined ? pyStr(kw.color) : pyStr(color),
          fill: kw.fill !== undefined ? pyTruthy(kw.fill) : pyTruthy(fill),
        });
        return null;
      }),
      line: b('line', ([x1, y1, x2, y2, color = '#38bdf8', width = 2], kw) => {
        ctx.canvasOps.push({
          type: 'line',
          x1: pyNum(x1),
          y1: pyNum(y1),
          x2: pyNum(x2),
          y2: pyNum(y2),
          color: kw.color !== undefined ? pyStr(kw.color) : pyStr(color),
          width: kw.width !== undefined ? pyNum(kw.width) : pyNum(width),
        });
        return null;
      }),
      text: b('text', ([x, y, text, color = '#f8fafc', size = 16], kw) => {
        ctx.canvasOps.push({
          type: 'text',
          x: pyNum(x),
          y: pyNum(y),
          text: pyStr(text),
          color: kw.color !== undefined ? pyStr(kw.color) : pyStr(color),
          size: kw.size !== undefined ? pyNum(kw.size) : pyNum(size),
        });
        return null;
      }),
      star: b('star', ([x, y, r = 12, color = '#fbbf24']) => {
        ctx.canvasOps.push({
          type: 'star',
          x: pyNum(x),
          y: pyNum(y),
          r: pyNum(r),
          color: pyStr(color),
        });
        return null;
      }),
      grid: b('grid', ([step = 40, color = 'rgba(148,163,184,0.14)']) => {
        ctx.canvasOps.push({
          type: 'grid',
          step: Math.max(10, pyNum(step)),
          color: pyStr(color),
        });
        return null;
      }),
    },
  };

  const gameMod: PyModule = {
    __pyType: 'module',
    name: 'game',
    members: {
      setup: b('setup', (args, kw) => {
        const rawMode = String(kw.mode ?? args[0] ?? 'snake').toLowerCase();
        const mode: GameConfig['mode'] = rawMode === 'catcher' || rawMode === 'pong' ? rawMode : 'snake';
        const title = pyStr(kw.title ?? args[1] ?? (mode === 'snake' ? 'Neon Snake' : mode === 'catcher' ? 'Cyber Catcher' : 'Neon Pong'));
        const speed = Math.min(10, Math.max(1, Number(kw.speed ?? args[2] ?? 5)));
        const playerColor = pyStr(kw.player_color ?? kw.playerColor ?? '#22d3ee');
        const targetColor = pyStr(kw.target_color ?? kw.targetColor ?? '#fbbf24');
        const bgColor = pyStr(kw.bg_color ?? kw.bgColor ?? '#070b14');
        const bonus = Math.min(10, Math.max(1, Number(kw.bonus ?? 1)));
        const obstacles = Math.min(10, Math.max(0, Number(kw.obstacles ?? 2)));
        const winScore = Math.min(100, Math.max(3, Number(kw.win_score ?? kw.winScore ?? 10)));
        ctx.gameConfig = { mode, title, speed, playerColor, targetColor, bgColor, bonus, obstacles, winScore };
        ctx.printLine(`[GameEngine] '${title}' (${mode}) · speed=${speed} · win_score=${winScore}`);
        return null;
      }),
    },
  };

  const aiMod: PyModule = {
    __pyType: 'module',
    name: 'ai',
    members: {
      train_linear: b('train_linear', ([xsRaw, ysRaw], _, __, line) => {
        const xs = pyIter(xsRaw, line).map(pyNum);
        const ys = pyIter(ysRaw, line).map(pyNum);
        if (xs.length < 2 || xs.length !== ys.length) {
          throw new PyRuntimeError('ValueError', 'train_linear needs two equal lists with >= 2 points', line);
        }
        const n = xs.length;
        const meanX = xs.reduce((a, b) => a + b, 0) / n;
        const meanY = ys.reduce((a, b) => a + b, 0) / n;
        let num = 0;
        let den = 0;
        for (let i = 0; i < n; i++) {
          num += (xs[i] - meanX) * (ys[i] - meanY);
          den += (xs[i] - meanX) ** 2;
        }
        const weight = den === 0 ? 0 : Math.round((num / den) * 1000) / 1000;
        const bias = Math.round((meanY - weight * meanX) * 1000) / 1000;
        let ssRes = 0;
        let ssTot = 0;
        for (let i = 0; i < n; i++) {
          const pred = weight * xs[i] + bias;
          ssRes += (ys[i] - pred) ** 2;
          ssTot += (ys[i] - meanY) ** 2;
        }
        const r2 = ssTot === 0 ? 1 : Math.round(Math.max(0, 1 - ssRes / ssTot) * 1000) / 1000;
        ctx.aiVisuals.push({ kind: 'linear', xs, ys, weight, bias, r2, predictions: [] });
        return {
          __pyType: 'dict',
          entries: [
            { key: 'weight', val: weight },
            { key: 'bias', val: bias },
            { key: 'r2', val: r2 },
          ],
        };
      }),
      predict: b('predict', ([modelRaw, xRaw], _, __, line) => {
        if (!isDict(modelRaw)) throw new PyRuntimeError('TypeError', 'predict expects model dict from ai.train_linear', line);
        const wEntry = modelRaw.entries.find((e) => e.key === 'weight');
        const bEntry = modelRaw.entries.find((e) => e.key === 'bias');
        if (!wEntry || !bEntry) throw new PyRuntimeError('KeyError', "model dict missing 'weight' or 'bias'", line);
        const w = pyNum(wEntry.val);
        const biasVal = pyNum(bEntry.val);
        const x = pyNum(xRaw);
        const y = Math.round((w * x + biasVal) * 100) / 100;
        const latestLinear = [...ctx.aiVisuals].reverse().find((v): v is Extract<AiVisual, { kind: 'linear' }> => v.kind === 'linear');
        if (latestLinear) latestLinear.predictions.push({ x, y });
        return y;
      }),
      sentiment: b('sentiment', ([textRaw]) => {
        const text = pyStr(textRaw);
        const words = text
          .toLowerCase()
          .replace(/[^\p{L}\p{N}\s]/gu, ' ')
          .split(/\s+/)
          .filter(Boolean);
        let score = 0;
        const matched: string[] = [];
        for (let i = 0; i < words.length; i++) {
          const w = words[i];
          const negated = i > 0 && NEGATION_WORDS.has(words[i - 1]);
          if (POSITIVE_WORDS.some((stem) => w.startsWith(stem) || w === stem)) {
            score += negated ? -1 : 1;
            matched.push((negated ? '!' : '+') + w);
          } else if (NEGATIVE_WORDS.some((stem) => w.startsWith(stem) || w === stem)) {
            score += negated ? 0.5 : -1;
            matched.push((negated ? '+' : '-') + w);
          }
        }
        const label: 'positive' | 'negative' | 'neutral' = score > 0 ? 'positive' : score < 0 ? 'negative' : 'neutral';
        const confidence = Math.min(99, 55 + Math.min(4, Math.abs(score)) * 11);
        ctx.aiVisuals.push({ kind: 'sentiment', text, label, score, confidence, matched });
        return {
          __pyType: 'dict',
          entries: [
            { key: 'label', val: label },
            { key: 'score', val: score },
            { key: 'confidence', val: confidence },
          ],
        };
      }),
      classify_intent: b('classify_intent', ([textRaw, intentsRaw], _, __, line) => {
        if (!isDict(intentsRaw)) throw new PyRuntimeError('TypeError', 'classify_intent expects dict {intent: [keywords]}', line);
        const text = pyStr(textRaw);
        const norm = text.toLowerCase();
        const scores: Array<{ intent: string; score: number }> = [];
        for (const entry of intentsRaw.entries) {
          const intent = pyStr(entry.key);
          const kws = pyIter(entry.val, line).map((k) => pyStr(k).toLowerCase());
          let hits = 0;
          for (const kw of kws) {
            if (kw && norm.includes(kw)) hits += kw.length >= 5 ? 2 : 1;
          }
          scores.push({ intent, score: hits });
        }
        scores.sort((a, c) => c.score - a.score);
        const bestIntent = scores[0] && scores[0].score > 0 ? scores[0].intent : 'unknown';
        ctx.aiVisuals.push({ kind: 'intent', text, bestIntent, scores });
        return bestIntent;
      }),
    },
  };

  const builtins: Record<string, PyBuiltin> = {
    print: b('print', (args, kw) => {
      const sep = kw.sep !== undefined ? pyStr(kw.sep) : ' ';
      const end = kw.end !== undefined ? pyStr(kw.end) : '\n';
      const text = args.map((a) => pyStr(a)).join(sep);
      ctx.printLine(text, end);
      return null;
    }),
    input: b('input', ([prompt]) => {
      const raw = ctx.inputIdx < ctx.inputs.length ? ctx.inputs[ctx.inputIdx++] : '';
      if (prompt !== undefined && pyStr(prompt)) {
        // Record prompt only when no input queue echo conflicts, or keep output clean for tests:
        // In competitive/UNT Python platforms, input() consumes stdin cleanly without polluting stdout with prompt unless needed.
      }
      return raw;
    }),
    len: b('len', ([x], _, __, line) => pyLen(x, line)),
    range: b('range', (args, _, __, line) => {
      let start = 0;
      let stop = 0;
      let step = 1;
      if (args.length === 1) stop = Math.trunc(pyNum(args[0]));
      else if (args.length === 2) {
        start = Math.trunc(pyNum(args[0]));
        stop = Math.trunc(pyNum(args[1]));
      } else if (args.length === 3) {
        start = Math.trunc(pyNum(args[0]));
        stop = Math.trunc(pyNum(args[1]));
        step = Math.trunc(pyNum(args[2]));
      } else {
        throw new PyRuntimeError('TypeError', 'range expected 1 to 3 arguments', line);
      }
      if (step === 0) throw new PyRuntimeError('ValueError', 'range() arg 3 must not be zero', line);
      const res: number[] = [];
      for (let i = start; step > 0 ? i < stop : i > stop; i += step) {
        res.push(i);
        if (res.length > 20000) throw new PyRuntimeError('InfiniteLoopError', 'range size exceeded safety cap', line);
      }
      return res;
    }),
    int: b('int', ([x = 0], _, __, line) => {
      if (typeof x === 'boolean') return x ? 1 : 0;
      if (typeof x === 'number') return Math.trunc(x);
      if (typeof x === 'string') {
        const trimmed = x.trim();
        if (!/^[-+]?\d+$/.test(trimmed)) throw new PyRuntimeError('ValueError', `invalid literal for int(): '${x}'`, line);
        return Number.parseInt(trimmed, 10);
      }
      throw new PyRuntimeError('TypeError', `int() argument cannot be '${pyTypeName(x)}'`, line);
    }),
    float: b('float', ([x = 0], _, __, line) => {
      if (typeof x === 'boolean') return x ? 1 : 0;
      if (typeof x === 'number') return x;
      if (typeof x === 'string') {
        const n = Number(x.trim());
        if (Number.isNaN(n) || !x.trim()) throw new PyRuntimeError('ValueError', `could not convert string to float: '${x}'`, line);
        return n;
      }
      throw new PyRuntimeError('TypeError', `float() argument cannot be '${pyTypeName(x)}'`, line);
    }),
    str: b('str', ([x = '']) => pyStr(x)),
    bool: b('bool', ([x = false]) => pyTruthy(x)),
    list: b('list', ([x], _, __, line) => (x === undefined ? [] : pyIter(x, line))),
    tuple: b('tuple', ([x], _, __, line) => ({ __pyType: 'tuple', items: x === undefined ? [] : pyIter(x, line) })),
    set: b('set', ([x], _, __, line) => {
      const unique: PyVal[] = [];
      if (x !== undefined) {
        for (const item of pyIter(x, line)) {
          if (!unique.some((u) => pyEquals(u, item))) unique.push(item);
        }
      }
      return { __pyType: 'set', items: unique };
    }),
    dict: b('dict', () => ({ __pyType: 'dict', entries: [] })),
    abs: b('abs', ([x]) => Math.abs(pyNum(x))),
    round: b('round', ([x, ndigits]) => {
      const n = pyNum(x);
      if (ndigits === undefined) return Math.round(n);
      const factor = Math.pow(10, Math.trunc(pyNum(ndigits)));
      return Math.round(n * factor) / factor;
    }),
    pow: b('pow', ([x, y]) => Math.pow(pyNum(x), pyNum(y))),
    sum: b('sum', ([seq, start = 0], _, __, line) => {
      const items = pyIter(seq, line);
      return items.reduce<number>((acc, cur) => acc + pyNum(cur), pyNum(start));
    }),
    min: b('min', (args, _, __, line) => {
      const items = args.length === 1 ? pyIter(args[0], line) : args;
      if (items.length === 0) throw new PyRuntimeError('ValueError', 'min() arg is an empty sequence', line);
      let best = items[0];
      for (let i = 1; i < items.length; i++) if (pyCompare(items[i], best, '<', line)) best = items[i];
      return best;
    }),
    max: b('max', (args, _, __, line) => {
      const items = args.length === 1 ? pyIter(args[0], line) : args;
      if (items.length === 0) throw new PyRuntimeError('ValueError', 'max() arg is an empty sequence', line);
      let best = items[0];
      for (let i = 1; i < items.length; i++) if (pyCompare(items[i], best, '>', line)) best = items[i];
      return best;
    }),
    sorted: b('sorted', ([seq], kw, __, line) => {
      const items = [...pyIter(seq, line)];
      const keyFn = kw.key;
      const rev = kw.reverse !== undefined && pyTruthy(kw.reverse);
      items.sort((a, c) => {
        const ka = keyFn ? callCallable(keyFn, [a], {}, ctx, line) : a;
        const kc = keyFn ? callCallable(keyFn, [c], {}, ctx, line) : c;
        if (pyEquals(ka, kc)) return 0;
        const cmp = pyCompare(ka, kc, '<', line) ? -1 : 1;
        return rev ? -cmp : cmp;
      });
      return items;
    }),
    reversed: b('reversed', ([seq], _, __, line) => [...pyIter(seq, line)].reverse()),
    enumerate: b('enumerate', ([seq, start = 0], _, __, line) => {
      let idx = Math.trunc(pyNum(start));
      return pyIter(seq, line).map((item): PyTuple => ({ __pyType: 'tuple', items: [idx++, item] }));
    }),
    zip: b('zip', (seqs, _, __, line) => {
      const arrs = seqs.map((s) => pyIter(s, line));
      if (arrs.length === 0) return [];
      const minLen = Math.min(...arrs.map((a) => a.length));
      const res: PyTuple[] = [];
      for (let i = 0; i < minLen; i++) {
        res.push({ __pyType: 'tuple', items: arrs.map((a) => a[i]) });
      }
      return res;
    }),
    map: b('map', ([fn, seq], _, __, line) => pyIter(seq, line).map((item) => callCallable(fn, [item], {}, ctx, line))),
    filter: b('filter', ([fn, seq], _, __, line) =>
      pyIter(seq, line).filter((item) => pyTruthy(fn === null ? item : callCallable(fn, [item], {}, ctx, line))),
    ),
    any: b('any', ([seq], _, __, line) => pyIter(seq, line).some(pyTruthy)),
    all: b('all', ([seq], _, __, line) => pyIter(seq, line).every(pyTruthy)),
    ord: b('ord', ([ch], _, __, line) => {
      if (typeof ch !== 'string' || ch.length !== 1) throw new PyRuntimeError('TypeError', 'ord() expected a character', line);
      return ch.charCodeAt(0);
    }),
    chr: b('chr', ([n], _, __, line) => {
      const code = Math.trunc(pyNum(n));
      if (code < 0 || code > 0x10ffff) throw new PyRuntimeError('ValueError', 'chr() arg not in range', line);
      return String.fromCodePoint(code);
    }),
    type: b('type', ([x]) => `<class '${pyTypeName(x)}'>`),
    isinstance: b('isinstance', ([x, cls]) => {
      const t = pyTypeName(x);
      if (isBuiltin(cls)) return t === cls.name;
      if (isClass(cls)) return isInstance(x) && x.cls.name === cls.name;
      return false;
    }),
  };

  return {
    builtins,
    modules: { math: mathMod, random: randomMod, canvas: canvasMod, game: gameMod, ai: aiMod },
  };
}

/* ────────────────────────────── Evaluator ────────────────────────────── */

function callMethodOnTarget(
  target: PyVal,
  name: string,
  args: PyVal[],
  kwargs: Record<string, PyVal>,
  ctx: ExecContext,
  line: number,
): PyVal {
  if (typeof target === 'string') {
    switch (name) {
      case 'upper':
        return target.toUpperCase();
      case 'lower':
        return target.toLowerCase();
      case 'strip':
        return target.trim();
      case 'split':
        return args[0] === undefined ? target.trim().split(/\s+/).filter(Boolean) : target.split(pyStr(args[0]));
      case 'join':
        return pyIter(args[0], line).map(pyStr).join(target);
      case 'replace':
        return target.split(pyStr(args[0])).join(pyStr(args[1]));
      case 'startswith':
        return target.startsWith(pyStr(args[0]));
      case 'endswith':
        return target.endsWith(pyStr(args[0]));
      case 'count':
        return pyStr(args[0]) ? target.split(pyStr(args[0])).length - 1 : target.length + 1;
      case 'find':
        return target.indexOf(pyStr(args[0]));
      case 'isdigit':
        return target.length > 0 && /^\d+$/.test(target);
      case 'isalpha':
        return target.length > 0 && /^\p{L}+$/u.test(target);
      case 'title':
        return target.replace(/\b\p{L}/gu, (c) => c.toUpperCase());
      case 'capitalize':
        return target ? target[0].toUpperCase() + target.slice(1).toLowerCase() : '';
      case 'format': {
        let idx = 0;
        return target.replace(/\{\}/g, () => (idx < args.length ? pyStr(args[idx++]) : '{}'));
      }
    }
  }
  if (Array.isArray(target)) {
    switch (name) {
      case 'append':
        target.push(args[0]);
        return null;
      case 'extend':
        target.push(...pyIter(args[0], line));
        return null;
      case 'pop': {
        if (target.length === 0) throw new PyRuntimeError('IndexError', 'pop from empty list', line);
        const idx = args[0] === undefined ? target.length - 1 : Math.trunc(pyNum(args[0]));
        const norm = idx < 0 ? target.length + idx : idx;
        if (norm < 0 || norm >= target.length) throw new PyRuntimeError('IndexError', 'pop index out of range', line);
        return target.splice(norm, 1)[0];
      }
      case 'insert': {
        const idx = Math.trunc(pyNum(args[0]));
        target.splice(idx, 0, args[1]);
        return null;
      }
      case 'remove': {
        const idx = target.findIndex((x) => pyEquals(x, args[0]));
        if (idx === -1) throw new PyRuntimeError('ValueError', 'list.remove(x): x not in list', line);
        target.splice(idx, 1);
        return null;
      }
      case 'reverse':
        target.reverse();
        return null;
      case 'sort': {
        const rev = kwargs.reverse !== undefined && pyTruthy(kwargs.reverse);
        const keyFn = kwargs.key;
        target.sort((a, c) => {
          const ka = keyFn ? callCallable(keyFn, [a], {}, ctx, line) : a;
          const kc = keyFn ? callCallable(keyFn, [c], {}, ctx, line) : c;
          if (pyEquals(ka, kc)) return 0;
          const cmp = pyCompare(ka, kc, '<', line) ? -1 : 1;
          return rev ? -cmp : cmp;
        });
        return null;
      }
      case 'copy':
        return [...target];
      case 'count':
        return target.filter((x) => pyEquals(x, args[0])).length;
      case 'index': {
        const idx = target.findIndex((x) => pyEquals(x, args[0]));
        if (idx === -1) throw new PyRuntimeError('ValueError', 'x is not in list', line);
        return idx;
      }
      case 'clear':
        target.length = 0;
        return null;
    }
  }
  if (isDict(target)) {
    switch (name) {
      case 'keys':
        return target.entries.map((e) => e.key);
      case 'values':
        return target.entries.map((e) => e.val);
      case 'items':
        return target.entries.map((e): PyTuple => ({ __pyType: 'tuple', items: [e.key, e.val] }));
      case 'get': {
        const found = target.entries.find((e) => pyEquals(e.key, args[0]));
        return found ? found.val : args[1] !== undefined ? args[1] : null;
      }
      case 'pop': {
        const idx = target.entries.findIndex((e) => pyEquals(e.key, args[0]));
        if (idx === -1) {
          if (args[1] !== undefined) return args[1];
          throw new PyRuntimeError('KeyError', pyRepr(args[0]), line);
        }
        return target.entries.splice(idx, 1)[0].val;
      }
      case 'update': {
        if (isDict(args[0])) {
          for (const e of args[0].entries) {
            const ex = target.entries.find((te) => pyEquals(te.key, e.key));
            if (ex) ex.val = e.val;
            else target.entries.push({ key: e.key, val: e.val });
          }
        }
        return null;
      }
    }
  }
  if (isSet(target)) {
    switch (name) {
      case 'add':
        if (!target.items.some((x) => pyEquals(x, args[0]))) target.items.push(args[0]);
        return null;
      case 'discard':
        target.items = target.items.filter((x) => !pyEquals(x, args[0]));
        return null;
      case 'remove': {
        const idx = target.items.findIndex((x) => pyEquals(x, args[0]));
        if (idx === -1) throw new PyRuntimeError('KeyError', pyRepr(args[0]), line);
        target.items.splice(idx, 1);
        return null;
      }
      case 'union': {
        const other = pyIter(args[0], line);
        const out = [...target.items];
        for (const item of other) if (!out.some((x) => pyEquals(x, item))) out.push(item);
        return { __pyType: 'set', items: out };
      }
      case 'intersection': {
        const other = pyIter(args[0], line);
        return { __pyType: 'set', items: target.items.filter((x) => other.some((y) => pyEquals(x, y))) };
      }
    }
  }
  if (isInstance(target)) {
    const fn = target.cls.methods[name];
    if (fn) return invokePyFunction(fn, [target, ...args], kwargs, ctx, line);
  }
  throw new PyRuntimeError('AttributeError', `'${pyTypeName(target)}' object has no attribute '${name}'`, line);
}

function invokePyFunction(
  fn: PyFunction,
  args: PyVal[],
  kwargs: Record<string, PyVal>,
  ctx: ExecContext,
  line: number,
): PyVal {
  if (ctx.callDepth >= 80) throw new PyRuntimeError('RecursionError', 'maximum recursion depth exceeded', line);
  const localEnv = new Env(fn.closure);
  for (let i = 0; i < fn.params.length; i++) {
    const param = fn.params[i];
    if (i < args.length) {
      localEnv.vars[param.name] = args[i];
    } else if (Object.prototype.hasOwnProperty.call(kwargs, param.name)) {
      localEnv.vars[param.name] = kwargs[param.name];
    } else if (param.defaultNode) {
      localEnv.vars[param.name] = evalExpr(param.defaultNode, fn.closure, ctx, line);
    } else {
      throw new PyRuntimeError('TypeError', `${fn.name}() missing required argument: '${param.name}'`, line);
    }
  }
  ctx.callDepth++;
  try {
    execStmts(fn.body, localEnv, ctx);
    return null;
  } catch (sig) {
    if (sig instanceof ReturnSignal) return sig.value;
    throw sig;
  } finally {
    ctx.callDepth--;
  }
}

function callCallable(
  callee: PyVal,
  args: PyVal[],
  kwargs: Record<string, PyVal>,
  ctx: ExecContext,
  line: number,
): PyVal {
  if (isBuiltin(callee)) return callee.call(args, kwargs, ctx, line);
  if (isFunction(callee)) return invokePyFunction(callee, args, kwargs, ctx, line);
  if (isLambda(callee)) {
    const localEnv = new Env(callee.closure);
    for (let i = 0; i < callee.params.length; i++) {
      localEnv.vars[callee.params[i]] = args[i] ?? kwargs[callee.params[i]] ?? null;
    }
    return evalExpr(callee.expr, localEnv, ctx, line);
  }
  if (isBound(callee)) {
    if (callee.fn) return invokePyFunction(callee.fn, [callee.target, ...args], kwargs, ctx, line);
    return callMethodOnTarget(callee.target, callee.name, args, kwargs, ctx, line);
  }
  if (isClass(callee)) {
    const inst: PyInstance = { __pyType: 'instance', cls: callee, attrs: {} };
    const init = callee.methods.__init__;
    if (init) invokePyFunction(init, [inst, ...args], kwargs, ctx, line);
    return inst;
  }
  throw new PyRuntimeError('TypeError', `'${pyTypeName(callee)}' object is not callable`, line);
}

function resolveSlice(obj: PyVal, start: PyVal | undefined, stop: PyVal | undefined, step: PyVal | undefined, line: number): PyVal {
  const len = typeof obj === 'string' || Array.isArray(obj) ? obj.length : isTuple(obj) ? obj.items.length : -1;
  if (len === -1) throw new PyRuntimeError('TypeError', `'${pyTypeName(obj)}' object is not subscriptable`, line);

  const st = step !== undefined && step !== null ? Math.trunc(pyNum(step)) : 1;
  if (st === 0) throw new PyRuntimeError('ValueError', 'slice step cannot be zero', line);

  const clampIdx = (v: PyVal | undefined, def: number) => {
    if (v === undefined || v === null) return def;
    let idx = Math.trunc(pyNum(v));
    if (idx < 0) idx += len;
    if (st > 0) return Math.min(len, Math.max(0, idx));
    return Math.min(len - 1, Math.max(-1, idx));
  };

  const s = st > 0 ? clampIdx(start, 0) : clampIdx(start, len - 1);
  const e = st > 0 ? clampIdx(stop, len) : clampIdx(stop, -1);

  if (typeof obj === 'string') {
    let out = '';
    for (let i = s; st > 0 ? i < e : i > e; i += st) out += obj[i];
    return out;
  }
  const src = Array.isArray(obj) ? obj : (obj as PyTuple).items;
  const out: PyVal[] = [];
  for (let i = s; st > 0 ? i < e : i > e; i += st) out.push(src[i]);
  return Array.isArray(obj) ? out : { __pyType: 'tuple', items: out };
}

function evalExpr(node: Expr, env: Env, ctx: ExecContext, line: number): PyVal {
  switch (node.t) {
    case 'lit':
      return node.val;
    case 'fstr':
      return formatFString(node.raw, env, ctx, line);
    case 'id':
      return env.get(node.name, line);
    case 'list':
      return node.items.map((it) => evalExpr(it, env, ctx, line));
    case 'tuple':
      return { __pyType: 'tuple', items: node.items.map((it) => evalExpr(it, env, ctx, line)) };
    case 'set': {
      const unique: PyVal[] = [];
      for (const it of node.items) {
        const val = evalExpr(it, env, ctx, line);
        if (!unique.some((u) => pyEquals(u, val))) unique.push(val);
      }
      return { __pyType: 'set', items: unique };
    }
    case 'dict': {
      const entries: Array<{ key: PyVal; val: PyVal }> = [];
      for (const e of node.entries) {
        const key = evalExpr(e.k, env, ctx, line);
        const val = evalExpr(e.v, env, ctx, line);
        const ex = entries.find((item) => pyEquals(item.key, key));
        if (ex) ex.val = val;
        else entries.push({ key, val });
      }
      return { __pyType: 'dict', entries };
    }
    case 'comp': {
      const result: PyVal[] = [];
      const runClauses = (idx: number, compEnv: Env) => {
        if (idx >= node.clauses.length) {
          result.push(evalExpr(node.elem, compEnv, ctx, line));
          return;
        }
        const cl = node.clauses[idx];
        const items = pyIter(evalExpr(cl.iter, compEnv, ctx, line), line);
        for (const item of items) {
          ctx.stepTick(line);
          const nextEnv = new Env(compEnv);
          assignTargetNames(cl.target, item, nextEnv, line);
          if (!cl.cond || pyTruthy(evalExpr(cl.cond, nextEnv, ctx, line))) {
            runClauses(idx + 1, nextEnv);
          }
        }
      };
      runClauses(0, env);
      return result;
    }
    case 'unary': {
      const val = evalExpr(node.right, env, ctx, line);
      if (node.op === 'not') return !pyTruthy(val);
      if (node.op === '-') return -pyNum(val);
      if (node.op === '+') return +pyNum(val);
      if (node.op === '~') return ~Math.trunc(pyNum(val));
      return val;
    }
    case 'bin': {
      if (node.op === 'and') {
        const l = evalExpr(node.left, env, ctx, line);
        return pyTruthy(l) ? evalExpr(node.right, env, ctx, line) : l;
      }
      if (node.op === 'or') {
        const l = evalExpr(node.left, env, ctx, line);
        return pyTruthy(l) ? l : evalExpr(node.right, env, ctx, line);
      }
      const l = evalExpr(node.left, env, ctx, line);
      const r = evalExpr(node.right, env, ctx, line);
      return evalBinaryOp(node.op, l, r, line);
    }
    case 'cmp': {
      let prev = evalExpr(node.first, env, ctx, line);
      for (const part of node.ops) {
        const next = evalExpr(part.right, env, ctx, line);
        if (!pyCompare(prev, next, part.op, line)) return false;
        prev = next;
      }
      return true;
    }
    case 'ifexpr':
      return pyTruthy(evalExpr(node.cond, env, ctx, line))
        ? evalExpr(node.body, env, ctx, line)
        : evalExpr(node.orelse, env, ctx, line);
    case 'lambda':
      return { __pyType: 'lambda', params: node.params, expr: node.body, closure: env };
    case 'call': {
      const args: PyVal[] = [];
      const kwargs: Record<string, PyVal> = {};
      for (const a of node.args) {
        const val = evalExpr(a.expr, env, ctx, line);
        if (a.name) kwargs[a.name] = val;
        else args.push(val);
      }
      if (node.fn.t === 'attr') {
        const target = evalExpr(node.fn.obj, env, ctx, line);
        if (isModule(target)) {
          const member = target.members[node.fn.attr];
          if (member === undefined) throw new PyRuntimeError('AttributeError', `module '${target.name}' has no attribute '${node.fn.attr}'`, line);
          return callCallable(member, args, kwargs, ctx, line);
        }
        return callMethodOnTarget(target, node.fn.attr, args, kwargs, ctx, line);
      }
      const callee = evalExpr(node.fn, env, ctx, line);
      return callCallable(callee, args, kwargs, ctx, line);
    }
    case 'attr': {
      const target = evalExpr(node.obj, env, ctx, line);
      if (isModule(target)) {
        if (Object.prototype.hasOwnProperty.call(target.members, node.attr)) return target.members[node.attr];
        throw new PyRuntimeError('AttributeError', `module '${target.name}' has no attribute '${node.attr}'`, line);
      }
      if (isInstance(target)) {
        if (Object.prototype.hasOwnProperty.call(target.attrs, node.attr)) return target.attrs[node.attr];
        if (target.cls.methods[node.attr]) return { __pyType: 'bound', target, name: node.attr, fn: target.cls.methods[node.attr] };
      }
      return { __pyType: 'bound', target, name: node.attr };
    }
    case 'sub': {
      const obj = evalExpr(node.obj, env, ctx, line);
      const idx = evalExpr(node.index, env, ctx, line);
      if (isDict(obj)) {
        const found = obj.entries.find((e) => pyEquals(e.key, idx));
        if (!found) throw new PyRuntimeError('KeyError', pyRepr(idx), line);
        return found.val;
      }
      if (typeof obj === 'string' || Array.isArray(obj) || isTuple(obj)) {
        const arr = typeof obj === 'string' ? obj : Array.isArray(obj) ? obj : obj.items;
        let i = Math.trunc(pyNum(idx));
        if (i < 0) i += arr.length;
        if (i < 0 || i >= arr.length) throw new PyRuntimeError('IndexError', 'index out of range', line);
        return arr[i];
      }
      throw new PyRuntimeError('TypeError', `'${pyTypeName(obj)}' object is not subscriptable`, line);
    }
    case 'slice': {
      const obj = evalExpr(node.obj, env, ctx, line);
      const start = node.start ? evalExpr(node.start, env, ctx, line) : undefined;
      const stop = node.stop ? evalExpr(node.stop, env, ctx, line) : undefined;
      const step = node.step ? evalExpr(node.step, env, ctx, line) : undefined;
      return resolveSlice(obj, start, stop, step, line);
    }
  }
}

function evalBinaryOp(op: string, l: PyVal, r: PyVal, line: number): PyVal {
  if (op === '+') {
    if (typeof l === 'string' && typeof r === 'string') return l + r;
    if (Array.isArray(l) && Array.isArray(r)) return [...l, ...r];
    if (isTuple(l) && isTuple(r)) return { __pyType: 'tuple', items: [...l.items, ...r.items] };
    if ((typeof l === 'number' || typeof l === 'boolean') && (typeof r === 'number' || typeof r === 'boolean')) {
      return pyNum(l) + pyNum(r);
    }
    throw new PyRuntimeError('TypeError', `unsupported operand type(s) for +: '${pyTypeName(l)}' and '${pyTypeName(r)}'`, line);
  }
  if (op === '*') {
    if (typeof l === 'string' && (typeof r === 'number' || typeof r === 'boolean')) return l.repeat(Math.max(0, Math.trunc(pyNum(r))));
    if (typeof r === 'string' && (typeof l === 'number' || typeof l === 'boolean')) return r.repeat(Math.max(0, Math.trunc(pyNum(l))));
    if (Array.isArray(l) && (typeof r === 'number' || typeof r === 'boolean')) {
      const count = Math.max(0, Math.trunc(pyNum(r)));
      const out: PyVal[] = [];
      for (let i = 0; i < count; i++) out.push(...l);
      return out;
    }
    return pyNum(l) * pyNum(r);
  }
  const a = pyNum(l);
  const b = pyNum(r);
  switch (op) {
    case '-':
      return a - b;
    case '/':
      if (b === 0) throw new PyRuntimeError('ZeroDivisionError', 'division by zero', line);
      return a / b;
    case '//':
      if (b === 0) throw new PyRuntimeError('ZeroDivisionError', 'integer division or modulo by zero', line);
      return Math.floor(a / b);
    case '%':
      if (b === 0) throw new PyRuntimeError('ZeroDivisionError', 'integer division or modulo by zero', line);
      return ((a % b) + b) % b;
    case '**':
      return Math.pow(a, b);
    case '&':
      return Math.trunc(a) & Math.trunc(b);
    case '|':
      return Math.trunc(a) | Math.trunc(b);
    case '^':
      return Math.trunc(a) ^ Math.trunc(b);
    default:
      throw new PyRuntimeError('SyntaxError', `unsupported operator '${op}'`, line);
  }
}

function assignTargetNames(targets: string[], val: PyVal, env: Env, line: number): void {
  if (targets.length === 1) {
    env.set(targets[0], val);
    return;
  }
  const seq = pyIter(val, line);
  if (seq.length !== targets.length) {
    throw new PyRuntimeError('ValueError', `expected ${targets.length} values to unpack, got ${seq.length}`, line);
  }
  for (let i = 0; i < targets.length; i++) {
    env.set(targets[i], seq[i]);
  }
}

function execStmts(stmts: Stmt[], env: Env, ctx: ExecContext): void {
  for (const s of stmts) {
    ctx.stepTick(s.line);
    switch (s.k) {
      case 'pass':
        break;
      case 'break':
        throw new BreakSignal();
      case 'continue':
        throw new ContinueSignal();
      case 'return':
        throw new ReturnSignal(s.value ? evalExpr(s.value, env, ctx, s.line) : null);
      case 'global':
        for (const n of s.names) env.globalsDeclared.add(n);
        break;
      case 'import': {
        const mod = createBuiltinsAndModules(ctx).modules[s.module];
        if (!mod) throw new PyRuntimeError('ImportError', `No module named '${s.module}'`, s.line);
        // Reuse existing module instance so context state shares cleanly
        const rootMod = ctx.rootEnv.vars[`__mod_${s.module}`] as PyModule | undefined;
        const activeMod = rootMod || mod;
        ctx.rootEnv.vars[`__mod_${s.module}`] = activeMod;
        if (s.names) {
          for (const item of s.names) {
            if (item.name === '*') {
              for (const [k, v] of Object.entries(activeMod.members)) env.set(k, v);
            } else {
              const member = activeMod.members[item.name];
              if (member === undefined) throw new PyRuntimeError('ImportError', `cannot import name '${item.name}' from '${s.module}'`, s.line);
              env.set(item.alias, member);
            }
          }
        } else {
          env.set(s.alias || s.module, activeMod);
        }
        break;
      }
      case 'assert': {
        const ok = pyTruthy(evalExpr(s.test, env, ctx, s.line));
        if (!ok) {
          const msg = s.msg ? pyStr(evalExpr(s.msg, env, ctx, s.line)) : 'Assertion failed';
          throw new PyRuntimeError('AssertionError', msg, s.line);
        }
        break;
      }
      case 'assign': {
        const val = evalExpr(s.value, env, ctx, s.line);
        assignTargetNames(s.targets, val, env, s.line);
        ctx.traceEnv(s.line, env);
        break;
      }
      case 'assign_target': {
        const rhsVal = evalExpr(s.value, env, ctx, s.line);
        if (s.lhs.t === 'sub') {
          const obj = evalExpr(s.lhs.obj, env, ctx, s.line);
          const idx = evalExpr(s.lhs.index, env, ctx, s.line);
          if (Array.isArray(obj)) {
            let i = Math.trunc(pyNum(idx));
            if (i < 0) i += obj.length;
            if (i < 0 || i >= obj.length) throw new PyRuntimeError('IndexError', 'list assignment index out of range', s.line);
            obj[i] = s.op === '=' ? rhsVal : evalBinaryOp(s.op.slice(0, -1), obj[i], rhsVal, s.line);
          } else if (isDict(obj)) {
            const ex = obj.entries.find((e) => pyEquals(e.key, idx));
            if (ex) ex.val = s.op === '=' ? rhsVal : evalBinaryOp(s.op.slice(0, -1), ex.val, rhsVal, s.line);
            else if (s.op === '=') obj.entries.push({ key: idx, val: rhsVal });
            else throw new PyRuntimeError('KeyError', pyRepr(idx), s.line);
          } else {
            throw new PyRuntimeError('TypeError', `'${pyTypeName(obj)}' object does not support item assignment`, s.line);
          }
        } else if (s.lhs.t === 'attr') {
          const obj = evalExpr(s.lhs.obj, env, ctx, s.line);
          if (!isInstance(obj)) throw new PyRuntimeError('AttributeError', `cannot set attribute '${s.lhs.attr}'`, s.line);
          obj.attrs[s.lhs.attr] = s.op === '=' ? rhsVal : evalBinaryOp(s.op.slice(0, -1), obj.attrs[s.lhs.attr] ?? 0, rhsVal, s.line);
        } else {
          throw new PyRuntimeError('SyntaxError', 'cannot assign to expression', s.line);
        }
        ctx.traceEnv(s.line, env);
        break;
      }
      case 'aug': {
        const cur = env.get(s.target, s.line);
        const rhs = evalExpr(s.value, env, ctx, s.line);
        const nextVal = evalBinaryOp(s.op.slice(0, -1), cur, rhs, s.line);
        env.set(s.target, nextVal);
        ctx.traceEnv(s.line, env);
        break;
      }
      case 'expr': {
        evalExpr(s.expr, env, ctx, s.line);
        ctx.traceEnv(s.line, env);
        break;
      }
      case 'if': {
        for (const br of s.branches) {
          if (!br.cond || pyTruthy(evalExpr(br.cond, env, ctx, s.line))) {
            execStmts(br.body, env, ctx);
            break;
          }
        }
        break;
      }
      case 'for': {
        const items = pyIter(evalExpr(s.iter, env, ctx, s.line), s.line);
        for (const item of items) {
          ctx.stepTick(s.line);
          assignTargetNames(s.targets, item, env, s.line);
          ctx.traceEnv(s.line, env);
          try {
            execStmts(s.body, env, ctx);
          } catch (sig) {
            if (sig instanceof ContinueSignal) continue;
            if (sig instanceof BreakSignal) break;
            throw sig;
          }
        }
        break;
      }
      case 'while': {
        while (pyTruthy(evalExpr(s.cond, env, ctx, s.line))) {
          ctx.stepTick(s.line);
          try {
            execStmts(s.body, env, ctx);
          } catch (sig) {
            if (sig instanceof ContinueSignal) continue;
            if (sig instanceof BreakSignal) break;
            throw sig;
          }
        }
        break;
      }
      case 'def': {
        const fn: PyFunction = { __pyType: 'fn', name: s.name, params: s.params, body: s.body, closure: env };
        env.set(s.name, fn);
        break;
      }
      case 'class': {
        const classEnv = new Env(env);
        execStmts(s.body, classEnv, ctx);
        const methods: Record<string, PyFunction> = {};
        for (const [k, v] of Object.entries(classEnv.vars)) {
          if (isFunction(v)) methods[k] = v;
        }
        const cls: PyClass = { __pyType: 'class', name: s.name, methods };
        env.set(s.name, cls);
        break;
      }
      case 'try': {
        try {
          execStmts(s.tryBody, env, ctx);
        } catch (err) {
          if (err instanceof ReturnSignal || err instanceof BreakSignal || err instanceof ContinueSignal) throw err;
          if (err instanceof PyRuntimeError && err.pyType === 'InfiniteLoopError') throw err;
          execStmts(s.exceptBody, env, ctx);
        }
        break;
      }
    }
  }
}

/* ────────────────────────────── Bilingual Friendly Error Translator ────────────────────────────── */

export function formatPyError(err: unknown): PyErrorInfo {
  const pyType = err instanceof PyRuntimeError ? err.pyType : 'RuntimeError';
  const raw = err instanceof Error ? err.message : String(err);
  const line = err instanceof PyRuntimeError ? err.line : null;

  switch (pyType) {
    case 'SyntaxError':
      return {
        type: pyType,
        line,
        raw,
        kk: `Синтаксис қатесі${line ? ` (${line}-жол)` : ''}: ${raw}`,
        ru: `Синтаксическая ошибка${line ? ` (строка ${line})` : ''}: ${raw}`,
        tipKk: 'Жақшалар, тырнақшалар және if/for/def соңындағы қос нүктені (:) тексер.',
        tipRu: 'Проверь кавычки, скобки и двоеточие (:) в конце if / elif / else / for / def.',
      };
    case 'IndentationError':
      return {
        type: pyType,
        line,
        raw,
        kk: `Шегініс қатесі (${line ?? '?'}-жол): ${raw}`,
        ru: `Ошибка отступа (строка ${line ?? '?'}): ${raw}`,
        tipKk: 'if/for/def блогының ішіндегі жолдарға бірдей 4 бос орын (Tab) қой.',
        tipRu: 'Внутри блоков if / for / while / def выравнивай все строки ровно на 4 пробела (Tab).',
      };
    case 'NameError':
      return {
        type: pyType,
        line,
        raw,
        kk: `Анықталмаған атау (${line ?? '?'}-жол): ${raw}`,
        ru: `Неизвестное имя (${line ? `строка ${line}` : '?'}): ${raw}`,
        tipKk: 'Айнымалы атауын қатесіз жазғаныңды және алдымен оған мән бергеніңді тексер.',
        tipRu: 'Проверь опечатку в имени переменной/функции и создал ли ты её до использования.',
      };
    case 'TypeError':
      return {
        type: pyType,
        line,
        raw,
        kk: `Типтер сәйкессіздігі (${line ?? '?'}-жол): ${raw}`,
        ru: `Ошибка типов (строка ${line ?? '?'}): ${raw}`,
        tipKk: 'Мәтін мен санды қосу үшін str(...) немесе int(...) түрлендіруін қолдан.',
        tipRu: 'Нельзя смешивать строку и число напрямую — используй int(), float() или f-строку f"...".',
      };
    case 'ZeroDivisionError':
      return {
        type: pyType,
        line,
        raw,
        kk: `Нөлге бөлуге болмайды (${line ?? '?'}-жол)!`,
        ru: `Деление на ноль (строка ${line ?? '?'})!`,
        tipKk: 'Бөлу алдында бөлгіш 0 емес екенін if арқылы тексер.',
        tipRu: 'Перед делением проверь через if, что делитель не равен нулю.',
      };
    case 'IndexError':
    case 'KeyError':
      return {
        type: pyType,
        line,
        raw,
        kk: `Элемент табылмады (${line ?? '?'}-жол): ${raw}`,
        ru: `Индекс или ключ не найден (строка ${line ?? '?'}): ${raw}`,
        tipKk: 'Тізім ұзындығын len() арқылы немесе сөздік кілтін .get() арқылы тексер.',
        tipRu: 'Проверь длину списка через len() или используй безопасный метод словаря .get(ключ).',
      };
    case 'InfiniteLoopError':
      return {
        type: pyType,
        line,
        raw,
        kk: 'Шексіз цикл тоқтатылды (25 000 қадамнан асты)!',
        ru: 'Бесконечный цикл остановлен (лимит 25 000 шагов)!',
        tipKk: 'while циклінде айнымалыны өзгертіп немесе break қосуды ұмытпа.',
        tipRu: 'Убедись, что счётчик внутри while меняется к условию выхода или стоит break.',
      };
    case 'AssertionError':
      return {
        type: pyType,
        line,
        raw,
        kk: `Тексеру өтпеді${line ? ` (${line}-жол)` : ''}: ${raw}`,
        ru: `Проверка assert не пройдена${line ? ` (строка ${line})` : ''}: ${raw}`,
        tipKk: 'Функция немесе формула күтілген нәтижеден басқа мән қайтарды.',
        tipRu: 'Вычисленное значение отличается от ожидаемого в условии assert.',
      };
    default:
      return {
        type: pyType,
        line,
        raw,
        kk: `Қате (${pyType}): ${raw}`,
        ru: `Ошибка (${pyType}): ${raw}`,
        tipKk: 'Соңғы өзгерткен жолыңды мұқият қарап шық.',
        tipRu: 'Проверь логику и типы данных в указанной строке.',
      };
  }
}

export function analyzeCodeHint(code: string, error: PyErrorInfo | null, lang: 'kk' | 'ru'): string {
  const tr = (kk: string, ru: string) => (lang === 'ru' ? ru : kk);
  if (error) {
    return `${error[lang]}\n💡 ${tr(error.tipKk, error.tipRu)}`;
  }
  const lines = code.split('\n').map((l) => l.trim()).filter(Boolean);
  if (lines.length === 0) {
    return tr(
      'Код аймағы бос. print("Сәлем!") жазып баста немесе үлгілер батырмасын қолдан.',
      'Редактор пуст — начни с print("Привет!") или вставь сниппет сверху.',
    );
  }
  const hasPrint = lines.some((l) => l.includes('print(') || l.includes('canvas.') || l.includes('game.') || l.includes('ai.'));
  if (!hasPrint) {
    return tr(
      'Код қатесіз орындалды, бірақ экранға ештеңе шығармады. Нәтижені көру үшін print(...) қос!',
      'Код выполнился без ошибок, но ничего не напечатал. Добавь print(...), чтобы вывести результат в консоль!',
    );
  }
  if (/for\s+\w+\s+in\s+range/.test(code) && !code.includes('    ')) {
    return tr(
      'Цикл немесе шарттың ішінде 4 бос орындық шегініс (Tab) бар екеніне көз жеткіз.',
      'Проверь отступы (4 пробела) внутри цикла или условия.',
    );
  }
  return tr(
    'Кеңес: егер авто-тест өтпесе, бос орындарды, үлкен/кіші әріптерді және сан форматын тапсырма шартымен салыстырып тексер.',
    'Подсказка: если авто-тесты не проходят, сверь точный формат вывода (пробелы, регистр букв, округление) и проверь все ветки в «Отладчике памяти».',
  );
}

/* ────────────────────────────── Public Runner & Test Executor ────────────────────────────── */

export function runPython(
  code: string,
  options: { inputs?: string[]; maxSteps?: number; seed?: number } = {},
): PyRunResult {
  const started = Date.now();
  const maxSteps = options.maxSteps ?? 25000;
  let rngState = typeof options.seed === 'number' ? options.seed : null;
  const nextRandom = () => {
    if (rngState === null) return Math.random();
    rngState = (rngState * 1664525 + 1013904223) >>> 0;
    return rngState / 4294967296;
  };

  const rootEnv = new Env(null);
  const finalizeStdout = () => {
    if (!ctx.stdoutBuffer) {
      ctx.stdout = [];
      return;
    }
    const clean = ctx.stdoutBuffer.endsWith('\n') ? ctx.stdoutBuffer.slice(0, -1) : ctx.stdoutBuffer;
    ctx.stdout = clean.split('\n').slice(0, ctx.maxOutputLines);
  };

  const ctx: ExecContext = {
    rootEnv,
    inputs: options.inputs ?? [],
    inputIdx: 0,
    stdout: [],
    stdoutBuffer: '',
    canvasOps: [],
    gameConfig: null,
    aiVisuals: [],
    trace: [],
    steps: 0,
    maxSteps,
    maxOutputLines: 300,
    callDepth: 0,
    rngState,
    nextRandom,
    traceEnv: (line: number, env: Env) => {
      if (ctx.trace.length >= 120) return;
      const locals: Record<string, { type: string; preview: string }> = {};
      for (const [k, v] of Object.entries(env.vars)) {
        if (k.startsWith('__mod_') || isBuiltin(v) || isModule(v)) continue;
        locals[k] = { type: pyTypeName(v), preview: pyRepr(v) };
      }
      ctx.trace.push({ step: ctx.trace.length + 1, line, locals });
    },
    stepTick: (line: number) => {
      ctx.steps++;
      if (ctx.steps > ctx.maxSteps) {
        throw new PyRuntimeError('InfiniteLoopError', `Exceeded ${ctx.maxSteps} execution steps`, line);
      }
    },
    printLine: (text: string, end = '\n') => {
      if (ctx.stdoutBuffer.length < 24000) {
        ctx.stdoutBuffer += text + end;
      }
    },
  };

  const { builtins, modules } = createBuiltinsAndModules(ctx);
  for (const [k, v] of Object.entries(builtins)) rootEnv.vars[k] = v;
  rootEnv.vars['__mod_math'] = modules.math;
  rootEnv.vars['__mod_random'] = modules.random;
  rootEnv.vars['__mod_canvas'] = modules.canvas;
  rootEnv.vars['__mod_game'] = modules.game;
  rootEnv.vars['__mod_ai'] = modules.ai;
  // Pre-expose studio modules canvas, game, ai for seamless zero-boilerplate experience (while explicit `import` also works)
  rootEnv.vars.canvas = modules.canvas;
  rootEnv.vars.game = modules.game;
  rootEnv.vars.ai = modules.ai;

  try {
    const logical = preprocessLines(code);
    const { stmts } = parseBlock(logical, 0, logical[0]?.indent ?? 0);
    execStmts(stmts, rootEnv, ctx);
    finalizeStdout();

    const plainGlobals: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(rootEnv.vars)) {
      if (k.startsWith('__mod_') || isBuiltin(v) || isModule(v)) continue;
      plainGlobals[k] = pyToPlainJs(v);
    }

    return {
      ok: true,
      stdout: ctx.stdout,
      durationMs: Math.max(1, Date.now() - started),
      steps: ctx.steps,
      trace: ctx.trace,
      globals: plainGlobals,
      canvasOps: ctx.canvasOps,
      gameConfig: ctx.gameConfig,
      aiVisuals: ctx.aiVisuals,
      error: null,
    };
  } catch (err) {
    finalizeStdout();
    const plainGlobals: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(rootEnv.vars)) {
      if (k.startsWith('__mod_') || isBuiltin(v) || isModule(v)) continue;
      plainGlobals[k] = pyToPlainJs(v);
    }
    return {
      ok: false,
      stdout: ctx.stdout,
      durationMs: Math.max(1, Date.now() - started),
      steps: ctx.steps,
      trace: ctx.trace,
      globals: plainGlobals,
      canvasOps: ctx.canvasOps,
      gameConfig: ctx.gameConfig,
      aiVisuals: ctx.aiVisuals,
      error: formatPyError(err),
    };
  }
}

export function runLessonTests(code: string, tests: LessonTestCase[]): LessonTestResult[] {
  return tests.map((tc) => {
    const fullCode = tc.appendCode ? `${code}\n\n${tc.appendCode}` : code;
    const res = runPython(fullCode, { inputs: tc.inputs, seed: 42 });

    if (!res.ok) {
      return {
        id: tc.id,
        title: tc.title,
        passed: false,
        expected: tc.expectedStdout ? tc.expectedStdout.join('\n') : 'No errors',
        actual: res.error ? `${res.error.type}: ${res.error.raw}` : 'Error',
        error: res.error,
      };
    }

    if (tc.expectedStdout) {
      const actualLines = res.stdout.map((l) => l.trimEnd());
      const expLines = tc.expectedStdout.map((l) => l.trimEnd());
      const passed =
        actualLines.length === expLines.length && actualLines.every((l, i) => l === expLines[i]);
      return {
        id: tc.id,
        title: tc.title,
        passed,
        expected: expLines.join('\n'),
        actual: actualLines.join('\n') || '(пустой вывод)',
      };
    }

    if (tc.check) {
      const outcome = tc.check(res);
      return {
        id: tc.id,
        title: tc.title,
        passed: outcome.pass,
        expected: outcome.expected,
        actual: outcome.actual,
      };
    }

    return {
      id: tc.id,
      title: tc.title,
      passed: res.ok,
      expected: 'OK',
      actual: 'OK',
    };
  });
}
