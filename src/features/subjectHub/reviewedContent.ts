import { apiFetch } from "../../lib/apiFetch";
import { unitErrors } from "./contentValidation";
import type { LearningUnit, HubLanguage } from "./types";
/** Authenticated same-origin provider; never a Firestore draft listener. */
export async function loadReviewedContent(
  subjectId: string,
  language: HubLanguage,
  signal: AbortSignal,
): Promise<LearningUnit[]> {
  const response = await apiFetch(
    `/api/learning-content?subjectId=${encodeURIComponent(subjectId)}&language=${language}`,
    { signal },
  );
  if (!response.ok) throw new Error("Reviewed content unavailable");
  const result = await response.json();
  if (!Array.isArray(result.units))
    throw new Error("Invalid reviewed content response");
  const at = new Date().toISOString().slice(0, 10);
  return result.units.filter(
    (u: LearningUnit) =>
      u?.status === "published" &&
      u.subjectId === subjectId &&
      u.language === language &&
      unitErrors(u, at).length === 0,
  );
}
