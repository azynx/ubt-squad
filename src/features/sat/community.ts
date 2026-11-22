// Study Hall: shapes and the safety filter, shared by the browser and the server.
// Students here are often minors, so posts never carry links, contacts or full names.

export const POST_KINDS = ['question', 'strategy', 'win', 'vent'] as const;
export type PostKind = (typeof POST_KINDS)[number];

export const POST_LIMITS = { min: 8, max: 500, replyMin: 2, replyMax: 300, hideAfterReports: 3 } as const;

export interface HallPost {
  id: string;
  kind: PostKind;
  text: string;
  questionId?: string;
  name: string;
  /** An opaque key for the author, used only to mute them on this device. */
  author: string;
  mine: boolean;
  at: number;
  replies: number;
  helpful: number;
  voted: boolean;
  hidden?: boolean;
}

export interface HallReply {
  id: string;
  text: string;
  name: string;
  author: string;
  mine: boolean;
  at: number;
  hidden?: boolean;
}

export interface BoardRow {
  rank: number;
  name: string;
  correct: number;
  mine: boolean;
}

export type Blocked = 'short' | 'long' | 'contact' | 'language';

const LINK = /(https?:\/\/|www\.|\b[a-z0-9-]{2,}\.(com|ru|kz|me|gg|net|org|io|app|link|site|xyz)\b)/iu;
const EMAIL = /[\p{L}\p{N}._%+-]+\s*(@|\[at\])\s*[\p{L}\p{N}-]+\s*\.\s*\p{L}{2,}/iu;
const HANDLE = /(^|[^\p{L}\p{N}])@[\p{L}\p{N}_.]{3,}/u;
const MESSENGER =
  /(?<!\p{L})(telegram|whats\s?app|snapchat|instagram|discord|insta|телеграм\p{L}*|телега|телегу|телеге|ватсап\p{L}*|вотсап\p{L}*|инста|инсту|инсте|инстаграм\p{L}*|инстаграмм\p{L}*|дискорд\p{L}*|снапчат\p{L}*)(?!\p{L})/iu;
// A short list stops the obvious. Reports and auto-hide cover the rest.
const PROFANITY = new RegExp(
  '(?<![\\p{L}])(' +
    'fuck\\p{L}*|shit|shitty|bitch\\p{L}*|cunt\\p{L}*|nigg\\p{L}*|faggot\\p{L}*|asshole\\p{L}*|' +
    'бля|блять|блядь|бляд\\p{L}*|сука|суки|сучк\\p{L}*|ху[йеёия]\\p{L}*|пизд\\p{L}*|ебан\\p{L}*|ебат\\p{L}*|ёб\\p{L}*|долбо[её]б\\p{L}*|шлюх\\p{L}*|' +
    'қотақ\\p{L}*|амың\\p{L}*|шешеңді\\p{L}*' +
  ')(?![\\p{L}])',
  'iu',
);

/** Invisible characters are the usual way around a word filter. */
export const cleanText = (raw: unknown) =>
  (typeof raw === 'string' ? raw : '')
    .normalize('NFKC')
    .replace(/[­​-‏‪-‮⁠﻿]/g, '')
    .replace(/[^\S\n]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

function hasPhone(text: string): boolean {
  // Ten or more digits joined only by phone punctuation.
  for (const run of text.match(/\+?\d(?:[ ().-]{0,2}\d){9,}/g) ?? []) {
    // A list of test scores such as "1200 1300 1400" is not a phone number.
    const groups = run.trim().split(' ');
    if (groups.length > 1 && groups.every((group) => /^(\d{3}0|20\d\d)$/.test(group) && Number(group) >= 400 && Number(group) <= 2100)) continue;
    return true;
  }
  return false;
}

export function checkText(text: string, min: number, max: number): Blocked | null {
  if (text.length < min) return 'short';
  if (text.length > max) return 'long';
  if (LINK.test(text) || EMAIL.test(text) || HANDLE.test(text) || MESSENGER.test(text) || hasPhone(text)) return 'contact';
  if (PROFANITY.test(text)) return 'language';
  return null;
}

/**
 * First name only: other students never need a surname. Used on writing and again on reading,
 * because older records may hold a cut e-mail.
 */
export function publicName(raw: unknown): string {
  // Profile names have no length limit, and the e-mail check is slow on huge strings.
  const name = cleanText(typeof raw === 'string' ? raw.slice(0, 200) : raw);
  const first = name.split(/\s+/)[0] ?? '';
  // Check before cutting: a cut e-mail no longer looks like one.
  if (!first || first.includes('@') || EMAIL.test(name) || checkText(first, 1, first.length)) return 'Student';
  return first.slice(0, 20);
}
