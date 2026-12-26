// Singleton YouTube IFrame JS API loader + controlled YT.Player React hook.
// Enables full-length playback of official songs, full movies, K-dramas & anime with exact 80ms timecode sync!
import { useCallback, useEffect, useRef, useState } from 'react';

declare global {
  interface Window {
    YT?: any;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let ytApiPromise: Promise<any> | null = null;

function loadYouTubeApi(): Promise<any> {
  if (typeof window === 'undefined') return Promise.reject(new Error('SSR'));
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (ytApiPromise) return ytApiPromise;

  ytApiPromise = new Promise((resolve, reject) => {
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      prev?.();
      resolve(window.YT);
    };
    const existing = document.querySelector('script[src="https://www.youtube.com/iframe_api"]');
    if (!existing) {
      const script = document.createElement('script');
      script.src = 'https://www.youtube.com/iframe_api';
      script.async = true;
      script.onerror = () => reject(new Error('YouTube API failed to load'));
      document.head.appendChild(script);
    }
    window.setTimeout(() => {
      if (window.YT?.Player) resolve(window.YT);
    }, 8000);
  });
  return ytApiPromise;
}

export interface YouTubePlayerState {
  containerRef: React.RefObject<HTMLDivElement | null>;
  ready: boolean;
  playing: boolean;
  currentTime: number;
  duration: number;
  errorCode: number | null;
  activeVideoId: string | undefined;
  play: () => void;
  pause: () => void;
  toggle: () => void;
  seekTo: (sec: number) => void;
  setRate: (rate: number) => void;
}

export function useYouTubePlayer(
  videoId: string | undefined,
  altVideoId?: string,
  options?: { autoplay?: boolean; controls?: 0 | 1 },
): YouTubePlayerState {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<any>(null);
  const [activeVideoId, setActiveVideoId] = useState<string | undefined>(videoId);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [errorCode, setErrorCode] = useState<number | null>(null);
  const triedAltRef = useRef(false);

  useEffect(() => {
    triedAltRef.current = false;
    setActiveVideoId(videoId);
    setErrorCode(null);
    setCurrentTime(0);
    setPlaying(false);
  }, [videoId]);

  useEffect(() => {
    if (!activeVideoId || !containerRef.current) return;
    let alive = true;
    let localPlayer: any = null;

    setReady(false);
    setErrorCode(null);

    // Mount into a fresh inner mount node so React never loses track of containerRef
    const mount = document.createElement('div');
    mount.style.width = '100%';
    mount.style.height = '100%';
    containerRef.current.innerHTML = '';
    containerRef.current.appendChild(mount);

    loadYouTubeApi()
      .then((YT) => {
        if (!alive || !YT?.Player) return;
        localPlayer = new YT.Player(mount, {
          videoId: activeVideoId,
          host: 'https://www.youtube-nocookie.com',
          playerVars: {
            autoplay: options?.autoplay ? 1 : 0,
            controls: options?.controls ?? 1,
            rel: 0,
            modestbranding: 1,
            playsinline: 1,
            enablejsapi: 1,
            origin: window.location.origin,
          },
          events: {
            onReady: (e: any) => {
              if (!alive) return;
              playerRef.current = e.target;
              setReady(true);
              const dur = Number(e.target.getDuration?.() || 0);
              if (dur > 0) setDuration(dur);
            },
            onStateChange: (e: any) => {
              if (!alive) return;
              const YTState = window.YT?.PlayerState;
              if (e.data === YTState?.PLAYING) {
                setPlaying(true);
                const dur = Number(e.target.getDuration?.() || 0);
                if (dur > 0) setDuration(dur);
              } else if (e.data === YTState?.PAUSED || e.data === YTState?.ENDED) {
                setPlaying(false);
                const cur = Number(e.target.getCurrentTime?.() || 0);
                if (Number.isFinite(cur)) setCurrentTime(cur);
              }
            },
            onError: (e: any) => {
              if (!alive) return;
              const code = Number(e?.data || 0);
              if ((code === 101 || code === 150 || code === 100) && altVideoId && !triedAltRef.current && altVideoId !== activeVideoId) {
                triedAltRef.current = true;
                setActiveVideoId(altVideoId);
                return;
              }
              setErrorCode(code);
              setPlaying(false);
            },
          },
        });
      })
      .catch(() => {
        if (alive) setErrorCode(-1);
      });

    return () => {
      alive = false;
      try {
        localPlayer?.destroy?.();
      } catch {
        /* ignore */
      }
      if (playerRef.current === localPlayer) playerRef.current = null;
    };
  }, [activeVideoId, altVideoId, options?.autoplay, options?.controls]);

  // Smooth 80ms timecode poll while playing
  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      const p = playerRef.current;
      if (!p?.getCurrentTime) return;
      const t = Number(p.getCurrentTime());
      if (Number.isFinite(t)) setCurrentTime(t);
      const d = Number(p.getDuration?.() || 0);
      if (d > 0) setDuration(d);
    }, 80);
    return () => window.clearInterval(id);
  }, [playing]);

  const play = useCallback(() => {
    try {
      playerRef.current?.playVideo?.();
    } catch {
      /* ignore */
    }
  }, []);

  const pause = useCallback(() => {
    try {
      playerRef.current?.pauseVideo?.();
    } catch {
      /* ignore */
    }
  }, []);

  const toggle = useCallback(() => {
    if (playing) pause();
    else play();
  }, [playing, play, pause]);

  const seekTo = useCallback((sec: number) => {
    const safe = Math.max(0, sec);
    setCurrentTime(safe);
    try {
      playerRef.current?.seekTo?.(safe, true);
    } catch {
      /* ignore */
    }
  }, []);

  const setRate = useCallback((rate: number) => {
    try {
      playerRef.current?.setPlaybackRate?.(rate);
    } catch {
      /* ignore */
    }
  }, []);

  return {
    containerRef,
    ready,
    playing,
    currentTime,
    duration,
    errorCode,
    activeVideoId,
    play,
    pause,
    toggle,
    seekTo,
    setRate,
  };
}
