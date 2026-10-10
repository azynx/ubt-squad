import { curriculumSubject } from "../../src/curriculum/registry";
import { INTERNAL_SKILLS } from "../../src/curriculum/skills";
import type { FactoryUnit } from "./types";
import type { AuditedBatchReport, BatchCatalogEntry } from "./batchTypes";
import { buildDuplicateIndex, contentDigest, digest, validateUnit } from "./validation";
import { transition, mergeUnits } from "./workflow";
import { FactoryError } from "./errors";

export function batchReport(entry: BatchCatalogEntry, all: readonly FactoryUnit[], at: string,
  index = buildDuplicateIndex(all)): AuditedBatchReport {
  const m = entry.manifest, subject = curriculumSubject(m.subjectId);
  const blockers: string[] = [], warnings = new Set<string>();
  const required = new Set(m.requiredUnitIds), skillIds = new Set(m.requiredSkillIds);
  if (m.schemaVersion !== 1 || !subject || !["kk", "ru"].includes(m.language) ||
      !/^[a-z0-9][a-z0-9_-]{1,100}$/.test(m.key) || !/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,50}$/.test(m.batchId) ||
      !required.size || required.size !== m.requiredUnitIds.length ||
      !skillIds.size || skillIds.size !== m.requiredSkillIds.length ||
      m.requiredSkillIds.some(id => !INTERNAL_SKILLS.some(s => s.skillId === id && s.subjectId === m.subjectId)))
    blockers.push("Invalid batch manifest or curriculum scope");
  const audit = entry.audit as Record<string, unknown> | null;
  const auditExists = !!audit && typeof audit === "object" && !Array.isArray(audit);
  const audited = new Map<string, string>();
  let auditDate: string | null = null;
  if (!auditExists) blockers.push("Audit manifest missing");
  else {
    const rows = audit![m.auditMapping.unitsField];
    const unresolved = audit![m.auditMapping.blockersField];
    if (!(unresolved === 0 || (Array.isArray(unresolved) && unresolved.length === 0)))
      blockers.push("Audit has unresolved blockers or no explicit blocker outcome");
    if (!Array.isArray(rows)) blockers.push("Audit unit identities missing");
    else for (const row of rows) {
      if (!row || typeof row.id !== "string" || !required.has(row.id) ||
          typeof row.contentDigest !== "string" || !/^[a-f0-9]{64}$/.test(row.contentDigest) || audited.has(row.id)) {
        blockers.push("Invalid, duplicate or out-of-scope audit identity");
        continue;
      }
      audited.set(row.id, row.contentDigest);
    }
    const date = m.auditMapping.dateField ? audit![m.auditMapping.dateField] : undefined;
    if (typeof date === "string" && /^\d{4}-\d{2}-\d{2}(?:T.*)?$/.test(date) && Number.isFinite(Date.parse(date))) auditDate = date;
  }
  if (audited.size !== required.size) blockers.push("Not every required unit has an audited digest");
  const byId = new Map<string, FactoryUnit>();
  for (const u of all) if (required.has(u.id)) {
    if (byId.has(u.id)) blockers.push("Duplicate current unit identity");
    byId.set(u.id, u);
  }
  const units = [...byId.values()];
  if (units.length !== required.size) blockers.push("Required units missing from the current queue");
  let digestMatches = 0, changedSinceAudit = 0;
  for (const u of units) {
    if (!Number.isInteger(u.version) || u.version < 1 || u.id !== `${u.logicalId}_v${u.version}` ||
        !Number.isInteger(u.revision) || u.revision < 1)
      blockers.push(`${u.id}: invalid version or revision identity`);
    const hash = contentDigest(u), expected = audited.get(u.id);
    if (expected === hash) digestMatches++;
    else if (expected) {
      changedSinceAudit++;
      blockers.push(`${u.id}: content changed since audit`);
    }
    if (u.subjectId !== m.subjectId || u.language !== m.language || !skillIds.has(u.skillId))
      blockers.push(`${u.id}: subject, language or skill differs from manifest`);
    if (!["needs_review", "approved", "published"].includes(u.status)) blockers.push(`${u.id}: not in an approvable lifecycle state`);
    const validation = validateUnit(u, all, at, index);
    for (const error of validation.errors) blockers.push(`${u.id}: ${error}`);
    if (validation.duplicateIds.length) blockers.push(`${u.id}: exact duplicate content`);
    validation.warnings.forEach(w => warnings.add(w));
    const approval = [...u.reviewMetadata].reverse().find(r => r.operation === "approve");
    if (["approved", "published"].includes(u.status) && !(approval &&
      approval.actorKind === "founder" && approval.actorId && approval.contentDigest === hash))
      blockers.push(`${u.id}: matching founder approval receipt missing`);
    const publication = [...u.reviewMetadata].reverse().find(r => r.operation === "publish");
    if (u.status === "published" && !(publication && publication.actorKind === "founder" &&
        publication.actorId && publication.contentDigest === hash))
      blockers.push(`${u.id}: matching founder publication receipt missing`);
  }
  if (digestMatches !== required.size) blockers.push("Current content does not match every audited digest");
  if (new Set(units.map(u => u.skillId)).size !== skillIds.size) blockers.push("Required skills missing");
  const needsReview = units.filter(u => u.status === "needs_review").length;
  return {
    key: m.key, subjectId: m.subjectId, subjectName: subject?.name ?? {kk: m.subjectId, ru: m.subjectId},
    batchId: m.batchId, language: m.language, skills: skillIds.size, totalUnits: required.size,
    existingUnits: units.length, auditedUnits: audited.size, needsReview,
    approved: units.filter(u => u.status === "approved").length,
    published: units.filter(u => u.status === "published").length,
    digestMatches, changedSinceAudit,
    visualUnits: units.filter(u => u.payload.visual || u.payload.ancientVisual || u.payload.historyVisual).length,
    auditDate, auditFile: m.auditFile, auditExists,
    approvalReady: !blockers.length && needsReview > 0,
    publicationReady: !blockers.length && needsReview === 0 && units.some(u => u.status === "approved"),
    blockers: [...new Set(blockers)], warnings: [...warnings].sort(),
    reviewToken: digest({ manifest: m, audit: entry.audit, units: units.map(u => [u.id, u.logicalId, u.version, u.revision, u.status, contentDigest(u), u.reviewMetadata]) }),
  };
}

