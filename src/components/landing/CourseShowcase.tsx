import React, { useRef, useState } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { type LandingCopy } from "./landingCopy";

export function CourseShowcase({
  t,
  onExplore,
}: {
  t: LandingCopy;
  onExplore: () => void;
}) {
  const [selected, setSelected] = useState(0);
  const scene = useRef<HTMLDivElement>(null);
  const reset = () => {
    scene.current?.style.setProperty("--tilt-x", "0deg");
    scene.current?.style.setProperty("--tilt-y", "0deg");
  };
  return (
    <div
      className="lp-course-showcase"
      ref={scene}
      onPointerMove={(e) => {
        if (
          e.pointerType !== "mouse" ||
          matchMedia("(prefers-reduced-motion: reduce)").matches
        )
          return;
        const r = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty(
          "--tilt-y",
          `${((e.clientX - r.left) / r.width) * 10 - 5}deg`,
        );
        e.currentTarget.style.setProperty(
          "--tilt-x",
          `${5 - ((e.clientY - r.top) / r.height) * 10}deg`,
        );
      }}
      onPointerLeave={reset}
    >
      <div className="lp-showcase-orbit" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      <div className="lp-course-stack">
        {t.showcase.courses.map((course, i) => (
          <button
            type="button"
            key={i}
            className={
              "lp-course-cover lp-cover-" +
              i +
              " lp-slot-" +
              ((i - selected + 3) % 3) +
              (selected === i ? " is-selected" : "")
            }
            aria-pressed={selected === i}
            aria-label={course.title}
            onClick={() => setSelected(i)}
            style={
              { "--cover-slot": (i - selected + 3) % 3 } as React.CSSProperties
            }
          >
            {i !== 1 ? (
              <img
                src={
                  i === 0
                    ? "/story/project-zero/ch07/art/transport-ring.webp"
                    : "/story/english/ep00/art/city-evening-768.webp"
                }
                alt=""
                width="768"
                height="512"
              />
            ) : (
              <svg
                className="lp-math-art"
                viewBox="0 0 300 400"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="lp-math-gold" x2="1" y2="1">
                    <stop stopColor="#fff1b4" />
                    <stop offset=".48" stopColor="#f5c451" />
                    <stop offset="1" stopColor="#a46714" />
                  </linearGradient>
                </defs>
                <path d="M30 234 130 80 230 233Z" fill="url(#lp-math-gold)" />
                <path d="M130 80 130 234 230 233Z" fill="#c88924" />
                <path d="M30 234 130 257 230 233 130 210Z" fill="#ffe49b" />
                <ellipse
                  cx="149"
                  cy="310"
                  rx="95"
                  ry="27"
                  fill="#9c6b20"
                  opacity=".18"
                />
                <path
                  d="M55 276Q150 218 249 276"
                  fill="none"
                  stroke="#ffe49b"
                  strokeWidth="8"
                />
                <text
                  x="56"
                  y="55"
                  fill="#f5c451"
                  fontSize="14"
                  fontFamily="Manrope"
                >
                  x² + y²
                </text>
                <text x="211" y="155" fill="#ffe49b" fontSize="19">
                  π
                </text>
              </svg>
            )}
            <span className="lp-cover-overlay" />
            <span className="lp-cover-top">
              <span>UBT SQUAD</span>
              <span>0{i + 1}</span>
            </span>
            <span className="lp-cover-copy">
              <span>{course.tag}</span>
              <strong>{course.title}</strong>
              <span>{course.subtitle}</span>
            </span>
            <span className="lp-cover-arrow">
              <ArrowUpRight size={22} />
            </span>
          </button>
        ))}
      </div>
      <div className="lp-showcase-bottom">
        <div className="lp-showcase-navigation">
          <button
            type="button"
            onClick={() => setSelected((selected + 2) % 3)}
            aria-label={t.showcase.previous}
          >
            <ChevronLeft size={18} />
          </button>
          <span>0{selected + 1} / 03</span>
          <button
            type="button"
            onClick={() => setSelected((selected + 1) % 3)}
            aria-label={t.showcase.next}
          >
            <ChevronRight size={18} />
          </button>
        </div>
        <button className="lp-showcase-explore" onClick={onExplore}>
          {t.showcase.try}
          <ArrowUpRight size={17} />
        </button>
      </div>
      <span className="lp-showcase-caption">{t.showcase.caption}</span>
    </div>
  );
}
