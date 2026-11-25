import { useEffect, useRef } from 'react';
import { Timestamp, collection, deleteDoc, doc, limit, onSnapshot, query, serverTimestamp, setDoc, where } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { apiFetch } from '../../lib/apiFetch';
import type { Me } from './engine';
import type { Look } from './sprites';

/**
 * Who else is in the school.
 * Live layer: positions go through the server about five times a second and arrive on one
 * event stream, so others move smoothly with little delay and no database cost.
 * Fallback: each student also keeps one small Firestore row (on room or state changes plus a
 * slow heartbeat). If the live stream is unavailable, that row is updated as before (at most
 * every 1.2 s while moving) and others are smoothed between updates.
 */

export type PresenceState = 'walk' | 'study' | 'rest' | 'eat' | 'play';

export interface Other {
  uid: string; name: string; look: Look;
  x: number; y: number; tx: number; ty: number;
  dir: Me['dir']; room: string; state: PresenceState;
  clanId: string | null; groupId: string | null;
  seen: number; walk: number; moving: boolean;
  /** When the last live update arrived (performance.now()); live data wins over Firestore. */
  liveAt?: number;
  /** The last position received live, and the speed estimated from the last two. */
  lx?: number; ly?: number; vx?: number; vy?: number;
}

const MOVE_MS = 1200;
const BEAT_MS = 20_000;
const FRESH_MS = 90_000;
const LIVE_MOVE_MS = 190;
const LIVE_BEAT_MS = 4000;
const LIVE_WINS_MS = 15_000;
const STATES: PresenceState[] = ['walk', 'study', 'rest', 'eat', 'play'];
const DIRS: Me['dir'][] = ['down', 'up', 'left', 'right'];

export interface PresenceProfile { uid: string; name: string; look: Look; clanId: string | null; groupId: string | null }

