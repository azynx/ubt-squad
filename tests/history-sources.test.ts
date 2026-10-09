import { test } from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ContentRenderer } from "../src/features/subjectHub/ContentRenderer";
import { SEED_LEARNING_UNITS } from "../src/features/subjectHub/seedContent";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import {
  historyManifests,
  historyAsset,
} from "../src/features/historySources/registry";
import {
  canRenderHistoryAsset,
  manifestAssets,
  safeLocalMedia,
  safeSourceUrl,
} from "../src/features/historySources/policy";
import { ALL_HISTORY_TOPICS } from "../src/data/questionBank/topicStructure";
import { OFFICIAL_SPECIFICATIONS } from "../src/curriculum/specifications";
import type { HistoryAsset } from "../src/features/historySources/types";
import { blockPrivateArtifacts } from "../server/privateArtifacts";
const approved = () => structuredClone(historyAsset("chronicle-landscape")!);
test("one manifest for every bank and official history topic; empty means no invented media", () => {
  const ids = historyManifests.map((m) => m.topicId);
  assert.equal(new Set(ids).size, ids.length);
  const topics = [
    ...ALL_HISTORY_TOPICS.map((t) => t.id),
    ...OFFICIAL_SPECIFICATIONS.filter((s) =>
      s.subjectId.includes("history"),
    ).flatMap((s) => s.sections.flatMap((s) => s.topics.map((t) => t.id))),
  ];
  for (const topic of topics) assert.ok(ids.includes(topic), topic);
  assert.equal(
    readdirSync("src/features/historySources/historyAssets").length,
    historyManifests.length,
  );
  const assets = historyManifests.flatMap(manifestAssets);
  assert.equal(new Set(assets.map((a) => a.id)).size, assets.length);
  for (const manifest of historyManifests) {
    for (const group of ["figures", "maps", "artifacts", "documents"] as const)
      assert.ok(Array.isArray(manifest[group]));
    for (const asset of manifestAssets(manifest)) {
      assert.equal(asset.topicId, manifest.topicId);
      for (const field of [
        "id",
        "topicId",
        "assetType",
        "title",
        "sourceName",
        "sourcePage",
        "creator",
        "dateOrPeriod",
        "license",
        "attribution",
        "usageAllowed",
        "authenticityNote",
        "reviewStatus",
      ])
        assert.ok(field in asset, field);
      for (const ref of asset.citations)
        assert.ok(manifest.citations.some((c) => c.id === ref));
      for (const field of [
        "title",
        "dateOrPeriod",
        "authenticityNote",
      ] as const) {
        assert.ok(asset[field].kk);
        assert.ok(asset[field].ru);
      }
      if (canRenderHistoryAsset(asset) && asset.localFilename)
        assert.ok(existsSync("public" + asset.localFilename));
    }
    for (const c of manifest.citations) {
      assert.ok(safeSourceUrl(c.sourcePage));
      assert.equal(c.mediaReuse, "reference_only");
    }
  }
});
test("status alone, unknown rights and incomplete review never authorize display", () => {
  assert.ok(canRenderHistoryAsset(approved()));
  for (const status of [
    "verified_reference_only",
    "needs_rights_review",
    "needs_historical_review",
    "rejected",
  ] as const) {
    const a = approved();
    a.reviewStatus = status;
    assert.equal(canRenderHistoryAsset(a), false);
  }
  const a = approved();
  a.usageAllowed = false;
  assert.equal(canRenderHistoryAsset(a), false);
  const b = approved();
  delete b.review;
  assert.equal(canRenderHistoryAsset(b), false);
  const c = approved();
  c.license = "Unknown";
  assert.equal(canRenderHistoryAsset(c), false);
  const d = approved();
  d.review!.historicalApproved = false;
  assert.equal(canRenderHistoryAsset(d), false);
  assert.equal(canRenderHistoryAsset(undefined), false);
  assert.equal(canRenderHistoryAsset({} as HistoryAsset), false);
});
test("AI reconstruction requires an explicit manual editorial receipt and stays distinct from photos", () => {
  const a = approved();
  a.assetType = "generated_reconstruction";
  a.depictionKind = "ai_reconstruction";
  a.reviewStatus = "generated_reconstruction";
  a.inlineKey = undefined;
  a.localFilename = "/history-media/test.webp";
  a.sourcePage = "https://example.org/source";
  a.licenseUrl = "https://example.org/license";
  assert.equal(canRenderHistoryAsset(a), false);
  a.review!.method = "manual_editorial";
  assert.equal(canRenderHistoryAsset(a), true);
  a.assetType = "real_photo";
  a.reviewStatus = "verified_reusable";
  assert.equal(canRenderHistoryAsset(a), false);
  a.depictionKind = "historical_artwork";
  assert.equal(canRenderHistoryAsset(a), false);
  a.depictionKind = "modern_photo";
  assert.equal(canRenderHistoryAsset(a), true);
});
test("no hotlinks, traversal, unsupported inline renderer or unsafe source links", () => {
  for (const path of [
    "https://images.example.org/a.jpg",
    "//example.org/a.jpg",
    "/history-media/../a.jpg",
    "/history-media/a.jpg?x=1",
    "/story/covers/a.jpg",
  ])
    assert.equal(safeLocalMedia(path), false);
  for (const url of [
    "javascript:alert(1)",
    "data:text/html,test",
    "http://example.org",
    "https://user:pass@example.org",
    "//example.org",
  ])
    assert.equal(safeSourceUrl(url), undefined);
  const a = approved();
  a.inlineKey = "unknown" as HistoryAsset["inlineKey"];
  assert.equal(canRenderHistoryAsset(a), false);
  a.inlineKey = undefined;
  a.localFilename = "https://example.org/image.jpg";
  assert.equal(canRenderHistoryAsset(a), false);
});
test("Khanate foundation cannot accidentally use a XVI-century Commons map or arbitrary museum artifact", () => {
  const map = historyAsset("commons-khanate-16c")!;
  assert.equal(map.usageAllowed, false);
  assert.equal(canRenderHistoryAsset(map), false);
  assert.match(map.dateOrPeriod.ru, /XVI/);
  assert.match(map.authenticityNote.ru, /Не карта 1465/);
  assert.equal(map.localFilename, undefined);
  const manifest = historyManifests.find(
    (m) => m.topicId === "khanate_foundation",
  )!;
  assert.deepEqual(manifest.artifacts, []);
  assert.deepEqual(manifest.figures, []);
  const own = historyAsset("khanate-context")!;
  assert.equal(own.mapCategory, "squad_educational");
  assert.equal(own.boundaries, "not_shown");
  assert.ok(canRenderHistoryAsset(own));
  const legacy = historyAsset("legacy-history-cover")!;
  assert.equal(legacy.assetType, null);
  assert.equal(canRenderHistoryAsset(legacy), false);
  assert.equal(
    existsSync("public/story/covers/kazakhstan-history-cover.jpg"),
    false,
  );
});
test("quarantined assets are blocked even through Vite fs and encoded paths", () => {
  for (const path of [
    "/docs/history/quarantine/a.jpg",
    "/@fs/C:/repo/docs/history/quarantine/a.jpg",
    "/docs%2Fhistory%2Fquarantine%2Fa.jpg",
  ]) {
    let status = 0,
      next = false;
    blockPrivateArtifacts(
      { path } as any,
      { sendStatus: (s: number) => (status = s) } as any,
      () => {
        next = true;
      },
    );
    assert.equal(status, 404);
    assert.equal(next, false);
  }
});

