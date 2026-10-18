import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import type { HistoryAsset, HistoryLanguage } from "./types";
import { assetCitations, historyAsset, historyManifest } from "./registry";
import {
  canRenderHistoryAsset,
  canPreviewHistoryAsset,
  safeLocalMedia,
  safeSourceUrl,
} from "./policy";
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
      modern_educational: text(
        language,
        "Заманауи авторлық карта",
        "Современная авторская карта",
      ),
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
    ai_reconstruction: text(
      language,
      "Тарихи реконструкция · AI",
      "Историческая реконструкция · AI",
    ),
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
              "Production жариялау үшін редакциялық мақұлдау қажет. Draft-превьюда ғана көрсетуге болады.",
              "Для публикации в production требуется редакционное одобрение. Показ разрешён только в Draft-превью.",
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
/** Image URLs and responsive variants come only from the checked manifest. */
export function HistoryMedia({
  assetId,
  language = "kk",
  priority = false,
  className = "",
}: {
  assetId: string;
  language?: HistoryLanguage;
  priority?: boolean;
  className?: string;
}) {
  const asset = historyAsset(assetId),
    [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [assetId]);
  const development = Boolean(import.meta.env?.DEV);
  const allowed = canPreviewHistoryAsset(asset, development) && !failed;
  const srcSet = asset?.renditions
    ?.filter(
      (r) =>
        safeLocalMedia(r.filename) && Number.isFinite(r.width) && r.width > 0,
    )
    .map((r) => `${r.filename} ${r.width}w`)
    .join(", ");
  return (
    <figure className={`hv-media ${className}`} data-history-asset={assetId}>
      {allowed && asset?.localFilename ? (
        <img
          src={asset.localFilename}
          srcSet={srcSet || undefined}
          sizes={
            priority
              ? "(max-width:768px) 100vw, 1200px"
              : "(max-width:600px) 92vw, (max-width:1000px) 46vw, 550px"
          }
          width={asset.dimensions?.width}
          height={asset.dimensions?.height}
          alt={asset.title[language]}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          onError={() => setFailed(true)}
        />
      ) : (
        <div className="hv-media-pending" role="status">
          {text(
            language,
            "Реконструкция редакциялық тексерісте",
            "Реконструкция на редакционной проверке",
          )}
        </div>
      )}
      <figcaption className="hv-media-credit">
        <span>
          {asset
            ? assetTypeLabel(asset, language)
            : text(language, "Дерек жеткіліксіз", "Недостаточно данных")}
        </span>
        <HistorySourceInfo assetId={assetId} language={language} />
      </figcaption>
    </figure>
  );
}
