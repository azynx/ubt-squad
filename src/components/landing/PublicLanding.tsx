import React, { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  BookOpen,
  Layers,
  Sparkles,
  Menu,
  X,
} from "lucide-react";
import { landingCopy, type LandingLanguage } from "./landingCopy";
import {
  Button,
  NavLink,
  MarkerStroke,
  SectionHeading,
  ProductCard,
  Reveal,
  SquadLogo,
} from "./LandingPrimitives";
import {
  PlanPreview,
  DiagnosticPreview,
  ProgressPreview,
  FlowPreview,
} from "./ProductPreviews";
import { AuthModal } from "../AuthModal";
import { ExperiencePreview, StorySpotlight } from "./ExperiencePreview";
import { CourseShowcase } from "./CourseShowcase";
import "./landing.css";
import "./landing-experience.css";
const LANG_KEY = "ubt_landing_language";
export function LandingAuthDialog({
  mode,
  onClose,
  t,
}: {
  mode: "login" | "register";
  onClose: () => void;
  t: typeof landingCopy.kk | typeof landingCopy.ru;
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
      <button
        className="lp-auth-close"
        type="button"
        onClick={onClose}
        aria-label={t.authClose}
      >
        <X size={22} />
      </button>
    </dialog>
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
    root = useRef<HTMLDivElement>(null),
    menuTrigger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const previous = document.documentElement.lang;
    document.documentElement.lang = language;
    try {
      localStorage.setItem(LANG_KEY, language);
    } catch {}
    return () => {
      document.documentElement.lang = previous;
    };
  }, [language]);
  useEffect(() => {
    const previous = document.title;
    document.title = "UBT SQUAD — " + t.headline;
    return () => {
      document.title = previous;
    };
  }, [t.headline]);
  const go = (id: string) => {
    setMenu(false);
    const node = document.getElementById(id);
    node?.scrollIntoView({
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
      block: "start",
    });
    node?.focus({ preventScroll: true });
  };
  const navTargets = [
    "how-it-works",
    "landing-progress",
    "landing-squad",
    "landing-explore",
  ];
  const start = () => setAuth("register");
  return (
    <div className="lp-root" lang={language} ref={root} id="landing-top">
      <a className="lp-skip" href="#landing-main">
        {t.skip}
      </a>
      <header className="lp-nav">
        <div className="lp-container lp-nav-inner">
          <a href="#landing-top" className="lp-brand" aria-label="UBT SQUAD">
            <SquadLogo />
          </a>
          <nav aria-label={t.menu} className="lp-desktop-nav">
            {t.nav.map((label, i) => (
              <NavLink key={navTargets[i]} href={"#" + navTargets[i]}>
                {label}
              </NavLink>
            ))}
          </nav>
          <div className="lp-nav-actions">
            <div className="lp-language" role="group" aria-label={t.lang}>
              {(["kk", "ru"] as const).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  aria-pressed={lang === language}
                  onClick={() => setLanguage(lang)}
                  lang={lang}
                >
                  {lang === "kk" ? "KAZ" : "RU"}
                </button>
              ))}
            </div>
            <button
              className="lp-login"
              type="button"
              onClick={() => setAuth("login")}
            >
              {t.login}
              <ArrowUpRight size={15} />
            </button>
            <Button className="lp-nav-cta" onClick={start}>
              {t.start}
            </Button>
            <button
              ref={menuTrigger}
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
            {t.nav.map((label, i) => (
              <NavLink
                key={navTargets[i]}
                href={"#" + navTargets[i]}
                onClick={() => setMenu(false)}
              >
                {label}
              </NavLink>
            ))}
            <Button
              onClick={() => {
                setMenu(false);
                start();
              }}
            >
              {t.start}
            </Button>
          </nav>
        )}
      </header>
      <main id="landing-main" tabIndex={-1}>
        <section className="lp-hero">
          <div className="lp-container lp-hero-grid">
            <div className="lp-hero-copy">
              <span className="lp-eyebrow">
                <span className="lp-tiny-dot" />
                {t.eyebrow}
              </span>
              <h1>
                {t.headline}
                <br />
                <span className="lp-hero-accent">
                  {t.accent}
                  <MarkerStroke />
                </span>
              </h1>
              <p className="lp-hero-sub">{t.sub}</p>
              <div className="lp-hero-actions">
                <Button onClick={start}>
                  {t.start}
                  <ArrowUpRight size={19} />
                </Button>
                <Button variant="secondary" onClick={() => go("landing-demo")}>
                  {t.view}
                  <ArrowRight size={18} />
                </Button>
              </div>
              <p className="lp-hero-note">
                <Check size={14} />
                {t.heroNote}
              </p>
            </div>
            <div className="lp-product-scene">
              <CourseShowcase t={t} onExplore={() => go("landing-demo")} />
            </div>
          </div>
          <div className="lp-container lp-hero-benefits">
            {t.experience.benefits.map((benefit, i) => (
              <span key={benefit}>
                <span className="lp-benefit-index">0{i + 1}</span>
                {benefit}
              </span>
            ))}
          </div>
        </section>
        <section className="lp-demo-section">
          <div className="lp-container lp-demo-section-grid">
            <div className="lp-demo-section-copy">
              <span className="lp-eyebrow">{t.experience.powerLabel}</span>
              <h2>{t.experience.powerTitle}</h2>
              <p>{t.journeySub}</p>
              <span className="lp-demo-note">
                <MarkerStroke kind="arrow" color="coral" />
                {t.experience.freeTry}
              </span>
            </div>
            <ExperiencePreview t={t} />
          </div>
        </section>
        <StorySpotlight t={t} onStart={() => setAuth("login")} />
        <section className="lp-journey" id="how-it-works" tabIndex={-1}>
          <div className="lp-container">
            <Reveal>
              <SectionHeading
                eyebrow={t.journeyEyebrow}
                title={t.journeyTitle}
                description={t.journeySub}
              />
            </Reveal>
            {t.steps.map((step, i) => (
              <section
                className={"lp-step lp-step-" + i}
                key={i}
                id={
                  i === 2
                    ? "landing-progress"
                    : i === 3
                      ? "landing-squad"
                      : undefined
                }
                tabIndex={-1}
                aria-labelledby={"lp-step-heading-" + i}
              >
                <Reveal className="lp-step-copy">
                  <span className="lp-step-number">
                    0{i + 1}
                    <span />
                  </span>
                  <span className="lp-eyebrow">{step.tag}</span>
                  <h2 id={"lp-step-heading-" + i}>{step.title}</h2>
                  <p>{step.body}</p>
                  <div className="lp-step-detail">
                    <span className="lp-detail-line" />
                    {step.detail}
                  </div>
                </Reveal>
                <Reveal className="lp-step-preview">
                  {i === 0 ? (
                    <DiagnosticPreview t={t} />
                  ) : i === 1 ? (
                    <PlanPreview t={t} />
                  ) : i === 2 ? (
                    <ProgressPreview t={t} />
                  ) : (
                    <FlowPreview t={t} />
                  )}
                </Reveal>
              </section>
            ))}
          </div>
        </section>
        <section className="lp-explore" id="landing-explore" tabIndex={-1}>
          <div className="lp-container">
            <Reveal>
              <SectionHeading
                eyebrow={t.exploreEyebrow}
                title={t.exploreTitle}
              />
            </Reveal>
            <div className="lp-feature-grid">
              {t.features.map((feature, i) => (
                <Reveal key={feature.title}>
                  <ProductCard className="lp-feature">
                    <span className="lp-feature-icon">
                      {i === 0 ? (
                        <BookOpen size={24} />
                      ) : i === 1 ? (
                        <Layers size={24} />
                      ) : (
                        <Sparkles size={24} />
                      )}
                    </span>
                    <h3>{feature.title}</h3>
                    <p>{feature.body}</p>
                    <button
                      className="lp-feature-link"
                      onClick={() => setAuth("login")}
                    >
                      {feature.action}
                      <ArrowUpRight size={17} />
                    </button>
                  </ProductCard>
                </Reveal>
              ))}
            </div>
            <p className="lp-access-note">{t.accessNote}</p>
          </div>
        </section>
        <section className="lp-final">
          <div className="lp-container">
            <span className="lp-eyebrow">{t.finalEyebrow}</span>
            <h2>{t.finalTitle}</h2>
            <p>{t.finalSub}</p>
            <Button onClick={start}>
              {t.start}
              <ArrowUpRight size={19} />
            </Button>
          </div>
        </section>
      </main>
      <footer className="lp-footer">
        <div className="lp-container">
          <a className="lp-brand" href="#landing-top" aria-label="UBT SQUAD">
            <SquadLogo />
          </a>
          <span>{t.footer}</span>
          <NavLink href="#landing-top">{t.top} ↑</NavLink>
        </div>
      </footer>
      {auth && (
        <LandingAuthDialog mode={auth} onClose={() => setAuth(null)} t={t} />
      )}
    </div>
  );
}
