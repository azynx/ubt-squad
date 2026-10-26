import React, { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUpRight, Menu, Plus, X } from "lucide-react";
import { landingCopy, type LandingCopy, type LandingLanguage } from "./landingCopy";
import { AuthModal } from "../AuthModal";
import { AnswerSheetDemo, PercentLab } from "./AnswerSheetDemo";
import { BrandMark } from "../shell/BrandMark";
import "./landing.css";

const LANG_KEY = "ubt_landing_language";

export function LandingAuthDialog({
  mode,
  onClose,
  t,
}: {
  mode: "login" | "register";
  onClose: () => void;
  t: LandingCopy;
}) {
  const ref = useRef<HTMLDialogElement>(null),
    close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    ref.current?.showModal();
    return () => {
      document.body.style.overflow = overflow;
      ref.current?.close();
      opener?.focus();
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className="lp-auth-dialog"
      aria-label={t.authTitle}
      onCancel={(e) => {
        e.preventDefault();
        close.current();
      }}
    >
      <AuthModal initialMode={mode} />
      <button className="lp-auth-close" type="button" onClick={onClose} aria-label={t.authClose}>
        <X size={22} />
      </button>
    </dialog>
  );
}

/** Three friends' marks on one sheet. Purely illustrative, labelled as such. */
function SquadSheetArt({ label }: { label: string }) {
  const rows = 6;
  const cols = 5;
  // Deterministic pattern: [row, col, colour]
  const marks: Array<[number, number, string]> = [
    [0, 2, "var(--b-signal)"],
    [1, 0, "var(--b-pink)"],
    [1, 3, "var(--b-signal)"],
    [2, 1, "var(--b-cyan)"],
    [3, 4, "var(--b-pink)"],
    [3, 2, "var(--b-signal)"],
    [4, 0, "var(--b-cyan)"],
    [5, 3, "var(--b-signal)"],
    [5, 1, "var(--b-pink)"],
  ];
  return (
    <figure className="lp-squad-art">
      <svg viewBox="0 0 260 300" role="img" aria-label={label}>
        {Array.from({ length: rows }, (_, r) => (
          <g key={r}>
            <text x="14" y={46 + r * 44} className="lp-squad-art-num">
              {String(r + 1).padStart(2, "0")}
            </text>
            {Array.from({ length: cols }, (_, c) => {
              const mark = marks.find(([mr, mc]) => mr === r && mc === c);
              return (
                <circle
                  key={c}
                  cx={68 + c * 40}
                  cy={41 + r * 44}
                  r="13"
                  fill={mark ? mark[2] : "none"}
                  stroke={mark ? mark[2] : "currentColor"}
                  strokeWidth="2.5"
                  style={{ "--i": r * cols + c } as React.CSSProperties}
                  className={mark ? "lp-squad-art-mark" : undefined}
                />
              );
            })}
          </g>
        ))}
      </svg>
      <figcaption>
        <span style={{ "--c": "var(--b-signal)" } as React.CSSProperties}>A</span>
        <span style={{ "--c": "var(--b-pink)" } as React.CSSProperties}>B</span>
        <span style={{ "--c": "var(--b-cyan)" } as React.CSSProperties}>C</span>
      </figcaption>
    </figure>
  );
}

