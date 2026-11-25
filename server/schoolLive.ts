// SQUAD School live positions. Students post where they are a few times a second and every open
// school screen receives the changes through one server-sent event stream (~8 updates a second).
// Everything stays in memory: no database writes, so walking around costs nothing in Firestore.
// The Firestore presence rows remain as a slow fallback for when this stream is unavailable.
import type { Express, Response } from 'express';
import type { AuthenticatedRequest } from './apiAuth';
import { createUserRateLimit } from './apiAuth';

interface Pos {
  name: string; look: 'boy' | 'girl'; x: number; y: number; dir: string; room: string; state: string;
  clanId: string | null; groupId: string | null; at: number; v: number;
}
interface Stream { uid: string; res: Response; v: number; opened: number; quietSince: number }

const DIRS = ['down', 'up', 'left', 'right'];
const STATES = ['walk', 'study', 'rest', 'eat', 'play'];
const WORLD = { w: 2400, h: 3000 };
/** Each stream holds a connection open; keep plenty of room for ordinary requests. */
const MAX_STREAMS = 40;
const STALE_MS = 12_000;
const TICK_MS = 120;
/** Streams are closed now and then so proxies and request timeouts never cut them mid-way. */
const STREAM_MS = 4 * 60_000;

const players = new Map<string, Pos>();
const gone = new Map<string, number>(); // uid -> version when they left
const streams = new Set<Stream>();
let version = 0;
let ticker: NodeJS.Timeout | null = null;

const str = (v: unknown, max: number) => (typeof v === 'string' ? v.slice(0, max) : '');
const optId = (v: unknown, max: number) => (typeof v === 'string' && v.length > 0 && v.length <= max ? v : null);
const num = (v: unknown, max: number) => { const n = Number(v); return Number.isFinite(n) ? Math.round(Math.max(0, Math.min(max, n))) : null; };

function readPos(body: any): Omit<Pos, 'at' | 'v'> | null {
  if (!body || typeof body !== 'object') return null;
  const x = num(body.x, WORLD.w), y = num(body.y, WORLD.h);
  if (x === null || y === null) return null;
  return {
    name: str(body.name, 40) || 'Student', look: body.look === 'girl' ? 'girl' : 'boy', x, y,
    dir: DIRS.includes(body.dir) ? body.dir : 'down', room: str(body.room, 20), state: STATES.includes(body.state) ? body.state : 'walk',
    clanId: optId(body.clanId, 64), groupId: optId(body.groupId, 128),
  };
}

const row = (uid: string, p: Pos) => [uid, p.name, p.look, p.x, p.y, p.dir, p.room, p.state, p.clanId, p.groupId];

function send(s: Stream, payload: string) {
  try { s.res.write(payload); } catch { streams.delete(s); }
}

function tick() {
  const now = Date.now();
  for (const [uid, p] of players) if (now - p.at > STALE_MS) { players.delete(uid); gone.set(uid, ++version); }
  for (const [uid, v] of gone) if (v < version - 5000) gone.delete(uid);
  for (const s of streams) {
    if (now - s.opened > STREAM_MS) { try { s.res.end(); } catch { /* closed */ } streams.delete(s); continue; }
    const p: unknown[] = [];
    for (const [uid, q] of players) if (q.v > s.v && uid !== s.uid) p.push(row(uid, q));
    const g: string[] = [];
    for (const [uid, v] of gone) if (v > s.v) g.push(uid);
    s.v = version;
    if (p.length || g.length) { send(s, `data: ${JSON.stringify({ p, g })}\n\n`); s.quietSince = now; }
    else if (now - s.quietSince > 15_000) { send(s, ': ping\n\n'); s.quietSince = now; }
  }
  if (!streams.size && ticker) { clearInterval(ticker); ticker = null; }
}

export function registerSchoolLive(app: Express): void {
  app.use('/api/school-live', createUserRateLimit(480));

  app.post('/api/school-live/move', (req: AuthenticatedRequest, res) => {
    const uid = req.firebaseUser?.uid;
    if (!uid) return res.status(401).end();
    const pos = readPos(req.body);
    if (!pos) return res.status(400).end();
    players.set(uid, { ...pos, at: Date.now(), v: ++version });
    gone.delete(uid);
    res.status(204).end();
  });

  app.post('/api/school-live/leave', (req: AuthenticatedRequest, res) => {
    const uid = req.firebaseUser?.uid;
    if (uid && players.delete(uid)) gone.set(uid, ++version);
    res.status(204).end();
  });

  app.get('/api/school-live/stream', (req: AuthenticatedRequest, res) => {
    const uid = req.firebaseUser?.uid;
    if (!uid) return res.status(401).end();
    if (streams.size >= MAX_STREAMS) return res.status(503).json({ error: 'busy' });
    res.status(200).set({
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      'X-Accel-Buffering': 'no',
      Connection: 'keep-alive',
    });
    res.flushHeaders?.();
    const now = Date.now();
    const s: Stream = { uid, res, v: version, opened: now, quietSince: now };
    // Everyone already here, at once.
    const all: unknown[] = [];
    for (const [id, p] of players) if (id !== uid) all.push(row(id, p));
    res.write(`retry: 2000\ndata: ${JSON.stringify({ p: all, g: [], full: true })}\n\n`);
    streams.add(s);
    if (!ticker) ticker = setInterval(tick, TICK_MS);
    req.on('close', () => { streams.delete(s); });
  });
}
