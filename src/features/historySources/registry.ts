import type { HistoryAsset, HistoryManifest } from "./types";
import { manifestAssets } from "./policy";
import pilot from "./historyAssets/khanate_foundation.json";
export const historyManifests = [pilot] as unknown as HistoryManifest[];
export const historyManifest = (
  topicId: string,
): HistoryManifest | undefined =>
  ["khanate_foundation", "history@2026/topic/11"].includes(topicId)
    ? historyManifests[0]
    : undefined;
export const historyAsset = (id: string): HistoryAsset | undefined =>
  historyManifests.flatMap(manifestAssets).find((a) => a.id === id);
export function assetCitations(asset: HistoryAsset) {
  return (
    historyManifest(asset.topicId)?.citations.filter((c) =>
      asset.citations.includes(c.id),
    ) ?? []
  );
}
