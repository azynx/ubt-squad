import { safeErrorCode } from "../../src/lib/safeErrorCode";
/** Inspect credential failure locally, but never transmit/log the SDK message. */
export function backendErrorCode(error: unknown, fallback = "internal") {
  const value = error as { code?: unknown; message?: unknown } | null;
  if (
    typeof value?.message === "string" &&
    /Could not load the default credentials/i.test(value.message)
  )
    return "adc-unavailable";
  return safeErrorCode(value?.code, fallback);
}
