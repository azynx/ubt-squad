// Live clan data (Firestore reads) and server actions (all writes go through /api/clans).
import { useEffect, useState } from 'react';
import { collection, doc, limit, onSnapshot, orderBy, query } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { apiFetch } from '../../lib/apiFetch';
import { altynBalance, earnedAltyn, type Clan, type ClanMember, type ClanRequest, type LeagueTier, type Standing } from './model';

export interface MeDoc {
  xp: number;
  streak: number;
  totalQuestions: number;
  accuracy: number;
  altynSpent: number;
  clanId: string | null;
  clanRole: string | null;
  clanRequests: string[];
  loaded: boolean;
}

const EMPTY_ME: MeDoc = { xp: 0, streak: 0, totalQuestions: 0, accuracy: 0, altynSpent: 0, clanId: null, clanRole: null, clanRequests: [], loaded: false };
const n = (v: unknown) => (Number.isFinite(Number(v)) ? Number(v) : 0);

export function useMeDoc(uid: string | undefined): MeDoc {
  const [me, setMe] = useState<MeDoc>(EMPTY_ME);
  useEffect(() => {
    if (!uid) return;
    return onSnapshot(
      doc(db, 'users', uid),
      (s) => {
        const d = s.data() || {};
        setMe({
          xp: n(d.xp),
          streak: n(d.streak),
          totalQuestions: n(d.totalQuestions),
          accuracy: n(d.accuracy),
          altynSpent: n(d.altynSpent),
          clanId: typeof d.clanId === 'string' ? d.clanId : null,
          clanRole: typeof d.clanRole === 'string' ? d.clanRole : null,
          clanRequests: Array.isArray(d.clanRequests) ? d.clanRequests.filter((x: unknown) => typeof x === 'string') : [],
          loaded: true,
        });
      },
      () => setMe((m) => ({ ...m, loaded: true })),
    );
  }, [uid]);
  return me;
}

export const walletOf = (me: MeDoc) => ({ earned: earnedAltyn(me.xp), spent: me.altynSpent, balance: altynBalance(me.xp, me.altynSpent) });

function toClan(id: string, d: Record<string, any>): Clan {
  return {
    id,
    name: String(d.name ?? ''),
    tag: String(d.tag ?? ''),
    motto: String(d.motto ?? ''),
    emblem: String(d.emblem ?? 'shield'),
    color: String(d.color ?? '#ffe14d'),
    region: String(d.region ?? ''),
    focus: d.focus ?? 'unt',
    path: d.path === 'subject' ? 'subject' : 'leader',
    open: d.open !== false,
    ownerId: String(d.ownerId ?? ''),
    ownerName: String(d.ownerName ?? ''),
    memberCount: n(d.memberCount),
    xpTotal: n(d.xpTotal),
    treasury: n(d.treasury),
    perks: Array.isArray(d.perks) ? d.perks : [],
    tier: d.tier ?? 'bronze',
    createdAt: n(d.createdAt),
    logoV: typeof d.logoV === 'number' ? d.logoV : undefined,
    lastWeek: d.lastWeek,
  };
}

export function useClanList(enabled: boolean) {
  const [list, setList] = useState<Clan[] | null>(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    if (!enabled) return;
    return onSnapshot(
      query(collection(db, 'clans'), orderBy('xpTotal', 'desc'), limit(80)),
      (s) => { setError(false); setList(s.docs.map((d) => toClan(d.id, d.data()))); },
      () => setError(true),
    );
  }, [enabled]);
  return { list, error };
}

export function useClan(clanId: string | null | undefined) {
  const [clan, setClan] = useState<Clan | null | undefined>(undefined);
  useEffect(() => {
    if (!clanId) { setClan(null); return; }
    setClan(undefined);
    return onSnapshot(doc(db, 'clans', clanId), (s) => setClan(s.exists() ? toClan(s.id, s.data()) : null), () => setClan(null));
  }, [clanId]);
  return clan;
}

