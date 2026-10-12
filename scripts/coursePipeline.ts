import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, writeFileSync, openSync, closeSync, unlinkSync } from "node:fs";
import { resolve, relative, dirname } from "node:path";
import { spawnSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import type { FactoryUnit } from "../server/contentFactory/types";
import type { BatchManifest, BatchCatalogEntry } from "../server/contentFactory/batchTypes";
import { contentDigest, hubUnit, validateUnit } from "../server/contentFactory/validation";
import type { CourseRelease } from "../server/courseRelease";
import { unitErrors } from "../src/features/subjectHub/contentValidation";
import { specification } from "../src/curriculum/catalog";
import { publishedUnits } from "../server/contentFactory/provider";
import { INTERNAL_SKILLS } from "../src/curriculum/skills";
import { historyAsset } from "../src/features/historySources/registry";
import { batchBCMediaCoverage } from "../src/features/historySources/batchBCMediaCoverage";

export const VERSION = "course-pipeline-1";
const stages = ["DISCOVERED", "STRUCTURE_VALIDATED", "CONTENT_VALIDATED", "DEDUPLICATED", "REGISTERED", "BUILT", "DEPLOYED", "VERIFIED"] as const;
type Stage = typeof stages[number];
type Cached = { sourceHash: string; validatedHash: string; publishedHash?: string; lastValidationVersion: string; errors: string[]; quality: string };
type State = { units: Record<string, Cached>; stage?: Stage; releaseId?: string; builtHash?: string; deployedId?: string; verifiedId?: string };
export type Reviewer = (unit: FactoryUnit, context: { digest: string; candidates: FactoryUnit[] }) => Promise<{ approved: boolean; confidence: number; reasons: string[]; distinctFromCandidates: boolean }>;
type Config = { reviewer?: { model: string; contextFile: string; maxReviews?: number }; deploy?:
  { provider: "firebase-hosting"; project: string; site: string; url: string } |
  { provider: "cloud-run"; project: string; service: string; region: string; url: string } };
export interface Options {
  root?: string; mode?: "check" | "publish" | "resume" | "verify"; dryRun?: boolean;
  reviewer?: Reviewer; reviewerVersion?: string;
  build?: () => void; deploy?: (release: CourseRelease) => Promise<void>;
  verify?: (release: CourseRelease) => Promise<void>;
  stopAfter?: Stage;
}
export const hash = (value: unknown) => createHash("sha256").update(JSON.stringify(value)).digest("hex");
const json = <T>(path: string): T => JSON.parse(readFileSync(path, "utf8"));
const sourceHash = (u: FactoryUnit) => hash([contentDigest(u), u.id, u.logicalId, u.version, u.revision, u.status]);
const routeFor = (u: CourseRelease["units"][number]) => `/learn/${encodeURIComponent(u.subjectId)}?skill=${encodeURIComponent(u.skillId)}&unit=${encodeURIComponent(u.id)}&language=${u.language}`;
const topicOrder = (u: CourseRelease["units"][number]) => specification(u.specId)?.sections.flatMap(s => s.topics).findIndex(t => t.id === u.officialTopicId) ?? -1;
const compareUnits = (a: CourseRelease["units"][number], b: CourseRelease["units"][number]) =>
  a.subjectId.localeCompare(b.subjectId) || a.language.localeCompare(b.language) || topicOrder(a) - topicOrder(b) || a.skillId.localeCompare(b.skillId) || a.id.localeCompare(b.id);
const atomic = (path: string, value: unknown) => {
  mkdirSync(dirname(path), { recursive: true });
  const temporary = `${path}.${process.pid}.tmp`;
  writeFileSync(temporary, JSON.stringify(value, null, 2) + "\n"); renameSync(temporary, path);
};
const normalize = (text: string) => text.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}+\-*/=]/gu, " ").replace(/\s+/g, " ").trim();
/** Question identity ignores title, skill, option IDs and option ordering. Numbers stay significant. */
export function questionKey(u: FactoryUnit) {
  const p = u.payload ?? {};
  return hash([u.language, normalize(typeof p.body === "string" ? p.body : ""),
    normalize(typeof p.prompt === "string" ? p.prompt : ""), p.code ?? "", p.visual ?? null, p.ancientVisual ?? null]);
}
const tokens = (u: FactoryUnit) => new Set(normalize([u.payload?.body, u.payload?.prompt].filter(s => typeof s === "string").join(" ")).split(" "));
export function similarity(a: FactoryUnit, b: FactoryUnit) {
  if (a.language !== b.language || a.contentType !== b.contentType) return 0;
  const x = tokens(a), y = tokens(b), overlap = [...x].filter(t => y.has(t)).length;
  return overlap / new Set([...x, ...y]).size;
}
function safeFix(u: FactoryUnit): FactoryUnit {
  const copy = structuredClone(u);
  if (!copy.payload || typeof copy.payload !== "object") return copy;
  // Boundary whitespace only. Never rewrite code, historical claims, keys or numeric literals.
  for (const field of ["title", "body", "prompt", "feedback", "evidenceReference"] as const)
    if (typeof copy.payload[field] === "string") copy.payload[field] = copy.payload[field]!.trim();
  if (Array.isArray(copy.payload.options)) copy.payload.options.forEach(o => { if (o && typeof o.text === "string") o.text = o.text.trim(); });
  return copy;
}
function dependencies(root: string) {
  const files: [string, string][] = [];
  const walk = (directory: string) => {
    if (!existsSync(directory)) return;
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      const path = resolve(directory, entry.name);
      if (entry.isDirectory()) walk(path);
      else files.push([relative(root, path).replaceAll("\\", "/"), createHash("sha256").update(readFileSync(path)).digest("hex")]);
    }
  };
  // Invalidate semantic review on curriculum, validation, renderer or asset changes too.
  for (const dir of ["src/curriculum", "src/features/subjectHub", "src/features/historySources", "public/history-media", "docs", "scripts/coursePipeline.ts", "scripts/courseReviewer.ts"])
    if (existsSync(resolve(root, dir))) {
      const path = resolve(root, dir);
      if (dir.endsWith(".ts")) files.push([dir, hash(readFileSync(path, "utf8"))]); else walk(path);
    }
  for (const name of ["server/contentFactory/validation.ts", "server/contentFactory/historyReview.ts"])
    if (existsSync(resolve(root, name))) files.push([name, hash(readFileSync(resolve(root, name), "utf8"))]);
  return hash(files.sort((a, b) => a[0].localeCompare(b[0])));
}
export function discover(root: string): BatchCatalogEntry[] {
  const directory = resolve(root, "server/contentFactory/batch-manifests");
  const keys = new Set<string>(), identities = new Set<string>(), ids = new Set<string>();
  const source = (path: string) => {
    if (typeof path !== "string" || path.includes("\\") || path.split("/").includes("..") ||
        !/^(server\/contentFactory\/data\/|docs\/)[\w./-]+\.json$/.test(path)) throw Error("Unsafe manifest source path");
    return resolve(root, path);
  };
  return readdirSync(directory).filter(n => n.endsWith(".json")).sort().map(name => {
    const manifest = json<BatchManifest>(resolve(directory, name)), m = manifest;
    const identity = `${m.subjectId}/${m.batchId}/${m.language}`;
    if (m.schemaVersion !== 1 || !/^[a-z0-9][a-z0-9_-]{1,100}$/.test(m.key) || !/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,50}$/.test(m.batchId) || keys.has(m.key) || identities.has(identity) ||
        !["kk", "ru"].includes(m.language) || !Array.isArray(m.requiredUnitIds) || !Array.isArray(m.requiredSkillIds) ||
        new Set(m.requiredUnitIds).size !== m.requiredUnitIds.length || new Set(m.requiredSkillIds).size !== m.requiredSkillIds.length ||
        m.requiredSkillIds.some(id => !INTERNAL_SKILLS.some(s => s.skillId === id && s.subjectId === m.subjectId)) ||
        !m.auditMapping || typeof m.auditMapping.unitsField !== "string" || typeof m.auditMapping.blockersField !== "string")
      throw Error(`Invalid/duplicate manifest: ${name}`);
    keys.add(m.key); identities.add(identity);
    const seeds = json<FactoryUnit[]>(source(m.unitsFile));
    if (!Array.isArray(seeds)) throw Error(`Not a unit array: ${name}`);
    const auditPath = source(m.auditFile), audit = existsSync(auditPath) ? json<unknown>(auditPath) : null;
    // Canonical inventory is the units file. Frozen audit identities stay frozen; new units require new review.
    for (const u of seeds) {
      if (!u?.id || ids.has(u.id)) throw Error(`Duplicate/missing unit ID: ${u?.id}`);
      ids.add(u.id);
    }
    if (m.requiredUnitIds.some(id => !seeds.some(u => u.id === id))) throw Error(`Missing required inventory: ${name}`);
    return { manifest, seeds, audit };
  });
}
function auditEvidence(entry: BatchCatalogEntry, unit: FactoryUnit) {
  const m = entry.manifest, audit = entry.audit as Record<string, any> | null;
  if (!audit) return false;
  const blockers = audit[m.auditMapping.blockersField];
  if (!(blockers === 0 || (Array.isArray(blockers) && !blockers.length))) return false;
  const rows = audit[m.auditMapping.unitsField];
  return Array.isArray(rows) && rows.filter(r => r.id === unit.id && r.contentDigest === contentDigest(unit)).length === 1;
}
export function verifyRelease(release: CourseRelease, root: string) {
  if (release.schemaVersion !== 1 || release.releaseId !== hash({ units: release.units, index: release.index })) throw Error("Release integrity mismatch");
  const ids = new Set<string>(), routes = new Set<string>(), questions = new Set<string>();
  for (const [position, unit] of release.units.entries()) {
    if (ids.has(unit.id) || unit.status !== "published" || unitErrors(unit, new Date().toISOString().slice(0, 10)).length) throw Error(`Invalid released unit: ${unit.id}`);
    ids.add(unit.id);
    const key = questionKey({ language: unit.language, payload: unit.content } as FactoryUnit);
    if (questions.has(key)) throw Error(`Duplicate released question: ${unit.id}`);
    questions.add(key);
    const indexed = release.index.filter(i => i.id === unit.id);
    if (indexed.length !== 1 || indexed[0].subjectId !== unit.subjectId || indexed[0].topicId !== unit.officialTopicId ||
        indexed[0].skillId !== unit.skillId || indexed[0].language !== unit.language || indexed[0].route !== routeFor(unit) || routes.has(indexed[0].route)) throw Error(`Invalid navigation: ${unit.id}`);
    if (position && compareUnits(release.units[position - 1], unit) > 0) throw Error(`Invalid curriculum order: ${unit.id}`);
    routes.add(indexed[0].route);
    for (const match of JSON.stringify(unit.content).matchAll(/"(\/(?:history-media|assets)\/[^"?#]+)"/g))
      if (!existsSync(resolve(root, "public", match[1].slice(1)))) throw Error(`Missing asset: ${match[1]}`);
    const ancient = unit.content.ancientVisual;
    const assetIds = ancient ? [...(ancient.assetId ? [ancient.assetId] : []), ...(batchBCMediaCoverage[ancient.diagramId] ?? [])] : [];
    for (const id of assetIds) {
      const asset = historyAsset(id);
      if (!asset?.usageAllowed || !asset.localFilename) throw Error(`Unverified release media: ${id}`);
      for (const file of [asset.localFilename, ...(asset.renditions ?? []).map(r => r.filename)])
        if (!file.startsWith("/history-media/") || !existsSync(resolve(root, "public", file.slice(1)))) throw Error(`Missing local media: ${id}`);
    }
  }
  if (release.index.length !== ids.size) throw Error("Orphan navigation records");
}
export async function runPipeline(options: Options = {}) {
  if (options.dryRun || options.mode === "verify") return runUnlockedPipeline(options);
  const path = resolve(options.root ?? process.cwd(), ".cache/course-pipeline/lock.json");
  mkdirSync(dirname(path), { recursive: true });
  if (existsSync(path)) {
    const lock = json<{ pid: number }>(path);
    let active = true;
    try { process.kill(lock.pid, 0); } catch (error) { active = (error as NodeJS.ErrnoException).code !== "ESRCH"; }
    if (active) throw Error("Another course pipeline is active in this workspace");
    unlinkSync(path); // A dead process is the only automatically recoverable stale lock.
  }
  const fd = openSync(path, "wx"); writeFileSync(fd, JSON.stringify({ pid: process.pid })); closeSync(fd);
  try { return await runUnlockedPipeline(options); } finally { unlinkSync(path); }
}
async function runUnlockedPipeline(options: Options) {
  const root = resolve(options.root ?? process.cwd()), mode = options.mode ?? "check";
  const cachePath = resolve(root, ".cache/course-pipeline/state.json"), releasePath = resolve(root, "public/course-content/release.json");
  const state = existsSync(cachePath) ? json<State>(cachePath) : { units: {} };
  const journal = resolve(root, ".cache/course-pipeline/units");
  if (existsSync(journal)) for (const name of readdirSync(journal)) {
    const row = json<{ id: string; value: Cached }>(resolve(journal, name));
    if (state.units[row.id]?.validatedHash === row.value.validatedHash) row.value.publishedHash = state.units[row.id].publishedHash;
    state.units[row.id] = row.value;
  }
  const batches = discover(root), entries = batches.flatMap(b => b.seeds.map(u => ({ entry: b, original: u, unit: safeFix(u) })));
  const dependencyHash = dependencies(root), version = `${VERSION}/${options.reviewerVersion ?? "pinned-editorial-audit"}/${dependencyHash}`;
  const auditHashes = new Map(batches.map(b => [b.manifest.key, hash(b.audit)]));
  const keys = new Map(entries.map(e => [e.unit.id, questionKey(e.unit)]));
  const tokenSets = new Map(entries.map(e => [e.unit.id, tokens(e.unit)]));
  const summary = { batches: batches.map(b => b.manifest.key), total: entries.length, unchanged: 0, new: 0, modified: 0,
    checked: 0, skippedCached: 0, exactDuplicates: 0, semanticCandidates: 0, autoFixed: 0, autoApproved: 0, blocked: 0,
    published: 0, build: "NOT_RUN", deploy: "NOT_RUN", verify: "NOT_RUN", firestoreReads: 0, firestoreWrites: 0 };
  const checkpoint = (stage: Stage) => {
    state.stage = stage; atomic(cachePath, state);
    if (options.stopAfter === stage) throw Error(`Interrupted after ${stage}`);
  };
  for (const { original } of entries) {
    const cached = state.units[original.id];
    if (!cached) summary.new++; else if (cached.sourceHash === sourceHash(original)) summary.unchanged++; else summary.modified++;
  }
  if (options.dryRun) return { summary, rejected: [] };
  if (mode === "verify") {
    if (!existsSync(releasePath)) throw Error("No published static release");
    const release = json<CourseRelease>(releasePath); verifyRelease(release, root);
    if (options.verify) await options.verify(release); else await verifyRemote(root, release);
    summary.verify = "PASS"; summary.published = release.units.length; return { summary, rejected: [] };
  }
  checkpoint("DISCOVERED");
  atomic(resolve(root, "logs/course-pipeline-summary.json"), summary);
  const accepted: FactoryUnit[] = [], rejected: { id: string; batch: string; reasons: string[] }[] = [];
  const exact = new Map<string, string>(), processed: FactoryUnit[] = [];
  // Previously released IDs win duplicate ownership; adding a duplicate cannot displace old content.
  const priorRelease = existsSync(releasePath) ? json<CourseRelease>(releasePath) : null;
  const legacyPath = resolve(root, "server/contentFactory/data/legacy-published.json");
  const legacyUnits = existsSync(legacyPath) ? json<FactoryUnit[]>(legacyPath) : [];
  if (!Array.isArray(legacyUnits) || new Set(legacyUnits.map(u => u.id)).size !== legacyUnits.length) throw Error("Invalid offline legacy catalog");
  const legacyReleased = legacyUnits.flatMap(u => {
    const dto = publishedUnits([u], u.subjectId, u.language, new Date().toISOString());
    if (dto.length !== 1) throw Error(`Unverified legacy release: ${u.id}`);
    return dto;
  });
  const priorIds = new Set(priorRelease?.units.map(u => u.id) ?? []);
  entries.sort((a, b) => Number(priorIds.has(b.unit.id)) - Number(priorIds.has(a.unit.id)) || a.unit.id.localeCompare(b.unit.id));
  for (const { entry, original, unit } of entries) {
    let errors: string[] = [];
    const key = keys.get(unit.id)!, previous = exact.get(key);
    if (previous) { errors.push(`Exact duplicate of ${previous}`); summary.exactDuplicates++; }
    const candidates = processed.filter(other => {
      if (keys.get(other.id) === key || other.language !== unit.language || other.contentType !== unit.contentType) return false;
      const x = tokenSets.get(unit.id)!, y = tokenSets.get(other.id)!;
      const common = [...x].filter(t => y.has(t)).length;
      return common / (x.size + y.size - common) >= 0.92;
    }).slice(0, 4);
    summary.semanticCandidates += candidates.length;
    const reviewHash = hash([sourceHash(unit), auditHashes.get(entry.manifest.key), entry.manifest.subjectId, entry.manifest.language, dependencyHash,
      candidates.map(c => [c.id, contentDigest(c)]), previous ?? null]);
    const old = state.units[unit.id];
    let quality = "blocked";
    if (old?.validatedHash === reviewHash && old.lastValidationVersion === version) {
      errors = [...old.errors]; quality = old.quality; summary.skippedCached++;
    } else {
      summary.checked++;
      try { errors.push(...validateUnit(unit, [], new Date().toISOString()).errors); }
      catch (error) { errors.push(`Malformed unit: ${(error as Error).message}`); }
      if (!["draft", "needs_review", "approved", "published"].includes(unit.status)) errors.push("Explicitly rejected/archived or invalid source lifecycle");
      if (!Number.isSafeInteger(unit.revision) || unit.revision < 1) errors.push("Invalid source revision");
      if (unit.subjectId !== entry.manifest.subjectId || unit.language !== entry.manifest.language)
        errors.push("Subject/language differs from canonical batch");
      if (!errors.length) {
        // Trimming alone preserves an existing exact audit's semantic coverage.
        if (auditEvidence(entry, original) && !candidates.length) quality = "pinned-editorial-audit";
        else if (options.reviewer) {
          const result = await options.reviewer(unit, { digest: contentDigest(unit), candidates });
          if (result.approved && result.confidence >= 0.98 && !result.reasons.length && (!candidates.length || result.distinctFromCandidates)) quality = "semantic-review";
          else errors.push(...(result.reasons.length ? result.reasons : ["Semantic review uncertain"]));
        } else {
          const audit = entry.audit as Record<string, any> | null;
          const blockers = audit?.[entry.manifest.auditMapping.blockersField];
          const detail = Array.isArray(blockers) && blockers.length ? ` Audit blockers: ${blockers.map(b => typeof b === "string" ? b : b.id ?? "unresolved").join(", ")}.` : "";
          errors.push(candidates.length ? "Possible semantic duplicate: targeted review required" : `No complete digest-bound factual/editorial evidence; unit blocked.${detail}`);
        }
      }
      state.units[unit.id] = { sourceHash: sourceHash(original), validatedHash: reviewHash, lastValidationVersion: version, errors, quality,
        publishedHash: old?.publishedHash };
      atomic(resolve(journal, `${hash(unit.id)}.json`), { id: unit.id, value: state.units[unit.id] }); // Per-unit resume.
    }
    if (errors.length) rejected.push({ id: unit.id, batch: entry.manifest.key, reasons: [...new Set(errors)] });
    else {
      summary.autoApproved++; if (contentDigest(unit) !== contentDigest(original)) summary.autoFixed++;
      accepted.push(unit); exact.set(key, unit.id);
    }
    processed.push(unit);
  }
  summary.blocked = rejected.length;
  atomic(resolve(root, "logs/rejected-units.json"), rejected);
  checkpoint("STRUCTURE_VALIDATED"); checkpoint("CONTENT_VALIDATED"); checkpoint("DEDUPLICATED");
  if (mode === "check") { atomic(resolve(root, "logs/course-pipeline-summary.json"), summary); return { summary, rejected }; }
  const newlyReleased = accepted.map(u => ({ ...hubUnit(u), status: "published" as const,
    validation: { pipeline: VERSION, checks: [state.units[u.id].quality, "structure", "duplicate-check"] } }));
  const units: CourseRelease["units"] = [...newlyReleased];
  const revokedIds = new Set(entries.filter(e => ["rejected", "archived"].includes(e.original.status)).map(e => e.original.id));
  if (priorRelease) {
    verifyRelease(priorRelease, root);
    for (const old of priorRelease.units) {
      if (revokedIds.has(old.id)) continue;
      const current = units.find(u => u.id === old.id);
      if (current && hash({ ...current, validation: undefined }) !== hash({ ...old, validation: undefined }))
        throw Error(`Published immutable ID changed: ${old.id}; create a new version instead`);
      // Failed new revisions must not remove the previous verified release.
      if (!current && !units.some(u => u.logicalId === old.logicalId && (u.version ?? 1) > (old.version ?? 1))) units.push(old);
    }
  }
  for (const old of legacyReleased) {
    if (revokedIds.has(old.id)) continue;
    const current = units.find(u => u.id === old.id);
    if (current && hash({ ...current, validation: undefined }) !== hash({ ...old, validation: undefined }))
      throw Error(`Legacy published ID changed: ${old.id}; create a new version instead`);
    if (!current) units.push(old);
  }
  units.sort(compareUnits);
  // Canonical curriculum identifiers define navigation; immutable unit IDs remain evidence keys.
  const index = units.map(u => ({ id: u.id, subjectId: u.subjectId, language: u.language, topicId: u.officialTopicId,
    skillId: u.skillId, route: routeFor(u) }));
  const release: CourseRelease = { schemaVersion: 1, releaseId: hash({ units, index }), units, index };
  verifyRelease(release, root);
  if (priorRelease?.releaseId !== release.releaseId) atomic(releasePath, release);
  state.releaseId = release.releaseId; checkpoint("REGISTERED");
  const builtPath = resolve(root, "dist/course-content/release.json");
  const buildHash = hash([release.releaseId, dependencyHash, ...["package.json", "package-lock.json", "server.ts", "Dockerfile", "course-pipeline.config.json"].map(p => existsSync(resolve(root, p)) ? readFileSync(resolve(root, p), "utf8") : "")]);
  const built = state.builtHash === buildHash && existsSync(builtPath) && json<CourseRelease>(builtPath).releaseId === release.releaseId;
  if (!built) {
    const packageFile = resolve(root, "package.json");
    if (existsSync(packageFile)) {
      const scripts = json<{ scripts?: Record<string, string> }>(packageFile).scripts ?? {};
      if (scripts.prebuild || scripts.postbuild || /firestore|firebase deploy|seed|migrat/i.test(scripts.build ?? ""))
        throw Error("Unaudited build lifecycle hook: content publishing may not invoke database migrations or seeding");
    }
    if (options.build) options.build();
    else {
      const result = spawnSync(process.execPath, [resolve(root, "node_modules/npm/bin/npm-cli.js"), "run", "build"], { cwd: root, stdio: "inherit" });
      // Node distributions normally keep npm outside node_modules; use npm_execpath from npm run.
      if (result.status !== 0) throw Error("Production build failed");
    }
  }
  if (!existsSync(builtPath) || json<CourseRelease>(builtPath).releaseId !== release.releaseId) throw Error("Build does not contain the registered course release");
  state.builtHash = buildHash;
  summary.build = "PASS"; checkpoint("BUILT");
  atomic(resolve(root, "logs/course-pipeline-summary.json"), summary);
  if (state.deployedId !== buildHash) {
    try {
      if (options.deploy) await options.deploy(release); else await deployHosting(root);
    } catch (error) {
      summary.deploy = "BLOCKED/FAIL";
      atomic(resolve(root, "logs/course-pipeline-summary.json"), { ...summary, failure: (error as Error).message });
      throw error;
    }
    state.deployedId = buildHash;
  }
  summary.deploy = "PASS"; checkpoint("DEPLOYED");
  try { if (options.verify) await options.verify(release); else await verifyRemote(root, release); }
  catch (error) {
    summary.verify = "FAIL"; atomic(resolve(root, "logs/course-pipeline-summary.json"), { ...summary, failure: (error as Error).message }); throw error;
  }
  state.verifiedId = release.releaseId;
  for (const unit of accepted) state.units[unit.id].publishedHash = contentDigest(unit);
  summary.verify = "PASS"; summary.published = units.length; checkpoint("VERIFIED");
  atomic(resolve(root, "logs/course-pipeline-summary.json"), summary);
  return { summary, rejected };
}
function config(root: string): Config {
  const path = resolve(root, "course-pipeline.config.json");
  return existsSync(path) ? json<Config>(path) : {};
}
async function deployHosting(root: string) {
  const deployment = config(root).deploy;
  if (!deployment) throw Error("DEPLOY NOT CONFIGURED: add the current hosting target in course-pipeline.config.json");
  // Switching the provider without its previous publications would silently remove course content.
  if (!existsSync(resolve(root, "server/contentFactory/data/legacy-published.json")))
    throw Error("LEGACY MIGRATION REQUIRED: import a verified offline publication export before replacing the production provider; no Firestore fetch will be performed");
  if (deployment.provider === "cloud-run") {
    if (![deployment.project, deployment.service, deployment.region].every(s => /^[a-zA-Z0-9_-]+$/.test(s))) throw Error("Invalid Cloud Run target");
    // Fixed provider command, not an arbitrary shell hook. Existing service identity/secrets/IAM remain configured on Cloud Run.
    const command = process.platform === "win32" ? "gcloud.cmd" : "gcloud";
    const result = spawnSync(command, ["run", "deploy", deployment.service, "--source", ".", "--project", deployment.project,
      "--region", deployment.region, "--quiet"], { cwd: root, stdio: "inherit", shell: process.platform === "win32" });
    if (result.status !== 0) throw Error("Cloud Run deployment failed: gcloud CLI and authenticated deployment credentials are required");
    return;
  }
  if (![deployment.project, deployment.site].every(s => /^[a-zA-Z0-9_-]+$/.test(s))) throw Error("Invalid Hosting target");
  const firebase = json<{ hosting: any }>(resolve(root, "firebase.json"));
  const targets = Array.isArray(firebase.hosting) ? firebase.hosting : [firebase.hosting];
  const target = targets.find((h: any) => h?.target === deployment.site);
  if (!target || target.predeploy || target.postdeploy || target.public !== "dist")
    throw Error("Hosting must deploy dist with no unreviewed pre/post-deploy hooks");
  // Hosting only. No functions, firestore rules/indexes, seeding or content reads/writes.
  const executable = resolve(root, "node_modules/firebase-tools/lib/bin/firebase.js");
  const result = spawnSync(process.execPath, [executable, "deploy", "--only", `hosting:${deployment.site}`, "--project", deployment.project, "--non-interactive"], { cwd: root, stdio: "inherit" });
  if (result.status !== 0) throw Error("Hosting deployment failed");
}
async function verifyRemote(root: string, release: CourseRelease) {
  const deployment = config(root).deploy;
  if (!deployment?.url || !/^https:\/\//.test(deployment.url)) throw Error("Published HTTPS URL is not configured");
  const url = new URL(deployment.url);
  if (/firestore|googleapis\.com/i.test(url.hostname)) throw Error("Not a hosting URL");
  const response = await fetch(new URL(`/course-content/release.json?v=${release.releaseId}`, url), { signal: AbortSignal.timeout(30000), redirect: "error" });
  if (!response.ok || !response.headers.get("content-type")?.includes("application/json")) throw Error("Published release is not JSON");
  const actual = await response.json() as CourseRelease;
  verifyRelease(actual, root);
  if (actual.releaseId !== release.releaseId) throw Error("Frontend/content deployment version mismatch");
  for (const subject of new Set(actual.units.map(u => u.subjectId))) {
    const page = await fetch(new URL(`/learn/${encodeURIComponent(subject)}`, url), { signal: AbortSignal.timeout(30000), redirect: "error" });
    if (!page.ok || !page.headers.get("content-type")?.includes("text/html")) throw Error(`Published course route failed: ${subject}`);
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const reviewerSettings = config(process.cwd()).reviewer;
  const review = reviewerSettings && !process.argv.includes("--dry-run")
    ? await (await import("./courseReviewer")).createReviewer(process.cwd(), reviewerSettings) : undefined;
  runPipeline({ mode: (process.argv[2] ?? "check") as Options["mode"], dryRun: process.argv.includes("--dry-run"),
    reviewer: review?.reviewer, reviewerVersion: review?.version,
    build: () => {
      const npm = process.env.npm_execpath;
      if (!npm) throw Error("Run the pipeline through npm run course:publish");
      if (spawnSync(process.execPath, [npm, "run", "build"], { stdio: "inherit" }).status !== 0) throw Error("Production build failed");
    } }).then(result => console.log(JSON.stringify(result.summary, null, 2))).catch(error => { console.error((error as Error).message); process.exitCode = 1; });
}
