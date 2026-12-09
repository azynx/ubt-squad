import React, { useState } from 'react';
import { m } from '../../../design/motion/Motion';

/**
 * Editorial SVG illustrations for all 16 ҰБТ subjects (SiteInspire Illustrative inspired).
 * Crisp ink strokes (#18181b), refined academic palette, zero generic emoji clutter.
 */
export const SubjectIllustration: React.FC<{ subjectId: string; size?: number }> = ({
  subjectId,
  size = 56,
}) => {
  switch (subjectId) {
    case 'geography':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <circle cx="32" cy="30" r="20" fill="#BCE4FF" stroke="#18181B" strokeWidth="2.4" />
          <path d="M18 24c4-3 9-1 11 3s-2 7 3 9 9-2 13 1" stroke="#0F766E" strokeWidth="4.5" strokeLinecap="round" />
          <ellipse cx="32" cy="30" rx="10" ry="20" stroke="#18181B" strokeWidth="1.8" strokeDasharray="3 3" />
          <path d="M12 30h40" stroke="#18181B" strokeWidth="1.8" />
          <path d="M22 54h20M32 50v4" stroke="#18181B" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="48" cy="14" r="5" fill="#FFE066" stroke="#18181B" strokeWidth="2" />
        </svg>
      );
    case 'physics':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <ellipse cx="32" cy="32" rx="24" ry="10" transform="rotate(30 32 32)" stroke="#18181B" strokeWidth="2.2" fill="#E0F2FE" fillOpacity="0.45" />
          <ellipse cx="32" cy="32" rx="24" ry="10" transform="rotate(-30 32 32)" stroke="#18181B" strokeWidth="2.2" fill="#EDE9FE" fillOpacity="0.45" />
          <ellipse cx="32" cy="32" rx="24" ry="10" transform="rotate(90 32 32)" stroke="#18181B" strokeWidth="2.2" />
          <circle cx="32" cy="32" r="6" fill="#F96332" stroke="#18181B" strokeWidth="2.2" />
          <circle cx="50" cy="22" r="3.5" fill="#FFE066" stroke="#18181B" strokeWidth="1.8" />
          <circle cx="15" cy="43" r="3.5" fill="#34D399" stroke="#18181B" strokeWidth="1.8" />
        </svg>
      );
    case 'math':
    case 'math_literacy':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <rect x="8" y="10" width="48" height="44" rx="10" fill="#F5F3FF" stroke="#18181B" strokeWidth="2.4" />
          <path d="M16 44V18M14 42h36" stroke="#18181B" strokeWidth="2" strokeLinecap="round" />
          <path d="M18 39Q30 14 46 22" stroke="#635BFF" strokeWidth="3" strokeLinecap="round" />
          <circle cx="32" cy="23" r="4" fill="#FFE066" stroke="#18181B" strokeWidth="2" />
          <path d="M40 34l8 8m0-8l-8 8" stroke="#F96332" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
    case 'history':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <circle cx="32" cy="32" r="22" fill="#FEF3C7" stroke="#18181B" strokeWidth="2.4" />
          <circle cx="32" cy="32" r="14" fill="#FFE066" stroke="#18181B" strokeWidth="2" />
          <path d="M22 22l20 20M42 22L22 42M32 18v28M18 32h28" stroke="#18181B" strokeWidth="2" />
          <circle cx="32" cy="32" r="4" fill="#F96332" stroke="#18181B" strokeWidth="2" />
        </svg>
      );
    case 'world_history':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <path d="M12 24L32 12l20 12H12z" fill="#FFD8BA" stroke="#18181B" strokeWidth="2.4" strokeLinejoin="round" />
          <rect x="16" y="24" width="6" height="22" fill="#FFFFFF" stroke="#18181B" strokeWidth="2" />
          <rect x="29" y="24" width="6" height="22" fill="#FFFFFF" stroke="#18181B" strokeWidth="2" />
          <rect x="42" y="24" width="6" height="22" fill="#FFFFFF" stroke="#18181B" strokeWidth="2" />
          <rect x="10" y="46" width="44" height="6" rx="2" fill="#18181B" />
        </svg>
      );
    case 'biology':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <path d="M18 46C18 22 36 12 50 14c-2 18-14 34-32 32z" fill="#BBF7D0" stroke="#18181B" strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M14 50L44 20" stroke="#18181B" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M26 38v-8m8 0h8" stroke="#0F766E" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="46" cy="44" r="7" fill="#FFE066" stroke="#18181B" strokeWidth="2.2" />
        </svg>
      );
    case 'chemistry':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <path d="M26 12h12v12l12 22a6 6 0 0 1-5.2 9H19.2A6 6 0 0 1 14 46l12-22V12z" fill="#FFFFFF" stroke="#18181B" strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M17.5 42h29l4 7a3 3 0 0 1-2.6 4.5H16.1a3 3 0 0 1-2.6-4.5l4-7z" fill="#5EEAD4" stroke="#18181B" strokeWidth="2" />
          <circle cx="29" cy="47" r="2.5" fill="#18181B" />
          <circle cx="37" cy="36" r="3" fill="#FFE066" stroke="#18181B" strokeWidth="1.8" />
          <path d="M23 12h18" stroke="#18181B" strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      );
    case 'cs':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <rect x="8" y="12" width="48" height="36" rx="8" fill="#18181B" stroke="#18181B" strokeWidth="2.4" />
          <path d="M22 26l-6 5 6 5M42 26l6 5-6 5M35 23l-6 16" stroke="#5EEAD4" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M20 54h24" stroke="#18181B" strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="15" cy="18" r="2" fill="#F96332" />
          <circle cx="21" cy="18" r="2" fill="#FFE066" />
        </svg>
      );
    case 'law':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <path d="M32 12v38M16 20h32M22 50h20" stroke="#18181B" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M16 20l-6 14h12l-6-14zM48 20l-6 14h12l-6-14z" fill="#FFE066" stroke="#18181B" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="32" cy="12" r="3.5" fill="#F96332" stroke="#18181B" strokeWidth="2" />
        </svg>
      );
    default:
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <rect x="12" y="10" width="38" height="44" rx="7" fill="#FFFBEB" stroke="#18181B" strokeWidth="2.4" />
          <path d="M20 22h22M20 30h18M20 38h14" stroke="#18181B" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="46" cy="44" r="9" fill="#D8C7FF" stroke="#18181B" strokeWidth="2.2" />
          <path d="M43 44l2 2 4-4" stroke="#18181B" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
  }
};

