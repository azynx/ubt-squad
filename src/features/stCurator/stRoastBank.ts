// Parser for uploaded/pasted study bases from ANY course + meme picker + WebAudio viral SFX.
import { MEME_IMAGES } from '../memes/memeImages';
import type { MemeImage } from '../memes/types';

export interface StFactItem {
  q: string;
  a: string;
}

/** Parses pasted/uploaded notes from ANY course (.json, Q - A lines, TSV/CSV, markdown tables, or paragraphs). */
export function parseUploadedBase(raw: string): StFactItem[] {
  const text = (raw || '').trim();
  if (!text) return [];

  // 1. JSON array of {q, a} or [q, a]
  if (text.startsWith('[') || text.startsWith('{')) {
    try {
      const parsed = JSON.parse(text);
      const arr = Array.isArray(parsed) ? parsed : Array.isArray(parsed.facts) ? parsed.facts : Array.isArray(parsed.questions) ? parsed.questions : [];
      const out: StFactItem[] = [];
      for (const row of arr) {
        if (Array.isArray(row) && row.length >= 2) {
          out.push({ q: String(row[0]).trim(), a: String(row[1]).trim() });
        } else if (row && typeof row === 'object') {
          const q = String(row.q ?? row.question ?? row.term ?? row.prompt ?? '').trim();
          const a = String(row.a ?? row.answer ?? row.definition ?? row.expectedAnswer ?? '').trim();
          if (q && a) out.push({ q, a });
        }
      }
      if (out.length) return out.slice(0, 80);
    } catch {
      /* treat as plain text below */
    }
  }

  // 2. Line-by-line Q/A separators: "Question — Answer", "Question | Answer", "Question : Answer", "Question\tAnswer"
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.replace(/^[-*•\d.)\s]+/, '').trim())
    .filter((l) => l.length >= 6 && !/^[-|:\s]+$/.test(l));

  const out: StFactItem[] = [];
  for (const line of lines) {
    const splitMatch =
      line.includes('\t')
        ? line.split('\t')
        : line.includes('|')
          ? line.split('|').filter((p) => p.trim())
          : line.includes(' — ')
            ? line.split(' — ')
            : line.includes(' – ')
              ? line.split(' – ')
              : line.includes(' - ')
                ? line.split(' - ')
                : line.includes('?')
                  ? (() => {
                      const idx = line.indexOf('?');
                      const q = line.slice(0, idx + 1).trim();
                      const a = line.slice(idx + 1).replace(/^[:\-—–\s]+/, '').trim();
                      return a ? [q, a] : [line];
                    })()
                  : line.includes(':')
                    ? (() => {
                        const idx = line.indexOf(':');
                        return [line.slice(0, idx), line.slice(idx + 1)];
                      })()
                    : [line];

    if (splitMatch.length >= 2) {
      const left = splitMatch[0].trim();
      const right = splitMatch.slice(1).join(' ').trim();
      if (left.length >= 2 && right.length >= 1) {
        const q = left.endsWith('?') ? left : `«${left}» деген не / нақты жауабы қандай?`;
        out.push({ q, a: right });
        continue;
      }
    }

    // Plain sentence -> convert into comprehension check
    if (line.length >= 18) {
      const words = line.split(/\s+/);
      const anchor = words.slice(0, Math.min(5, words.length)).join(' ');
      out.push({
        q: `Осы фактіні жалғастырып немесе түсіндіріп берші: «${anchor}…»?`,
        a: line,
      });
    }
  }

  return out.slice(0, 80);
}

/** Picks a real meme image from the platform's curated MEME_IMAGES matching the curator mood. */
export function pickCuratorMeme(mood: 'roast' | 'suspicious' | 'hyped' | 'idle'): MemeImage | null {
  if (!MEME_IMAGES.length) return null;
  if (mood === 'suspicious') {
    const gpt = MEME_IMAGES.find((m) => /chatgpt|brain/i.test(m.alt));
    if (gpt) return gpt;
  }
  const target = mood === 'roast' ? 'wrong' : mood === 'hyped' ? 'right' : 'any';
  const pool = MEME_IMAGES.filter((m) => !m.adult && (m.mood === target || m.mood === 'any'));
  const list = pool.length ? pool : MEME_IMAGES.filter((m) => !m.adult);
  if (!list.length) return MEME_IMAGES[0];
  return list[Math.floor(Math.random() * list.length)];
}

/** Lightweight procedural WebAudio sound effects for TikTok-worthy reactions. */
export function playStSfx(kind: 'roast' | 'suspicious' | 'hyped' | 'paywall'): void {
  if (typeof window === 'undefined') return;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return;
  try {
    const ctx = new Ctx();
    const now = ctx.currentTime;
    const playTone = (type: OscillatorType, f0: number, f1: number, start: number, dur: number, vol = 0.16) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(f0, start);
      osc.frequency.exponentialRampToValueAtTime(Math.max(30, f1), start + dur);
      g.gain.setValueAtTime(vol, start);
      g.gain.exponentialRampToValueAtTime(0.001, start + dur);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + dur + 0.02);
    };

    if (kind === 'roast') {
      // Dramatic vine-boom + descending trombone gag
      playTone('sine', 135, 36, now, 0.45, 0.28);
      playTone('sawtooth', 290, 210, now + 0.14, 0.24, 0.1);
      playTone('sawtooth', 200, 130, now + 0.36, 0.32, 0.1);
    } else if (kind === 'suspicious') {
      // Dramatic detective dun-dun-DUUUN!
      playTone('triangle', 220, 220, now, 0.14, 0.18);
      playTone('triangle', 233, 233, now + 0.17, 0.14, 0.18);
      playTone('sawtooth', 311, 293, now + 0.35, 0.42, 0.15);
    } else if (kind === 'hyped') {
      // Victory brass arpeggio
      playTone('triangle', 523.25, 523.25, now, 0.12, 0.16);
      playTone('triangle', 659.25, 659.25, now + 0.1, 0.12, 0.16);
      playTone('triangle', 783.99, 1046.5, now + 0.2, 0.32, 0.18);
    } else {
      // Time's up buzzer
      playTone('square', 440, 320, now, 0.18, 0.12);
      playTone('square', 320, 220, now + 0.2, 0.28, 0.12);
    }

    window.setTimeout(() => void ctx.close().catch(() => {}), 1100);
  } catch {}
}
