import { useId, type ReactNode } from "react";
import type { Point2, VisualBase, VisualProps } from "./types";
import "./mathVisuals.css";
export function GeometryCanvas({
  title,
  description,
  children,
  annotations,
  theme = "paper",
  animate = true,
}: Pick<VisualBase, "title" | "description" | "annotations"> &
  VisualProps & { children: ReactNode }) {
  const id = useId();
  return (
    <svg
      className={`mv-canvas mv-${theme}`}
      data-animate={animate}
      viewBox="0 0 360 280"
      role="img"
      aria-labelledby={`${id}-title ${id}-desc`}
    >
      <title id={`${id}-title`}>{title}</title>
      <desc id={`${id}-desc`}>{description}</desc>
      {children}
      {annotations?.map((a) => (
        <g key={a.id} data-element={a.id}>
          <Label at={a.at}>{a.label}</Label>
        </g>
      ))}
    </svg>
  );
}
export function Edge({
  a,
  b,
  label,
  highlight = false,
  dashed = false,
  arrow = false,
  id,
}: {
  a: Point2;
  b: Point2;
  label?: string;
  highlight?: boolean;
  dashed?: boolean;
  arrow?: boolean;
  id?: string;
}) {
  const marker = useId();
  const showArrow = arrow && Math.hypot(a[0] - b[0], a[1] - b[1]) > 1e-8;
  return (
    <g data-element={id} className={highlight ? "mv-highlight" : ""}>
      {showArrow && (
        <defs>
          <marker
            id={marker}
            markerWidth="9"
            markerHeight="9"
            markerUnits="userSpaceOnUse"
            refX="8"
            refY="4.5"
            orient="auto"
          >
            <path d="M0 0 L9 4.5 L0 9 Z" fill="context-stroke" />
          </marker>
        </defs>
      )}
      <path
        className={`mv-edge mv-draw ${dashed ? "mv-dashed" : ""}`}
        d={`M${a.join(",")} L${b.join(",")}`}
        pathLength="1"
        markerEnd={showArrow ? `url(#${marker})` : undefined}
      />
      {label && (
        <Label at={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 13]}>{label}</Label>
      )}
    </g>
  );
}
export function Label({ at, children }: { at: Point2; children: ReactNode }) {
  return (
    <text
      x={at[0]}
      y={at[1]}
      className="mv-label"
      textAnchor="middle"
      dominantBaseline="middle"
    >
      {children}
    </text>
  );
}
export function Vertex({
  at,
  label,
  highlight = false,
}: {
  at: Point2;
  label?: string;
  highlight?: boolean;
}) {
  return (
    <g className={highlight ? "mv-highlight" : ""}>
      <circle className="mv-point" cx={at[0]} cy={at[1]} r="4" />
      {label && <Label at={[at[0], at[1] - 16]}>{label}</Label>}
    </g>
  );
}
