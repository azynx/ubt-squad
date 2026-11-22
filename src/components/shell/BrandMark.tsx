import logoMark from '../../assets/brand/logo-mark.webp';
import { useUiLocale } from '../../features/i18n/locale';
/**
 * The UBT SQUAD mark: a marked answer bubble. Ring = the question,
 * filled disc = the answer you understood. Text stays live for KK/RU and a11y.
 */
export function BrandGlyph({ size = 28, className = '' }: { size?: number; className?: string }) {
  return (
    <span className={`sq-logo ${className}`} style={{ width: size + 6, height: size + 6 }} aria-hidden="true">
      <img src={logoMark} alt="" width={size} height={size} />
    </span>
  );
}

export function BrandMark({ compact = false }: { compact?: boolean }) {
  const [locale] = useUiLocale();
  return (
    <span className="sq-brand">
      <BrandGlyph />
      {!compact && (
        <span className="sq-brand-word" translate="no">
          {/* A name, not the exam: English says UBT here and UNT for the test. */}
          {locale === 'en' ? 'UBT' : 'ҰБТ'}{' '}<span>SQUAD</span>
        </span>
      )}
    </span>
  );
}
