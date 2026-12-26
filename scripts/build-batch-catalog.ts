import { readdirSync, readFileSync, existsSync, writeFileSync, statSync } from "node:fs";
import { resolve, relative } from "node:path";
import { createHash } from "node:crypto";
import type { BatchManifest } from "../server/contentFactory/batchTypes";

const root = resolve(process.cwd());
const directory = resolve(root, "server/contentFactory/batch-manifests");
const output = resolve(root, "server/contentFactory/batchCatalog.generated.ts");
const cacheFile = resolve(root, "server/contentFactory/.batchCatalog.cache.json");

const safeFile = (name: string) => {
  if (!/^(server\/contentFactory\/data\/|docs\/)[a-zA-Z0-9_./-]+\.json$/.test(name) || name.split("/").includes(".."))
    throw Error("Batch source must be a repository JSON file");
  return resolve(root, name);
};

// Fast-path: Check if batch manifests and referenced units/audits are unchanged
if (!process.argv.includes("--force") && existsSync(output) && existsSync(cacheFile)) {
  try {
    const manifestNames = readdirSync(directory).filter(n => n.endsWith(".json")).sort();
    const hasher = createHash("sha256");
    for (const name of manifestNames) {
      const p = resolve(directory, name);
      const st = statSync(p);
      hasher.update(`${name}:${st.mtimeMs}:${st.size};`);
      const m = JSON.parse(readFileSync(p, "utf8")) as BatchManifest;
      for (const f of [m.unitsFile, m.auditFile]) {
        const full = resolve(root, f);
        if (existsSync(full)) {
          const s = statSync(full);
          hasher.update(`${f}:${s.mtimeMs}:${s.size};`);
        }
      }
    }
    const currentFingerprint = hasher.digest("hex");
    const cached = JSON.parse(readFileSync(cacheFile, "utf8"));
    if (cached.fingerprint === currentFingerprint) {
      console.log(`Discovered ${manifestNames.length} repository batch manifests (cached).`);
      process.exit(0);
    }
  } catch {
    // If cache check fails for any reason, proceed to full validation & generation
  }
}

const lines = ["// Generated from batch-manifests/*.json; add a manifest, then rebuild.",
  'import type { BatchCatalogEntry } from "./batchTypes";'];
const keys = new Set<string>();
const identities = new Set<string>();
const unitIds = new Set<string>();
const entries: string[] = [];
for (const [i, name] of readdirSync(directory).filter(n => n.endsWith(".json")).sort().entries()) {
  const path = resolve(directory, name);
  const manifest = JSON.parse(readFileSync(path, "utf8")) as BatchManifest;
  if (manifest.schemaVersion !== 1 || !/^[a-z0-9][a-z0-9_-]{1,100}$/.test(manifest.key) || keys.has(manifest.key))
    throw Error("Invalid or duplicate batch manifest identity");
  keys.add(manifest.key);
  const identity = `${manifest.subjectId}/${manifest.batchId}/${manifest.language}`;
  if (identities.has(identity) || !Array.isArray(manifest.requiredUnitIds) || !manifest.requiredUnitIds.length ||
      new Set(manifest.requiredUnitIds).size !== manifest.requiredUnitIds.length ||
      manifest.requiredUnitIds.some(id => typeof id !== "string" || unitIds.has(id)))
    throw Error("Batch manifests must have disjoint, nonempty required identities");
  identities.add(identity);
  manifest.requiredUnitIds.forEach(id => unitIds.add(id));
  const imports = (path: string) => "./" + relative(resolve(root, "server/contentFactory"), path).replaceAll("\\", "/");
  lines.push(`import manifest${i} from ${JSON.stringify(imports(path))};`);
  for (const [kind, file] of [["audit", manifest.auditFile], ["seeds", manifest.unitsFile]] as const) {
    const source = safeFile(file);
    if (existsSync(source)) {
      if (kind === "seeds") {
        const seeds = JSON.parse(readFileSync(source, "utf8"));
        if (!Array.isArray(seeds) || new Set(seeds.map(u => u.id)).size !== seeds.length ||
            seeds.some(u => typeof u.id !== "string" || u.subjectId !== manifest.subjectId || u.language !== manifest.language))
          throw Error("Seed file has duplicate identities or invalid batch scope");
        // Units files are canonical inventories; audit identities remain frozen.
        // A newly authored unit joins the queue automatically, but acquires no old audit approval.
        for (const u of seeds) if (!manifest.requiredUnitIds.includes(u.id)) {
          if (unitIds.has(u.id)) throw Error("Cross-batch unit identity collision");
          unitIds.add(u.id);
        }
      }
      lines.push(`import ${kind}${i} from ${JSON.stringify(imports(source))};`);
    }
    else lines.push(`const ${kind}${i} = ${kind === "audit" ? "null" : "[]"};`);
  }
  entries.push(`{ manifest: manifest${i}, audit: audit${i}, seeds: seeds${i} }`);
}
lines.push(`export const BATCH_CATALOG = [\n  ${entries.join(",\n  ")}\n] as unknown as readonly BatchCatalogEntry[];`, "");
const text = lines.join("\n");
if (!existsSync(output) || readFileSync(output, "utf8") !== text) writeFileSync(output, text);

// Update fingerprint cache
try {
  const manifestNames = readdirSync(directory).filter(n => n.endsWith(".json")).sort();
  const hasher = createHash("sha256");
  for (const name of manifestNames) {
    const p = resolve(directory, name);
    const st = statSync(p);
    hasher.update(`${name}:${st.mtimeMs}:${st.size};`);
    const m = JSON.parse(readFileSync(p, "utf8")) as BatchManifest;
    for (const f of [m.unitsFile, m.auditFile]) {
      const full = resolve(root, f);
      if (existsSync(full)) {
        const s = statSync(full);
        hasher.update(`${f}:${s.mtimeMs}:${s.size};`);
      }
    }
  }
  writeFileSync(cacheFile, JSON.stringify({ fingerprint: hasher.digest("hex"), count: entries.length, updatedAt: new Date().toISOString() }, null, 2) + "\n");
} catch {}

console.log(`Discovered ${entries.length} repository batch manifests (private server bundle only).`);