export function useClanMembers(clanId: string | null | undefined) {
  const [members, setMembers] = useState<(ClanMember & { week: Record<string, number> })[] | null>(null);
  useEffect(() => {
    if (!clanId) { setMembers(null); return; }
    return onSnapshot(collection(db, 'clans', clanId, 'members'), (s) =>
      setMembers(s.docs.map((d) => {
        const x = d.data();
        return {
          uid: d.id,
          name: String(x.name ?? 'Студент'),
          avatar: typeof x.avatar === 'string' ? x.avatar : undefined,
          role: x.role ?? 'member',
          joinedAt: n(x.joinedAt),
          contributed: n(x.contributed),
          donated: n(x.donated),
          week: typeof x.week === 'object' && x.week ? x.week : {},
        };
      })),
    () => setMembers([]));
  }, [clanId]);
  return members;
}

export function useClanRequests(clanId: string | null | undefined, enabled: boolean) {
  const [reqs, setReqs] = useState<ClanRequest[]>([]);
  useEffect(() => {
    if (!clanId || !enabled) { setReqs([]); return; }
    return onSnapshot(collection(db, 'clans', clanId, 'requests'), (s) =>
      setReqs(s.docs.map((d) => {
        const x = d.data();
        return { uid: d.id, name: String(x.name ?? ''), avatar: x.avatar, note: String(x.note ?? ''), xp: n(x.xp), createdAt: n(x.createdAt) };
      }).sort((a, b) => a.createdAt - b.createdAt)),
    () => setReqs([]));
  }, [clanId, enabled]);
  return reqs;
}

async function call<T = { ok: boolean }>(path: string, body?: unknown, method: 'POST' | 'GET' = 'POST'): Promise<T> {
  const res = await apiFetch(`/api/clans/${path}`, method === 'POST'
    ? { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body ?? {}) }
    : { method });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((data as any).error || 'Қате шықты. Қайта көр.');
  if ((data as any).ok === false && (data as any).error) throw new Error((data as any).error);
  return data as T;
}

export const clanApi = {
  create: (input: Record<string, unknown>) => call<{ clanId: string }>('create', input),
  join: (clanId: string, note = '') => call<{ status: 'joined' | 'requested' }>('join', { clanId, note }),
  cancelRequest: (clanId: string) => call('cancel-request', { clanId }),
  decide: (uid: string, accept: boolean) => call('decide', { uid, accept }),
  leave: () => call('leave'),
  kick: (uid: string) => call('kick', { uid }),
  role: (uid: string, role: 'leader' | 'officer' | 'member') => call('role', { uid, role }),
  edit: (patch: Record<string, unknown>) => call('edit', patch),
  donate: (amount: number) => call('donate', { amount }),
  perk: (perkId: string) => call('perk', { perkId }),
  logo: (data: string) => call<{ ok: boolean; logoV: number }>('logo', { data }),
  removeLogo: () => call('logo', { remove: true }),
  standings: (tier: LeagueTier) => call<{ week: string; tier: LeagueTier; rows: Standing[]; total: number }>(`standings?tier=${tier}`, undefined, 'GET'),
};

export const logoUrl = (clanId: string, v?: number) => (v ? `/api/clans/logo/${clanId}?v=${v}` : null);

/** Square-crops and shrinks a picked image to a small WebP (JPEG fallback) data URL. */
export async function prepareLogo(file: File): Promise<string> {
  if (!/^image\/(png|jpe?g|webp|gif|heic|heif)$/i.test(file.type)) throw new Error('bad-type');
  if (file.size > 12 * 1024 * 1024) throw new Error('too-big');
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const el = new Image();
    el.onload = () => { URL.revokeObjectURL(url); resolve(el); };
    el.onerror = () => { URL.revokeObjectURL(url); reject(new Error('bad-image')); };
    el.src = url;
  });
  const side = Math.min(img.naturalWidth, img.naturalHeight);
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('no-canvas');
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, 256, 256);
  for (const [type, q] of [['image/webp', 0.86], ['image/webp', 0.7], ['image/jpeg', 0.82], ['image/jpeg', 0.65]] as const) {
    const out = canvas.toDataURL(type, q);
    if (out.startsWith(`data:${type}`) && out.length * 0.75 < 150_000) return out;
  }
  throw new Error('too-big');
}
