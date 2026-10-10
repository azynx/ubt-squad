import type { FactoryUnit } from "./types";

/** Repository-owned identity list, independent of the mutable review queue. */
export interface BatchManifest {
  schemaVersion: 1;
  key: string;
  subjectId: string;
  batchId: string;
  language: "kk" | "ru";
  requiredUnitIds: string[];
  requiredSkillIds: string[];
  unitsFile: string;
  auditFile: string;
  auditMapping: { unitsField: string; blockersField: string; dateField: string | null };
}
export interface BatchCatalogEntry {
  manifest: BatchManifest;
  audit: unknown | null;
  seeds: readonly FactoryUnit[];
}
export interface AuditedBatchReport {
  key: string;
  subjectId: string;
  subjectName: { kk: string; ru: string };
  batchId: string;
  language: "kk" | "ru";
  skills: number;
  totalUnits: number;
  existingUnits: number;
  auditedUnits: number;
  needsReview: number;
  approved: number;
  published: number;
  digestMatches: number;
  changedSinceAudit: number;
  visualUnits: number;
  auditDate: string | null;
  auditFile: string;
  auditExists: boolean;
  approvalReady: boolean;
  publicationReady: boolean;
  blockers: string[];
  warnings: string[];
  reviewToken: string;
}