export function usePresence(profile: PresenceProfile | null) {
  const others = useRef(new Map<string, Other>());
  const last = useRef({ at: 0, x: -1, y: -1, state: '' as string, room: '' });
  const lastLive = useRef({ at: 0, x: -1, y: -1, state: '', room: '' });
  /** True while the live stream is connected. */
  const live = useRef(false);
  /** Set when leaving to study: the row stays (others see you at the desk) and the return pill keeps it fresh. */
  const keep = useRef(false);
  const enabled = !!profile;
  const uid = profile?.uid;

  // Fallback and discovery: the Firestore presence rows.
  useEffect(() => {
    if (!enabled || !uid) return;
    let stop = () => {};
    const subscribe = () => {
      stop();
      const q = query(collection(db, 'schoolPresence'), where('updatedAt', '>', Timestamp.fromMillis(Date.now() - FRESH_MS)), limit(60));
      stop = onSnapshot(q, (snap) => {
        const map = others.current;
        const now = performance.now();
        const seen = new Set<string>();
        snap.forEach((d) => {
          if (d.id === uid) return;
          const v = d.data() as Record<string, any>;
          seen.add(d.id);
          const prev = map.get(d.id);
          // A student on the live stream already has fresher data.
          if (prev?.liveAt && now - prev.liveAt < LIVE_WINS_MS) return;
          const x = Number(v.x) || 0, y = Number(v.y) || 0;
          map.set(d.id, {
            uid: d.id, name: String(v.name || '').slice(0, 40), look: v.look === 'girl' ? 'girl' : 'boy',
            x: prev ? prev.x : x, y: prev ? prev.y : y, tx: x, ty: y,
            dir: DIRS.includes(v.dir) ? v.dir : 'down', room: String(v.room || ''),
            state: STATES.includes(v.state) ? v.state : 'walk',
            clanId: typeof v.clanId === 'string' ? v.clanId : null, groupId: typeof v.groupId === 'string' ? v.groupId : null,
            seen: now, walk: prev?.walk || 0, moving: false,
          });
        });
        for (const [id, o] of map) if (!seen.has(id) && !(o.liveAt && now - o.liveAt < LIVE_WINS_MS)) map.delete(id);
      }, () => { /* rules not published yet or offline: the school still works alone */ });
    };
    subscribe();
    // The query's time window is fixed when it starts, so renew it now and then.
    const renew = window.setInterval(subscribe, 120_000);
    const leave = () => {
      deleteDoc(doc(db, 'schoolPresence', uid)).catch(() => {});
      apiFetch('/api/school-live/leave', { method: 'POST', keepalive: true }).catch(() => {});
    };
    window.addEventListener('pagehide', leave);
    return () => { window.clearInterval(renew); stop(); window.removeEventListener('pagehide', leave); if (!keep.current) leave(); others.current.clear(); };
  }, [enabled, uid]);

  // Live layer: one event stream from the server, reconnecting when it ends.
  useEffect(() => {
    if (!enabled || !uid) return;
    let closed = false, retry = 0;
    let ctrl: AbortController | null = null;
    const apply = (rows: unknown[][], gone: string[]) => {
      const map = others.current;
      const now = performance.now();
      for (const r of rows) {
        const [id, name, look, rx, ry, dir, room, state, clanId, groupId] = r as [string, string, string, number, number, string, string, string, string | null, string | null];
        if (typeof id !== 'string' || id === uid) continue;
        const x = Number(rx) || 0, y = Number(ry) || 0;
        const prev = map.get(id);
        const dt = prev?.liveAt ? (now - prev.liveAt) / 1000 : 0;
        const fresh = prev?.lx !== undefined && dt > 0.05 && dt < 1;
        const vx = fresh ? (x - prev!.lx!) / dt : 0, vy = fresh ? (y - prev!.ly!) / dt : 0;
        map.set(id, {
          uid: id, name: String(name || '').slice(0, 40), look: look === 'girl' ? 'girl' : 'boy',
          x: prev ? prev.x : x, y: prev ? prev.y : y, tx: x, ty: y, lx: x, ly: y,
          dir: DIRS.includes(dir as Me['dir']) ? (dir as Me['dir']) : 'down', room: String(room || ''),
          state: STATES.includes(state as PresenceState) ? (state as PresenceState) : 'walk',
          clanId: clanId ?? null, groupId: groupId ?? null, seen: now, walk: prev?.walk || 0, moving: prev?.moving || false,
          liveAt: now, vx: Math.max(-320, Math.min(320, vx)), vy: Math.max(-320, Math.min(320, vy)),
        });
      }
      for (const id of gone) map.delete(id);
    };
    const connect = async () => {
      if (closed) return;
      ctrl = new AbortController();
      try {
        const res = await apiFetch('/api/school-live/stream', { signal: ctrl.signal, headers: { Accept: 'text/event-stream' } });
        if (!res.ok || !res.body) throw new Error(String(res.status));
        live.current = true; retry = 0;
        lastLive.current.at = 0; // send our position right away
        const reader = res.body.getReader();
        const dec = new TextDecoder();
        let buf = '';
        for (;;) {
          const { value, done } = await reader.read();
          if (done) break;
          buf += dec.decode(value, { stream: true });
          let cut: number;
          while ((cut = buf.indexOf('\n\n')) >= 0) {
            const chunk = buf.slice(0, cut); buf = buf.slice(cut + 2);
            const data = chunk.split('\n').filter((l) => l.startsWith('data: ')).map((l) => l.slice(6)).join('');
            if (!data) continue;
            try { const m = JSON.parse(data); apply(Array.isArray(m.p) ? m.p : [], Array.isArray(m.g) ? m.g : []); } catch { /* skip a broken message */ }
          }
        }
      } catch { /* the server is busy or unreachable: Firestore keeps working */ }
      live.current = false;
      if (closed) return;
      retry = Math.min(retry + 1, 6);
      window.setTimeout(connect, retry <= 1 ? 800 : 5000 * retry);
    };
    connect();
    return () => { closed = true; live.current = false; ctrl?.abort(); };
  }, [enabled, uid]);

  /** Called every frame; writes only when something changed and enough time passed. */
  const publish = (me: Me, state: PresenceState, force = false) => {
    if (!profile) return;
    const now = Date.now();
    const x = Math.round(me.x), y = Math.round(me.y);
    // Live: a few times a second while moving, on any change of room or state, and a heartbeat.
    if (live.current) {
      const l = lastLive.current;
      const changed = state !== l.state || me.room !== l.room;
      const moved = Math.abs(me.x - l.x) + Math.abs(me.y - l.y) > 2;
      if (force || changed || (moved && now - l.at > LIVE_MOVE_MS) || now - l.at > LIVE_BEAT_MS) {
        lastLive.current = { at: now, x: me.x, y: me.y, state, room: me.room };
        apiFetch('/api/school-live/move', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: profile.name, look: profile.look, x, y, dir: me.dir, room: me.room, state, clanId: profile.clanId, groupId: profile.groupId }),
        }).catch(() => {});
      }
    }
    // Firestore: the full rate only when there is no live stream; otherwise changes and a slow heartbeat.
    const l = last.current;
    const changed = state !== l.state || me.room !== l.room;
    const moved = Math.abs(me.x - l.x) + Math.abs(me.y - l.y) > 6;
    const due = live.current ? changed : moved && now - l.at > MOVE_MS;
    if (!force && !due && now - l.at < BEAT_MS) return;
    last.current = { at: now, x: me.x, y: me.y, state, room: me.room };
    setDoc(doc(db, 'schoolPresence', profile.uid), {
      name: profile.name.slice(0, 40), look: profile.look,
      // The park lies beyond the old map edge that the presence rules allow: park visitors show at the gate.
      x: Math.max(0, Math.min(2400, x)), y: Math.max(0, Math.min(2100, y)),
      dir: me.dir, room: me.room.slice(0, 20), state,
      clanId: profile.clanId, groupId: profile.groupId, updatedAt: serverTimestamp(),
    }).catch(() => {});
  };

  /** Moves others toward their last known spot (gliding ahead with their speed on live data). */
  const advance = (dt: number) => {
    const now = performance.now();
    for (const [id, o] of others.current) {
      if (now - o.seen > FRESH_MS) { others.current.delete(id); continue; }
      const fresh = o.liveAt !== undefined && now - o.liveAt < 350;
      if (fresh) { o.tx += (o.vx || 0) * dt; o.ty += (o.vy || 0) * dt; }
      const dx = o.tx - o.x, dy = o.ty - o.y;
      const d = Math.hypot(dx, dy);
      o.moving = d > 2 || (fresh && Math.hypot(o.vx || 0, o.vy || 0) > 20);
      if (d > 400) { o.x = o.tx; o.y = o.ty; continue; }
      const k = o.liveAt !== undefined ? 1 - Math.exp(-dt * 12) : Math.min(1, dt * 4);
      o.x += dx * k; o.y += dy * k;
      if (o.moving) {
        o.walk += dt * 9;
        if (d > 1) o.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
      }
    }
  };

  return { others, publish, advance, keep };
}
