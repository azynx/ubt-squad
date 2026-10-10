import { FactoryError } from "./errors";
import { isHistoryBatchASkill } from "../../src/curriculum/historyBatchA";
import { gradeSubmission, isAssessment } from "../../src/features/subjectHub/contentValidation";
import { hubUnit, contentDigest, validateUnit } from "./validation";
import type { FactoryUnit } from "./types";
import type { LearningSessionResult } from "../../src/features/subjectHub/types";

/** Private editorial testing; never a learningEvents producer or approval receipt. */
export function historyReviewReceipt(body: unknown, all: readonly FactoryUnit[], uid: string, at: string) {
  const r = body as LearningSessionResult & { digests?: Record<string,string> };
  if (!r || typeof r !== "object" || Object.keys(r).some(k=>!["sessionId","unitIds","submissions","digests"].includes(k)) ||
    typeof r.sessionId !== "string" || !/^[a-zA-Z0-9-]{10,80}$/.test(r.sessionId) ||
    !Array.isArray(r.unitIds) || !r.unitIds.length || r.unitIds.length>10 || new Set(r.unitIds).size!==r.unitIds.length ||
    !Array.isArray(r.submissions) || r.submissions.length>10 || !r.digests || typeof r.digests!=="object")
    throw new FactoryError("Invalid History review session");
  const units = r.unitIds.map(id=>all.find(u=>u.id===id));
  if (units.some(u=>!u || u.status!=="needs_review" || !isHistoryBatchASkill(u.skillId) ||
      r.digests![u.id]!==contentDigest(u) || validateUnit(u,all,at).errors.length))
    throw new FactoryError("Review content changed or is unavailable");
  if (r.submissions.some(s=>!s || !r.unitIds.includes(s.unitId)) || new Set(r.submissions.map(s=>s.unitId)).size!==r.submissions.length)
    throw new FactoryError("Unexpected review answer");
  const answers = units.flatMap(u=>{
    const hub = hubUnit(u!);
    if (!isAssessment(hub)) return [];
    const s = r.submissions.find(s=>s.unitId===hub.id);
    if (!s) throw new FactoryError("Missing review answer");
    try { return [{unitId:hub.id,correct:gradeSubmission(hub,s),responseTimeMs:s.responseTimeMs}]; }
    catch { throw new FactoryError("Invalid review answer"); }
  });
  if (answers.length!==r.submissions.length) throw new FactoryError("Unexpected non-assessment answer");
  return {kind:"history_batch_a_editorial_test",userId:uid,sessionId:r.sessionId,unitIds:r.unitIds,digests:r.digests,answers,createdAt:at,learningEventsWritten:0,approvalGranted:false};
}