const REX_LINES = {
  kk: [
    'РЕКС: 140-қа бірге шабамыз! 🔥',
    'РЕКС: Осы параграфты 10 минутта жабасың!',
    'РЕКС: Түсінбесең — AI Teacher-ді бас ✦',
    'РЕКС: Бүгінгі стрик үзілмесін! ⚡',
  ],
  ru: [
    'РЕКС: Жмём на 140 баллов! 🔥',
    'РЕКС: Закроем эту тему за 10 минут!',
    'РЕКС: Застрял? Жми AI Teacher ✦',
    'РЕКС: Не теряй ритм, ты молодец! ⚡',
  ],
};

/**
 * Original UBT SQUAD mascot companion: REX (Golden Steppe Snow Leopard / Cyber-Barys in studio headphones).
 * Interactive: clicking REX makes him bounce with a fresh motivational quote!
 */
export const PathMascotCompanion: React.FC<{ subjectId: string; language?: 'kk' | 'ru' }> = ({
  subjectId,
  language = 'kk',
}) => {
  const [lineIdx, setLineIdx] = useState(0);
  const [pop, setPop] = useState(0);
  const lines = REX_LINES[language];

  return (
    <div className="edu-path-mascot">
      <m.button
        type="button"
        onClick={() => {
          setLineIdx((i) => (i + 1) % lines.length);
          setPop((p) => p + 1);
        }}
        whileHover={{ scale: 1.08, rotate: -2 }}
        whileTap={{ scale: 0.92, rotate: 3 }}
        animate={{ y: [0, -6, 0] }}
        transition={{ y: { repeat: Infinity, duration: 3, ease: 'easeInOut' } }}
        style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', position: 'relative' }}
        aria-label="РЕКС — маскот UBT SQUAD"
        title={lines[lineIdx]}
      >
        {/* Motivational speech bubble */}
        <m.div
          key={pop}
          initial={{ opacity: 0, y: 6, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          className="edu-rex-bubble"
        >
          {lines[lineIdx]}
        </m.div>

        <svg width="102" height="102" viewBox="0 0 110 110" fill="none">
          {/* Ground shadow */}
          <ellipse cx="54" cy="99" rx="30" ry="6" fill="rgba(24,24,27,0.14)" />

          {/* Stylish Steppe Barys Tail */}
          <path
            d="M78 78 C96 76 102 58 92 48"
            stroke="#18181B"
            strokeWidth="9"
            strokeLinecap="round"
          />
          <path
            d="M78 78 C96 76 102 58 92 48"
            stroke="#F5B935"
            strokeWidth="4.5"
            strokeLinecap="round"
            strokeDasharray="6 6"
          />

          {/* Hoodie / Jacket Body (UBT SQUAD Charcoal + Coral Stripe) */}
          <rect x="26" y="56" width="56" height="38" rx="18" fill="#18181B" stroke="#18181B" strokeWidth="2.8" />
          <path d="M40 58v34M68 58v34" stroke="#F96332" strokeWidth="3.5" strokeLinecap="round" />
          {/* Gold SQUAD Emblem on Chest */}
          <polygon points="54,66 57,73 64,73 58,77 60,84 54,80 48,84 50,77 44,73 51,73" fill="#FFE066" />

          {/* Studio Headphone Band */}
          <path d="M22 44 C22 14 86 14 86 44" stroke="#18181B" strokeWidth="6" strokeLinecap="round" />
          <path d="M22 44 C22 14 86 14 86 44" stroke="#F96332" strokeWidth="2.5" strokeLinecap="round" />

          {/* Leopard / REX Head (Warm Ivory + Golden Crown) */}
          <circle cx="31" cy="24" r="9" fill="#F6E7C8" stroke="#18181B" strokeWidth="2.8" />
          <circle cx="31" cy="24" r="4.5" fill="#F96332" />
          <circle cx="77" cy="24" r="9" fill="#F6E7C8" stroke="#18181B" strokeWidth="2.8" />
          <circle cx="77" cy="24" r="4.5" fill="#F96332" />

          <rect x="24" y="20" width="60" height="46" rx="22" fill="#FFF7E6" stroke="#18181B" strokeWidth="2.8" />

          {/* Steppe Barys Forehead Spots */}
          <circle cx="44" cy="28" r="2.6" fill="#D97706" />
          <circle cx="54" cy="25" r="3" fill="#D97706" />
          <circle cx="64" cy="28" r="2.6" fill="#D97706" />

          {/* Golden Crown Spark */}
          <path d="M45 19 L49 10 L54 16 L59 10 L63 19 Z" fill="#FFE066" stroke="#18181B" strokeWidth="2" strokeLinejoin="round" />

          {/* Headphone Ear Cups */}
          <rect x="16" y="34" width="10" height="20" rx="5" fill="#F96332" stroke="#18181B" strokeWidth="2.4" />
          <rect x="82" y="34" width="10" height="20" rx="5" fill="#F96332" stroke="#18181B" strokeWidth="2.4" />

          {/* Expressive Blinking Eyes */}
          <g className="edu-rex-eyes">
            <ellipse cx="42" cy="43" rx="6.5" ry="7" fill="#18181B" />
            <ellipse cx="66" cy="43" rx="6.5" ry="7" fill="#18181B" />
            <circle cx="44" cy="40.5" r="2.3" fill="#FFFFFF" />
            <circle cx="68" cy="40.5" r="2.3" fill="#FFFFFF" />
            <circle cx="40.5" cy="45.5" r="1.1" fill="#FFE066" />
            <circle cx="64.5" cy="45.5" r="1.1" fill="#FFE066" />
          </g>

          {/* Confident REX Smirk & Nose */}
          <polygon points="50,49 58,49 54,54" fill="#18181B" />
          <path d="M47 57 Q54 62 62 56" stroke="#18181B" strokeWidth="2.4" strokeLinecap="round" fill="none" />

          {/* Mini Subject Medallion Badge */}
          <g transform="translate(72, 66)">
            <circle cx="16" cy="16" r="16" fill="#FFFFFF" stroke="#18181B" strokeWidth="2.4" />
            <g transform="translate(4, 4) scale(0.38)">
              <SubjectIllustration subjectId={subjectId} size={64} />
            </g>
          </g>
        </svg>
      </m.button>
    </div>
  );
};
