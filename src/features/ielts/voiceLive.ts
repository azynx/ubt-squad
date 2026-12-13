/**
 * The live call itself: microphone → 16 kHz PCM → Gemini Live, and Gemini's 24 kHz audio → speakers.
 * Uses a one-use token from the server, so the API key never reaches the browser.
 * Includes strict transcript script filtering (prevents hallucinated Korean/Arabic/Hindi subtitles)
 * and live procedural meme SFX cues for REKS 2.0 & Emma.
 */

export type AllowedCallScripts = 'ru_kk' | 'ru_kk_en';
export type MemeSfxKind = 'boom' | 'bruh' | 'fail' | 'hype' | 'sparkle';

export interface LiveHandlers {
  onUser: (text: string) => void;
  /** Low-latency interim user speech while the student is still talking. */
  onUserInterim?: (text: string) => void;
  /** Fired when Gemini marks the current user utterance transcription finished. */
  onUserDone?: () => void;
  onBot: (text: string) => void;
  /** Optional meme SFX triggered by [SFX:...] cues in REKS/Emma speech. */
  onSfx?: (kind: MemeSfxKind) => void;
  /** A turn finished (the next transcript starts a new bubble). */
  onTurn: () => void;
  /** 0..1 loudness of the partner's voice, for the avatar. */
  onLevel: (level: number) => void;
  /** 0..1 loudness of the student's microphone, for live listening rings. */
  onMicLevel?: (level: number) => void;
  /** Live user turn indicator: speaking into mic -> waiting briefly -> idle. */
  onUserActivity?: (state: 'idle' | 'speaking' | 'thinking') => void;
  onSpeaking: (who: 'bot' | 'none') => void;
  onClose: (reason: 'ended' | 'error' | 'time') => void;
}

export interface LiveCall {
  stop: () => void;
  setMuted: (muted: boolean) => void;
}

// Foreign scripts that Gemini Live ASR sometimes hallucinates on noisy Kazakh/Russian microphones.
const FOREIGN_SCRIPT_RE =
  /[\u0370-\u03FF\u0530-\u058F\u0590-\u05FF\u0600-\u06FF\u0750-\u077F\u0900-\u097F\u0980-\u09FF\u0A00-\u0D7F\u0E00-\u0E7F\u10A0-\u10FF\u1100-\u11FF\u3040-\u30FF\u3130-\u318F\u4E00-\u9FFF\uAC00-\uD7AF]/g;

/**
 * Joins streamed ASR/TTS chunks without gluing words together or creating double spaces.
 */
export function joinTranscriptChunk(prev: string, next: string): string {
  if (!prev) return next.trimStart();
  if (!next) return prev;
  // Avoid duplicating if the server resent a cumulative prefix
  if (next.length > prev.length && next.startsWith(prev)) return next;
  const prevEndsSpace = /\s$/.test(prev);
  const nextStartsSpace = /^\s/.test(next);
  const nextStartsPunct = /^[.,!?;:…)\]»"']/.test(next);
  if (prevEndsSpace || nextStartsSpace || nextStartsPunct) {
    return `${prev}${next}`.replace(/\s{2,}/g, ' ');
  }
  // If Gemini splits inside a word vs between words: keep natural join for partial subwords,
  // but add space when previous ended with sentence punctuation.
  if (/[.!?…,:;]$/.test(prev)) return `${prev} ${next}`;
  return `${prev}${next}`;
}

/**
 * Strips hallucinated foreign-script ASR gibberish (CJK, Arabic, Korean, Hindi, Thai, etc.)
 * and extracts optional [SFX:...] tags while NEVER dropping the user's real speech or word spaces.
 */
