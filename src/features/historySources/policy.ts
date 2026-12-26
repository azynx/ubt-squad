import type { HistoryAsset } from "./types";
export function safeSourceUrl(value: unknown): string | undefined {
  if (typeof value !== "string") return;
  try {
    const url = new URL(value);
    if (url.protocol === "https:" && !url.username && !url.password)
      return url.href;
  } catch {
    /* invalid provenance URL */
  }
}
export function safeLocalMedia(value: unknown): value is string {
  return (
    typeof value === "string" &&
    /^\/history-media\/[a-zA-Z0-9_-]+\.(webp|jpg|jpeg|png|avif|svg)$/.test(
      value,
    )
  );
}
/** Fail closed: a status label alone is never a publication receipt. */
export function canRenderHistoryAsset(
  asset: HistoryAsset | undefined,
): boolean {
  if (
    !asset ||
    !asset.usageAllowed ||
    !asset.assetType ||
    !asset.creator?.trim() ||
    !asset.license?.trim() ||
    !asset.attribution?.trim() ||
    /unknown|not established/i.test(asset.creator + asset.license) ||
    !asset.title?.kk ||
    !asset.title?.ru ||
    !asset.dateOrPeriod?.kk ||
    !asset.dateOrPeriod?.ru ||
    !asset.authenticityNote?.kk ||
    !asset.authenticityNote?.ru ||
    !Array.isArray(asset.citations)
  )
    return false;
  if (
    ![
      "real_photo",
      "historical_map",
      "museum_artifact",
      "archival_document",
      "historical_reconstruction",
      "generated_reconstruction",
    ].includes(asset.assetType)
  )
    return false;
  if (
    ![
      "period_photo",
      "modern_photo",
      "historical_artwork",
      "reconstruction",
      "ai_reconstruction",
      "educational_diagram",
      "decorative_illustration",
      "archival_scan",
    ].includes(asset.depictionKind)
  )
    return false;
  if (
    asset.assetType === "historical_reconstruction" &&
    ![
      "historical_artwork",
      "reconstruction",
      "educational_diagram",
      "decorative_illustration",
    ].includes(asset.depictionKind)
  )
    return false;
  if (
    asset.assetType === "historical_map" &&
    (![
      "original_historical",
      "modern_scholarly",
      "modern_educational",
      "squad_educational",
    ].includes(asset.mapCategory ?? "") ||
      !["not_shown", "approximate", "source_defined"].includes(
        asset.boundaries ?? "",
      ))
  )
    return false;
  const review = asset.review;
  if (
    !review ||
    !["source_audit", "manual_editorial"].includes(review.method) ||
    !review.reviewer?.trim() ||
    !/^\d{4}-\d{2}-\d{2}$/.test(review.reviewedAt) ||
    !review.rightsApproved ||
    !review.historicalApproved
  )
    return false;
  if (
    !["verified_reusable", "generated_reconstruction"].includes(
      asset.reviewStatus,
    )
  )
    return false;
  if (asset.assetType === "generated_reconstruction") {
    if (
      asset.reviewStatus !== "generated_reconstruction" ||
      asset.depictionKind !== "ai_reconstruction" ||
      review.method !== "manual_editorial"
    )
      return false;
  } else if (
    asset.reviewStatus !== "verified_reusable" ||
    asset.depictionKind === "ai_reconstruction"
  )
    return false;
  if (
    asset.assetType === "real_photo" &&
    !["period_photo", "modern_photo"].includes(asset.depictionKind)
  )
    return false;
  if (
    asset.assetType === "historical_map" &&
    (!asset.mapCategory || !asset.boundaries || !asset.citations.length)
  )
    return false;
  return (
    safeLocalMedia(asset.localFilename) &&
    !!safeSourceUrl(asset.sourcePage) &&
    !!safeSourceUrl(asset.licenseUrl)
  );
}
export function manifestAssets(
  manifest: import("./types").HistoryManifest,
): HistoryAsset[] {
  return [
    ...(manifest.hero ? [manifest.hero] : []),
    ...manifest.figures,
    ...manifest.maps,
    ...manifest.artifacts,
    ...manifest.documents,
  ];
}

/** Explicit development-only review. Never inferred from URL/user role or persisted as approval. */
export function canPreviewHistoryAsset(
  asset: HistoryAsset | undefined,
  development = false,
): boolean {
  if (canRenderHistoryAsset(asset)) return true;
  return !!(
    development &&
    asset?.assetType === "generated_reconstruction" &&
    asset.depictionKind === "ai_reconstruction" &&
    asset.reviewStatus === "generated_reconstruction" &&
    asset.draftPreviewAllowed === true &&
    asset.review?.rightsApproved &&
    asset.creator &&
    asset.license &&
    asset.authenticityNote?.kk &&
    asset.authenticityNote?.ru &&
    asset.citations?.length &&
    safeLocalMedia(asset.localFilename) &&
    safeSourceUrl(asset.sourcePage) &&
    safeSourceUrl(asset.licenseUrl)
  );
}
// Source of truth: GitHub azynx/ubt-squad main. If this file is missing or differs in another workspace, restore it from GitHub instead of recreating it.
