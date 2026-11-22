/**
 * The live call itself: microphone → 16 kHz PCM → Gemini Live, and Gemini's 24 kHz audio → speakers.
 * Uses a one-use token from the server, so the API key never reaches the browser.
 */

export interface LiveHandlers {
  onUser: (text: string) => void;
  onBot: (text: string) => void;
  /** A turn finished (the next transcript starts a new bubble). */
  onTurn: () => void;
  /** 0..1 loudness of the partner's voice, for the avatar. */
  onLevel: (level: number) => void;
  /** 0..1 loudness of the student's microphone, for live listening rings. */
  onMicLevel?: (level: number) => void;
  onSpeaking: (who: 'bot' | 'none') => void;
  onClose: (reason: 'ended' | 'error' | 'time') => void;
}

export interface LiveCall { stop: () => void; setMuted: (muted: boolean) => void }

// Turns the microphone's samples into 16 kHz 16-bit chunks of ~40 ms.
const WORKLET = `
class Pcm16 extends AudioWorkletProcessor {
  constructor() { super(); this.ratio = sampleRate / 16000; this.pos = 0; this.buf = new Int16Array(640); this.n = 0; }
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

export async function startLiveCall(opts: { token: string; model: string; seconds: number }, h: LiveHandlers): Promise<LiveCall> {
  const { GoogleGenAI, Modality } = await import('@google/genai');
  const mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 } });

  const AC = window.AudioContext || (window as any).webkitAudioContext;
  const inCtx: AudioContext = new AC();
  const outCtx: AudioContext = new AC({ sampleRate: 24000 });
  const analyser = outCtx.createAnalyser();
  analyser.fftSize = 512;
  analyser.connect(outCtx.destination);

  const url = URL.createObjectURL(new Blob([WORKLET], { type: 'application/javascript' }));
  await inCtx.audioWorklet.addModule(url);
  URL.revokeObjectURL(url);
  const source = inCtx.createMediaStreamSource(mic);
  const micAnalyser = inCtx.createAnalyser();
  micAnalyser.fftSize = 256;
  source.connect(micAnalyser);
  const node = new AudioWorkletNode(inCtx, 'pcm16');
  source.connect(node);
  // The worklet must be pulled by the graph; a muted gain keeps it silent.
  const sink = inCtx.createGain(); sink.gain.value = 0; node.connect(sink); sink.connect(inCtx.destination);

  let muted = false;
  let closed = false;
  let nextAt = 0;
  const playing = new Set<AudioBufferSourceNode>();
  const flush = () => { playing.forEach((s) => { try { s.stop(); } catch { /* already stopped */ } }); playing.clear(); nextAt = 0; h.onSpeaking('none'); };

  const ai = new GoogleGenAI({ apiKey: opts.token, httpOptions: { apiVersion: 'v1alpha' } });
  let finish: (reason: 'ended' | 'error' | 'time') => void = () => {};
  const session = await ai.live.connect({
    model: opts.model,
    config: { responseModalities: [Modality.AUDIO] },
    callbacks: {
      onmessage: (msg: any) => {
        const sc = msg.serverContent;
        if (!sc) return;
        if (sc.interrupted) flush();
        for (const part of sc.modelTurn?.parts || []) {
          const data = part.inlineData?.data;
          if (!data) continue;
          const pcm = fromBase64Pcm(data);
          const buf = outCtx.createBuffer(1, pcm.length, 24000);
          buf.copyToChannel(pcm, 0);
          const src = outCtx.createBufferSource();
          src.buffer = buf; src.connect(analyser);
          nextAt = Math.max(nextAt, outCtx.currentTime + 0.03);
          src.start(nextAt); nextAt += buf.duration;
          playing.add(src); h.onSpeaking('bot');
          src.onended = () => { playing.delete(src); if (!playing.size) h.onSpeaking('none'); };
        }
        if (sc.inputTranscription?.text) h.onUser(sc.inputTranscription.text);
        if (sc.outputTranscription?.text) h.onBot(sc.outputTranscription.text);
        if (sc.turnComplete) h.onTurn();
      },
      onerror: () => finish('error'),
      onclose: () => finish('ended'),
    },
  });

  node.port.onmessage = (e) => {
    if (closed || muted) return;
    try { session.sendRealtimeInput({ audio: { data: toBase64(e.data as ArrayBuffer), mimeType: 'audio/pcm;rate=16000' } }); } catch { /* socket closing */ }
  };
  // The partner speaks first.
  session.sendClientContent({ turns: [{ role: 'user', parts: [{ text: 'Hi! I am ready, please start.' }] }], turnComplete: true });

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

    raf = requestAnimationFrame(meter);
  };
  meter();
  const timer = window.setTimeout(() => finish('time'), opts.seconds * 1000);

  finish = (reason) => {
    if (closed) return;
    closed = true;
    window.clearTimeout(timer); cancelAnimationFrame(raf);
    h.onLevel(0);
    h.onMicLevel?.(0);
    try { session.close(); } catch { /* already closed */ }
    flush();
    mic.getTracks().forEach((t) => t.stop());
    inCtx.close().catch(() => {}); outCtx.close().catch(() => {});
    h.onClose(reason);
  };

  return { stop: () => finish('ended'), setMuted: (m) => { muted = m; } };
}
