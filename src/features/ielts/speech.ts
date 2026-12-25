// Voice for the listening tasks, books, vocabulary and the examiner.
// First choice: a natural Gemini voice from /api/tts (each phrase is generated once and cached
// on the server). Fallback: the browser's own English voice, so audio never just stops.
// One voice plays at a time. While a voice is loading, a small notice says so and offers Stop,
// and leaving the screen (stopAllSpeech) silences everything, including a voice still loading.
import type { ListeningLine } from './types';
import { apiFetch } from '../../lib/apiFetch';
import { readUiLocale } from '../i18n/locale';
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
type SpeakOptions = { onPlayback?: OnState; rate?: number; onLine?: (index: number) => void; onEnd?: (completed: boolean) => void };
type Speaker = ListeningLine['who'] | 'E';
/** What a voice is doing now: waiting for its audio, or audible. */
type VoiceState = 'loading' | 'playing';
type OnState = (state: VoiceState) => void;

/* ---------- One voice at a time, the loading notice, stop on leaving ---------- */
const playing = new Map<SpeakHandle, VoiceState>();
let notice: HTMLDivElement | null = null;
let noticeTimer = 0;

function renderNotice() {
  if (typeof document === 'undefined') return;
  const loading = [...playing.values()].includes('loading');
  window.clearTimeout(noticeTimer);
  if (!loading) { notice?.remove(); notice = null; return; }
  // A cached voice starts at once: show the notice only when the wait is noticeable.
  noticeTimer = window.setTimeout(() => {
    if (![...playing.values()].includes('loading')) return;
    const ru = readUiLocale() === 'ru';
    if (!notice) {
      notice = document.createElement('div');
      notice.setAttribute('role', 'status');
      notice.style.cssText = 'position:fixed;left:50%;bottom:calc(84px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:120;'
        + 'display:flex;align-items:center;gap:10px;max-width:calc(100vw - 32px);padding:10px 12px 10px 16px;border-radius:999px;'
        + 'background:#111;color:#fff;font:700 13.5px/1.3 Manrope,system-ui,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.35)';
      const text = document.createElement('span');
      const stop = document.createElement('button');
      stop.type = 'button';
      stop.style.cssText = 'flex:none;border:0;border-radius:999px;padding:6px 12px;background:#ffd24a;color:#111;font:800 12.5px Manrope,system-ui,sans-serif;cursor:pointer';
      stop.onclick = () => stopAllSpeech();
      notice.append(text, stop);
      document.body.append(notice);
    }
    (notice.firstChild as HTMLElement).textContent = ru ? '🔊 Звук готовится, подожди пару секунд…' : '🔊 Дыбыс дайындалып жатыр, сәл күте тұр…';
    (notice.lastChild as HTMLElement).textContent = ru ? 'Стоп' : 'Тоқтату';
  }, 350);
}

/** Silences every voice, including one that is still loading. Call it when leaving a screen. */
export function stopAllSpeech() {
  const all = [...playing.keys()];
  playing.clear();
  for (const handle of all) handle.cancel();
  synth()?.cancel();
  renderNotice();
}

/** Starts a voice through `start`, after silencing the previous one, and tracks its state. */
function exclusive(start: (onState: OnState, onEnd: (completed: boolean) => void) => SpeakHandle, onEnd?: (completed: boolean) => void): SpeakHandle {
  stopAllSpeech();
  let handle: SpeakHandle | null = null;
  let ended = false;
  let early: VoiceState = 'loading';
  const setState: OnState = (state) => {
    if (ended) return;
    if (!handle) { early = state; return; }
    playing.set(handle, state);
    renderNotice();
  };
  const end = (completed: boolean) => {
    if (ended) return;
    ended = true;
    if (handle) playing.delete(handle);
    renderNotice();
    onEnd?.(completed);
  };
  const inner = start(setState, end);
  handle = { cancel: () => { inner.cancel(); end(false); } };
  if (!ended) {
    playing.set(handle, early);
    renderNotice();
  }
  return handle;
}

/* ---------- Natural voice from the server ---------- */
const TTS_MAX = 700;
const voiceUrls = new Map<string, Promise<string | null>>();
/** After the server says the voice is unavailable, stop asking for this page session. */
let neuralOff = false;

function neuralVoice(text: string, who: Speaker): Promise<string | null> {
  if (neuralOff || typeof Audio === 'undefined') return Promise.resolve(null);
  const key = `${who}|${text}`;
  let p = voiceUrls.get(key);
  if (!p) {
    p = apiFetch('/api/tts', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text, voice: who }) })
      .then(async (r) => {
        if (!r.ok) { if (r.status === 503 || r.status === 401) neuralOff = true; return null; }
        return URL.createObjectURL(await r.blob());
      })
      .catch(() => { neuralOff = true; return null; });
    p.then((url) => { if (!url) voiceUrls.delete(key); });
    voiceUrls.set(key, p);
  }
  return p;
}

