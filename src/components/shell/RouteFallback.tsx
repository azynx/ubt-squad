/** Loading state for a lazily loaded section: an empty answer-sheet row, no spinner. */
export function RouteFallback() {
  return (
    <div className="sq-fallback" role="status" aria-live="polite">
      <span className="sq-fallback-bubbles" aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
      </span>
      <span className="sq-fallback-label">Жүктелуде…</span>
    </div>
  );
}
