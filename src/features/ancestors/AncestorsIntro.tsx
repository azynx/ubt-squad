import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Volume2 } from 'lucide-react';
import './ancestors.css';

const STORE_KEY = 'ancestors_intro_day';

/** Timed to the narrator in ancestors-intro.mp4; change them together with the video. */
const CAPTIONS = [
  { from: 1.6, to: 3.7, text: 'Бұл жай ғана пән емес.' },
  { from: 5.4, to: 7.6, text: 'Бұл — сенің тарихың.' },
  { from: 7.9, to: 11.4, text: 'Ата-бабаларың бұл даланы ғасырлар бойы қорғап,' },
  { from: 11.4, to: 15.2, text: 'саған аманат етті.' },
  { from: 15.6, to: 18, text: 'Мағжан сенген жас — сенсің.' },
  { from: 18.7, to: 21.4, text: 'Енді кезек сенде.' },
];

/** The film plays once a day on a device and is skipped when the phone is saving data. */
export function ancestorsIntroDue(): boolean {
  if ((navigator as any).connection?.saveData) return false;
  try {
    return localStorage.getItem(STORE_KEY) !== new Date().toDateString();
  } catch {
    return true;
  }
}

/** Full-screen motivation film shown when a student opens Kazakhstan history. */
export function AncestorsIntro({ onClose }: { onClose: () => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const skipRef = useRef<HTMLButtonElement>(null);
  const [muted, setMuted] = useState(false);
  const [ended, setEnded] = useState(false);
  const [time, setTime] = useState(0);

  useEffect(() => {
    skipRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);

    // Phones may refuse sound without a tap, so fall back to silent play with a sound button.
    const video = videoRef.current;
    video?.play().catch(() => {
      video.muted = true;
      setMuted(true);
      video.play().catch(() => {});
    });
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const markSeen = () => {
    try {
      localStorage.setItem(STORE_KEY, new Date().toDateString());
    } catch {
      // Without storage the film simply plays again next time.
    }
  };

  const turnSoundOn = () => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = false;
    setMuted(false);
    video.play().catch(() => {});
  };

  const caption = ended ? undefined : CAPTIONS.find((c) => time >= c.from && time < c.to);

  return createPortal(
    <div className="an" role="dialog" aria-modal="true" aria-label="Ата-баба аманаты">
      <video
        ref={videoRef}
        className="an-video"
        src="/history-media/ancestors-intro.mp4"
        poster="/history-media/ancestors-intro-poster.webp"
        playsInline
        preload="auto"
        onPlaying={markSeen}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onEnded={() => setEnded(true)}
        onError={onClose}
      />

      {!ended && (
        <button ref={skipRef} type="button" className="an-skip" onClick={onClose}>
          Өткізу
        </button>
      )}

      {muted && !ended && (
        <button type="button" className="an-sound" onClick={turnSoundOn}>
          <Volume2 size={20} aria-hidden="true" />
          Дыбысты қос
        </button>
      )}

      {caption && (
        <p key={caption.text} className="an-caption">
          {caption.text}
        </p>
      )}

      {ended && (
        <div className="an-end">
          <h2>«Мен жастарға сенемін!»</h2>
          <p className="an-author">Мағжан Жұмабаев, 1918</p>
          <p className="an-sub">Ата-бабаларың саған сенеді.</p>
          <button type="button" className="an-go" autoFocus onClick={onClose}>
            Дайынмын
          </button>
        </div>
      )}
    </div>,
    document.body,
  );
}