test("history lesson renderer consumes matching manifest without leaking it into other topics or assessments", () => {
  const template = SEED_LEARNING_UNITS.find((u) => u.action === "learn")!;
  const unit = {
    ...template,
    subjectId: "history",
    evidenceTopicId: "khanate_foundation",
  };
  const render = (value: typeof unit) =>
    renderToStaticMarkup(
      React.createElement(ContentRenderer, { unit: value, language: "ru" }),
    );
  assert.match(render(unit), /data-history-asset="khanate-context"/);
  assert.doesNotMatch(
    render({ ...unit, evidenceTopicId: "stone_age" }),
    /data-history-asset="khanate-context"/,
  );
  assert.doesNotMatch(
    render({ ...unit, subjectId: "math" }),
    /data-history-asset="khanate-context"/,
  );
  assert.doesNotMatch(
    render({ ...unit, action: "apply" }),
    /data-history-asset="khanate-context"/,
  );
});

test("canonical history feedback can show sources after submission without adding pre-answer clues", () => {
  const template = SEED_LEARNING_UNITS.find((u) => u.action === "learn")!;
  const unit = {
    ...template,
    subjectId: "history",
    evidenceTopicId: "khanate_foundation",
    action: "apply" as const,
  };
  assert.doesNotMatch(
    renderToStaticMarkup(
      React.createElement(ContentRenderer, { unit, language: "kk" }),
    ),
    /data-history-asset="khanate-context"/,
  );
  assert.match(
    renderToStaticMarkup(
      React.createElement(ContentRenderer, {
        unit,
        language: "kk",
        showEvidence: true,
      }),
    ),
    /data-history-asset="khanate-context"/,
  );
});
