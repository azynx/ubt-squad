import test from 'node:test';
import assert from 'node:assert/strict';
import { BATCH_CATALOG } from '../server/contentFactory/batchCatalog.generated';
import { batchReport, approveBatchChunk, publishBatchChunk } from '../server/contentFactory/batches';
import { buildDuplicateIndex } from '../server/contentFactory/validation';
import type { FactoryUnit } from '../server/contentFactory/types';

test('history-a batch transitions from needs_review -> approved -> published in safe bounded chunks', () => {
  const entry = BATCH_CATALOG.find(e => e.manifest.key === 'history-a')!;
  assert.ok(entry, 'history-a entry must exist in catalog');

  let currentUnits: readonly FactoryUnit[] = structuredClone(entry.seeds);
  const now = '2026-10-10T12:00:00Z';
  const index = buildDuplicateIndex(currentUnits);

  // Step 1: Initial state - needs review
  let report = batchReport(entry, currentUnits, now, index);
  assert.equal(report.totalUnits, 274);
  assert.equal(report.needsReview, 274);
  assert.equal(report.approved, 0);
  assert.equal(report.published, 0);
  assert.equal(report.approvalReady, true);
  assert.equal(report.publicationReady, false);
  assert.equal(report.blockers.length, 0);

  // Step 2: Approve all units in 80-unit bounded chunks
  const warnings = report.warnings;
  while (report.needsReview > 0) {
    const chunk = approveBatchChunk(
      entry,
      currentUnits,
      { reviewToken: report.reviewToken, note: 'Reviewed and verified by founder for release', acknowledgedWarnings: warnings },
      'founder_1',
      now
    );
    assert.ok(chunk.length <= 80 && chunk.length > 0);
    const chunkMap = new Map(chunk.map(u => [u.id, u]));
    currentUnits = currentUnits.map(u => chunkMap.get(u.id) || u);
    report = batchReport(entry, currentUnits, now, index);
  }

  // Step 3: Verified fully approved state
  assert.equal(report.needsReview, 0);
  assert.equal(report.approved, 274);
  assert.equal(report.published, 0);
  assert.equal(report.approvalReady, false);
  assert.equal(report.publicationReady, true);
  assert.equal(report.blockers.length, 0);

  // Step 4: Publish in 80-unit bounded chunks
  let publishedTotal = 0;
  while (report.approved > 0) {
    const previousPublished = report.published;
    const chunk = publishBatchChunk(
      entry,
      currentUnits,
      { reviewToken: report.reviewToken, note: 'Reviewed and confirmed publication of approved batch', acknowledgedWarnings: warnings },
      'founder_1',
      now
    );
    assert.ok(chunk.length <= 80 && chunk.length > 0);
    publishedTotal += chunk.length;
    const chunkMap = new Map(chunk.map(u => [u.id, u]));
    currentUnits = currentUnits.map(u => chunkMap.get(u.id) || u);
    report = batchReport(entry, currentUnits, now, index);
    assert.ok(report.published > previousPublished);
  }

  // Step 5: Fully published
  assert.equal(publishedTotal, 274);
  assert.equal(report.published, 274);
  assert.equal(report.approved, 0);
  assert.equal(report.needsReview, 0);
  assert.equal(report.publicationReady, false);
  assert.equal(report.blockers.length, 0);
});

test('publishBatchChunk rejects short note or unacknowledged warnings', () => {
  const entry = BATCH_CATALOG.find(e => e.manifest.key === 'history-a')!;
  let currentUnits: readonly FactoryUnit[] = structuredClone(entry.seeds);
  const now = '2026-10-10T12:00:00Z';
  const index = buildDuplicateIndex(currentUnits);

  // Approve first chunk
  let report = batchReport(entry, currentUnits, now, index);
  const chunk = approveBatchChunk(
    entry,
    currentUnits,
    { reviewToken: report.reviewToken, note: 'Reviewed and verified by founder for release', acknowledgedWarnings: report.warnings },
    'founder_1',
    now
  );
  const chunkMap = new Map(chunk.map(u => [u.id, u]));
  currentUnits = currentUnits.map(u => chunkMap.get(u.id) || u);
  report = batchReport(entry, currentUnits, now, index);

  // Short note (< 12 chars)
  assert.throws(() => {
    publishBatchChunk(
      entry,
      currentUnits,
      { reviewToken: report.reviewToken, note: 'short', acknowledgedWarnings: report.warnings },
      'founder_1',
      now
    );
  }, /substantive founder publication note/i);

  // Unacknowledged warnings
  assert.throws(() => {
    publishBatchChunk(
      entry,
      currentUnits,
      { reviewToken: report.reviewToken, note: 'A valid publication note with sufficient length', acknowledgedWarnings: [] },
      'founder_1',
      now
    );
  }, /Batch is not publication-ready|Acknowledge all current batch validation warnings/i);
});

test('publishBatchChunk rejects stale reviewToken', () => {
  const entry = BATCH_CATALOG.find(e => e.manifest.key === 'history-a')!;
  assert.throws(() => {
    publishBatchChunk(
      entry,
      entry.seeds,
      { reviewToken: 'stale_token_123', note: 'Valid note for publication with more than 12 chars', acknowledgedWarnings: [] },
      'founder_1',
      '2026-10-10T12:00:00Z'
    );
  }, /Batch changed; reload its current audit report/i);
});
