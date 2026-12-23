import React, { useEffect, useRef, useState } from "react";
import { LandingFooter } from './LandingFooter';
import { ArrowDown, ArrowUpRight, BookOpen, Brain, Menu, NotebookPen, Plus, Rocket, Video, X, XCircle } from "lucide-react";
import { landingCopy, type LandingCopy, type LandingLanguage } from "./landingCopy";
import { landingStory, SQUAD_AVATARS } from "./landingStory";
import { AuthModal } from "../AuthModal";
import { ExamPreview } from '../courses/ExamPreview';
import type { Exam } from '../courses/examRoutes';
import { PercentLab } from "./AnswerSheetDemo";
import { ScrollChapters } from "./ScrollChapters";
import { BrandMark } from "../shell/BrandMark";
import { Annot, Doodle, Marquee } from "../../design/Doodle";
import { useUiLocale } from "../../features/i18n/locale";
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

const INDEX_TONES = ["yellow", "pink", "green", "blue", "orange", "paper"] as const;
const INDEX_ICONS = [BookOpen, NotebookPen, XCircle, Rocket, Video, Brain];

export function PublicLanding({onExamChange}: {onExamChange?: (exam: Exam | null) => void}) {
  const [language, setLanguage] = useState<LandingLanguage>(() => {
      try {
        return localStorage.getItem(LANG_KEY) === "ru" ? "ru" : "kk";
      } catch {
        return "kk";
      }
    }),
    [menu, setMenu] = useState(false),
    [auth, setAuth] = useState<"login" | "register" | null>(null);
  const t = landingCopy[language];
  const s = landingStory[language];
  const menuTrigger = useRef<HTMLButtonElement>(null);
  const [locale, setLocale] = useUiLocale();
  const english = locale === "en";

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
    // Kazakh title matches the static SEO title in index.html.
    document.title = english
      ? "UBT SQUAD — UNT, IELTS and SAT prep"
      : language === "kk"
        ? "UBT SQUAD — ҰБТ, IELTS және SAT емтихандарына дайындық"
        : `UBT SQUAD — подготовка к ЕНТ, IELTS и SAT`;
    return () => {
      document.title = previous;
    };
  }, [language, english, t.headline]);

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
    <div className="lp" lang={english ? "en" : language} id="landing-top">
      <a className="b-skip" href="#landing-main">
        {t.skip}
      </a>

      {/* ---------- Nav ---------- */}
      <header className="lp-nav">
        <div className="lp-wrap lp-nav-inner">
          <a href="#landing-top" className="lp-nav-brand">
            <BrandMark />
          </a>
          <nav aria-label={t.menu} className="lp-nav-links">
            {navLinks()}
          </nav>
          <div className="lp-nav-actions">
            <div className="lp-lang" role="group" aria-label={t.lang}>
              {(["kk", "ru", "en"] as const).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  aria-pressed={lang === locale}
                  onClick={() => {
                    setLanguage(lang === "ru" ? "ru" : "kk");
                    setLocale(lang);
                  }}
                  lang={lang}
                >
                  {lang === "kk" ? "KAZ" : lang === "ru" ? "RU" : "EN"}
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
        {/* ---------- 1. Hero ---------- */}
        <section className="lp-hero" aria-labelledby="lp-hero-title">
          <div className="lp-wrap lp-hero-grid">
            <div className="lp-hero-copy">
              <p className="lp-hero-kicker">
                <span className="b-bubble" data-state="filled" aria-hidden="true" /> {t.kicker}
              </p>
              <h1 id="lp-hero-title" className="b-display lp-hero-title">
                <span className="lp-hero-line">
                  <Annot mark="circle" color="var(--b-yellow)" delay={500}>
                    {t.headline[0]}
                  </Annot>
                </span>
                <span className="lp-hero-line">
                  <span className="b-hl b-hl--pink b-hl--sweep">{t.headline[1]}</span>
                </span>
                <span className="lp-hero-line">
                  <span className="b-hl b-hl--green b-hl--sweep lp-hl-late">{t.headline[2]}</span>
                </span>
              </h1>
              <p className="lp-hero-sub">{t.sub}</p>
              <div className="lp-hero-actions">
                <span className="lp-rays" aria-hidden="true">
                  <Doodle shape="rays" size={22} color="var(--b-yellow)" />
                </span>
                <button type="button" className="b-btn" onClick={start}>
                  {t.start} <ArrowUpRight size={18} aria-hidden="true" />
                </button>
                <button type="button" className="b-btn b-btn--ghost lp-hero-try" onClick={() => go("landing-sheet")}>
                  {t.tryIt} <ArrowDown size={18} aria-hidden="true" />
                </button>
                <span className="b-note lp-note lp-note--free" aria-hidden="true">
                  {s.notes.free}
                </span>
              </div>
              <p className="lp-hero-note">{t.heroNote}</p>
            </div>

            <div className="lp-hero-sheet" id="landing-sheet" tabIndex={-1} style={{scrollMarginTop: 88}}>
              <span className="b-note lp-note lp-note--demo" aria-hidden="true">
                <Doodle shape="arrow-down" size={26} color="var(--b-pink)" delay={1100} />
                {s.notes.demo}
              </span>
              <ExamPreview locale={english ? "en" : language} onContinue={exam => {onExamChange?.(exam); start();}} />
              <Doodle shape="star" size={58} fill color="var(--b-yellow)" className="lp-hero-star" />
              <Doodle shape="burst" size={46} fill color="var(--b-pink)" className="lp-hero-burst" />
            </div>
          </div>
        </section>

        <Marquee items={s.marquee} />

        {/* ---------- 2. Cinematic chapters ---------- */}
        <ScrollChapters chapters={s.chapters} kicker={s.chaptersKicker} title={s.chaptersTitle} scrollLabel={s.scroll} onCta={start} />

        {/* ---------- 3. Steps ---------- */}
        <section className="lp-steps" aria-labelledby="lp-steps-title">
          <div className="lp-wrap">
            <div className="lp-section-head lp-section-head--center">
              <p className="b-kicker">{s.stepsKicker}</p>
              <h2 id="lp-steps-title" className="b-display lp-h2">
                {s.stepsTitle.split(". ")[0]}.{" "}
                <Annot mark="underline" color="var(--b-pink)">
                  {s.stepsTitle.split(". ")[1]}
                </Annot>
              </h2>
            </div>
            <ol className="lp-steps-list">
              {s.steps.map((step, i) => (
                <li key={step.tag} className="lp-step b-rise">
                  <p className="b-hand lp-step-tag">{step.tag}</p>
                  <h3>{step.title}</h3>
                  <p className="lp-step-body">{step.body}</p>
                  <div className={`lp-step-ui b-sticker ${["", "b-sticker--pink", "b-sticker--green"][i]}`} aria-hidden="true">
                    {i === 0 && (
                      <ul className="lp-ui-subjects">
                        {s.stepUi.subjects.map((subject, k) => (
                          <li key={subject}>
                            <span className="b-bubble" data-state={k === 0 ? "filled" : "empty"} />
                            {subject}
                          </li>
                        ))}
                      </ul>
                    )}
                    {i === 1 && (
                      <div className="lp-ui-question">
                        <p>{s.stepUi.question}</p>
                        <div>
                          {["A", "B", "C", "D", "E"].map((letter, k) => (
                            <span key={letter} className="b-bubble" data-state={k === 2 ? "filled" : "empty"}>
                              <span>{letter}</span>
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                    {i === 2 && (
                      <div className="lp-ui-mistake">
                        <span className="b-bubble" data-state="wrong" />
                        <div>
                          <strong>{s.stepUi.mistakeTitle}</strong>
                          <small>{s.stepUi.mistakeBody}</small>
                        </div>
                      </div>
                    )}
                    <span className="lp-ui-sample">{s.stepUi.sample}</span>
                  </div>
                  {i < s.steps.length - 1 && (
                    <Doodle shape="arrow-right" size={92} color="var(--b-text-2)" className="lp-step-arrow" delay={300} />
                  )}
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ---------- 4. Index as sticker cards ---------- */}
        <section className="lp-index" id="landing-index" tabIndex={-1} aria-labelledby="lp-index-title">
          <div className="lp-wrap">
            <div className="lp-section-head">
              <p className="b-kicker">{t.indexKicker}</p>
              <h2 id="lp-index-title" className="b-display lp-h2">
                {t.indexTitle.split(". ")[0]}.{" "}
                <span className="b-hl b-hl--yellow">{t.indexTitle.split(". ")[1]}</span>
              </h2>
            </div>
            <ol className="lp-index-grid">
              {t.index.map(([title, body, tag], i) => {
                const Icon = INDEX_ICONS[i] || BookOpen;
                const tone = INDEX_TONES[i % INDEX_TONES.length];
                return (
                  <li key={title} className={`lp-card b-sticker b-corner b-pop ${tone === "paper" ? "" : `b-sticker--fill-${tone}`}`}>
                    <span className="lp-card-num b-num" aria-hidden="true">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <Icon className="lp-card-icon" aria-hidden="true" />
                    <h3>{title}</h3>
                    <p>{body}</p>
                    <span className="lp-card-tag">{tag}</span>
                  </li>
                );
              })}
            </ol>
          </div>
        </section>

        {/* ---------- 5. Percent lab (pink band) ---------- */}
        <section className="lp-lab" aria-labelledby="lp-lab-title">
          <svg className="lp-wave lp-wave--top" viewBox="0 0 1200 40" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 40 V20 Q 50 0 100 20 T 200 20 T 300 20 T 400 20 T 500 20 T 600 20 T 700 20 T 800 20 T 900 20 T 1000 20 T 1100 20 T 1200 20 V40 Z" />
          </svg>
          <div className="lp-wrap lp-lab-inner">
            <div className="lp-lab-copy">
              <p className="b-kicker">{t.labKicker}</p>
              <h2 id="lp-lab-title" className="b-display lp-h2">
                {t.labTitle}
              </h2>
              <p>{t.labBody}</p>
              <span className="b-note lp-note lp-note--lab" aria-hidden="true">
                {s.notes.start}
                <Doodle shape="arrow-right" size={80} color="var(--b-on-paper)" />
              </span>
            </div>
            <PercentLab t={t} />
          </div>
          <svg className="lp-wave lp-wave--bottom" viewBox="0 0 1200 40" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 0 V20 Q 50 40 100 20 T 200 20 T 300 20 T 400 20 T 500 20 T 600 20 T 700 20 T 800 20 T 900 20 T 1000 20 T 1100 20 T 1200 20 V0 Z" />
          </svg>
        </section>

        {/* ---------- 6. SQUAD: giant word with avatar stickers ---------- */}
        <section className="lp-squad" id="landing-squad" tabIndex={-1} aria-labelledby="lp-squad-title">
          <div className="lp-wrap">
            <div className="lp-squad-word" aria-hidden="true">
              <span className="b-display">{s.squadWord}</span>
              {SQUAD_AVATARS.map((avatar, i) => (
                <span key={avatar} className="lp-squad-avatar" style={{ ["--i" as string]: i }}>
                  {avatar}
                </span>
              ))}
              <span className="b-note lp-note lp-note--avatars">{s.squadAvatarsNote}</span>
            </div>
            <div className="lp-squad-grid">
              <div className="lp-squad-copy">
                <p className="b-kicker">{t.squadKicker}</p>
                <h2 id="lp-squad-title" className="b-display lp-h2">
                  {t.squadTitle}
                </h2>
                <p className="lp-squad-lead">{t.squadBody}</p>
                <span className="b-note lp-note lp-note--together" aria-hidden="true">
                  {s.notes.together} <Doodle shape="spark" size={30} color="var(--b-yellow)" />
                </span>
              </div>
              <ol className="lp-squad-steps">
                {t.squadSteps.map(([title, body], i) => (
                  <li key={title} className={`b-sticker b-rise ${["b-sticker--pink", "b-sticker--blue", "b-sticker--green"][i]}`}>
                    <span className="lp-squad-num b-display">{i + 1}</span>
                    <div>
                      <h3>{title}</h3>
                      <p>{body}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        <Marquee items={s.marquee2} tone="ink" separator="●" />

        {/* ---------- 7. Authored courses ---------- */}
        <section className="lp-authors" id="landing-authors" tabIndex={-1} aria-labelledby="lp-authors-title">
          <div className="lp-wrap">
            <div className="lp-section-head">
              <p className="b-kicker">{t.authorsKicker}</p>
              <h2 id="lp-authors-title" className="b-display lp-h2">
                {t.authorsTitle}
              </h2>
            </div>
            <div className="lp-authors-grid">
              {t.authors.map((course, i) => (
                <article key={course.title} className={`lp-author b-sticker b-corner b-pop ${i === 0 ? "b-sticker--fill-yellow lp-author--a" : "b-sticker--fill-blue lp-author--b"}`}>
                  <span className="lp-author-mark b-display" aria-hidden="true">
                    {course.mark}
                  </span>
                  <p className="lp-author-subject">{course.subject}</p>
                  <h3 className="b-display">{course.title}</h3>
                  <p>{course.body}</p>
                </article>
              ))}
            </div>
            <p className="lp-authors-note">{t.authorsNote}</p>
          </div>
        </section>

        {/* ---------- 8. FAQ ---------- */}
        <section className="lp-faq" id="landing-faq" tabIndex={-1} aria-labelledby="lp-faq-title">
          <div className="lp-wrap lp-faq-inner">
            <div className="lp-section-head">
              <p className="b-kicker">{t.faqKicker}</p>
              <h2 id="lp-faq-title" className="b-display lp-h2">
                <Annot mark="box" color="var(--b-blue)">
                  {t.faqTitle}
                </Annot>
              </h2>
              <span className="b-note lp-note lp-note--faq" aria-hidden="true">
                {s.notes.noScore}
              </span>
            </div>
            <div className="lp-faq-list">
              {t.faq.map(([q, a]) => (
                <details key={q} className="b-sticker">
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

        {/* ---------- 9. Final ---------- */}
        <section className="lp-final" aria-labelledby="lp-final-title">
          <div className="b-checker" aria-hidden="true" />
          <div className="lp-wrap lp-final-inner">
            <Doodle shape="crown" size={64} color="var(--b-yellow)" className="lp-final-crown" />
            <h2 id="lp-final-title" className="b-display lp-final-title">
              <span>{t.finalTitle[0]}</span>
              <span>
                <span className="b-hl b-hl--yellow">{t.finalTitle[1]}</span>
              </span>
            </h2>
            <p>{t.finalSub}</p>
            <button type="button" className="b-btn" onClick={start}>
              {t.start} <ArrowUpRight size={18} aria-hidden="true" />
            </button>
          </div>
        </section>
      </main>

      <LandingFooter language={language} onStart={start} />

      {auth && <LandingAuthDialog mode={auth} onClose={() => {onExamChange?.(null); setAuth(null);}} t={t} />}
    </div>
  );
}
