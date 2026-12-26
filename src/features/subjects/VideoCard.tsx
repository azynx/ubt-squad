import React, { useState } from 'react';
import { PlayCircle } from 'lucide-react';
import type { VideoLesson } from '../../data/subjects/types';

/** Thumbnail first; the YouTube player (privacy mode) loads only after a click. */
export function VideoCard({ video, autoPlay = false }: { video: VideoLesson; autoPlay?: boolean }) {
  const [on, setOn] = useState(autoPlay);
  return (
    <figure className="ln-video">
      {on ? (
        <iframe src={`https://www.youtube-nocookie.com/embed/${video.youtubeId}?autoplay=1${video.start ? `&start=${video.start}` : ''}`}
          title={video.title} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
      ) : (
        <button type="button" onClick={() => setOn(true)} aria-label={`Көру: ${video.title}`}>
          <img src={`https://i.ytimg.com/vi/${video.youtubeId}/hqdefault.jpg`} alt="" loading="lazy" />
          <PlayCircle className="ln-video-play" size={56} aria-hidden="true" />
        </button>
      )}
      <figcaption><strong>{video.title}</strong><small>{video.channel} · {video.lang.toUpperCase()}</small></figcaption>
    </figure>
  );
}