/** Publication is a separate founder command, with fresh validation inside the catalog transaction. */
export function publishBatchChunk(entry: BatchCatalogEntry, all: readonly FactoryUnit[],
  command: { reviewToken: string; note: string; acknowledgedWarnings: string[] }, actorId: string, at: string) {
  const index = buildDuplicateIndex(all), report = batchReport(entry, all, at, index);
  if (!actorId || !command || typeof command.note !== "string" || command.note.trim().length < 12 ||
      command.note.length > 3000 || !Array.isArray(command.acknowledgedWarnings) ||
      command.acknowledgedWarnings.some(w => typeof w !== "string"))
    throw new FactoryError("A substantive founder publication note and warning acknowledgement are required");
  if (command.reviewToken !== report.reviewToken) throw new FactoryError("Batch changed; reload its current audit report");
  if (report.blockers.length || report.needsReview || (!report.publicationReady && report.published !== report.totalUnits))
    throw new FactoryError("Batch is not publication-ready; inspect the current report");
  if (report.warnings.some(w => !command.acknowledgedWarnings.includes(w)))
    throw new FactoryError("Acknowledge all current batch validation warnings");
  const required = new Set(entry.manifest.requiredUnitIds), updates: FactoryUnit[] = [];
  let current = all;
  for (const u of all.filter(u => required.has(u.id) && u.status === "approved")) {
    const changed = transition(current, u.id, {operation:"publish", expectedRevision:u.revision,
      note:command.note, acknowledgedWarnings:command.acknowledgedWarnings}, {id:actorId,kind:"founder"}, at, index);
    // Replacing an older release also archives it. Count all writes against the bound.
    if (updates.length + changed.length > 80) break;
    updates.push(...changed); current = mergeUnits(current, changed);
  }
  if (report.approved && !updates.length) throw new FactoryError("Publication exceeds bounded mutation limit");
  return updates;
}

/** One guarded chunk per transaction. No publication or learningEvents writes. */
export function approveBatchChunk(entry: BatchCatalogEntry, all: readonly FactoryUnit[],
  command: { reviewToken: string; note: string; acknowledgedWarnings: string[] }, actorId: string, at: string) {
  const index = buildDuplicateIndex(all), report = batchReport(entry, all, at, index);
  if (!command || command.reviewToken !== report.reviewToken) throw new FactoryError("Batch changed; reload its current audit report");
  if (!report.approvalReady) throw new FactoryError("Batch is not approval-ready; inspect the current report");
  if (!Array.isArray(command.acknowledgedWarnings) || report.warnings.some(w => !command.acknowledgedWarnings.includes(w)))
    throw new FactoryError("Acknowledge all current batch validation warnings");
  const required = new Set(entry.manifest.requiredUnitIds);
  return all.filter(u => required.has(u.id) && u.status === "needs_review").slice(0, 80).flatMap(u =>
    transition(all, u.id, { operation: "approve", expectedRevision: u.revision,
      note: command.note, acknowledgedWarnings: command.acknowledgedWarnings }, {id: actorId, kind: "founder"}, at, index));
}
