// Strict VIP vs Free Time Quota for "СТ Куратор" (Бек-Ағай):
// - VIP (Pro): 5 minutes (300s) every 5 hours (rolling 5h recharge window)
// - Free: 3 minutes (180s) trial per 7 days (+120s one-time Birthday Gift bonus if claimed!)

const VIP_LIMIT_SEC = 5 * 60; // 300s = 5 min
const VIP_WINDOW_MS = 5 * 60 * 60 * 1000; // 5 hours

const FREE_LIMIT_SEC = 3 * 60; // 180s = 3 min
const FREE_WINDOW_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
const BDAY_BONUS_SEC = 2 * 60; // +2 min one-time Birthday Gift boost

interface StoredQuota {
  windowStart: number;
  usedSec: number;
  isPro: boolean;
}

export interface StQuotaStatus {
  isPro: boolean;
  limitSec: number;
  usedSec: number;
  remainingSec: number;
  resetAt: number;
  msUntilReset: number;
  hasBirthdayBonus: boolean;
}

const keyFor = (uid: string) => `ubt_st_quota_v1_${uid || 'guest'}`;

export function hasBirthdayStBonus(): boolean {
  try {
    return localStorage.getItem('ubt_bday_gift_2026') === '1';
  } catch {
    return false;
  }
}

export function readStQuota(uid: string, isPro: boolean): StQuotaStatus {
  const now = Date.now();
  const windowMs = isPro ? VIP_WINDOW_MS : FREE_WINDOW_MS;
  const bonus = !isPro && hasBirthdayStBonus() ? BDAY_BONUS_SEC : 0;
  const limitSec = (isPro ? VIP_LIMIT_SEC : FREE_LIMIT_SEC) + bonus;

  let stored: StoredQuota | null = null;
  try {
    const raw = localStorage.getItem(keyFor(uid));
    if (raw) stored = JSON.parse(raw) as StoredQuota;
  } catch {
    stored = null;
  }

  // Reset if window expired or user upgraded to VIP
  if (!stored || stored.isPro !== isPro || now - stored.windowStart >= windowMs) {
    const fresh: StoredQuota = { windowStart: now, usedSec: 0, isPro };
    try {
      localStorage.setItem(keyFor(uid), JSON.stringify(fresh));
    } catch {}
    return {
      isPro,
      limitSec,
      usedSec: 0,
      remainingSec: limitSec,
      resetAt: now + windowMs,
      msUntilReset: windowMs,
      hasBirthdayBonus: bonus > 0,
    };
  }

  const usedSec = Math.max(0, Math.min(limitSec, Number(stored.usedSec) || 0));
  const resetAt = stored.windowStart + windowMs;
  return {
    isPro,
    limitSec,
    usedSec,
    remainingSec: Math.max(0, limitSec - usedSec),
    resetAt,
    msUntilReset: Math.max(0, resetAt - now),
    hasBirthdayBonus: bonus > 0,
  };
}

export function consumeStSecond(uid: string, isPro: boolean, deltaSec = 1): StQuotaStatus {
  const cur = readStQuota(uid, isPro);
  const windowMs = isPro ? VIP_WINDOW_MS : FREE_WINDOW_MS;
  const nextUsed = Math.min(cur.limitSec, cur.usedSec + Math.max(1, deltaSec));
  const next: StoredQuota = {
    windowStart: cur.resetAt - windowMs,
    usedSec: nextUsed,
    isPro,
  };
  try {
    localStorage.setItem(keyFor(uid), JSON.stringify(next));
  } catch {}
  return {
    ...cur,
    usedSec: nextUsed,
    remainingSec: Math.max(0, cur.limitSec - nextUsed),
    msUntilReset: Math.max(0, cur.resetAt - Date.now()),
  };
}

export function formatMmSs(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

export function formatCooldown(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  if (h >= 24) {
    const days = Math.floor(h / 24);
    const remH = h % 24;
    return `${days}д ${remH}ч`;
  }
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
