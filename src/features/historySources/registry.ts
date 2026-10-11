import type { HistoryAsset, HistoryManifest } from "./types";
import { manifestAssets } from "./policy";
import pilot from "./historyAssets/khanate_foundation.json";
import ancientAssets from "./batchAAssets.json";
import batchBCAssets from "./batchBCAssets.json";
export const historyManifests = [pilot] as unknown as HistoryManifest[];
export const historyManifest = (
  topicId: string,
): HistoryManifest | undefined =>
  ["khanate_foundation", "history@2026/topic/11"].includes(topicId)
    ? historyManifests[0]
    : undefined;
export const historyAsset = (id: string): HistoryAsset | undefined =>
  [...historyManifests.flatMap(manifestAssets), ...(ancientAssets as unknown as HistoryAsset[]), ...(batchBCAssets as unknown as HistoryAsset[])].find((a) => a.id === id);
export function assetCitations(asset: HistoryAsset) {
  return (
    historyManifest(asset.topicId)?.citations.filter((c) =>
      asset.citations.includes(c.id),
    ) ?? []
  );
}
