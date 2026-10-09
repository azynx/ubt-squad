import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import type { HistoryAsset, HistoryLanguage } from "./types";
import { assetCitations, historyAsset, historyManifest } from "./registry";
import { canRenderHistoryAsset, manifestAssets, safeSourceUrl } from "./policy";
const text = (language: HistoryLanguage, kk: string, ru: string) =>
  language === "ru" ? ru : kk;
export function assetTypeLabel(asset: HistoryAsset, language: HistoryLanguage) {
  if (asset.assetType === "museum_artifact")
    return text(
      language,
      "Музей артефакті · қазіргі фото",
      "Музейный артефакт · современное фото",
    );
  if (asset.mapCategory)
    return {
      original_historical: text(
        language,
        "Дәуірдің түпнұсқа картасы",
        "Подлинная карта эпохи",
      ),
      modern_scholarly: text(
        language,
        "Заманауи ғылыми карта",
        "Современная научная карта",
      ),
      squad_educational: text(
        language,
        "SQUAD оқу сызбасы",
        "Учебная схема SQUAD",
      ),
    }[asset.mapCategory];
  return {
    period_photo: text(
      language,
      "Дәуірдің тарихи фотосы",
      "Историческая фотография эпохи",
    ),
    modern_photo: text(language, "Қазіргі фото", "Современная фотография"),
    historical_artwork: text(
      language,
      "Кейінгі тарихи көркем туынды",
      "Позднее историческое произведение",
    ),
    reconstruction: text(
      language,
      "Тарихи реконструкция",
      "Историческая реконструкция",
    ),
    ai_reconstruction: text(language, "AI-реконструкция", "AI-реконструкция"),
    educational_diagram: text(language, "Оқу сызбасы", "Учебная схема"),
    decorative_illustration: text(
      language,
      "Сәндік иллюстрация",
      "Декоративная иллюстрация",
    ),
    archival_scan: text(language, "Мұрағат құжаты", "Архивный документ"),
    unclassified: text(language, "Түрі анықталмаған", "Тип не установлен"),
  }[asset.depictionKind];
}
function SourceLink({
  url,
  children,
}: {
  url: string | null;
  children: ReactNode;
}) {
  const safe = safeSourceUrl(url);
  return safe ? (
    <a href={safe} target="_blank" rel="noopener noreferrer">
      {children} ↗
    </a>
  ) : (
    <span>{children}</span>
  );
}
export function HistorySourceInfo({
  assetId,
  language = "kk",
}: {
  assetId: string;
  language?: HistoryLanguage;
}) {
  const asset = historyAsset(assetId),
    dialog = useRef<HTMLDialogElement>(null),
    trigger = useRef<HTMLButtonElement>(null),
    titleId = useId();
  useEffect(() => {
    dialog.current?.close();
  }, [assetId]);
  if (!asset)
    return (
      <small className="hs-missing">
        {text(language, "Дереккөз анықталмаған", "Источник не установлен")}
      </small>
    );
  const rows = [
    [text(language, "Түрі", "Тип"), assetTypeLabel(asset, language)],
    [
      text(language, "Автор", "Автор"),
      asset.creator === "Unknown"
        ? text(language, "Анықталмаған", "Не установлен")
        : asset.creator,
    ],
    [
      text(language, "Күні / кезеңі", "Дата / период"),
      asset.dateOrPeriod[language],
    ],
    [
      text(language, "Лицензия", "Лицензия"),
      <SourceLink url={asset.licenseUrl}>{asset.license}</SourceLink>,
    ],
    [text(language, "Атрибуция", "Атрибуция"), asset.attribution],
  ];
  return (
    <div className="hs-source" onClick={(e) => e.stopPropagation()}>
      <button
        ref={trigger}
        type="button"
        className="hs-info"
        aria-label={`${text(language, "Дереккөз", "Источник")}: ${asset.title[language]}`}
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
      >
        <span aria-hidden="true">ⓘ</span>{" "}
        {text(language, "Дереккөз", "Источник")}
      </button>
      <dialog
        ref={dialog}
        className="hs-dialog"
        aria-labelledby={titleId}
        onClose={() => trigger.current?.focus()}
      >
        <div className="hs-dialog-top">
          <h2 id={titleId}>{asset.title[language]}</h2>
          <button
            type="button"
            autoFocus
            aria-label={text(language, "Жабу", "Закрыть")}
            onClick={() => dialog.current?.close()}
          >
            ×
          </button>
        </div>
        <dl>
          <div>
            <dt>{text(language, "Дереккөз", "Источник")}</dt>
            <dd>
              <SourceLink url={asset.sourcePage}>
                {asset.sourceName === "Unknown"
                  ? text(language, "Анықталмаған", "Не установлен")
                  : asset.sourceName}
              </SourceLink>
            </dd>
          </div>
          {rows.map(([label, value], i) => (
            <div key={i}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <p className="hs-note">{asset.authenticityNote[language]}</p>
        {!canRenderHistoryAsset(asset) && (
          <p className="hs-note">
            {text(
              language,
              "Суретті көрсетуге рұқсат жоқ. Тек дереккөз туралы мәлімет.",
              "Изображение не разрешено к показу. Только сведения об источнике.",
            )}
          </p>
        )}
        {assetCitations(asset).length > 0 && (
          <ul>
            {assetCitations(asset).map((c) => (
              <li key={c.id}>
                <SourceLink url={c.sourcePage}>{c.title[language]}</SourceLink>
                <p>{c.scope[language]}</p>
              </li>
            ))}
          </ul>
        )}
        <small>
          {text(language, "Тексеру", "Проверка")}:{" "}
          {asset.review?.reviewer ?? text(language, "Күтуде", "Ожидается")} ·{" "}
          {asset.retrievedAt}
        </small>
      </dialog>
    </div>
  );
}
export function SteppeIllustration() {
  return (
    <svg
      className="hs-steppe"
      viewBox="0 0 1000 260"
      role="img"
      aria-label="UBT SQUAD · symbolic steppe illustration"
    >
      <circle cx="770" cy="82" r="45" fill="#d3b06b" opacity=".5" />
      <path
        d="M0 150L90 125L190 153L310 104L450 150L575 111L720 156L850 110L1000 150V260H0Z"
        fill="#605d4a"
      />
      <path d="M0 175Q180 120 365 184T700 170T1000 185V260H0Z" fill="#3f4a40" />
      <path d="M0 212Q230 175 450 219T1000 205V260H0Z" fill="#28392f" />
      <path
        d="M650 239Q660 185 695 184Q733 185 744 239Z"
        fill="#aca18a"
        opacity=".55"
      />
      <path d="M693 217V239M685 184H707" stroke="#22372d" strokeWidth="5" />
    </svg>
  );
}
function KhanateContext({ language }: { language: HistoryLanguage }) {
  return (
    <div
      className="hs-context"
      role="img"
      aria-label={text(
        language,
        "Дешті Қыпшақтан Батыс Жетісуға көшу бағытының шартты сызбасы",
        "Условная схема направления переселения из Дешт-и-Кыпчака в Западное Жетысу",
      )}
    >
      <div className="hs-context-chain">
        <div className="hs-context-node">
          <strong>{text(language, "Дешті Қыпшақ", "Дешт-и-Кыпчак")}</strong>
          <span>{text(language, "Керей · Жәнібек", "Керей · Жанибек")}</span>
        </div>
        <span className="hs-context-arrow" aria-hidden="true">
          →
        </span>
        <div className="hs-context-destination">
          <small>
            {text(language, "Моғолстан контексті", "Контекст Могулистана")}
          </small>
          <div className="hs-context-node">
            <strong>{text(language, "Батыс Жетісу", "Западное Жетысу")}</strong>
            <span>{text(language, "Шу · Талас", "Чу · Талас")}</span>
          </div>
        </div>
      </div>
      <p>
        {text(
          language,
          "Масштаб, нақты маршрут және шекаралар жоқ",
          "Без масштаба, точного маршрута и границ",
        )}
      </p>
    </div>
  );
}

/** Only manifest media can render. Inline children must match a registered renderer key. */
export function HistoricalVisual({
  assetId,
  language = "kk",
  inlineKey,
  children,
  className = "",
}: {
  assetId: string;
  language?: HistoryLanguage;
  inlineKey?: HistoryAsset["inlineKey"];
  children?: ReactNode;
  className?: string;
}) {
  const asset = historyAsset(assetId),
    [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [assetId]);
  const allowed = canRenderHistoryAsset(asset) && !failed;
  let visual: ReactNode;
  if (allowed && asset?.inlineKey === "landscape")
    visual = <SteppeIllustration />;
  else if (allowed && asset?.inlineKey === "khanate-context")
    visual = <KhanateContext language={language} />;
  else if (allowed && asset?.inlineKey && inlineKey === asset.inlineKey)
    visual = children;
  else if (allowed && asset?.localFilename)
    visual = (
      <img
        src={asset.localFilename}
        alt={asset.title[language]}
        loading="lazy"
        onError={() => setFailed(true)}
      />
    );
  return (
    <div className={`hs-visual ${className}`} data-history-asset={assetId}>
      {visual ?? (
        <div className="hs-placeholder" role="status">
          {text(
            language,
            "Тексерілген сурет әзірше жоқ",
            "Проверенное изображение пока отсутствует",
          )}
        </div>
      )}
      <div className="hs-caption">
        <span>
          {asset
            ? assetTypeLabel(asset, language)
            : text(language, "Дерек жеткіліксіз", "Недостаточно данных")}
        </span>
        <HistorySourceInfo assetId={assetId} language={language} />
      </div>
    </div>
  );
}
export function HistoryTopicSources({
  topicId,
  language,
}: {
  topicId: string;
  language: HistoryLanguage;
}) {
  const manifest = historyManifest(topicId);
  if (
    !manifest ||
    (!manifestAssets(manifest).length && !manifest.citations.length)
  )
    return null;
  return (
    <section
      className="hs-topic"
      aria-label={text(
        language,
        "Тарихи дереккөздер",
        "Исторические источники",
      )}
    >
      {manifestAssets(manifest)
        .filter(
          (asset) =>
            canRenderHistoryAsset(asset) &&
            (!asset.inlineKey ||
              ["landscape", "khanate-context"].includes(asset.inlineKey)),
        )
        .map((asset) => (
          <HistoricalVisual
            key={asset.id}
            assetId={asset.id}
            language={language}
          />
        ))}
      <details>
        <summary>
          {text(language, "Тақырып дереккөздері", "Источники темы")}
        </summary>
        <ul>
          {manifest.citations.map((c) => (
            <li key={c.id}>
              <SourceLink url={c.sourcePage}>{c.title[language]}</SourceLink>
              <p>{c.scope[language]}</p>
            </li>
          ))}
        </ul>
      </details>
    </section>
  );
}
