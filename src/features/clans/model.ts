// Clans, leagues and Алтын: shared by the client and the server so both compute the same numbers.

export type ClanRole = 'leader' | 'officer' | 'member';
export type ClanPath = 'leader' | 'subject';
export type ClanFocus = 'unt' | 'ielts' | 'math' | 'history' | 'physics' | 'chemistry' | 'biology' | 'geography' | 'english' | 'informatics';
export type LeagueTier = 'bronze' | 'silver' | 'gold' | 'diamond' | 'batyr';

export interface Clan {
  id: string;
  name: string;
  tag: string;
  motto: string;
  emblem: string;
  color: string;
  region: string;
  focus: ClanFocus;
  path: ClanPath;
  open: boolean;
  ownerId: string;
  ownerName: string;
  memberCount: number;
  xpTotal: number;
  treasury: number;
  perks: string[];
  tier: LeagueTier;
  createdAt: number;
  lastWeek?: { week: string; rank: number; of: number; tier: LeagueTier; moved: 'up' | 'down' | 'stay' };
}

export interface ClanMember {
  uid: string;
  name: string;
  avatar?: string;
  role: ClanRole;
  joinedAt: number;
  contributed: number;
  donated: number;
}

export interface ClanRequest {
  uid: string;
  name: string;
  avatar?: string;
  note: string;
  xp: number;
  createdAt: number;
}

export interface Standing {
  clanId: string;
  name: string;
  tag: string;
  emblem: string;
  color: string;
  region: string;
  memberCount: number;
  points: number;
  score: number;
  rank: number;
}

/* ---------- Levels: clan XP is the sum of what members earn while in the clan. */
export const CLAN_LEVELS = [0, 2_000, 6_000, 15_000, 35_000, 70_000, 120_000] as const;
export const MAX_MEMBERS = [15, 20, 25, 30, 40, 50, 50] as const;

export function clanLevel(xpTotal: number): { level: number; from: number; to: number | null; progress: number; maxMembers: number } {
  let i = 0;
  while (i + 1 < CLAN_LEVELS.length && xpTotal >= CLAN_LEVELS[i + 1]) i++;
  const from = CLAN_LEVELS[i];
  const to = i + 1 < CLAN_LEVELS.length ? CLAN_LEVELS[i + 1] : null;
  return {
    level: i + 1,
    from,
    to,
    progress: to === null ? 1 : Math.min(1, (xpTotal - from) / (to - from)),
    maxMembers: MAX_MEMBERS[i],
  };
}

/* ---------- Алтын: earned only by studying (1 per 10 XP), spent on looks and the clan. */
export const ALTYN_PER_XP = 0.1;
export const earnedAltyn = (xp: number) => Math.floor(Math.max(0, xp) * ALTYN_PER_XP);
export const altynBalance = (xp: number, spent: number) => Math.max(0, earnedAltyn(xp) - Math.max(0, spent));

/* ---------- Who may found a clan. */
export const CLAN_PRICE = 200;
export const REQUIREMENTS = {
  leader: { xp: 2_000, streak: 7 },
  subject: { xp: 1_500, questions: 150, accuracy: 80 },
} as const;

export interface FounderStats { xp: number; streak: number; totalQuestions: number; accuracy: number }

export function founderChecks(path: ClanPath, s: FounderStats, balance: number) {
  const checks: { key: string; have: number; need: number }[] =
    path === 'leader'
      ? [
          { key: 'xp', have: s.xp, need: REQUIREMENTS.leader.xp },
          { key: 'streak', have: s.streak, need: REQUIREMENTS.leader.streak },
        ]
      : [
          { key: 'xp', have: s.xp, need: REQUIREMENTS.subject.xp },
          { key: 'questions', have: s.totalQuestions, need: REQUIREMENTS.subject.questions },
          { key: 'accuracy', have: s.accuracy, need: REQUIREMENTS.subject.accuracy },
        ];
  checks.push({ key: 'altyn', have: balance, need: CLAN_PRICE });
  return { checks, ok: checks.every((c) => c.have >= c.need) };
}

/* ---------- Leagues: weekly, by points per member so small clans can win. */
export const TIERS: LeagueTier[] = ['bronze', 'silver', 'gold', 'diamond', 'batyr'];
export const TIER_LABEL: Record<LeagueTier, { kk: string; ru: string; emoji: string }> = {
  bronze: { kk: 'Қола', ru: 'Бронза', emoji: '🥉' },
  silver: { kk: 'Күміс', ru: 'Серебро', emoji: '🥈' },
  gold: { kk: 'Алтын', ru: 'Золото', emoji: '🥇' },
  diamond: { kk: 'Алмас', ru: 'Алмаз', emoji: '💎' },
  batyr: { kk: 'Батыр', ru: 'Батыр', emoji: '🦅' },
};
/** A clan with fewer than this many members is scored as if it had this many. */
export const SCORE_FLOOR = 5;
export const clanScore = (points: number, members: number) => Math.round(points / Math.max(SCORE_FLOOR, members));
export const PROMOTE_SHARE = 0.2;

