import { useEffect, useRef } from 'react';
import { Timestamp, collection, deleteDoc, doc, limit, onSnapshot, query, serverTimestamp, setDoc, where } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import type { Me } from './engine';
import type { Look } from './sprites';

/**
 * Who else is in the school. Each student writes one small row: only after moving (at most every
 * 1.2 s) plus a heartbeat every 20 s, so 50 students cost far less than a chat. Others are smoothed
 * on screen between updates.
 */

export type PresenceState = 'walk' | 'study' | 'rest' | 'eat' | 'play';

export interface Other {
  uid: string; name: string; look: Look;
  x: number; y: number; tx: number; ty: number;
  dir: Me['dir']; room: string; state: PresenceState;
  clanId: string | null; groupId: string | null;
  seen: number; walk: number; moving: boolean;
}

const MOVE_MS = 1200;
const BEAT_MS = 20_000;
const FRESH_MS = 90_000;

export interface PresenceProfile { uid: string; name: string; look: Look; clanId: string | null; groupId: string | null }

export function usePresence(profile: PresenceProfile | null) {
  const others = useRef(new Map<string, Other>());
  const last = useRef({ at: 0, x: -1, y: -1, state: '' as string, room: '' });
  /** Set when leaving to study: the row stays (others see you at the desk) and the return pill keeps it fresh. */
  const keep = useRef(false);
  const enabled = !!profile;
  const uid = profile?.uid;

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
          const x = Number(v.x) || 0, y = Number(v.y) || 0;
          map.set(d.id, {
            uid: d.id, name: String(v.name || '').slice(0, 40), look: v.look === 'girl' ? 'girl' : 'boy',
            x: prev ? prev.x : x, y: prev ? prev.y : y, tx: x, ty: y,
            dir: ['down', 'up', 'left', 'right'].includes(v.dir) ? v.dir : 'down', room: String(v.room || ''),
            state: ['walk', 'study', 'rest', 'eat', 'play'].includes(v.state) ? v.state : 'walk',
            clanId: typeof v.clanId === 'string' ? v.clanId : null, groupId: typeof v.groupId === 'string' ? v.groupId : null,
            seen: now, walk: prev?.walk || 0, moving: false,
          });
        });
        for (const id of map.keys()) if (!seen.has(id)) map.delete(id);
      }, () => { /* rules not published yet or offline: the school still works alone */ });
    };
    subscribe();
    // The query's time window is fixed when it starts, so renew it now and then.
    const renew = window.setInterval(subscribe, 120_000);
    const leave = () => { deleteDoc(doc(db, 'schoolPresence', uid)).catch(() => {}); };
    window.addEventListener('pagehide', leave);
    return () => { window.clearInterval(renew); stop(); window.removeEventListener('pagehide', leave); if (!keep.current) leave(); others.current.clear(); };
  }, [enabled, uid]);

  /** Called every frame; writes only when something changed and enough time passed. */
  const publish = (me: Me, state: PresenceState, force = false) => {
    if (!profile) return;
    const now = Date.now();
    const l = last.current;
    const moved = Math.abs(me.x - l.x) + Math.abs(me.y - l.y) > 6 || state !== l.state || me.room !== l.room;
    if (!force && !(moved && now - l.at > MOVE_MS) && now - l.at < BEAT_MS) return;
    last.current = { at: now, x: me.x, y: me.y, state, room: me.room };
    setDoc(doc(db, 'schoolPresence', profile.uid), {
      name: profile.name.slice(0, 40), look: profile.look,
      x: Math.round(Math.max(0, Math.min(2400, me.x))), y: Math.round(Math.max(0, Math.min(2100, me.y))),
      dir: me.dir, room: me.room.slice(0, 20), state,
      clanId: profile.clanId, groupId: profile.groupId, updatedAt: serverTimestamp(),
    }).catch(() => {});
  };

  /** Moves others toward their last known spot; drops anyone silent for too long. */
  const advance = (dt: number) => {
    const now = performance.now();
    for (const [id, o] of others.current) {
      if (now - o.seen > FRESH_MS) { others.current.delete(id); continue; }
      const dx = o.tx - o.x, dy = o.ty - o.y;
      const d = Math.hypot(dx, dy);
      o.moving = d > 2;
      if (d > 400) { o.x = o.tx; o.y = o.ty; continue; }
      const k = Math.min(1, dt * 4);
      o.x += dx * k; o.y += dy * k;
      if (o.moving) {
        o.walk += dt * 9;
        o.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
      }
    }
  };

  return { others, publish, advance, keep };
}
