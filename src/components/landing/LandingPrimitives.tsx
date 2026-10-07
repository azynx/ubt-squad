import React, { useEffect, useRef, useState } from "react";

export function MarkerStroke({
  kind = "underline",
  color = "gold",
  className = "",
}: {
  kind?: "underline" | "corner" | "arrow";
  color?: "gold" | "coral" | "cyan";
  className?: string;
}) {
  const paths = {
    underline: "M5 15Q28 9 52 13T104 12Q145 8 194 11",
    corner: "M5 19L18 5M24 16L33 12",
    arrow: "M4 18Q21 4 39 12M31 4L41 12L32 21",
  };
  return (
    <svg
      className={`lp-marker lp-marker-${color} lp-marker-${kind} ${className}`}
      viewBox={kind === "underline" ? "0 0 200 25" : "0 0 45 25"}
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d={paths[kind]}
        pathLength="1"
        stroke="currentColor"
        strokeWidth={kind === "underline" ? 4 : 2.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
export function Button({
  children,
  variant = "primary",
  className = "",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary";
}) {
  return (
    <button
      type="button"
      {...props}
      className={`lp-button lp-button-${variant} ${className}`}
    >
      <span>{children}</span>
      {variant === "primary" && (
        <>
          <MarkerStroke className="lp-button-line" />
          <MarkerStroke
            kind="corner"
            color="coral"
            className="lp-button-corner"
          />
        </>
      )}
    </button>
  );
}
export function NavLink({
  children,
  className = "",
  ...props
}: React.AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a {...props} className={"lp-nav-link " + className}>
      <span>{children}</span>
      <MarkerStroke />
    </a>
  );
}
export function SectionHeading({
  eyebrow,
  title,
  description,
  id,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  id?: string;
}) {
  return (
    <header className="lp-section-heading">
      <span className="lp-eyebrow">{eyebrow}</span>
      <h2 id={id}>{title}</h2>
      {description && <p>{description}</p>}
    </header>
  );
}
export function ProductCard({
  children,
  className = "",
  ...props
}: React.HTMLAttributes<HTMLElement>) {
  return (
    <article {...props} className={"lp-product-card " + className}>
      {children}
    </article>
  );
}
export function Reveal({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = ref.current;
    if (
      !node ||
      matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !("IntersectionObserver" in window)
    )
      return;
    node.dataset.reveal = "waiting";
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          node.dataset.reveal = "visible";
          observer.disconnect();
        }
      },
      { threshold: 0.08 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={ref} className={"lp-reveal " + className}>
      {children}
    </div>
  );
}
export function NumberCounter({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null),
    [display, setDisplay] = useState(value);
  useEffect(() => {
    if (
      !ref.current ||
      matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !("IntersectionObserver" in window)
    )
      return;
    let frame = 0;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        observer.disconnect();
        let start = 0;
        const tick = (now: number) => {
          if (!start) start = now;
          const t = Math.min(1, (now - start) / 650);
          setDisplay(Math.round(value * (1 - (1 - t) ** 3)));
          if (t < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.5 },
    );
    observer.observe(ref.current);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [value]);
  return (
    <span ref={ref} aria-label={String(value)}>
      <span aria-hidden="true">{display}</span>
    </span>
  );
}
// The existing application identity: gold tile + the Kazakh Ұ mark.
export function SquadLogo() {
  return (
    <span className="lp-logo">
      <span className="lp-logo-mark" aria-hidden="true">
        Ұ
      </span>
      <span>
        UBT <strong>SQUAD</strong>
      </span>
    </span>
  );
}