export function PublicLanding() {
  const [language, setLanguage] = useState<LandingLanguage>(() => {
      try {
        return localStorage.getItem(LANG_KEY) === "ru" ? "ru" : "kk";
      } catch {
        return "kk";
      }
    }),
    [menu, setMenu] = useState(false),
    [auth, setAuth] = useState<"login" | "register" | null>(null);
  const t = landingCopy[language],
    menuTrigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const previous = document.documentElement.lang;
    document.documentElement.lang = language;
    try {
      localStorage.setItem(LANG_KEY, language);
    } catch {}
    window.dispatchEvent(new Event("ubt-language-change"));
    return () => {
      document.documentElement.lang = previous;
    };
  }, [language]);

  useEffect(() => {
    const previous = document.title;
    document.title = `ҰБТ SQUAD — ${t.headline.join(" ")}`;
    return () => {
      document.title = previous;
    };
  }, [t.headline]);

  const go = (id: string) => {
    setMenu(false);
    const node = document.getElementById(id);
    node?.scrollIntoView({
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      block: "start",
    });
    node?.focus({ preventScroll: true });
  };
  const start = () => setAuth("register");

  const navLinks = (onClick?: () => void) =>
    t.nav.map(([id, label]) => (
      <a
        key={id}
        href={`#${id}`}
        onClick={(e) => {
          e.preventDefault();
          onClick?.();
          go(id);
        }}
      >
        {label}
      </a>
    ));

  return (
    <div className="lp" lang={language} id="landing-top">
      <a className="b-skip" href="#landing-main">
        {t.skip}
      </a>

      <header className="lp-nav">
        <div className="lp-wrap lp-nav-inner">
          <a href="#landing-top" className="lp-nav-brand" aria-label="ҰБТ SQUAD">
            <BrandMark />
          </a>
          <nav aria-label={t.menu} className="lp-nav-links">
            {navLinks()}
          </nav>
          <div className="lp-nav-actions">
            <div className="lp-lang" role="group" aria-label={t.lang}>
              {(["kk", "ru"] as const).map((lang) => (
                <button key={lang} type="button" aria-pressed={lang === language} onClick={() => setLanguage(lang)} lang={lang}>
                  {lang === "kk" ? "KAZ" : "RU"}
                </button>
              ))}
            </div>
            <button className="lp-login" type="button" onClick={() => setAuth("login")}>
              {t.login}
            </button>
            <button className="b-btn b-btn--sm lp-nav-cta" type="button" onClick={start}>
              {t.start}
            </button>
            <button
              ref={menuTrigger}
              type="button"
              className="lp-menu-toggle"
              aria-expanded={menu}
              aria-controls="landing-mobile-nav"
              aria-label={menu ? t.close : t.menu}
              onClick={() => setMenu(!menu)}
            >
              {menu ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
        {menu && (
          <nav
            className="lp-mobile-nav"
            id="landing-mobile-nav"
            aria-label={t.menu}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                setMenu(false);
                menuTrigger.current?.focus();
              }
            }}
          >
            {navLinks(() => setMenu(false))}
            <button
              type="button"
              className="b-btn"
              onClick={() => {
                setMenu(false);
                start();
              }}
            >
              {t.start}
            </button>
          </nav>
        )}
      </header>

      <main id="landing-main" tabIndex={-1}>
        {/* 1 — Hero: the sheet */}
        <section className="lp-hero" aria-labelledby="lp-hero-title">
          <div className="lp-wrap lp-hero-grid">
            <div className="lp-hero-copy">
              <p className="b-kicker lp-hero-kicker">
                <span className="b-bubble" data-state="filled" aria-hidden="true" /> {t.kicker}
              </p>
              <h1 id="lp-hero-title" className="b-display lp-hero-title">
                {t.headline.map((word, i) => (
                  <span key={word} className={i === 2 ? "lp-hero-word lp-hero-word--hl" : "lp-hero-word"}>
                    {i === 2 ? <span className="b-hl b-hl--sweep">{word}</span> : word}
                  </span>
                ))}
              </h1>
              <p className="lp-hero-sub">{t.sub}</p>
              <div className="lp-hero-actions">
                <button type="button" className="b-btn" onClick={start}>
                  {t.start} <ArrowUpRight size={18} aria-hidden="true" />
                </button>
                <button type="button" className="b-btn b-btn--ghost lp-hero-try" onClick={() => go("landing-sheet")}>
                  {t.tryIt} <ArrowDown size={18} aria-hidden="true" />
                </button>
              </div>
              <p className="lp-hero-note">{t.heroNote}</p>
            </div>
            <div className="lp-hero-sheet">
              <AnswerSheetDemo t={t} />
            </div>
          </div>
        </section>

        {/* 2 — Index of what exists */}
        <section className="lp-index" id="landing-index" tabIndex={-1} aria-labelledby="lp-index-title">
          <div className="lp-wrap">
            <div className="lp-section-head">
              <p className="b-kicker">{t.indexKicker}</p>
              <h2 id="lp-index-title" className="b-display lp-h2">
                {t.indexTitle}
              </h2>
            </div>
            <ol className="lp-index-list">
              {t.index.map(([title, body, tag], i) => (
                <li key={title} className="lp-index-row b-rise">
                  <span className="lp-index-num b-num" aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3>{title}</h3>
                  <p>{body}</p>
                  <span className="b-chip" data-tag={tag === "SQUAD" ? "squad" : "free"}>
                    {tag}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* 3 — Percent lab */}
        <section className="lp-lab" aria-labelledby="lp-lab-title">
          <div className="lp-wrap lp-lab-inner">
            <div className="lp-lab-copy">
              <p className="b-kicker">{t.labKicker}</p>
              <h2 id="lp-lab-title" className="b-display lp-h2">
                {t.labTitle}
              </h2>
              <p>{t.labBody}</p>
            </div>
            <PercentLab t={t} />
          </div>
        </section>

        {/* 4 — Story */}
        <section className="lp-story" aria-labelledby="lp-story-title">
          <div className="lp-wrap lp-story-inner">
            <figure className="lp-story-poster b-rise">
              <img src="/story/project-zero/ch07/art/transport-ring.webp" alt="" loading="lazy" decoding="async" width="1536" height="1024" />
              <figcaption>{t.storyCaption}</figcaption>
            </figure>
            <div className="lp-story-copy">
              <p className="b-kicker">{t.storyKicker}</p>
              <h2 id="lp-story-title" className="b-display lp-h2">
                {t.storyTitle}
              </h2>
              <p>{t.storyBody}</p>
              <button type="button" className="b-btn b-btn--ghost" onClick={() => setAuth("login")}>
                {t.storyCta} <ArrowUpRight size={18} aria-hidden="true" />
              </button>
            </div>
          </div>
        </section>

        {/* 5 — SQUAD */}
        <section className="lp-squad" id="landing-squad" tabIndex={-1} aria-labelledby="lp-squad-title">
          <div className="lp-wrap lp-squad-inner">
            <div className="lp-squad-copy">
              <p className="b-kicker">{t.squadKicker}</p>
              <h2 id="lp-squad-title" className="b-display lp-h2">
                {t.squadTitle}
              </h2>
              <p className="lp-squad-lead">{t.squadBody}</p>
              <ol className="lp-squad-steps">
                {t.squadSteps.map(([title, body], i) => (
                  <li key={title}>
                    <span className="b-num">{i + 1}</span>
                    <div>
                      <h3>{title}</h3>
                      <p>{body}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
            <SquadSheetArt label={t.squadArt} />
          </div>
        </section>

        {/* 6 — Authored courses */}
        <section className="lp-authors" id="landing-authors" tabIndex={-1} aria-labelledby="lp-authors-title">
          <div className="lp-wrap">
            <div className="lp-section-head">
              <p className="b-kicker">{t.authorsKicker}</p>
              <h2 id="lp-authors-title" className="b-display lp-h2">
                {t.authorsTitle}
              </h2>
            </div>
            <div className="lp-authors-grid">
              {t.authors.map((course) => (
                <article key={course.title} className="lp-author b-rise">
                  <span className="lp-author-mark" aria-hidden="true">
                    {course.mark}
                  </span>
                  <p className="b-kicker">{course.subject}</p>
                  <h3>{course.title}</h3>
                  <p>{course.body}</p>
                </article>
              ))}
            </div>
            <p className="lp-authors-note">{t.authorsNote}</p>
          </div>
        </section>

        {/* 7 — FAQ */}
        <section className="lp-faq" id="landing-faq" tabIndex={-1} aria-labelledby="lp-faq-title">
          <div className="lp-wrap lp-faq-inner">
            <div className="lp-section-head">
              <p className="b-kicker">{t.faqKicker}</p>
              <h2 id="lp-faq-title" className="b-display lp-h2">
                {t.faqTitle}
              </h2>
            </div>
            <div className="lp-faq-list">
              {t.faq.map(([q, a]) => (
                <details key={q}>
                  <summary>
                    {q}
                    <Plus aria-hidden="true" />
                  </summary>
                  <p>{a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* 8 — Final */}
        <section className="lp-final" aria-labelledby="lp-final-title">
          <div className="lp-wrap">
            <h2 id="lp-final-title" className="b-display lp-final-title">
              <span>{t.finalTitle[0]}</span>
              <span>{t.finalTitle[1]}</span>
            </h2>
            <p>{t.finalSub}</p>
            <button type="button" className="b-btn" onClick={start}>
              {t.start} <ArrowUpRight size={18} aria-hidden="true" />
            </button>
          </div>
        </section>
      </main>

      <footer className="lp-footer">
        <div className="lp-wrap lp-footer-inner">
          <BrandMark />
          <span>{t.footer}</span>
          <a href="#landing-top">{t.top} ↑</a>
        </div>
      </footer>

      {auth && <LandingAuthDialog mode={auth} onClose={() => setAuth(null)} t={t} />}
    </div>
  );
}
