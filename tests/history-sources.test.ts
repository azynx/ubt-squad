import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync, readdirSync } from "node:fs";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  historyManifests,
  historyManifest,
  historyAsset,
} from "../src/features/historySources/registry";
import {
  canRenderHistoryAsset,
  canPreviewHistoryAsset,
  manifestAssets,
  safeLocalMedia,
  safeSourceUrl,
} from "../src/features/historySources/policy";
import { HISTORY_PILOT_UNITS } from "../src/features/subjectHub/historyPilot";
import { unitErrors } from "../src/features/subjectHub/contentValidation";
import { sessionEvidence } from "../src/features/subjectHub/sessionEvidence";
import { ContentRenderer } from "../src/features/subjectHub/ContentRenderer";
const pilot = historyManifests[0],
  assets = manifestAssets(pilot);
test("one complete pilot, mapped to its reviewed official topic only", () => {
  assert.equal(historyManifests.length, 1);
  assert.equal(
    readdirSync("src/features/historySources/historyAssets").length,
    1,
  );
  assert.equal(historyManifest("history@2026/topic/11"), pilot);
  assert.equal(historyManifest("world_history@2026/topic/11"), undefined);
  assert.equal(assets.length, 7);
  assert.equal(pilot.figures.length, 2);
  assert.equal(pilot.maps.length, 2);
  assert.equal(pilot.artifacts.length, 2);
  for (const a of assets) {
    assert.ok(safeLocalMedia(a.localFilename));
    assert.ok(safeSourceUrl(a.sourcePage));
    assert.ok(safeSourceUrl(a.licenseUrl));
    assert.ok(a.creator && a.attribution && a.license && a.retrievedAt);
    assert.ok(a.authenticityNote.kk && a.authenticityNote.ru);
    assert.ok(
      a.citations.every((id) => pilot.citations.some((c) => c.id === id)),
    );
    for (const f of [
      a.localFilename!,
      ...(a.renditions ?? []).map((r) => r.filename),
    ]) {
      assert.ok(existsSync("public" + f));
      assert.ok(statSync("public" + f).size < 300000);
    }
  }
});
test("synthetic images are explicitly allowed only for development review, never production", () => {
  for (const a of assets.filter(
    (a) => a.assetType === "generated_reconstruction",
  )) {
    assert.equal(canRenderHistoryAsset(a), false);
    assert.equal(canPreviewHistoryAsset(a), false);
    assert.equal(canPreviewHistoryAsset(a, true), true);
    assert.equal(a.review?.historicalApproved, false);
    assert.equal(
      canPreviewHistoryAsset({ ...a, draftPreviewAllowed: false }, true),
      false,
    );
    assert.equal(
      canPreviewHistoryAsset(
        { ...a, localFilename: "https://example.com/photo.jpg" },
        true,
      ),
      false,
    );
  }
  for (const a of assets.filter(
    (a) => a.assetType !== "generated_reconstruction",
  ))
    assert.equal(canRenderHistoryAsset(a), true, a.id);
});
test("publication fails closed for missing rights, receipts and unsafe URLs", () => {
  const a = historyAsset("chu-river")!;
  for (const bad of [
    { ...a, usageAllowed: false },
    { ...a, review: undefined },
    { ...a, creator: "unknown" },
    { ...a, sourcePage: "javascript:alert(1)" },
    { ...a, localFilename: "/history-media/../private.jpg" },
    { ...a, reviewStatus: "needs_rights_review" as const },
  ])
    assert.equal(canRenderHistoryAsset(bad), false);
  assert.equal(safeSourceUrl("http://example.com"), undefined);
  assert.equal(safeLocalMedia("/story/covers/anything.jpg"), false);
});
test("modern photographs and maps cannot masquerade as medieval artifacts or exact 1465 borders", () => {
  for (const a of pilot.artifacts) {
    assert.equal(a.assetType, "real_photo");
    assert.equal(a.depictionKind, "modern_photo");
  }
  assert.equal(historyAsset("chu-river")?.license, "CC BY-SA 3.0");
  assert.ok(historyAsset("chu-river")?.changes);
  assert.equal(
    historyAsset("khanate-overview")?.mapCategory,
    "modern_educational",
  );
  assert.equal(historyAsset("foundation-context-map")?.boundaries, "not_shown");
  assert.match(
    readFileSync("public/history-media/foundation-context.svg", "utf8"),
    /<svg/,
  );
  assert.equal(pilot.presentation?.hotspots.length, 4);
  assert.equal(pilot.presentation?.timeline.length, 3);
});
test("six bilingual LEARN units validate; consuming them creates no fabricated assessment evidence", () => {
  assert.equal(HISTORY_PILOT_UNITS.length, 12);
  for (const language of ["kk", "ru"]) {
    const units = HISTORY_PILOT_UNITS.filter((u) => u.language === language);
    assert.equal(units.length, 6);
    for (const u of units) {
      assert.deepEqual(unitErrors(u, "2026-10-09"), []);
      assert.equal(u.action, "learn");
      assert.equal(u.officialTopicId, "history@2026/topic/11");
      const html = renderToStaticMarkup(
        React.createElement(ContentRenderer, {
          unit: u,
          language: u.language,
          showEvidence: false,
        }),
      );
      assert.match(html, /data-history-block/);
    }
    const evidence = sessionEvidence(
      "student",
      {
        sessionId: "pilot_session_123",
        unitIds: units.map((u) => u.id),
        submissions: [],
      },
      units,
      "2026-10-09T10:00:00Z",
    );
    assert.equal(evidence.length, 6);
    assert.ok(
      evidence.every(
        (e) =>
          e.eventType === "explanation" &&
          e.correct === undefined &&
          e.questionId === undefined,
      ),
    );
  }
  const u = HISTORY_PILOT_UNITS[0];
  assert.ok(
    unitErrors({ ...u, subjectId: "world_history" }, "2026-10-09").includes(
      "Invalid history pilot renderer",
    ),
  );
});