export function sanitizeLiveTranscript(
  raw: string,
  allowedScripts: AllowedCallScripts,
  isUserInput: boolean,
): { text: string; sfx: MemeSfxKind[] } {
  if (!raw) return { text: '', sfx: [] };
  const sfx: MemeSfxKind[] = [];
  let text = raw.replace(/\[SFX:(BOOM|BRUH|FAIL|HYPE|SPARKLE)\]/gi, (_, tag: string) => {
    const k = tag.toLowerCase() as MemeSfxKind;
    sfx.push(k);
    return '';
  });

  // Remove any hallucinated Arabic, Korean, CJK, Devanagari, Thai, Hebrew, Greek, etc.
  const withoutForeign = text.replace(FOREIGN_SCRIPT_RE, '');
  const foreignChars = text.length - withoutForeign.length;
  text = withoutForeign;

  // If the majority of this ASR chunk was foreign script gibberish, drop it completely.
  if (foreignChars > 0 && text.replace(/[\s.,!?…\-–—0-9]/g, '').length < foreignChars) {
    return { text: '', sfx };
  }

  // Strip stray Turkish/Vietnamese diacritics on ST calls, but NEVER drop the student's own
  // spoken words just because ASR used Latin letters (e.g. "ok", "1465", "salam").
  if (allowedScripts === 'ru_kk' && !isUserInput) {
    text = text.replace(/[\u00C0-\u024F\u1E00-\u1EFF]/g, '');
  }

  return { text: text.replace(/[ \t]{2,}/g, ' '), sfx };
}

/** Procedural WebAudio meme SFX for REKS 2.0 & Emma (zero external MP3 dependencies!). */
export function playCallMemeSfx(kind: MemeSfxKind): void {
  if (typeof window === 'undefined') return;
  const AC = window.AudioContext || (window as any).webkitAudioContext;
  if (!AC) return;
  try {
    const ctx: AudioContext = new AC();
    const now = ctx.currentTime;
    const tone = (type: OscillatorType, f0: number, f1: number, start: number, dur: number, vol = 0.16) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(f0, start);
      osc.frequency.exponentialRampToValueAtTime(Math.max(28, f1), start + dur);
      g.gain.setValueAtTime(vol, start);
      g.gain.exponentialRampToValueAtTime(0.001, start + dur);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + dur + 0.02);
    };

    if (kind === 'boom') {
      // Classic dramatic Vine Boom bass drop
      tone('sine', 130, 32, now, 0.55, 0.34);
      tone('triangle', 85, 28, now, 0.45, 0.22);
    } else if (kind === 'bruh') {
      // Comedic low descending brass "bruh"
      tone('sawtooth', 165, 92, now, 0.32, 0.15);
      tone('triangle', 120, 74, now + 0.04, 0.3, 0.14);
    } else if (kind === 'fail') {
      // Wah-wah-waaaah sad trombone
      tone('sawtooth', 311, 293, now, 0.2, 0.11);
      tone('sawtooth', 293, 277, now + 0.22, 0.2, 0.11);
      tone('sawtooth', 277, 261, now + 0.44, 0.2, 0.11);
      tone('sawtooth', 247, 218, now + 0.66, 0.45, 0.13);
    } else if (kind === 'hype') {
      // Triple hype airhorn / victory chord
      tone('sawtooth', 523, 528, now, 0.12, 0.12);
      tone('sawtooth', 659, 664, now + 0.13, 0.12, 0.12);
      tone('sawtooth', 784, 880, now + 0.26, 0.34, 0.15);
    } else if (kind === 'sparkle') {
      // Crisp golden sparkle chime for Emma
      tone('sine', 880, 1320, now, 0.14, 0.12);
      tone('sine', 1320, 1760, now + 0.11, 0.18, 0.12);
      tone('triangle', 1760, 2093, now + 0.22, 0.24, 0.1);
    }
    window.setTimeout(() => ctx.close().catch(() => {}), 1400);
  } catch {
    /* ignore audio context restrictions */
  }
}

