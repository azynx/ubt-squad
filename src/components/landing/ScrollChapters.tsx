import React, { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import type { Chapter, ChapterArt } from "./landingStory";
import { SQUAD_AVATARS } from "./landingStory";

const TONES: Record<ChapterArt, { disk: string; accent: string; ground: string }> = {
  history: { disk: "var(--b-orange)", accent: "var(--b-orange)", ground: "#1b1410" },
  math: { disk: "var(--b-yellow)", accent: "var(--b-yellow)", ground: "#17160f" },
  physics: { disk: "var(--b-blue)", accent: "var(--b-blue)", ground: "#0f1420" },
  squad: { disk: "var(--b-pink)", accent: "var(--b-pink)", ground: "#1d1018" },
};

function ChapterArtwork({ art, caption }: { art: ChapterArt; caption?: string }) {
  if (art === "history") {
    return (
      <img
        src="/history-media/kerey-reconstruction-480.webp"
        srcSet="/history-media/kerey-reconstruction-480.webp 480w, /history-media/kerey-reconstruction-960.webp 960w"
        sizes="(max-width: 900px) 60vw, 560px"
        alt={caption || ""}
        loading="lazy"
        decoding="async"
        width="480"
        height="600"
      />
    );
  }
  if (art === "physics") {
    return (
      <img
        src="/story/project-zero/ch01/nexus-transit-platform-768.webp"
        alt={caption || ""}
        loading="lazy"
        decoding="async"
        width="768"
        height="432"
      />
    );
  }
  if (art === "math") {
    // 20 bubbles, 3 filled = 15 %; the same problem as the demo sheet.
    return (
      <svg viewBox="0 0 200 200" className="lp-ch-math" aria-hidden="true">
        {Array.from({ length: 20 }, (_, i) => (
          <circle
            key={i}
            cx={40 + (i % 5) * 30}
            cy={46 + Math.floor(i / 5) * 30}
            r="11"
            fill={i < 3 ? "#111" : "none"}
            stroke="#111"
            strokeWidth="3.5"
          />
        ))}
        <text x="100" y="186" textAnchor="middle">
          15% = 36
        </text>
      </svg>
    );
  }
  return (
    <div className="lp-ch-avatars" aria-hidden="true">
      {SQUAD_AVATARS.slice(0, 7).map((a, i) => (
        <span key={a} style={{ ["--a" as string]: `${(i / 7) * 360}deg` }}>
          {a}
        </span>
      ))}
      <strong>+ сен</strong>
    </div>
  );
}

/**
 * Pinned, scroll-driven chapters in the spirit of cinematic scrollytelling:
 * the stage sticks for (n × 75svh) of scroll and swaps chapters as you go.
 * One passive scroll listener, rAF-throttled; progress is written to a CSS
 * variable so React only re-renders when the chapter index changes.
 */
export function ScrollChapters({
  chapters,
  kicker,
  title,
  scrollLabel,
  onCta,
}: {
  chapters: Chapter[];
  kicker: string;
  title: string;
  scrollLabel: string;
  onCta: () => void;
}) {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  // Photos are only requested once the section is about to be seen.
  const [near, setNear] = useState(false);

  useEffect(() => {
    const el = root.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setNear(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: "300px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = el.getBoundingClientRect();
      const total = el.offsetHeight - window.innerHeight;
      const p = total > 0 ? Math.min(1, Math.max(0, -rect.top / total)) : 0;
      el.style.setProperty("--p", p.toFixed(4));
      const index = Math.min(chapters.length - 1, Math.floor(p * chapters.length * 0.999));
      setActive((prev) => (prev === index ? prev : index));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [chapters.length]);

  const tone = TONES[chapters[active].art];

  return (
    <section
      ref={root}
      className="lp-chapters"
      aria-labelledby="lp-chapters-title"
      style={
        {
          "--n": chapters.length,
          "--ch-disk": tone.disk,
          "--ch-accent": tone.accent,
          "--ch-ground": tone.ground,
        } as React.CSSProperties
      }
    >
      <h2 id="lp-chapters-title" className="b-visually-hidden">
        {kicker}. {title}
      </h2>
      {/* Linear version for screen readers: the visual stage only exposes the active chapter. */}
      <ol className="b-visually-hidden">
        {chapters.map((chapter) => (
          <li key={chapter.art}>
            {chapter.title.join(" ")}. {chapter.body}
          </li>
        ))}
      </ol>
      <div className="lp-ch-stage">
        <div className="lp-ch-hud lp-ch-hud--tl b-kicker">{kicker}</div>
        <div className="lp-ch-hud lp-ch-hud--tr b-num">
          {String(active + 1).padStart(2, "0")} / {String(chapters.length).padStart(2, "0")}
        </div>

        <div className="lp-ch-disk" aria-hidden="true" data-art={chapters[active].art}>
          {chapters.map((chapter, i) => (
            <div key={chapter.art} className="lp-ch-art" data-active={i === active || undefined}>
              {near && Math.abs(i - active) <= 1 && <ChapterArtwork art={chapter.art} caption={chapter.caption} />}
            </div>
          ))}
        </div>

        {chapters.map((chapter, i) => (
          <article
            key={chapter.art}
            className="lp-ch-copy"
            data-active={i === active || undefined}
            aria-hidden={i !== active}
            // inactive chapters leave the tab order and the accessibility tree
            inert={i !== active}
          >
            <p className="lp-ch-index b-num">{String(i + 1).padStart(2, "0")}</p>
            <h3 className="b-display lp-ch-title">
              <span>{chapter.title[0]}</span>
              <span className="lp-ch-title-accent">{chapter.title[1]}</span>
            </h3>
            <p className="lp-ch-body">{chapter.body}</p>
            <button type="button" className="b-btn b-btn--sm lp-ch-cta" onClick={onCta}>
              {chapter.cta} <ArrowUpRight size={16} aria-hidden="true" />
            </button>
            {chapter.caption && <p className="lp-ch-caption">{chapter.caption}</p>}
          </article>
        ))}

        <div className="lp-ch-hud lp-ch-hud--bl b-num">
          {chapters[active].hud[0]}
          <br />
          {chapters[active].hud[1]}
        </div>
        <div className="lp-ch-hud lp-ch-hud--br">
          <span className="lp-ch-mouse" aria-hidden="true" />
          {scrollLabel}
        </div>
        <div className="lp-ch-progress" aria-hidden="true">
          <span />
        </div>
      </div>
    </section>
  );
}
