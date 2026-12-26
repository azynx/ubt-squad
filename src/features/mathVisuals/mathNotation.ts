import type { MathNode } from "./types";
const symbols: Record<string, string> = {
  pi: "π",
  theta: "θ",
  alpha: "α",
  beta: "β",
  infinity: "∞",
  "*": "·",
  "-": "−",
  "<=": "≤",
  ">=": "≥",
  "!=": "≠",
};
const text = (value: string): MathNode => ({
  kind: "text",
  value: symbols[value] ?? value,
});
const row = (...items: MathNode[]): MathNode => ({ kind: "row", items });
/** Bounded notation parser, not a CAS. Never evals input or inserts HTML. */
export function parseMath(source: string): MathNode {
  if (source.length > 800) throw new Error("Expression too long");
  const tokens =
    source.match(
      /\d+(?:\.\d+)?|[\p{L}]+|<=|>=|!=|[+\-*/^_=<>()[\]{},;]|[π∞²³]/gu,
    ) ?? [];
  if (source.replace(/\s/g, "") !== tokens.join(""))
    throw new Error("Unsupported notation");
  let i = 0;
  const take = () => tokens[i++],
    peek = () => tokens[i];
  const grouped = (end: string): MathNode => {
    const items: MathNode[] = [];
    while (i < tokens.length && peek() !== end) {
      items.push(expression());
      if ([",", ";"].includes(peek())) items.push(text(take()));
      else if (peek() !== end) throw new Error("Expected delimiter");
    }
    if (take() !== end) throw new Error("Unclosed group");
    return row(...items);
  };
  const primary = (): MathNode => {
    const t = take();
    if (!t) throw new Error("Missing operand");
    if (t === "(") return row(text("("), grouped(")"), text(")"));
    if (t === "[") return row(text("["), grouped("]"), text("]"));
    if (t === "-") return row(text("−"), power());
    if (["sqrt", "vec", "vector"].includes(t)) {
      if (take() !== "(") throw new Error("Expected argument");
      const value = grouped(")");
      return { kind: t === "sqrt" ? "root" : "vector", value };
    }
    if (["sin", "cos", "tan", "ln", "log"].includes(t)) {
      let base: MathNode = text(t);
      if (peek() === "_") {
        take();
        base = { kind: "subscript", base, value: primary() };
      }
      if (peek() === "(") {
        take();
        const value = grouped(")");
        return row(base, text("("), value, text(")"));
      }
      return base;
    }
    if (!/^[\p{L}\dπ∞²³]/u.test(t)) throw new Error("Invalid operand");
    return text(t);
  };
  const power = (): MathNode => {
    let base = primary();
    if (peek() === "^" || peek() === "_") {
      const op = take();
      base = { kind: op === "^" ? "power" : "subscript", base, value: power() };
    }
    return base;
  };
  const product = (): MathNode => {
    let n = power();
    while (peek() === "*" || peek() === "/") {
      const op = take(),
        rhs = power();
      n =
        op === "/"
          ? { kind: "fraction", numerator: n, denominator: rhs }
          : row(n, text("·"), rhs);
    }
    return n;
  };
  const expression = (): MathNode => {
    let n = product();
    while (["+", "-", "=", "<", ">", "<=", ">=", "!="].includes(peek()))
      n = row(n, text(take()), product());
    return n;
  };
  const items: MathNode[] = [];
  while (i < tokens.length) items.push(expression());
  if (!items.length) throw new Error("Empty expression");
  return row(...items);
}
export function validMathNode(n: any, depth = 0): n is MathNode {
  if (!n || depth > 20) return false;
  if (n.kind === "text")
    return (
      typeof n.value === "string" &&
      n.value.length <= 400 &&
      !/sqrt\s*\(|\^|\/|log_|\bvec\(/.test(n.value)
    );
  if (n.kind === "row" || n.kind === "system")
    return (
      Array.isArray(n[n.kind === "row" ? "items" : "rows"]) &&
      n[n.kind === "row" ? "items" : "rows"].length <= 80 &&
      n[n.kind === "row" ? "items" : "rows"].every((c: any) =>
        validMathNode(c, depth + 1),
      )
    );
  if (n.kind === "fraction")
    return (
      validMathNode(n.numerator, depth + 1) &&
      validMathNode(n.denominator, depth + 1)
    );
  if (n.kind === "root" || n.kind === "vector")
    return validMathNode(n.value, depth + 1);
  if (n.kind === "power" || n.kind === "subscript")
    return (
      validMathNode(n.base, depth + 1) && validMathNode(n.value, depth + 1)
    );
  return false;
}