// Turns the microphone's samples into 16 kHz 16-bit chunks of ~20 ms for ultra-low latency.
const WORKLET = `
class Pcm16 extends AudioWorkletProcessor {
  constructor() { super(); this.ratio = sampleRate / 16000; this.pos = 0; this.buf = new Int16Array(320); this.n = 0; }
  process(inputs) {
    const ch = inputs[0] && inputs[0][0];
    if (!ch) return true;
    while (this.pos < ch.length) {
      const i = Math.floor(this.pos), f = this.pos - i;
      const s = i + 1 < ch.length ? ch[i] * (1 - f) + ch[i + 1] * f : ch[i];
      this.buf[this.n++] = Math.max(-32768, Math.min(32767, s * 32767));
      if (this.n === this.buf.length) { this.port.postMessage(this.buf.slice(0).buffer, []); this.n = 0; }
      this.pos += this.ratio;
    }
    this.pos -= ch.length;
    return true;
  }
}
registerProcessor('pcm16', Pcm16);
`;

function toBase64(buf: ArrayBuffer) {
  const bytes = new Uint8Array(buf);
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}

function fromBase64Pcm(data: string): Float32Array<ArrayBuffer> {
  const bin = atob(data);
  const n = bin.length >> 1;
  const out = new Float32Array(new ArrayBuffer(n * 4));
  for (let i = 0; i < n; i++) {
    let v = bin.charCodeAt(i * 2) | (bin.charCodeAt(i * 2 + 1) << 8);
    if (v >= 0x8000) v -= 0x10000;
    out[i] = v / 32768;
  }
  return out;
}