/** Splits long lines at sentence ends so each request stays short. */
function chunks(text: string): string[] {
  if (text.length <= TTS_MAX) return [text];
  const out: string[] = [];
  let cur = '';
  for (const s of sentences(text)) {
    if (cur && (cur + ' ' + s).length > TTS_MAX) { out.push(cur); cur = s; } else cur = cur ? `${cur} ${s}` : s;
  }
  if (cur) out.push(cur);
  return out;
}

/**
 * Speaks the lines in order with the natural voice, prefetching the next line while one plays.
 * If the natural voice is unavailable, the rest continues with the browser voice.
 */
export function speakLines(lines: Array<{ who: Speaker; text: string }>, options: SpeakOptions = {}): SpeakHandle {
  return exclusive((onState, onEnd) => speakLinesRaw(lines, { ...options, onEnd }, state => { onState(state); options.onPlayback?.(state); }), options.onEnd);
}

function speakLinesRaw(lines: Array<{ who: Speaker; text: string }>, options: SpeakOptions, onState: OnState): SpeakHandle {
  if (typeof Audio === 'undefined' || neuralOff) return speakLinesBrowser(lines as ListeningLine[], options, onState);
  const queue = lines.flatMap((line, index) => chunks(line.text).map((text) => ({ text, who: line.who, index })));
  let cancelled = false;
  let done = false;
  let audio: HTMLAudioElement | null = null;
  let fallback: SpeakHandle | null = null;
  let lastIndex = -1;
  const finish = (completed: boolean) => { if (done) return; done = true; options.onEnd?.(completed); };
  const toBrowser = (from: number) => {
    if (cancelled || fallback) return;
    const rest = lines.slice(queue[from]?.index ?? lines.length) as ListeningLine[];
    const offset = queue[from]?.index ?? lines.length;
    fallback = speakLinesBrowser(rest, { ...options, onLine: (k) => options.onLine?.(k + offset), onEnd: finish }, onState);
  };
  const play = async (i: number) => {
    if (cancelled) return;
    if (i >= queue.length) return finish(true);
    const item = queue[i];
    onState('loading');
    const url = await neuralVoice(item.text, item.who);
    if (cancelled) return;
    if (!url) return toBrowser(i);
    if (i + 1 < queue.length) neuralVoice(queue[i + 1].text, queue[i + 1].who);
    if (item.index !== lastIndex) { lastIndex = item.index; options.onLine?.(item.index); }
    audio = new Audio(url);
    audio.playbackRate = Math.max(0.6, Math.min(1.4, (options.rate ?? 0.95) / 0.95));
    audio.onplaying = () => onState('playing');
    audio.onended = () => play(i + 1);
    audio.onerror = () => toBrowser(i);
    audio.play().catch(() => toBrowser(i));
  };
  play(0);
  return {
    cancel: () => {
      if (cancelled) return;
      cancelled = true;
      audio?.pause();
      fallback?.cancel();
      finish(false);
    },
  };
}

/* ---------- Browser voice (fallback) ---------- */
function speakLinesBrowser(
  lines: ListeningLine[],
  options: SpeakOptions = {},
  onState: OnState = () => {},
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
  onState('loading');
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
      utterance.onstart = () => onState('playing');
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

export const speakText = (text: string, options: SpeakOptions = {}) =>
  speakLines([{ who: 'N', text }], options);

export const canSpeak = () => synth() !== null;

/**
 * The examiner's voice: a pre-recorded British neural voice (Kokoro, Apache-2.0) when the
 * line has a recording in /ielts/voice, otherwise the natural server voice, then the browser voice.
 */
export function speakExaminer(text: string, options: { onEnd?: (completed: boolean) => void } = {}): SpeakHandle {
  return exclusive((onState, onEnd) => speakExaminerRaw(text, onEnd, onState), options.onEnd);
}

function speakExaminerRaw(text: string, onEnd: (completed: boolean) => void, onState: OnState): SpeakHandle {
  const key = voiceKey(text);
  // No recording for this line: the natural examiner voice (browser voice as the last resort).
  if (typeof Audio === 'undefined' || !EXAMINER_VOICE.has(key)) return speakLinesRaw([{ who: 'E', text }], { rate: 0.95, onEnd }, onState);
  let finished = false;
  let fallback: SpeakHandle | null = null;
  const end = (completed: boolean) => {
    if (finished) return;
    finished = true;
    onEnd(completed);
  };
  onState('loading');
  const audio = new Audio(`/ielts/voice/${key}.mp3`);
  const useBrowserVoice = () => {
    if (finished || fallback) return;
    fallback = speakLinesRaw([{ who: 'E', text }], { rate: 0.95, onEnd: end }, onState);
  };
  audio.onplaying = () => onState('playing');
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
