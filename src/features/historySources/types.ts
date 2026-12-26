export type HistoryLanguage = "kk" | "ru";
export type Localized = Record<HistoryLanguage, string>;
export type AssetType =
  | "real_photo"
  | "historical_map"
  | "museum_artifact"
  | "archival_document"
  | "historical_reconstruction"
  | "generated_reconstruction";
export type ReviewStatus =
  | "verified_reusable"
  | "verified_reference_only"
  | "needs_rights_review"
  | "needs_historical_review"
  | "generated_reconstruction"
  | "rejected";
export interface HistoryAsset {
  id: string;
  topicId: string;
  /** Unknown asset type stays null and cannot be published. */
  assetType: AssetType | null;
  depictionKind:
    | "period_photo"
    | "modern_photo"
    | "historical_artwork"
    | "reconstruction"
    | "ai_reconstruction"
    | "educational_diagram"
    | "decorative_illustration"
    | "archival_scan"
    | "unclassified";
  title: Localized;
  sourceName: string;
  sourcePage: string | null;
  creator: string;
  dateOrPeriod: Localized;
  license: string;
  licenseUrl: string | null;
  attribution: string;
  usageAllowed: boolean;
  authenticityNote: Localized;
  reviewStatus: ReviewStatus;
  localFilename?: string;
  renditions?: { filename: string; width: number }[];
  dimensions?: { width: number; height: number };
  caption?: Localized;
  role?: Localized;
  draftPreviewAllowed?: boolean;
  changes?: string;

  mapCategory?:
    | "original_historical"
    | "modern_scholarly"
    | "modern_educational"
    | "squad_educational";
  boundaries?: "not_shown" | "approximate" | "source_defined";
  citations: string[];
  review?: {
    reviewer: string;
    method: "source_audit" | "manual_editorial";
    reviewedAt: string;
    rightsApproved: boolean;
    historicalApproved: boolean;
  };
  retrievedAt: string;
}
export interface HistoryCitation {
  id: string;
  title: Localized;
  sourceName: string;
  sourcePage: string;
  scope: Localized;
  mediaReuse: "reference_only";
  retrievedAt: string;
}
export interface HistoryManifest {
  topicId: string;
  hero: HistoryAsset | null;
  figures: HistoryAsset[];
  maps: HistoryAsset[];
  artifacts: HistoryAsset[];
  documents: HistoryAsset[];
  citations: HistoryCitation[];
  presentation?: {
    title: Localized;
    subtitle: Localized;
    period: string;
    intro: Localized;
    mapAssetId: string;
    overviewAssetId: string;
    timeline: { date: Localized; title: Localized; detail: Localized }[];
    eventFlow: Localized[];
    hotspots: {
      id: string;
      x: number;
      y: number;
      label: Localized;
      detail: Localized;
    }[];
    learnBlocks: {
      kind: HistoryVisualKind;
      title: Localized;
      body: Localized;
    }[];
  };
}

export type HistoryVisualKind =
  | "history_hero"
  | "history_figure"
  | "history_map"
  | "history_timeline"
  | "history_artifact"
  | "history_event_flow";
export interface HistoryVisualConfig {
  topicId: string;
  kind: HistoryVisualKind;
}
// Source of truth: GitHub azynx/ubt-squad main. If this file is missing or differs in another workspace, restore it from GitHub instead of recreating it.
