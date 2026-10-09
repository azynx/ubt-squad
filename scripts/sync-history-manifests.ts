import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { ALL_HISTORY_TOPICS } from "../src/data/questionBank/topicStructure";
import { OFFICIAL_SPECIFICATIONS } from "../src/curriculum/specifications";
const folder = "src/features/historySources/historyAssets";
mkdirSync(folder, { recursive: true });
const topics = new Set([
  "history_overview",
  ...ALL_HISTORY_TOPICS.map((t) => t.id),
  ...OFFICIAL_SPECIFICATIONS.filter((s) =>
    s.subjectId.includes("history"),
  ).flatMap((s) => s.sections.flatMap((s) => s.topics.map((t) => t.id))),
]);
for (const topicId of topics) {
  const path = `${folder}/${topicId.replace(/[^a-zA-Z0-9_-]/g, "_")}.json`;
  if (!existsSync(path))
    writeFileSync(
      path,
      JSON.stringify(
        {
          topicId,
          hero: null,
          figures: [],
          maps: [],
          artifacts: [],
          documents: [],
          citations: [],
        },
        null,
        2,
      ) + "\n",
    );
}
const names = readdirSync(folder)
  .filter((f) => f.endsWith(".json"))
  .sort();
const ids = new Set<string>();
for (const name of names) {
  const id = JSON.parse(readFileSync(`${folder}/${name}`, "utf8")).topicId;
  if (ids.has(id)) throw Error(`Duplicate topic ${id}`);
  ids.add(id);
}
writeFileSync(
  "src/features/historySources/registry.ts",
  "import type { HistoryAsset, HistoryManifest } from './types';\nimport { manifestAssets } from './policy';\n" +
    names
      .map((n, i) => `import manifest${i} from './historyAssets/${n}';`)
      .join("\n") +
    `\nexport const historyManifests = [${names.map((_, i) => `manifest${i}`).join(",")}] as unknown as HistoryManifest[];\n` +
    "export const historyManifest = (topicId: string): HistoryManifest | undefined => historyManifests.find(m => m.topicId === topicId);\nexport const historyAsset = (id: string): HistoryAsset | undefined => historyManifests.flatMap(manifestAssets).find(a => a.id === id);\nexport function assetCitations(asset: HistoryAsset) { return historyManifest(asset.topicId)?.citations.filter(c => asset.citations.includes(c.id)) ?? []; }\n",
);
console.log(`${names.length} manifests; existing metadata preserved`);
