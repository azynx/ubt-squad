import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Headphones, Pause, Play, Square, Volume2 } from 'lucide-react';

export interface AudioSectionChunk {
  id: string;
  title: string;
  text: string;
}

const stripMarkdown = (s: string) =>
  s
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/[-*]\s+/g, '')
    .replace(/\s+/g, ' ')
    .trim();

function splitSentences(text: string): string[] {
  const clean = stripMarkdown(text);
  if (!clean) return [];
  const raw = clean.split(/(?<=[.!?])\s+/);
  const out: string[] = [];
  for (const part of raw) {
    if (part.length <= 180) {
      out.push(part);
    } else {
      for (let i = 0; i < part.length; i += 180) {
        out.push(part.slice(i, i + 180));
      }
    }
  }
  return out.filter(Boolean);
}

export function useConspectAudio(chunks: AudioSectionChunk[], lang: 'kk-KZ' | 'ru-RU' = 'kk-KZ') {
  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [rate, setRate] = useState<1 | 1.25 | 1.5>(1);
  const tokenRef = useRef(0);

  const stop = useCallback(() => {
    tokenRef.current++;
    if (supported) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        /* ignore */
      }
    }
    setPlayingId(null);
  }, [supported]);

  useEffect(() => () => stop(), [stop]);

  const speakQueue = useCallback(
    (startIndex: number, playbackRate: number) => {
      if (!supported || startIndex >= chunks.length) {
        setPlayingId(null);
        return;
      }
      const myToken = ++tokenRef.current;
      try {
        window.speechSynthesis.cancel();
      } catch {
        /* ignore */
      }

      const items: { secId: string; sentence: string }[] = [];
      for (let i = startIndex; i < chunks.length; i++) {
        const c = chunks[i];
        for (const s of splitSentences(`${c.title}. ${c.text}`)) {
          items.push({ secId: c.id, sentence: s });
        }
      }
      if (!items.length) {
        setPlayingId(null);
        return;
      }

      let cursor = 0;
      const voices = window.speechSynthesis.getVoices?.() ?? [];
      const prefix = lang.slice(0, 2);
      const preferredVoice =
        voices.find((v) => v.lang.toLowerCase().startsWith(prefix)) ??
        voices.find((v) => v.lang.toLowerCase().startsWith('ru')) ??
        null;

      const next = () => {
        if (tokenRef.current !== myToken) return;
        if (cursor >= items.length) {
          setPlayingId(null);
          return;
        }
        const item = items[cursor++];
        setPlayingId(item.secId);
        const u = new SpeechSynthesisUtterance(item.sentence);
        u.lang = lang;
        u.rate = playbackRate;
        if (preferredVoice) u.voice = preferredVoice;
        u.onend = () => next();
        u.onerror = () => {
          if (tokenRef.current === myToken) setPlayingId(null);
        };
        try {
          window.speechSynthesis.speak(u);
        } catch {
          setPlayingId(null);
        }
      };
      next();
    },
    [chunks, lang, supported],
  );

  const toggleChunk = useCallback(
    (id?: string) => {
      if (!supported) return;
      if (!id) {
        if (playingId) {
          stop();
          return;
        }
        speakQueue(0, rate);
        return;
      }
      if (playingId === id) {
        stop();
        return;
      }
      const idx = chunks.findIndex((c) => c.id === id);
      speakQueue(idx >= 0 ? idx : 0, rate);
    },
    [chunks, playingId, rate, speakQueue, stop, supported],
  );

  const cycleRate = useCallback(() => {
    const nextRate: 1 | 1.25 | 1.5 = rate === 1 ? 1.25 : rate === 1.25 ? 1.5 : 1;
    setRate(nextRate);
    if (playingId) {
      const idx = chunks.findIndex((c) => c.id === playingId);
      speakQueue(idx >= 0 ? idx : 0, nextRate);
    }
  }, [chunks, playingId, rate, speakQueue]);

  return { supported, playingId, rate, toggleChunk, cycleRate, stop };
}

export function AudioConspectBar({
  minutes,
  supported,
  playingId,
  activeTitle,
  rate,
  onTogglePlay,
  onCycleRate,
  onStop,
}: {
  minutes: number;
  supported: boolean;
  playingId: string | null;
  activeTitle?: string;
  rate: 1 | 1.25 | 1.5;
  onTogglePlay: () => void;
  onCycleRate: () => void;
  onStop: () => void;
}) {
  if (!supported) return null;
  const isPlaying = playingId !== null;
  return (
    <div className="dp-audio-bar" data-playing={isPlaying || undefined}>
      <button
        type="button"
        className="dp-audio-play"
        onClick={onTogglePlay}
        aria-label={isPlaying ? 'Конспект аудиосын тоқтату' : 'Конспектіні тыңдау'}
      >
        {isPlaying ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" />}
      </button>
      <div className="dp-audio-meta">
        <strong>Конспектіні тыңдау</strong>
        <small>
          {isPlaying && activeTitle ? (
            <>
              <Volume2 size={12} aria-hidden="true" /> {activeTitle}
            </>
          ) : (
            <>
              <Headphones size={12} aria-hidden="true" /> Аудио · ~{minutes} мин
            </>
          )}
        </small>
      </div>
      <div className="dp-audio-controls">
        <button type="button" className="dp-audio-pill" onClick={onCycleRate} title="Оқу жылдамдығы">
          {rate}×
        </button>
        {isPlaying && (
          <button type="button" className="dp-audio-stop" onClick={onStop} aria-label="Тоқтату" title="Тоқтату">
            <Square size={13} fill="currentColor" />
          </button>
        )}
      </div>
    </div>
  );
}

export function SectionPlayButton({
  active,
  onClick,
  label = 'Бөлімді тыңдау',
}: {
  active: boolean;
  onClick: () => void;
  label?: string;
}) {
  return (
    <button
      type="button"
      className="dp-sec-play"
      data-playing={active || undefined}
      onClick={onClick}
      aria-label={active ? 'Тоқтату' : label}
      title={active ? 'Тоқтату' : label}
    >
      {active ? <Pause size={12} fill="currentColor" /> : <Play size={12} fill="currentColor" />}
    </button>
  );
}
