// Natural voice for the course (Gemini TTS) instead of the robotic browser voice.
// Every phrase is generated once: it is kept in Firebase Storage (tts/<hash>.wav) and in a small
// in-memory cache, so replaying a lesson costs nothing. The browser voice stays as a fallback.
import type { Express } from 'express';
import crypto from 'crypto';
import { getStorage } from 'firebase-admin/storage';
import { getApps } from 'firebase-admin/app';
import { getAiClient } from './aiService';
import firebaseConfig from '../firebase-applet-config.json';

const MODEL = process.env.GEMINI_TTS_MODEL || 'gemini-3.8-flash-lite-tts';
/** Speakers: narrator, two dialogue voices, the IELTS examiner. */
const VOICES: Record<string, string> = { N: 'Kore', A: 'Aoede', B: 'Puck', E: 'Charon' };
const MAX_CHARS = 800;
const MEMORY_LIMIT = 60 * 1024 * 1024;

const memory = new Map<string, Buffer>();
let memoryBytes = 0;
const remember = (key: string, wav: Buffer) => {
  if (memory.has(key)) return;
  memory.set(key, wav); memoryBytes += wav.length;
  for (const [k, v] of memory) { if (memoryBytes <= MEMORY_LIMIT) break; memory.delete(k); memoryBytes -= v.length; }
};

const bucket = () => {
  try {
    const app = getApps().find((a) => a.name === 'ubt-server');
    return app ? getStorage(app).bucket(process.env.FIREBASE_STORAGE_BUCKET || firebaseConfig.storageBucket) : null;
  } catch { return null; }
};

/** 16-bit mono PCM → a playable WAV file. */
function wav(pcm: Buffer, rate = 24000): Buffer {
  const h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVE', 8);
  h.write('fmt ', 12); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22);
  h.writeUInt32LE(rate, 24); h.writeUInt32LE(rate * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34);
  h.write('data', 36); h.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([h, pcm]);
}

async function synthesize(text: string, voice: string): Promise<Buffer> {
  const ai = getAiClient();
  if (!ai) throw new Error('no-key');
  const res = await ai.models.generateContent({
    model: MODEL,
    contents: [{ role: 'user', parts: [{ text: `Read aloud in a clear, natural British English accent at a calm, friendly pace: ${text}` }] }],
    config: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } } } },
  });
  const part = res.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data);
  if (!part?.inlineData?.data) throw new Error('no-audio');
  const rate = Number(/rate=(\d+)/.exec(part.inlineData.mimeType || '')?.[1]) || 24000;
  return wav(Buffer.from(part.inlineData.data, 'base64'), rate);
}

export function registerTts(app: Express): void {
  app.post('/api/tts', async (req, res) => {
    const text = typeof req.body?.text === 'string' ? req.body.text.trim().replace(/\s+/g, ' ') : '';
    const who = typeof req.body?.voice === 'string' && VOICES[req.body.voice] ? req.body.voice : 'N';
    if (!text || text.length > MAX_CHARS) return res.status(400).json({ error: 'bad-text' });
    const voice = VOICES[who];
    const key = crypto.createHash('sha1').update(`${MODEL}|${voice}|${text}`).digest('hex');
    const send = (buf: Buffer) => res.set({ 'Content-Type': 'audio/wav', 'Cache-Control': 'private, max-age=31536000, immutable' }).send(buf);
    try {
      const hit = memory.get(key);
      if (hit) return send(hit);
      const file = bucket()?.file(`tts/${key}.wav`);
      if (file) {
        const stored = await file.download().then(([b]) => b).catch(() => null);
        if (stored) { remember(key, stored); return send(stored); }
      }
      const audio = await synthesize(text, voice);
      remember(key, audio);
      // Saving is best effort: if Storage is not available the phrase still plays.
      file?.save(audio, { contentType: 'audio/wav', resumable: false }).catch((e) => console.warn('[tts] cache save failed', e?.message));
      send(audio);
    } catch (e: any) {
      if (e?.message !== 'no-key') console.error('[tts]', e?.message || e);
      res.status(503).json({ error: 'tts-unavailable' });
    }
  });
}