/** ISO week in Almaty time, e.g. "2026-W46"; weeks start on Monday. */
export function weekKey(at: Date = new Date()): string {
  const local = new Date(at.getTime() + 5 * 3600_000);
  const d = new Date(Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate()));
  const day = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const week = Math.ceil(((d.getTime() - yearStart.getTime()) / 86_400_000 + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(week).padStart(2, '0')}`;
}

export function previousWeekKey(at: Date = new Date()): string {
  return weekKey(new Date(at.getTime() - 7 * 86_400_000));
}

/** Milliseconds until the Almaty week ends (Monday 00:00 UTC+5). */
export function msToWeekEnd(at: Date = new Date()): number {
  const local = new Date(at.getTime() + 5 * 3600_000);
  const day = local.getUTCDay() || 7;
  const end = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate() + (8 - day));
  return end - local.getTime();
}

/* ---------- Looks. */
export const EMBLEMS = ['🦅', '🐺', '🐆', '🦁', '🐉', '🦄', '🔥', '⚡', '🌙', '⭐', '🏔️', '🌊', '📚', '🧠', '🚀', '🎯', '👑', '🛡️'] as const;
export const COLORS = ['#ffe14d', '#ff7ac6', '#5ee38f', '#7cb7ff', '#ff8a3d', '#b89cff', '#ff5c6c', '#3fd6c8'] as const;

export const REGIONS = [
  'Астана', 'Алматы', 'Шымкент', 'Абай облысы', 'Ақмола облысы', 'Ақтөбе облысы', 'Алматы облысы',
  'Атырау облысы', 'Батыс Қазақстан облысы', 'Жамбыл облысы', 'Жетісу облысы', 'Қарағанды облысы',
  'Қостанай облысы', 'Қызылорда облысы', 'Маңғыстау облысы', 'Павлодар облысы', 'Солтүстік Қазақстан облысы',
  'Түркістан облысы', 'Ұлытау облысы', 'Шығыс Қазақстан облысы',
] as const;

export const FOCUS_LABEL: Record<ClanFocus, { kk: string; ru: string; emoji: string }> = {
  unt: { kk: 'ҰБТ', ru: 'ЕНТ', emoji: '🎓' },
  ielts: { kk: 'IELTS', ru: 'IELTS', emoji: '🇬🇧' },
  math: { kk: 'Математика', ru: 'Математика', emoji: '📐' },
  history: { kk: 'Тарих', ru: 'История', emoji: '🏛️' },
  physics: { kk: 'Физика', ru: 'Физика', emoji: '⚛️' },
  chemistry: { kk: 'Химия', ru: 'Химия', emoji: '🧪' },
  biology: { kk: 'Биология', ru: 'Биология', emoji: '🧬' },
  geography: { kk: 'География', ru: 'География', emoji: '🌍' },
  english: { kk: 'Ағылшын', ru: 'Английский', emoji: '💬' },
  informatics: { kk: 'Информатика', ru: 'Информатика', emoji: '💻' },
};
export const FOCUSES = Object.keys(FOCUS_LABEL) as ClanFocus[];

/** Treasury upgrades: looks and comfort only, never points or answers. */
export const PERKS = [
  { id: 'banner-gold', cost: 300, minLevel: 1, kk: 'Алтын жиек', ru: 'Золотая рамка', emoji: '🖼' },
  { id: 'ornament', cost: 500, minLevel: 2, kk: 'Ою-өрнек фоны', ru: 'Фон с орнаментом', emoji: '🌀' },
  { id: 'aurora', cost: 800, minLevel: 3, kk: 'Аврора баннері', ru: 'Баннер «Аврора»', emoji: '🌌' },
  { id: 'anthem', cost: 1200, minLevel: 4, kk: 'Клан әнұраны', ru: 'Гимн клана', emoji: '🎵' },
  { id: 'crown', cost: 2000, minLevel: 5, kk: 'Тәж белгісі', ru: 'Значок «Корона»', emoji: '👑' },
] as const;
export type PerkId = (typeof PERKS)[number]['id'];

export const LIMITS = { name: [3, 24], tag: [2, 5], motto: [0, 80], note: [0, 120] } as const;
export const TAG_RE = /^[A-Za-zА-Яа-яӘәҒғҚқҢңӨөҰұҮүҺһІі0-9]+$/u;
