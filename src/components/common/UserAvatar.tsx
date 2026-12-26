import React from 'react';
import { animeFallback, isImageAvatar } from '../../features/avatars/animeAvatars';

interface UserAvatarProps {
  avatar?: string;
  name?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  className?: string;
}

export const UserAvatar: React.FC<UserAvatarProps> = ({
  avatar = '🐺',
  name = '',
  size = 'md',
  className = ''
}) => {
  const sizeClasses = {
    xs: 'w-6 h-6 text-xs',
    sm: 'w-8 h-8 text-sm',
    md: 'w-10 h-10 text-base',
    lg: 'w-12 h-12 text-lg',
    xl: 'w-16 h-16 text-2xl',
    '2xl': 'w-20 h-20 text-3xl'
  };

  // Old emoji avatars stay stored but show as a drawn hero.
  const src = isImageAvatar(avatar) ? avatar : animeFallback(name || avatar);

  const baseSize = sizeClasses[size] || sizeClasses.md;

  return (
    <div
      className={`relative rounded-full overflow-hidden shrink-0 bg-slate-800 border border-slate-700/80 shadow-sm flex items-center justify-center ${baseSize} ${className}`}
      >
        <img
          src={src}
          alt={name || 'Avatar'}
          className="w-full h-full object-cover"
          loading="lazy"
          onError={(e) => {
            // Fallback to initial/emoji on broken image
            e.currentTarget.style.display = 'none';
          }}
        />
      </div>
  );
};
