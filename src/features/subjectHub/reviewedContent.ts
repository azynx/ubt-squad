import { apiFetch } from "../../lib/apiFetch";
import { unitErrors } from "./contentValidation";
import type { LearningUnit, HubLanguage } from "./types";
import { safeErrorCode } from "../../lib/safeErrorCode";

export class ReviewedContentError extends Error {
  constructor(
    public status: number | null,
    public code: string,
  ) {
    super(`Reviewed content unavailable (${status ?? "transport"} / ${code})`);
    this.name = "ReviewedContentError";
  }
}
/** Authenticated same-origin provider; never a Firestore draft listener. */
export async function loadReviewedContent(
  subjectId: string,
  language: HubLanguage,
  signal: AbortSignal,
): Promise<LearningUnit[]> {
  let status: number | null = null;
  try {
    const response = await apiFetch(
      `/api/learning-content?subjectId=${encodeURIComponent(subjectId)}&language=${language}`,
      { signal },
    );
    status = response.status;
    if (!response.ok) {
      const body = await response.json().catch(() => null);
      const fallback =
        (
          {
            401: "unauthenticated",
            403: "permission-denied",
            404: "not-found",
            503: "unavailable",
          } as Record<number, string>
        )[status] ?? "unknown";
      throw new ReviewedContentError(
        status,
        safeErrorCode(body?.code, fallback),
      );
    }
    const result = await response.json().catch(() => null);
    if (!result || !Array.isArray(result.units))
      throw new ReviewedContentError(status, "malformed-response");
    const at = new Date().toISOString().slice(0, 10);
    // An empty catalog is successful. Invalid/private/out-of-scope DTOs are a
    // broken provider response, not a successful empty catalog.
    if (
      !result.units.every(
        (u: LearningUnit) =>
          u?.status === "published" &&
          u.subjectId === subjectId &&
          u.language === language &&
          unitErrors(u, at).length === 0,
      )
    )
      throw new ReviewedContentError(status, "malformed-response");
    return result.units;
  } catch (error) {
    if (signal.aborted) throw error;
    const failure =
      error instanceof ReviewedContentError
        ? error
        : new ReviewedContentError(
            status,
            status === null
              ? safeErrorCode(
                  (error as { code?: unknown })?.code,
                  "transport-failed",
                )
              : "malformed-response",
          );
    console.warn({
      operation: "loadReviewedContent",
      status: failure.status,
      code: failure.code,
    });
    throw failure;
  }
}
