import React from 'react';
import { isImageAvatar } from '../../features/avatars/animeAvatars';

/**
 * A stored avatar for any spot that used to print it as text: pictures become an
 * image, old emoji and initials stay text. `fill` takes the size of a fixed box.
 */
export const AvatarFace: React.FC<{ avatar?: string; fallback?: string; fill?: boolean }> = ({ avatar, fallback = '', fill = false }) => {
  const face = avatar || fallback;
  if (!isImageAvatar(face)) return <>{face}</>;
  return (
    <img
      src={face}
      alt=""
      loading="lazy"
      style={{
        display: 'inline-block',
        width: fill ? '100%' : '1.6em',
        height: fill ? '100%' : '1.6em',
        borderRadius: fill ? 'inherit' : '50%',
        objectFit: 'cover',
        verticalAlign: 'middle',
      }}
    />
  );
};
