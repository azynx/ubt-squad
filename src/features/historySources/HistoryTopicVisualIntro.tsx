import { useEffect, useRef, useState } from "react";
import { historyManifest, historyAsset } from "./registry";
import { HistoryMedia } from "./HistorySources";
import type {
  HistoryLanguage,
  HistoryVisualConfig,
  HistoryManifest,
} from "./types";

const T = (language: HistoryLanguage, kk: string, ru: string) =>
  language === "ru" ? ru : kk;
function useReveals(key: string) {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    if (
      !root.current ||
      !("IntersectionObserver" in window) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const nodes = root.current.querySelectorAll<HTMLElement>(
      "[data-history-reveal]",
    );
    root.current.classList.add("hv-enhanced");
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("is-seen");
            observer.unobserve(e.target);
          }
        }),
      { threshold: 0.12 },
    );
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [key]);
  return root;
}
function Hero({
  manifest,
  language,
}: {
  manifest: HistoryManifest;
  language: HistoryLanguage;
}) {
  const p = manifest.presentation!;
  return (
    <header className="hv-hero" data-history-reveal>
      <HistoryMedia assetId={manifest.hero!.id} language={language} priority />
      <div className="hv-hero-copy">
        <span className="hv-eyebrow">
          {T(
            language,
            "ҚАЗАҚСТАН ТАРИХЫ / XV ҒАСЫР",
            "ИСТОРИЯ КАЗАХСТАНА / XV ВЕК",
          )}
        </span>
        <h2>{p.title[language]}</h2>
        <p className="hv-hero-year">{p.period}</p>
        <p>{p.subtitle[language]}</p>
      </div>
    </header>
  );
}
export function HistorySubjectVisual({
  language,
}: {
  language: HistoryLanguage;
}) {
  return (
    <HistoryMedia
      assetId={import.meta.env?.DEV ? "foundation-hero" : "chu-river"}
      language={language}
      priority
      className="hv-subject-background"
    />
  );
}
function People({
  manifest,
  language,
}: {
  manifest: HistoryManifest;
  language: HistoryLanguage;
}) {
  return (
    <section className="hv-people" data-history-reveal>
      <div className="hv-section-label">
        <span>01</span>
        <h3>
          {T(
            language,
            "Екі тұлға. Ортақ бастау.",
            "Две личности. Общее начало.",
          )}
        </h3>
      </div>
      <div className="hv-people-grid">
        {manifest.figures.map((a) => (
          <article className="hv-person" key={a.id}>
            <HistoryMedia assetId={a.id} language={language} />
            <h4>{a.title[language]}</h4>
            <p>{a.role?.[language]}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
function EventFlow({
  manifest,
  language,
}: {
  manifest: HistoryManifest;
  language: HistoryLanguage;
}) {
  return (
    <section className="hv-flow" data-history-reveal>
      <div className="hv-section-label">
        <span>02</span>
        <h3>
          {T(language, "Неліктен жаңа мемлекет?", "Почему новое государство?")}
        </h3>
      </div>
      <ol>
        {manifest.presentation!.eventFlow.map((step, i) => (
          <li key={i}>
            <span>{String(i + 1).padStart(2, "0")}</span>
            <strong>{step[language]}</strong>
            {i < manifest.presentation!.eventFlow.length - 1 && (
              <b aria-hidden="true">→</b>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}
function HistoryMap({
  manifest,
  language,
}: {
  manifest: HistoryManifest;
  language: HistoryLanguage;
}) {
  const p = manifest.presentation!,
    [hotspot, setHotspot] = useState(p.hotspots[0]);
  return (
    <section className="hv-map-section" data-history-reveal>
      <div className="hv-section-label">
        <span>03</span>
        <h3>
          {T(
            language,
            "Картаға жақынырақ қара",
            "Посмотри на карту внимательнее",
          )}
        </h3>
      </div>
      <div className="hv-map">
        <HistoryMedia assetId={p.mapAssetId} language={language} />
        <svg className="hv-map-route" viewBox="0 0 1400 840" aria-hidden="true">
          <path
            d="M198 135Q284 165 337 222T461 296Q516 340 526 403T663 471Q740 503 833 507"
            pathLength="1"
          />
        </svg>
        <span className="hv-map-origin">
          {T(language, "Шығыс Дешті Қыпшақ", "Восточный Дешт-и-Кыпчак")}
        </span>
        {p.hotspots.map((h, i) => (
          <button
            key={h.id}
            type="button"
            className={`hv-hotspot ${hotspot.id === h.id ? "is-active" : ""}`}
            style={{ left: `${h.x}%`, top: `${h.y}%` }}
            aria-label={h.label[language]}
            aria-pressed={hotspot.id === h.id}
            onClick={() => setHotspot(h)}
          >
            <span>{i + 1}</span>
            <small>{h.label[language]}</small>
          </button>
        ))}
      </div>
      <div className="hv-hotspot-detail" role="status">
        <strong>{hotspot.label[language]}</strong>
        <p>{hotspot.detail[language]}</p>
      </div>
      <p className="hv-geography-note">
        {T(
          language,
          "Сызба карта. Масштаб, нақты маршрут және мемлекет шекаралары көрсетілмеген.",
          "Схематическая карта. Масштаб, точный маршрут и границы государств не показаны.",
        )}
      </p>
    </section>
  );
}
function Timeline({
  manifest,
  language,
}: {
  manifest: HistoryManifest;
  language: HistoryLanguage;
}) {
  return (
    <section className="hv-timeline-section" data-history-reveal>
      <div className="hv-section-label">
        <span>04</span>
        <h3>{T(language, "Уақытпен байланыстыр", "Свяжи со временем")}</h3>
      </div>
      <ol className="hv-timeline">
        {manifest.presentation!.timeline.map((step, i) => (
          <li key={i} data-history-reveal>
            <time>{step.date[language]}</time>
            <div>
              <h4>{step.title[language]}</h4>
              <p>{step.detail[language]}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
function ContextGallery({
  manifest,
  language,
}: {
  manifest: HistoryManifest;
  language: HistoryLanguage;
}) {
  const ids = [
      ...manifest.artifacts.map((a) => a.id),
      manifest.presentation!.overviewAssetId,
    ],
    dialog = useRef<HTMLDialogElement>(null),
    [opened, setOpened] = useState(ids[0]),
    lastTrigger = useRef<HTMLButtonElement | null>(null);
  const asset = historyAsset(opened)!;
  return (
    <section className="hv-context-section" data-history-reveal>
      <div className="hv-section-label">
        <span>05</span>
        <h3>
          {T(
            language,
            "Мекеннің бүгінгі келбеті",
            "Современный облик местности",
          )}
        </h3>
      </div>
      <p className="hv-section-intro">
        {T(
          language,
          "Өзендер — өңірдің тірегі. Бұл қазіргі фотоларды оқиға дәуірінің бейнесімен шатастырма.",
          "Реки помогают представить регион. Эти современные фотографии не являются изображениями событий той эпохи.",
        )}
      </p>
      <div className="hv-context-strip">
        {ids.map((id) => {
          const a = historyAsset(id)!;
          return (
            <article key={id}>
              <HistoryMedia assetId={id} language={language} />
              <button
                type="button"
                className="hv-enlarge"
                onClick={(e) => {
                  lastTrigger.current = e.currentTarget;
                  setOpened(id);
                  dialog.current?.showModal();
                }}
                aria-label={`${T(language, "Үлкейту", "Увеличить")}: ${a.title[language]}`}
              >
                ↗
              </button>
              <h4>{a.title[language]}</h4>
            </article>
          );
        })}
      </div>
      <dialog
        className="hv-lightbox"
        ref={dialog}
        onClose={() => lastTrigger.current?.focus()}
        aria-label={T(language, "Суретті зерттеу", "Изучить изображение")}
      >
        <button
          autoFocus
          type="button"
          className="hv-lightbox-close"
          onClick={() => dialog.current?.close()}
          aria-label={T(language, "Жабу", "Закрыть")}
        >
          ×
        </button>
        <HistoryMedia assetId={opened} language={language} />
        <h3>{asset.title[language]}</h3>
        <p>{asset.dateOrPeriod[language]}</p>
        <p>{asset.authenticityNote[language]}</p>
      </dialog>
    </section>
  );
}
function Memory({
  manifest,
  language,
}: {
  manifest: HistoryManifest;
  language: HistoryLanguage;
}) {
  const p = manifest.presentation!;
  return (
    <section className="hv-memory" data-history-reveal>
      <span className="hv-eyebrow">
        {T(language, "ЕСТЕ САҚТА", "СОХРАНИ В ПАМЯТИ")}
      </span>
      <strong>{p.period}</strong>
      <p>
        {p.subtitle[language]} <span>·</span>{" "}
        {T(language, "Батыс Жетісу", "Западное Жетысу")}
      </p>
    </section>
  );
}
export function HistoryTopicVisualIntro({
  topicId,
  language,
}: {
  topicId: string;
  language: HistoryLanguage;
}) {
  const manifest = historyManifest(topicId),
    root = useReveals(topicId);
  if (!manifest?.presentation || !manifest.hero) return null;
  const p = manifest.presentation;
  return (
    <section
      ref={root}
      className="hv-experience"
      data-history-topic={manifest.topicId}
      aria-label={p.title[language]}
    >
      <Hero manifest={manifest} language={language} />
      <div className="hv-editorial">
        <section className="hv-date-moment" data-history-reveal>
          <span className="hv-eyebrow">
            {T(
              language,
              "ЖАҢА МЕМЛЕКЕТТІҢ БАСТАУЫ",
              "НАЧАЛО НОВОГО ГОСУДАРСТВА",
            )}
          </span>
          <time>{p.period}</time>
          <p>{p.intro[language]}</p>
        </section>
        <People manifest={manifest} language={language} />
        <EventFlow manifest={manifest} language={language} />
        <HistoryMap manifest={manifest} language={language} />
        <Timeline manifest={manifest} language={language} />
        <ContextGallery manifest={manifest} language={language} />
        <Memory manifest={manifest} language={language} />
      </div>
    </section>
  );
}
export function HistoryLearningBlock({
  config,
  language,
}: {
  config: HistoryVisualConfig;
  language: HistoryLanguage;
}) {
  const manifest = historyManifest(config.topicId),
    root = useReveals(config.kind + language);
  if (!manifest?.presentation) return null;
  const props = { manifest, language };
  const block =
    config.kind === "history_hero" ? (
      <Hero {...props} />
    ) : config.kind === "history_figure" ? (
      <People {...props} />
    ) : config.kind === "history_map" ? (
      <HistoryMap {...props} />
    ) : config.kind === "history_timeline" ? (
      <>
        <EventFlow {...props} />
        <Timeline {...props} />
      </>
    ) : config.kind === "history_artifact" ? (
      <ContextGallery {...props} />
    ) : config.kind === "history_event_flow" ? (
      <Memory {...props} />
    ) : null;
  return (
    <section
      ref={root}
      className="hv-experience hv-learning-block"
      data-history-block={config.kind}
    >
      {block}
    </section>
  );
}
