import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync, readdirSync, rmSync, copyFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { resolve, dirname } from "node:path";
import express from "express";
import { build } from "esbuild";
import { runPipeline, questionKey, verifyRelease, discover, type Options } from "../scripts/coursePipeline";
import { contentDigest, validateUnit } from "../server/contentFactory/validation";
import { pilotDrafts } from "../server/contentFactory/pilotDrafts";
import type { FactoryUnit } from "../server/contentFactory/types";
import { releasedUnits } from "../server/courseRelease";
import { createReviewer } from "../scripts/courseReviewer";
import { importLegacyCourse } from "../scripts/importLegacyCourse";
import { execFileSync } from "node:child_process";

const at = new Date().toISOString();
function fixture() {
  const root = mkdtempSync(resolve(tmpdir(), "squad-course-pipeline-"));
  const put = (path: string, value: unknown) => { const file = resolve(root, path); mkdirSync(dirname(file), { recursive: true }); writeFileSync(file, JSON.stringify(value, null, 2)); };
  const template = pilotDrafts().find(u => u.learningAction === "apply" && u.answerModel?.kind === "numeric")!;
  const unit = (name: string, value: number) => {
    const u = structuredClone(template);
    u.logicalId = `cf_fixture_${name}`; u.id = `${u.logicalId}_v1`;
    u.payload = { title: "Өрнектің мәні", body: `${value}+2 өрнегінің мәнін тап.`, prompt: "Есепте.",
      options: [{ id: "a", text: String(value + 2) }, { id: "b", text: String(value + 3) }, { id: "c", text: String(value - 2) }],
      correctAnswerIds: ["a"], feedback: `${value}+2 = ${value + 2}`, evidenceReference: `${value}+2` };
    u.answerModel = { kind: "numeric", expression: `${value}+2` }; return u;
  };
  const inventories: Record<string, FactoryUnit[]> = { A: [unit("a", 10)], B: [unit("b", 20)], C: [unit("c", 30)] };
  const save = (batch: string) => {
    const units = inventories[batch];
    put(`server/contentFactory/data/${batch}.json`, units);
    put(`server/contentFactory/data/${batch}-audit.json`, { blockers: [], date: "2026-10-11", units: units.map(u => ({ id: u.id, contentDigest: contentDigest(u) })) });
    put(`server/contentFactory/batch-manifests/${batch}.json`, { schemaVersion: 1, key: `fixture-${batch.toLowerCase()}`, subjectId: template.subjectId,
      batchId: batch, language: "kk", requiredUnitIds: units.map(u => u.id), requiredSkillIds: [...new Set(units.map(u => u.skillId))],
      unitsFile: `server/contentFactory/data/${batch}.json`, auditFile: `server/contentFactory/data/${batch}-audit.json`,
      auditMapping: { unitsField: "units", blockersField: "blockers", dateField: "date" } });
  };
  Object.keys(inventories).forEach(save);
  return { root, put, unit, inventories, save, cleanup: () => {
    assert.ok(resolve(root).startsWith(resolve(tmpdir(), "squad-course-pipeline-")));
    rmSync(root, { recursive: true, force: true });
  } };
}
function adapters(root: string) {
  let builds = 0, deployments = 0, verifications = 0;
  return { get counts() { return { builds, deployments, verifications }; }, options: {
    build: () => {
      builds++; mkdirSync(resolve(root, "dist/course-content"), { recursive: true });
      copyFileSync(resolve(root, "public/course-content/release.json"), resolve(root, "dist/course-content/release.json"));
    },
    deploy: async () => { deployments++; },
    verify: async (release) => { verifications++; verifyRelease(release, root); },
  } satisfies Partial<Options> };
}
test("A/B/C partial publication: valid/new/fixed release, exact duplicate once, critical blocked; zero Firebase dependencies", async () => {
  const f = fixture(), a = adapters(f.root);
  try {
    const first = await runPipeline({ root: f.root, mode: "publish", ...a.options });
    assert.equal(first.summary.published, 3);
    const added = f.unit("new", 40), duplicate = structuredClone(f.inventories.A[0]);
    duplicate.id = "cf_fixture_duplicate_v1"; duplicate.logicalId = "cf_fixture_duplicate"; duplicate.payload.title = "Басқа атау";
    const fixed = f.unit("fixed", 50); fixed.payload.title = `  ${fixed.payload.title}  `;
    const critical = f.unit("critical", 60); critical.payload.correctAnswerIds = ["a", "b"];
    f.inventories.C.push(added, duplicate, fixed, critical); f.save("C");
    const result = await runPipeline({ root: f.root, mode: "publish", ...a.options });
    assert.equal(result.summary.published, 5); assert.equal(result.summary.exactDuplicates, 1);
    assert.equal(result.summary.autoFixed, 1); assert.equal(result.summary.blocked, 2);
    assert.ok(result.rejected.find(r => r.id === critical.id)); assert.ok(result.rejected.find(r => r.id === duplicate.id));
    assert.equal(result.summary.firestoreReads, 0); assert.equal(result.summary.firestoreWrites, 0);
    const units = releasedUnits("math", "kk", f.root);
    assert.equal(units.length, 5); assert.equal(units.find(u => u.id === fixed.id)!.content.title, fixed.payload.title.trim());
    const repeat = await runPipeline({ root: f.root, mode: "resume", ...a.options });
    assert.equal(repeat.summary.checked, 0); assert.equal(repeat.summary.skippedCached, 7);
    assert.deepEqual(a.counts, { builds: 2, deployments: 2, verifications: 3 });
    // Bundle the executable dependency graph, not a hand-maintained counter.
    const compiled = await build({ entryPoints: ["scripts/coursePipeline.ts"], bundle: true, write: false, metafile: true, platform: "node", format: "esm", packages: "external" });
    assert.ok(Object.keys(compiled.metafile!.inputs).every(p => !/firebase|store\.ts|aiService/.test(p)));
    assert.doesNotMatch(compiled.outputFiles[0].text, /from ["']firebase|require\(["']firebase/);
  } finally { f.cleanup(); }
});
test("dry-run writes nothing; new future batch discovered; ID collision is a global failure", async () => {
  const f = fixture();
  try {
    f.inventories.D = [f.unit("d", 70)]; f.save("D");
    const result = await runPipeline({ root: f.root, mode: "publish", dryRun: true });
    assert.equal(result.summary.batches.length, 4); assert.ok(!existsSync(resolve(f.root, ".cache")));
    assert.ok(!existsSync(resolve(f.root, "logs"))); assert.ok(!existsSync(resolve(f.root, "public")));
    f.inventories.D.push(f.inventories.A[0]); f.save("D");
    await assert.rejects(runPipeline({ root: f.root }), /Duplicate\/missing unit ID/);
  } finally { f.cleanup(); }
});
test("review result resumes per unit, changed/audit/resource hashes invalidate cached review", async () => {
  const f = fixture(); let calls = 0;
  try {
    // No prior editorial evidence: the injected fixture reviewer has an independent exact-expression check.
    for (const b of ["A", "B", "C"]) f.put(`server/contentFactory/data/${b}-audit.json`, { blockers: ["new content"], units: [] });
    const reviewer: NonNullable<Options["reviewer"]> = async u => {
      calls++; if (calls === 2) throw Error("quota fixture");
      return { approved: !validateUnit(u, [], at).errors.length, confidence: 1, reasons: [], distinctFromCandidates: true };
    };
    await assert.rejects(runPipeline({ root: f.root, reviewer, reviewerVersion: "fixture" }), /quota fixture/);
    assert.equal(readdirSync(resolve(f.root, ".cache/course-pipeline/units")).length, 1);
    const resumed = await runPipeline({ root: f.root, reviewer, reviewerVersion: "fixture" });
    assert.equal(resumed.summary.skippedCached, 1); assert.equal(calls, 4);
    f.put("src/curriculum/test-dependency.json", { version: 2 });
    const changed = await runPipeline({ root: f.root, reviewer, reviewerVersion: "fixture" });
    assert.equal(changed.summary.checked, 3); assert.equal(calls, 7);
    f.inventories.A[0].payload.body += " Жаңа тұжырым."; f.put("server/contentFactory/data/A.json", f.inventories.A);
    const single = await runPipeline({ root: f.root, reviewer, reviewerVersion: "fixture" });
    assert.equal(single.summary.modified, 1); assert.equal(single.summary.checked, 1);
  } finally { f.cleanup(); }
});
test("unsigned new content, incomplete reviewer and tampered source context fail closed", async () => {
  const f = fixture();
  try {
    f.put("server/contentFactory/data/A-audit.json", { blockers: [], units: [] });
    const result = await runPipeline({ root: f.root }); assert.equal(result.summary.blocked, 1);
    const u = f.inventories.A[0];
    f.put("docs/context.json", { [u.id]: { digest: contentDigest(u), sources: [{ file: "docs/source.txt", sha256: "bad", anchor: "p1", excerpt: "fact" }] } });
    const review = createReviewer(f.root, { model: "fixture", contextFile: "docs/context.json" });
    const output = await review.reviewer(u, { digest: contentDigest(u), candidates: [] });
    assert.equal(output.approved, false);
    assert.ok(output.reasons.length);
    assert.equal(questionKey(u), questionKey({ ...u, skillId: "other", payload: { ...u.payload, title: "New title" } }));
  } finally { f.cleanup(); }
});
test("new canonical inventory units register without editing frozen audited manifest IDs", async () => {
  const f = fixture();
  try {
    const added = f.unit("additional", 90);
    f.inventories.A.push(added); f.put("server/contentFactory/data/A.json", f.inventories.A);
    execFileSync(process.execPath, [resolve("node_modules/tsx/dist/cli.mjs"), resolve("scripts/build-batch-catalog.ts")], { cwd: f.root });
    assert.match(readFileSync(resolve(f.root, "server/contentFactory/batchCatalog.generated.ts"), "utf8"), /data\/A.json/);
    const result = await runPipeline({ root: f.root });
    assert.equal(result.summary.total, 4); assert.equal(result.summary.blocked, 1);
    assert.equal(result.rejected[0].id, added.id); // Old audit never approves newly discovered content.
    assert.equal(JSON.parse(readFileSync(resolve(f.root, "server/contentFactory/batch-manifests/A.json"), "utf8")).requiredUnitIds.length, 1);
  } finally { f.cleanup(); }
});
test("offline migration accepts only genuine exact founder publication receipts, never queries Firestore", async () => {
  const f = fixture();
  try {
    const u = f.unit("legacy", 80); u.status = "published";
    f.put("export.json", [u]); assert.throws(() => importLegacyCourse(f.root, resolve(f.root, "export.json")), /Unverified/);
    u.reviewMetadata = ["approve", "publish"].map(operation => ({ operation: operation as "approve" | "publish", actorId: "fixture-founder", actorKind: "founder", at,
      note: "Actual fixture source-reviewed publication", contentDigest: contentDigest(u), acknowledgedWarnings: [] }));
    f.put("export.json", [u]); assert.equal(importLegacyCourse(f.root, resolve(f.root, "export.json")), 1);
    const a = adapters(f.root);
    const result = await runPipeline({ root: f.root, mode: "publish", ...a.options }); assert.equal(result.summary.published, 4);
    assert.ok(releasedUnits("math", "kk", f.root).some(v => v.id === u.id));
  } finally { f.cleanup(); }
});
test("blocked replacements retain previous verified content; immutable published IDs cannot be rewritten", async () => {
  const f = fixture(), a = adapters(f.root);
  try {
    await runPipeline({ root: f.root, mode: "publish", ...a.options });
    const before = releasedUnits("math", "kk", f.root).find(u => u.id === f.inventories.A[0].id)!;
    f.inventories.A[0].payload.body += " Unsourced new fact."; f.put("server/contentFactory/data/A.json", f.inventories.A);
    const result = await runPipeline({ root: f.root, mode: "publish", ...a.options });
    assert.equal(result.summary.blocked, 1); assert.deepEqual(releasedUnits("math", "kk", f.root).find(u => u.id === before.id), before);
    f.save("A");
    await assert.rejects(runPipeline({ root: f.root, mode: "publish", ...a.options }), /Published immutable ID changed/);
  } finally { f.cleanup(); }
});
test("explicit rejection invalidates cached approval and does not resurrect a released unit", async () => {
  const f = fixture(), a = adapters(f.root);
  try {
    await runPipeline({ root: f.root, mode: "publish", ...a.options });
    f.inventories.A[0].status = "rejected"; f.put("server/contentFactory/data/A.json", f.inventories.A);
    const result = await runPipeline({ root: f.root, mode: "publish", ...a.options });
    assert.equal(result.summary.modified, 1); assert.equal(result.summary.checked, 1); assert.equal(result.summary.published, 2);
    assert.ok(!releasedUnits("math", "kk", f.root).some(u => u.id === f.inventories.A[0].id));
  } finally { f.cleanup(); }
});
test("built static deployment serves real JSON and both subject routes without database calls", async () => {
  const f = fixture(); let server: ReturnType<express.Express["listen"]> | undefined;
  try {
    const app = express(); let url = "";
    const deployment = adapters(f.root);
    const result = await runPipeline({ root: f.root, mode: "publish", ...deployment.options,
      build: () => {
        deployment.options.build();
        writeFileSync(resolve(f.root, "dist/index.html"), '<!doctype html><main id="course"></main><script src="/course.js"></script>');
        writeFileSync(resolve(f.root, "dist/course.js"), 'fetch("/course-content/release.json").then(r=>r.json()).then(r=>document.querySelector("main").textContent=r.units.length+" learning units");');
      },
      deploy: async () => {
        app.use(express.static(resolve(f.root, "dist")));
        app.get("/learn/:subject", (_req, res) => res.sendFile(resolve(f.root, "dist/index.html")));
        server = app.listen(0); await new Promise<void>(r => server!.once("listening", r));
        url = `http://127.0.0.1:${(server.address() as any).port}`;
      },
      verify: async release => {
        const response = await fetch(`${url}/course-content/release.json`);
        assert.match(response.headers.get("content-type")!, /application\/json/);
        const actual = await response.json(); verifyRelease(actual, f.root); assert.equal(actual.releaseId, release.releaseId);
        for (const path of ["/learn/math", "/learn/history"]) {
          const page = await fetch(url + path); assert.equal(page.status, 200); assert.match(await page.text(), /course\.js/);
        }
      } });
    assert.equal(result.summary.verify, "PASS");
    assert.ok(!Object.keys(discover(f.root)).includes("firestore"));
  } finally { if (server) await new Promise<void>(r => server!.close(() => r())); f.cleanup(); }
});
