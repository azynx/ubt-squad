import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { publishedUnits } from "../server/contentFactory/provider";
import type { FactoryUnit } from "../server/contentFactory/types";

/** Offline export only. This migration command never connects to Firestore. */
export function importLegacyCourse(root: string, file: string) {
  const units = JSON.parse(readFileSync(resolve(file), "utf8")) as FactoryUnit[];
  if (!Array.isArray(units) || new Set(units.map(u => u.id)).size !== units.length) throw Error("Expected unique FactoryUnit[] offline export");
  for (const u of units) {
    if (publishedUnits([u], u.subjectId, u.language, new Date().toISOString()).length !== 1)
      throw Error(`Unverified legacy publication: ${u.id}`);
  }
  const directory = resolve(root, "server/contentFactory/data"); mkdirSync(directory, { recursive: true });
  writeFileSync(resolve(directory, "legacy-published.json"), JSON.stringify(units, null, 2) + "\n");
  return units.length;
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const file = process.argv[2];
  if (!file) throw Error("Provide a previously saved offline FactoryUnit[] export; this command does not fetch Firestore");
  console.log(`Imported ${importLegacyCourse(process.cwd(), file)} verified legacy releases; Firestore reads/writes=0`);
}
