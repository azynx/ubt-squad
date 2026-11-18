/** Only known codes may cross the diagnostics boundary. Never log SDK messages. */
const CODES = new Set([
  "invalid-argument",
  "not-found",
  "permission-denied",
  "unauthenticated",
  "failed-precondition",
  "resource-exhausted",
  "unavailable",
  "deadline-exceeded",
  "internal",
  "unknown",
  "app/invalid-credential",
  "app/invalid-app-options",
  "auth/argument-error",
  "auth/invalid-id-token",
  "auth/id-token-expired",
  "auth/id-token-revoked",
  "auth/user-disabled",
  "auth/project-not-found",
  "auth/insufficient-permission",
  "auth/network-request-failed",
  "auth/invalid-credential",
  "auth/missing-token",
  "auth/invalid-token",
  "api/not-found",
  "transport-failed",
  "malformed-response",
  "adc-unavailable",
]);
const GRPC: Record<number, string> = {
  3: "invalid-argument",
  4: "deadline-exceeded",
  5: "not-found",
  7: "permission-denied",
  8: "resource-exhausted",
  9: "failed-precondition",
  13: "internal",
  14: "unavailable",
  16: "unauthenticated",
};
export function safeErrorCode(value: unknown, fallback = "unknown"): string {
  if (typeof value === "number") return GRPC[value] ?? fallback;
  return typeof value === "string" && CODES.has(value) ? value : fallback;
}
