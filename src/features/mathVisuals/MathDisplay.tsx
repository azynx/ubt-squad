import { createElement as h } from "react";
import type { MathNode } from "./types";
// Host styles belong to the visual/Hub stylesheet; this renderer also supports SSR.
import { parseMath, validMathNode } from "./mathNotation";
export { parseMath, validMathNode } from "./mathNotation";
function render(n: MathNode, terms: string[] = []): React.ReactNode {
  switch (n.kind) {
    case "text":
      return h(
        /^[\p{L}πθ]+$/u.test(n.value)
          ? "mi"
          : /^\d/.test(n.value)
            ? "mn"
            : "mo",
        terms.includes(n.value) ? { className: "mv-term" } : null,
        n.value,
      );
    case "row":
      return h("mrow", null, ...n.items.map((c) => render(c, terms)));
    case "fraction":
      return h(
        "mfrac",
        null,
        render(n.numerator, terms),
        render(n.denominator, terms),
      );
    case "root":
      return h("msqrt", null, render(n.value, terms));
    case "power":
    case "subscript":
      return h(
        n.kind === "power" ? "msup" : "msub",
        null,
        render(n.base, terms),
        render(n.value, terms),
      );
    case "vector":
      return h("mover", null, render(n.value, terms), h("mo", null, "→"));
    case "system":
      return h(
        "mrow",
        null,
        h("mo", null, "{"),
        h(
          "mtable",
          null,
          ...n.rows.map((r) =>
            h("mtr", null, h("mtd", null, render(r, terms))),
          ),
        ),
      );
  }
}
export function MathDisplay({
  expression,
  node,
  label,
  emphasize = false,
  emphasizeTerms = [],
}: {
  expression?: string;
  node?: MathNode;
  label: string;
  emphasize?: boolean;
  emphasizeTerms?: string[];
}) {
  try {
    const n = node ?? parseMath(expression ?? "");
    if (!validMathNode(n)) throw new Error("Invalid math tree");
    return h(
      "math",
      {
        xmlns: "http://www.w3.org/1998/Math/MathML",
        className: `mv-math ${emphasize ? "mv-emphasize" : ""}`,
        "aria-label": label,
        display: "block",
      },
      render(n, emphasizeTerms),
    );
  } catch {
    return (
      <span className="mv-error" role="status">
        Формула қолжетімсіз / Формула недоступна
      </span>
    );
  }
}