export async function startLiveCall(
  opts: {
    token: string;
    model: string;
    seconds: number;
    initialPrompt?: string;
    allowedScripts?: AllowedCallScripts;
    signal?: AbortSignal;
  },
  h: LiveHandlers,
): Promise<LiveCall> {
  if (opts.signal?.aborted) {
    throw new DOMException('Aborted', 'AbortError');
  }
  const { GoogleGenAI, Modality } = await import('@google/genai');
  const allowedScripts: AllowedCallScripts = opts.allowedScripts || 'ru_kk_en';
  const mic = await navigator.mediaDevices.getUserMedia({
    audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 },
  });

  const AC = window.AudioContext || (window as any).webkitAudioContext;
  const inCtx: AudioContext = new AC();
  const outCtx: AudioContext = new AC({ sampleRate: 24000 });
  const releaseMedia = () => {
    mic.getTracks().forEach((t) => t.stop());
    inCtx.close().catch(() => {});
    outCtx.close().catch(() => {});
  };

  if (opts.signal?.aborted) {
    releaseMedia();
    throw new DOMException('Aborted', 'AbortError');
  }

  // Ensure iOS Safari unlocks both AudioContexts immediately during the user gesture
  void inCtx.resume().catch(() => {});
  void outCtx.resume().catch(() => {});
  const analyser = outCtx.createAnalyser();
  analyser.fftSize = 512;
  analyser.connect(outCtx.destination);

  let node: AudioWorkletNode;
  let micAnalyser: AnalyserNode;
  try {
    const url = URL.createObjectURL(new Blob([WORKLET], { type: 'application/javascript' }));
    try {
      await inCtx.audioWorklet.addModule(url);
    } finally {
      URL.revokeObjectURL(url);
    }
    const source = inCtx.createMediaStreamSource(mic);
    micAnalyser = inCtx.createAnalyser();
    micAnalyser.fftSize = 256;
    source.connect(micAnalyser);
    node = new AudioWorkletNode(inCtx, 'pcm16');
    source.connect(node);
    const sink = inCtx.createGain();
    sink.gain.value = 0;
    node.connect(sink);
    sink.connect(inCtx.destination);
  } catch (err) {
    releaseMedia();
    throw err;
  }

  let muted = false;
  let closed = false;
  let connected = false;
  let nextAt = 0;
  const playing = new Set<AudioBufferSourceNode>();
  const flush = () => {
    playing.forEach((s) => {
      try {
        s.stop();
      } catch {
        /* already stopped */
      }
    });
    playing.clear();
    nextAt = 0;
    h.onSpeaking('none');
  };

  const ai = new GoogleGenAI({ apiKey: opts.token, httpOptions: { apiVersion: 'v1alpha' } });
  let finish: (reason: 'ended' | 'error' | 'time') => void = () => {};
  let userState: 'idle' | 'speaking' | 'thinking' = 'idle';
  let lastVoiceAt = 0;
  const setUserState = (next: 'idle' | 'speaking' | 'thinking') => {
    if (userState !== next) {
      userState = next;
      h.onUserActivity?.(next);
    }
  };

  // Guard against @google/genai's internal setupCompletePromise hanging forever if the WebSocket
  // closes or errors before setupComplete arrives, or if the user cancels while connecting!
  let rejectEarly: (err: Error) => void = () => {};
  const earlyFailPromise = new Promise<never>((_, reject) => {
    rejectEarly = reject;
  });
  const onAbort = () => rejectEarly(new DOMException('Aborted', 'AbortError'));
  opts.signal?.addEventListener('abort', onAbort, { once: true });
  const connectTimeout = window.setTimeout(() => {
    rejectEarly(new Error('live_connect_timeout'));
  }, 14_000);

  // IMPORTANT: pass ONLY { responseModalities: [Modality.AUDIO] } in client setup so we never
  // conflict with fields locked by the server's ephemeral token liveConnectConstraints!
  const connectPromise = ai.live.connect({
    model: opts.model,
    config: {
      responseModalities: [Modality.AUDIO],
    },
    callbacks: {
      onmessage: (msg: any) => {
        const sc = msg.serverContent;
        if (!sc) return;
        if (sc.interrupted) flush();
        for (const part of sc.modelTurn?.parts || []) {
          const data = part.inlineData?.data;
          if (!data) continue;
          setUserState('idle');
          if (outCtx.state === 'suspended') void outCtx.resume().catch(() => {});
          const pcm = fromBase64Pcm(data);
          const buf = outCtx.createBuffer(1, pcm.length, 24000);
          buf.copyToChannel(pcm, 0);
          const src = outCtx.createBufferSource();
          src.buffer = buf;
          src.connect(analyser);
          nextAt = Math.max(nextAt, outCtx.currentTime + 0.015);
          src.start(nextAt);
          nextAt += buf.duration;
          playing.add(src);
          h.onSpeaking('bot');
          src.onended = () => {
            playing.delete(src);
            if (!playing.size) h.onSpeaking('none');
          };
        }
        if (sc.interimInputTranscription?.text) {
          const cleaned = sanitizeLiveTranscript(sc.interimInputTranscription.text, allowedScripts, true);
          if (cleaned.text.trim()) h.onUserInterim?.(cleaned.text.trim());
        }
        if (sc.inputTranscription) {
          if (sc.inputTranscription.text) {
            const cleaned = sanitizeLiveTranscript(sc.inputTranscription.text, allowedScripts, true);
            if (cleaned.text.length > 0) {
              h.onUserInterim?.('');
              h.onUser(cleaned.text);
            }
          }
          if (sc.inputTranscription.finished) {
            h.onUserInterim?.('');
            h.onUserDone?.();
          }
        }
        if (sc.outputTranscription?.text) {
          const cleaned = sanitizeLiveTranscript(sc.outputTranscription.text, allowedScripts, false);
          for (const fx of cleaned.sfx) h.onSfx?.(fx);
          if (cleaned.text.length > 0) h.onBot(cleaned.text);
        }
        if (sc.turnComplete) {
          h.onUserInterim?.('');
          setUserState('idle');
          h.onTurn();
        }
      },
      onerror: (e: any) => {
        console.error('[voiceLive] WebSocket error:', e);
        if (!connected) {
          rejectEarly(new Error(e?.message || 'ws_error'));
        } else {
          finish('error');
        }
      },
      onclose: (e: any) => {
        const code = typeof e?.code === 'number' ? e.code : 0;
        const reasonText = typeof e?.reason === 'string' ? e.reason : '';
        if (code && code !== 1000 && code !== 1005) {
          console.warn('[voiceLive] WebSocket closed abnormally:', code, reasonText);
        }
        if (!connected) {
          rejectEarly(new Error(`ws_closed_${code || 'early'}${reasonText ? `: ${reasonText}` : ''}`));
        } else {
          finish(code && code !== 1000 && code !== 1005 ? 'error' : 'ended');
        }
      },
    },
  });

  let session: Awaited<typeof connectPromise>;
  try {
    session = await Promise.race([connectPromise, earlyFailPromise]);
    connected = true;
  } catch (err) {
    closed = true;
    window.clearTimeout(connectTimeout);
    opts.signal?.removeEventListener('abort', onAbort);
    // If connectPromise ever resolves later (after timeout/abort), close it immediately
    connectPromise.then((lateSession) => {
      try {
        lateSession.close();
      } catch {
        /* ignore */
      }
    }).catch(() => {});
    releaseMedia();
    throw err;
  }
  window.clearTimeout(connectTimeout);
  opts.signal?.removeEventListener('abort', onAbort);

  node.port.onmessage = (e) => {
    if (closed || muted) return;
    try {
      session.sendRealtimeInput({
        audio: { data: toBase64(e.data as ArrayBuffer), mimeType: 'audio/pcm;rate=16000' },
      });
    } catch {
      /* socket closing */
    }
  };
  // Partner speaks first in the EXACT target language (never forcing English on Kazakh/Russian ST calls!)
  const startText = opts.initialPrompt || 'Привет! Я готов, погнали.';
  session.sendClientContent({
    turns: [{ role: 'user', parts: [{ text: startText }] }],
    turnComplete: true,
  });

  const levels = new Uint8Array(analyser.frequencyBinCount);
  const micLevels = new Uint8Array(micAnalyser.frequencyBinCount);
  let smoothOut = 0;
  let smoothMic = 0;
  let raf = 0;
  const meter = () => {
    analyser.getByteTimeDomainData(levels);
    let peak = 0;
    for (const v of levels) peak = Math.max(peak, Math.abs(v - 128));
    const rawOut = Math.min(1, peak / 56);
    smoothOut += (rawOut - smoothOut) * 0.34;
    h.onLevel(smoothOut < 0.004 ? 0 : smoothOut);

    let micPeak = 0;
    if (!muted) {
      micAnalyser.getByteTimeDomainData(micLevels);
      for (const v of micLevels) micPeak = Math.max(micPeak, Math.abs(v - 128));
    }
    const rawMic = muted ? 0 : Math.min(1, micPeak / 52);
    smoothMic += (rawMic - smoothMic) * 0.34;
    h.onMicLevel?.(smoothMic < 0.004 ? 0 : smoothMic);

    // Lightweight local speech-activity feedback while bot is not talking
    if (!muted && playing.size === 0) {
      const nowMs = performance.now();
      if (smoothMic > 0.095) {
        lastVoiceAt = nowMs;
        setUserState('speaking');
      } else if (userState === 'speaking' && nowMs - lastVoiceAt > 300) {
        setUserState('thinking');
      } else if (userState === 'thinking' && nowMs - lastVoiceAt > 4500) {
        setUserState('idle');
      }
    } else if (muted && userState !== 'idle') {
      setUserState('idle');
    }

    raf = requestAnimationFrame(meter);
  };
  meter();
  const timer = window.setTimeout(() => finish('time'), opts.seconds * 1000);

  finish = (reason) => {
    if (closed) return;
    closed = true;
    window.clearTimeout(timer);
    cancelAnimationFrame(raf);
    h.onLevel(0);
    h.onMicLevel?.(0);
    h.onUserInterim?.('');
    setUserState('idle');
    try {
      session.close();
    } catch {
      /* already closed */
    }
    flush();
    mic.getTracks().forEach((t) => t.stop());
    inCtx.close().catch(() => {});
    outCtx.close().catch(() => {});
    h.onClose(reason);
  };

  return {
    stop: () => finish('ended'),
    setMuted: (m) => {
      muted = m;
    },
  };
}
