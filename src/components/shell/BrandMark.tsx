/**
 * The UBT SQUAD mark: a marked answer bubble. Ring = the question,
 * filled disc = the answer you understood. Text stays live for KK/RU and a11y.
 */
export function BrandGlyph({ size = 28, className = '' }: { size?: number; className?: string }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <circle cx="16" cy="16" r="13.5" fill="none" stroke="currentColor" strokeWidth="3" />
      <circle cx="16" cy="16" r="8" fill="var(--b-signal)" />
    </svg>
  );
}

export function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <span className="sq-brand">
      <BrandGlyph />
      {!compact && (
        <span className="sq-brand-word">
          ҰБТ{' '}<span>SQUAD</span>
        </span>
      )}
    </span>
  );
}
