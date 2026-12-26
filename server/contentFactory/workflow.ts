import type {
  FactoryUnit,
  FactoryRequest,
  GeneratedDraft,
  ReviewEntry,
} from "./types";
import { FactoryError as Error } from "./errors";
import { validateRequest, validateUnit, contentDigest } from "./validation";

const clean = <T>(value: T): T => JSON.parse(JSON.stringify(value));
function safePayload(payload: unknown) {
  if (
    !payload ||
    typeof payload !== "object" ||
    Array.isArray(payload) ||
    typeof (payload as any).title !== "string" ||
    typeof (payload as any).body !== "string"
  )
    throw new Error("Payload title/body must be strings");
}
export function draftUnit(
  request: FactoryRequest,
  generated: GeneratedDraft,
  logicalId: string,
  at: string,
  requestId: string,
  generator: string,
): FactoryUnit {
  validateRequest(request, at);
  if (
    !generated ||
    typeof generated !== "object" ||
    Object.keys(generated).some((k) => !["payload", "answerModel"].includes(k))
  )
    throw new Error("Generator may return payload and answerModel only");
  safePayload(generated.payload);
  const unit: FactoryUnit = clean({
    ...request,
    id: `${logicalId}_v1`,
    logicalId,
    version: 1,
    revision: 1,
    payload: generated.payload,
    ...(generated.answerModel ? { answerModel: generated.answerModel } : {}),
    sourceType: "ai_generated",
    status: "needs_review",
    createdAt: at,
    updatedAt: at,
    generationMetadata: { generator, requestId, generatedAt: at },
    validationResults: {
      checkedAt: at,
      errors: [],
      warnings: [],
      checks: [],
      fingerprint: "",
      duplicateIds: [],
      nearDuplicateIds: [],
    },
    reviewMetadata: [],
    provenance: {
      origin: "Original SQUAD draft",
      sourceReferences: [],
      copyright:
        "Original authored educational content; no copied exam/media source",
    },
  });
  unit.validationResults = validateUnit(unit, [], at);
  return unit;
}
export interface ReviewCommand {
  operation: ReviewEntry["operation"];
  expectedRevision: number;
  note: string;
  acknowledgedWarnings: string[];
  payload?: GeneratedDraft["payload"];
  answerModel?: GeneratedDraft["answerModel"];
}
export function transition(
  all: readonly FactoryUnit[],
  id: string,
  command: ReviewCommand,
  actor: { id: string; kind: ReviewEntry["actorKind"] },
  at: string,
  duplicateIndex?: ReturnType<typeof import("./validation").buildDuplicateIndex>,
): FactoryUnit[] {
  const old = all.find((u) => u.id === id);
  if (!old) throw new Error("Unit not found");
  if (old.revision !== command.expectedRevision)
    throw new Error("Revision conflict; reload before review");
  if (
    !actor.id ||
    !["founder", "agent_editor"].includes(actor.kind) ||
    typeof command.note !== "string" ||
    command.note.trim().length < 12 ||
    command.note.length > 3000 ||
    !Array.isArray(command.acknowledgedWarnings) ||
    command.acknowledgedWarnings.some((x) => typeof x !== "string")
  )
    throw new Error(
      "A substantive editorial note and warning acknowledgement are required",
    );
  const next = clean(old),
    updates: FactoryUnit[] = [];
  if (
    ["approve", "publish"].includes(command.operation) &&
    actor.kind !== "founder"
  )
    throw new Error(
      "Only verified founder editorial approval can release content",
    );
  const allowed: Record<string, string[]> = {
    approve: ["needs_review", "draft"],
    reject: ["needs_review", "draft", "approved"],
    publish: ["approved"],
    edit: [
      "needs_review",
      "draft",
      "approved",
      "rejected",
      "published",
      "archived",
    ],
    archive: ["published"],
  };
  if (!allowed[command.operation]?.includes(old.status))
    throw new Error("Invalid editorial transition");
  if (
    command.operation !== "edit" &&
    (command.payload !== undefined || command.answerModel !== undefined)
  )
    throw new Error("Only edit may change content");
  if (command.operation === "edit") {
    if (!command.payload) throw new Error("Edited payload required");
    if (["published", "archived"].includes(old.status)) {
      if (
        all.some(
          (u) =>
            u.logicalId === old.logicalId &&
            ["draft", "needs_review", "approved"].includes(u.status),
        )
      )
        throw new Error("A replacement draft already exists");
      next.version =
        Math.max(
          ...all
            .filter((u) => u.logicalId === old.logicalId)
            .map((u) => u.version),
        ) + 1;
      next.id = `${next.logicalId}_v${next.version}`;
      next.createdAt = at;
      next.revision = 0;
      next.reviewMetadata = [];
    }
    safePayload(command.payload);
    next.payload = clean(command.payload);
    delete next.answerModel;
    if (command.answerModel) next.answerModel = clean(command.answerModel);
    if (
      ["published", "archived"].includes(old.status) &&
      contentDigest(next) === contentDigest(old)
    )
      throw new Error(
        "Edited content must change before creating a replacement version",
      );
    next.status = "needs_review";
  }
  next.validationResults = validateUnit(next, all, at, duplicateIndex);
  if (["approve", "publish"].includes(command.operation)) {
    if (next.validationResults.errors.length)
      throw new Error("Validation errors block approval/publication");
    if (
      next.validationResults.warnings.some(
        (w) => !command.acknowledgedWarnings.includes(w),
      )
    )
      throw new Error("Every validation warning must be acknowledged");
    if (next.validationResults.duplicateIds.length)
      throw new Error("Exact duplicates cannot publish; edit or reject");
  }
  if (command.operation === "approve") next.status = "approved";
  if (command.operation === "reject") next.status = "rejected";
  if (command.operation === "archive") next.status = "archived";
  if (command.operation === "publish") {
    const approval = [...old.reviewMetadata]
      .reverse()
      .find((r) => r.operation === "approve");
    if (!approval || approval.actorKind !== "founder" || !approval.actorId || approval.contentDigest !== contentDigest(old))
      throw new Error("Approval does not match current content");
    next.status = "published";
    for (const previous of all.filter(
      (u) =>
        u.logicalId === old.logicalId &&
        u.status === "published" &&
        u.id !== old.id,
    )) {
      const archived = clean(previous);
      archived.status = "archived";
      archived.updatedAt = at;
      archived.revision++;
      archived.reviewMetadata.push({
        operation: "archive",
        actorId: actor.id,
        actorKind: actor.kind,
        at,
        note: `Replaced by ${next.id}`,
        contentDigest: contentDigest(previous),
        acknowledgedWarnings: [],
      });
      updates.push(archived);
    }
  }
  next.updatedAt = at;
  next.revision++;
  next.reviewMetadata.push({
    operation: command.operation,
    actorId: actor.id,
    actorKind: actor.kind,
    at,
    note: command.note.trim(),
    contentDigest: contentDigest(next),
    acknowledgedWarnings: [...command.acknowledgedWarnings],
  });
  return [...updates, next];
}
export function mergeUnits(
  base: readonly FactoryUnit[],
  updates: readonly FactoryUnit[],
) {
  const byId = new Map(base.map((u) => [u.id, u]));
  for (const u of updates) byId.set(u.id, u);
  return [...byId.values()];
}
