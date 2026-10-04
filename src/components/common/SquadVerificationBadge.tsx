import React, { useState } from 'react';

export type VerificationType = 'founder' | 'official' | 'teacher' | 'creator' | 'admin';

interface SquadVerificationBadgeProps {
  isVerified?: boolean;
  verificationType?: VerificationType;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
  showTooltip?: boolean;
}

export const SquadVerificationBadge: React.FC<SquadVerificationBadgeProps> = ({
  isVerified,
  verificationType = 'official',
  size = 'md',
  className = '',
  showTooltip = true
}) => {
  const [isHovered, setIsHovered] = useState(false);

  if (!isVerified) return null;

  // Tooltip content & styling
  const tooltipText =
    verificationType === 'founder'
      ? 'ҰБТ SQUAD негізін қалаушы'
      : verificationType === 'admin'
      ? 'ҰБТ SQUAD әкімшісі'
      : verificationType === 'teacher'
      ? 'Расталған мұғалім'
      : verificationType === 'creator'
      ? 'ҰБТ SQUAD расталған авторы'
      : 'ҰБТ SQUAD ресми аккаунты';

  const sizeClasses = {
    xs: 'w-3.5 h-3.5',
    sm: 'w-4 h-4',
    md: 'w-4.5 h-4.5',
    lg: 'w-5 h-5'
  };

  const badgeIconSize = sizeClasses[size] || sizeClasses.md;

  // SQUAD original verification badge: Golden amber geometric emblem with precision check & subtle lightning accents
  return (
    <span
      className={`relative inline-flex items-center justify-center select-none cursor-pointer align-middle ${className}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={(e) => {
        e.stopPropagation();
        setIsHovered((prev) => !prev);
      }}
      title={tooltipText}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${badgeIconSize} drop-shadow-[0_1px_4px_rgba(245,158,11,0.45)] hover:scale-110 transition-transform`}
      >
        <defs>
          <linearGradient id="squadGoldGradient" x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FDE047" />
            <stop offset="45%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#D97706" />
          </linearGradient>
          <linearGradient id="squadInnerGradient" x1="4" y1="4" x2="20" y2="20" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFBEB" />
            <stop offset="100%" stopColor="#FEF08A" />
          </linearGradient>
        </defs>

        {/* Outer 8-point geometric badge / medallion */}
        <path
          d="M12 1.5L14.7 4.2L18.5 4.3L19.7 7.9L22.5 10.5L21.3 14.2L22.5 17.8L19.7 20.4L18.5 24L14.7 24.1L12 26.8L9.3 24.1L5.5 24L4.3 20.4L1.5 17.8L2.7 14.2L1.5 10.5L4.3 7.9L5.5 4.3L9.3 4.2L12 1.5Z"
          transform="matrix(0.85 0 0 0.85 1.8 0)"
          fill="url(#squadGoldGradient)"
          stroke="#78350F"
          strokeWidth="0.8"
        />

        {/* Center check mark with sharp geometric SQUAD styling */}
        <path
          d="M7.8 12.2L10.5 15L16.2 9.2"
          stroke="#0F172A"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M7.8 12.2L10.5 15L16.2 9.2"
          stroke="url(#squadInnerGradient)"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      {/* Floating tooltip */}
      {showTooltip && isHovered && (
        <span
          className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 px-2.5 py-1 bg-slate-900/95 text-amber-300 text-[10px] font-bold rounded-lg border border-amber-500/30 whitespace-nowrap shadow-xl z-50 pointer-events-none animate-in fade-in zoom-in-95 duration-100 flex items-center gap-1.5"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
          <span>{tooltipText}</span>
        </span>
      )}
    </span>
  );
};
