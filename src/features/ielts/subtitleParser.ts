// Universal WebVTT (.vtt) & SubRip (.srt) parser + binary search cue finder for full-length films.

export interface SubtitleCue {
  index: number;
  start: number;
  end: number;
  text: string;
}

function parseTimestamp(raw: string): number {
  const clean = raw.trim().replace(',', '.');
  const parts = clean.split(':');
  if (parts.length === 3) {
    return Number(parts[0]) * 3600 + Number(parts[1]) * 60 + Number(parts[2]);
  }
  if (parts.length === 2) {
    return Number(parts[0]) * 60 + Number(parts[1]);
  }
  return Number(clean) || 0;
}

function stripTags(line: string): string {
  return line
    .replace(/<[^>]+>/g, '')
    .replace(/\{\\[^}]+\}/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Parses standard .vtt or .srt text into clean sorted SubtitleCue[]. */
export function parseSubtitles(raw: string): SubtitleCue[] {
  const normalized = raw.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const blocks = normalized.split(/\n{2,}/);
  const cues: SubtitleCue[] = [];

  for (const block of blocks) {
    const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
    if (!lines.length) continue;
    if (lines[0].startsWith('WEBVTT') || lines[0].startsWith('NOTE') || lines[0].startsWith('STYLE')) {
      continue;
    }

    const timeIdx = lines.findIndex((l) => l.includes('-->'));
    if (timeIdx === -1) continue;

    const [startRaw, endAndSettings] = lines[timeIdx].split('-->');
    if (!startRaw || !endAndSettings) continue;
    const endRaw = endAndSettings.trim().split(/\s+/)[0];
    const start = parseTimestamp(startRaw);
    const end = parseTimestamp(endRaw);
    if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) continue;

    const text = stripTags(lines.slice(timeIdx + 1).join(' '));
    if (!text) continue;

    cues.push({ index: cues.length, start, end, text });
  }

  cues.sort((a, b) => a.start - b.start);
  return cues.map((c, idx) => ({ ...c, index: idx }));
}

/** Fast O(log n) lookup for the active subtitle cue at `timeSec`. */
export function findActiveCueIndex(cues: SubtitleCue[], timeSec: number): number {
  if (!cues.length) return -1;
  let lo = 0;
  let hi = cues.length - 1;
  let candidate = -1;

  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (cues[mid].start <= timeSec) {
      candidate = mid;
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }

  if (candidate >= 0 && timeSec <= cues[candidate].end + 0.25) {
    return candidate;
  }
  return -1;
}

/** Formats seconds into M:SS or H:MM:SS. */
export function formatTimecode(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const total = Math.floor(sec);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return `${m}:${String(s).padStart(2, '0')}`;
}

const SUB_CACHE = new Map<string, SubtitleCue[]>();

export async function fetchRemoteSubtitles(url: string): Promise<SubtitleCue[]> {
  if (SUB_CACHE.has(url)) return SUB_CACHE.get(url)!;
  let text = '';
  if (url.includes('wikimedia.org')) {
    try {
      const proxyRes = await fetch(`/api/ielts/subtitles?url=${encodeURIComponent(url)}`);
      if (proxyRes.ok) text = await proxyRes.text();
    } catch {
      /* fallback to direct Wikimedia fetch below */
    }
  }
  if (!text) {
    const r = await fetch(url);
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    text = await r.text();
  }
  const cues = parseSubtitles(text);
  SUB_CACHE.set(url, cues);
  return cues;
}
