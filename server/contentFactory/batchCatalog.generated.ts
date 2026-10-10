// Generated from batch-manifests/*.json; add a manifest, then rebuild.
import type { BatchCatalogEntry } from "./batchTypes";
import manifest0 from "./batch-manifests/history-a.json";
import audit0 from "./data/history-batch-a-audit.json";
import seeds0 from "./data/history-batch-a.json";
import manifest1 from "./batch-manifests/math-a.json";
import audit1 from "./../../docs/math-course/batch-a-review/editorial-audit.json";
import seeds1 from "./data/math-batch-a-drafts.json";
import manifest2 from "./batch-manifests/math-b.json";
import audit2 from "./../../docs/math-course/batch-b-review/editorial-audit.json";
import seeds2 from "./data/math-batch-b-drafts.json";
import manifest3 from "./batch-manifests/math-c.json";
import audit3 from "./../../docs/math-course/batch-c-review/editorial-audit.json";
import seeds3 from "./data/math-batch-c-drafts.json";
export const BATCH_CATALOG = [
  { manifest: manifest0, audit: audit0, seeds: seeds0 },
  { manifest: manifest1, audit: audit1, seeds: seeds1 },
  { manifest: manifest2, audit: audit2, seeds: seeds2 },
  { manifest: manifest3, audit: audit3, seeds: seeds3 }
] as unknown as readonly BatchCatalogEntry[];
