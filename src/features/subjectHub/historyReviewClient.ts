import { auth } from "../../lib/firebase";
import { unitErrors } from "./contentValidation";
import { isHistoryBatchASkill } from "../../curriculum/historyBatchA";
import type { LearningUnit, LearningSessionResult } from "./types";
export interface HistoryReviewPreview { reviewOnly: true; units: LearningUnit[]; digests: Record<string,string> }
export async function loadHistoryReview(signal: AbortSignal): Promise<HistoryReviewPreview> {
  const user=auth.currentUser;
  if (!user) throw new Error("Authentication required");
  const response=await fetch("/api/content-factory/history-batch-a/preview",{headers:{Authorization:"Bearer "+await user.getIdToken()},signal,cache:"no-store"});
  if (!response.ok || !response.headers.get("content-type")?.includes("application/json")) throw new Error("Founder review unavailable");
  const data=await response.json() as HistoryReviewPreview;
  if (auth.currentUser?.uid!==user.uid || data.reviewOnly!==true || !Array.isArray(data.units) || data.units.length>274 ||
    !data.digests || data.units.some(u=>u.status!=="needs_review" || !isHistoryBatchASkill(u.skillId) ||
      unitErrors(u,new Date().toISOString().slice(0,10)).length || !/^[a-f0-9]{64}$/.test(data.digests[u.id]))) throw new Error("Invalid private review response");
  return data;
}
export async function saveHistoryReview(uid:string,result:LearningSessionResult,digests:Record<string,string>) {
  const user=auth.currentUser;
  if (!user || user.uid!==uid) throw new Error("Authentication changed");
  const response=await fetch("/api/content-factory/history-batch-a/review-session",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+await user.getIdToken()},body:JSON.stringify({...result,digests:Object.fromEntries(result.unitIds.map(id=>[id,digests[id]]))})});
  if (!response.ok) throw new Error("Review session was not saved");
  const receipt=await response.json();
  if (receipt.reviewSaved!==true || receipt.learningEventsWritten!==0 || auth.currentUser?.uid!==uid) throw new Error("Invalid review receipt");
}
