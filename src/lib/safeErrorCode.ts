export function safeErrorCode(candidate: unknown, fallback = 'internal'): string {
  if (typeof candidate === 'string' && /^[a-z0-9_-]+(\/[a-z0-9_-]+)*$/i.test(candidate) && candidate.length <= 80) {
    return candidate;
  }
  return fallback;
}
