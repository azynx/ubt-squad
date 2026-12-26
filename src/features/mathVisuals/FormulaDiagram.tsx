import type { ReactNode } from "react";
import { MathVisual } from "./MathVisual";
import { MathDisplay } from "./MathDisplay";
import type { MathNode, MathVisualSpec, VisualProps } from "./types";
/** A host controls explanation state after its own answer grading; no grading or writes here. */
export function FormulaDiagram({
  visual,
  formula,
  formulaLabel,
  explanation,
  state = "explore",
  children,
  emphasizeTerms = [],
  ...props
}: VisualProps & {
  visual: MathVisualSpec;
  formula: string | MathNode;
  formulaLabel: string;
  explanation: string;
  state?: "explore" | "explain" | "misconception";
  children?: ReactNode;
  emphasizeTerms?: string[];
}) {
  return (
    <figure
      className={`mv-composition mv-${props.theme ?? "paper"}`}
      data-state={state}
    >
      <MathVisual visual={visual} {...props} />
      <figcaption>
        <p className="mv-eyebrow">{visual.title}</p>
        <MathDisplay
          {...(typeof formula === "string"
            ? { expression: formula }
            : { node: formula })}
          label={formulaLabel}
          emphasize={state === "explain" && props.animate !== false}
          emphasizeTerms={
            state === "explain" && props.animate !== false ? emphasizeTerms : []
          }
        />
        <p aria-live="polite">{explanation}</p>
        {children}
      </figcaption>
    </figure>
  );
}
