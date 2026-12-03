import logoMark from '../../assets/brand/logo-mark.webp';
import { useUiLocale } from '../../features/i18n/locale';

/**
 * The UBT SQUAD mark: a marked answer bubble crowned with a festive New Year Santa hat!
 */
export function BrandGlyph({ size = 28, className = '' }: { size?: number; className?: string }) {
  return (
    <span className={`sq-logo ${className}`} style={{ width: size + 6, height: size + 6 }} aria-hidden="true">
      <svg className="sq-logo-santa-hat" viewBox="0 0 48 40" aria-hidden="true">
        <path d="M 8 30 C 12 10, 29 4, 41 16 C 35 15, 31 19, 32 28 Z" fill="#e63946" stroke="#8f1822" strokeWidth="2" />
        <rect x="4" y="26" width="32" height="9" rx="4.5" fill="#fffaf2" stroke="#dfd3c3" strokeWidth="1.2" />
        <circle cx="42" cy="17" r="5" fill="#fffaf2" stroke="#dfd3c3" strokeWidth="1.2" />
      </svg>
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
