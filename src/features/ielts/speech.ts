// Browser text-to-speech for the listening tasks and the examiner's voice.
// No audio files: every device with an English system voice can play them.
import type { ListeningLine } from './types';
import { EXAMINER_VOICE } from './data/examinerVoice';
import { voiceKey } from './voiceKey';

const synth = (): SpeechSynthesis | null =>
  typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null;

let cached: SpeechSynthesisVoice[] | null = null;

/** Voices load asynchronously in most browsers; wait for them once. */
export function loadEnglishVoices(): Promise<SpeechSynthesisVoice[]> {
  const engine = synth();
  if (!engine) return Promise.resolve([]);
  if (cached?.length) return Promise.resolve(cached);
  const read = () => engine.getVoices().filter((voice) => /^en([-_]|$)/i.test(voice.lang));
  return new Promise((resolve) => {
    const done = () => {
      cached = read();
      resolve(cached);
    };
    if (read().length) return done();
    const timer = window.setTimeout(done, 1800);
    engine.addEventListener(
      'voiceschanged',
      () => {
        window.clearTimeout(timer);
        done();
      },
      { once: true },
    );
  });
}

function castVoices(voices: SpeechSynthesisVoice[]) {
  const british = voices.filter((voice) => /en[-_]GB/i.test(voice.lang));
  const pool = [...british, ...voices.filter((voice) => !british.includes(voice))];
  const first = pool[0];
  const second = pool.find((voice) => voice.name !== first?.name) || first;
  return { N: first, A: first, B: second } as Record<ListeningLine['who'], SpeechSynthesisVoice | undefined>;
}

/** Long utterances are cut off by some engines, so each sentence is spoken separately. */
const sentences = (text: string) => text.match(/[^.!?]+[.!?]+["']?\s*|[^.!?]+$/g)?.map((s) => s.trim()).filter(Boolean) || [text];

export interface SpeakHandle {
  cancel: () => void;
}

/**
 * Speaks the lines in order. Resolves `onEnd(true)` when everything was
 * spoken, `onEnd(false)` when it was cancelled or the device has no English voice.
 */
export function speakLines(
  lines: ListeningLine[],
  options: { rate?: number; onLine?: (index: number) => void; onEnd?: (completed: boolean) => void } = {},
): SpeakHandle {
  const engine = synth();
  let cancelled = false;
  const finish = (completed: boolean) => {
    if (cancelled && completed) return;
    options.onEnd?.(completed);
  };
  if (!engine) {
    window.setTimeout(() => finish(false), 0);
    return { cancel: () => {} };
  }
  engine.cancel();
  loadEnglishVoices().then((voices) => {
    if (cancelled) return;
    if (!voices.length) return finish(false);
    const cast = castVoices(voices);
    const sameVoice = cast.A?.name === cast.B?.name;
    const queue = lines.flatMap((line, index) => sentences(line.text).map((text) => ({ text, who: line.who, index })));
    let position = 0;
    const next = () => {
      if (cancelled) return;
      const item = queue[position++];
      if (!item) return finish(true);
      options.onLine?.(item.index);
      const utterance = new SpeechSynthesisUtterance(item.text);
      const voice = cast[item.who];
      if (voice) utterance.voice = voice;
      utterance.lang = voice?.lang || 'en-GB';
      utterance.rate = options.rate ?? 0.95;
      // One voice on the device: tell the two speakers apart by pitch.
      utterance.pitch = item.who === 'B' ? (sameVoice ? 0.72 : 0.95) : item.who === 'A' ? 1.12 : 1;
      utterance.onend = next;
      utterance.onerror = (event) => {
        if (cancelled || event.error === 'canceled' || event.error === 'interrupted') return;
        next();
      };
      engine.speak(utterance);
    };
    next();
  });
  return {
    cancel: () => {
      if (cancelled) return;
      cancelled = true;
      engine.cancel();
      options.onEnd?.(false);
    },
  };
}

export const speakText = (text: string, options: { rate?: number; onEnd?: (completed: boolean) => void } = {}) =>
  speakLines([{ who: 'N', text }], options);

export const canSpeak = () => synth() !== null;

/**
 * The examiner's voice: a pre-recorded British neural voice (Kokoro, Apache-2.0) when the
 * line has a recording in /ielts/voice, otherwise the browser voice. No cost per play.
 */
export function speakExaminer(text: string, options: { onEnd?: (completed: boolean) => void } = {}): SpeakHandle {
  const key = voiceKey(text);
  if (typeof Audio === 'undefined' || !EXAMINER_VOICE.has(key)) return speakText(text, { rate: 0.95, ...options });
  let finished = false;
  let fallback: SpeakHandle | null = null;
  const end = (completed: boolean) => {
    if (finished) return;
    finished = true;
    options.onEnd?.(completed);
  };
  const audio = new Audio(`/ielts/voice/${key}.mp3`);
  const useBrowserVoice = () => {
    if (finished || fallback) return;
    fallback = speakText(text, { rate: 0.95, onEnd: end });
  };
  audio.onended = () => end(true);
  audio.onerror = useBrowserVoice;
  audio.play().catch(useBrowserVoice);
  return {
    cancel: () => {
      audio.pause();
      fallback?.cancel();
      end(false);
    },
  };
}
