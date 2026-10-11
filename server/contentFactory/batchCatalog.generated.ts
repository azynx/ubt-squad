// Generated from batch-manifests/*.json; add a manifest, then rebuild.
import type { BatchCatalogEntry } from "./batchTypes";
import manifest0 from "./batch-manifests/history-a.json";
import audit0 from "./data/history-batch-a-audit.json";
import seeds0 from "./data/history-batch-a.json";
import manifest1 from "./batch-manifests/history-b.json";
import audit1 from "./data/history-batch-b-audit.json";
import seeds1 from "./data/history-batch-b.json";
import manifest2 from "./batch-manifests/history-c.json";
import audit2 from "./data/history-batch-c-audit.json";
import seeds2 from "./data/history-batch-c.json";
import manifest3 from "./batch-manifests/math-a.json";
import audit3 from "./../../docs/math-course/batch-a-review/editorial-audit.json";
import seeds3 from "./data/math-batch-a-drafts.json";
import manifest4 from "./batch-manifests/math-b.json";
import audit4 from "./../../docs/math-course/batch-b-review/editorial-audit.json";
import seeds4 from "./data/math-batch-b-drafts.json";
import manifest5 from "./batch-manifests/math-c.json";
import audit5 from "./../../docs/math-course/batch-c-review/editorial-audit.json";
import seeds5 from "./data/math-batch-c-drafts.json";
import manifest6 from "./batch-manifests/math-d.json";
import audit6 from "./../../docs/math-course/batch-d-review/editorial-audit.json";
import seeds6 from "./data/math-batch-d-drafts.json";
import manifest7 from "./batch-manifests/math-e.json";
import audit7 from "./../../docs/math-course/batch-e-review/editorial-audit.json";
import seeds7 from "./data/math-batch-e-drafts.json";
export const BATCH_CATALOG = [
  { manifest: manifest0, audit: audit0, seeds: seeds0 },
  { manifest: manifest1, audit: audit1, seeds: seeds1 },
  { manifest: manifest2, audit: audit2, seeds: seeds2 },
  { manifest: manifest3, audit: audit3, seeds: seeds3 },
  { manifest: manifest4, audit: audit4, seeds: seeds4 },
  { manifest: manifest5, audit: audit5, seeds: seeds5 },
  { manifest: manifest6, audit: audit6, seeds: seeds6 },
  { manifest: manifest7, audit: audit7, seeds: seeds7 }
] as unknown as readonly BatchCatalogEntry[];
