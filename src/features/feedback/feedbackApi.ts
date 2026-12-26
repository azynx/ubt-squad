import {
  collection, doc, getCountFromServer, getDoc, getDocs, limit, orderBy, query,
  serverTimestamp, setDoc, updateDoc, where, writeBatch, type Timestamp,
} from 'firebase/firestore';
import { db } from '../../lib/firebase';
import type { ReportContext, ReportKind } from './bus';
import { learnSubjectFromPath } from '../subjectHub/routing';

// ---- Limits (firestore.rules checks the same numbers) ----
export const REPORT_MIN = 5;
export const REPORT_MAX = 1000;
export const REPORT_GAP_SECONDS = 30;
export const REPORTS_PER_DAY = 10;
const DAY_MS = 24 * 60 * 60 * 1000;

export type ReportStatus = 'new' | 'fixed' | 'rejected';

export interface BugReport {
  id: string;
  uid: string;
  userName?: string;
  kind: ReportKind;
  message: string;
  context?: ReportContext;
  page?: string;
  lang?: 'kk' | 'ru';
  status: ReportStatus;
  adminNote?: string;
  createdAt?: Timestamp;
}

const clip = (value: unknown, max: number) => (typeof value === 'string' ? value.trim().slice(0, max) : '');

function cleanContext(context: ReportContext): Record<string, string> {
  const out: Record<string, string> = {};
  const fields: Array<[keyof ReportContext, number]> = [['subject', 80], ['topic', 160], ['itemId', 160], ['itemType', 20], ['text', 600]];
  for (const [key, max] of fields) {
    const value = clip(context[key], max);
    if (value) out[key] = value;
  }
  return out;
}

export class ReportLimitError extends Error {
  constructor(public reason: 'gap' | 'day', public waitSeconds = 0) {
    super(reason);
  }
}

/** Saves a report together with the per-student limit record, in one batch the rules can check. */
export async function sendReport(input: {
  uid: string;
  userName: string;
  kind: ReportKind;
  message: string;
  context: ReportContext;
  lang: 'kk' | 'ru';
}) {
  const message = input.message.trim().slice(0, REPORT_MAX);
  if (message.length < REPORT_MIN) throw new Error('too-short');

  const limitRef = doc(db, 'bugReportLimits', input.uid);
  const limitSnap = await getDoc(limitRef);
  const previous = limitSnap.exists() ? (limitSnap.data() as { lastAt?: Timestamp; windowStart?: Timestamp; count?: number }) : null;
  const now = Date.now();
  if (previous?.lastAt) {
    const since = now - previous.lastAt.toMillis();
    if (since < REPORT_GAP_SECONDS * 1000) throw new ReportLimitError('gap', Math.ceil((REPORT_GAP_SECONDS * 1000 - since) / 1000));
  }
  const sameWindow = !!previous?.windowStart && now - previous.windowStart.toMillis() < DAY_MS;
  const count = sameWindow ? (previous?.count ?? 0) + 1 : 1;
  if (count > REPORTS_PER_DAY) throw new ReportLimitError('day');

  const reportRef = doc(collection(db, 'bugReports'));
  // Lesson players do not know their subject; the /learn/<subject> address does.
  const context = cleanContext({ ...input.context, subject: input.context.subject || learnSubjectFromPath(window.location.pathname) || undefined });
  const batch = writeBatch(db);
  batch.set(reportRef, {
    uid: input.uid,
    userName: clip(input.userName, 80),
    kind: input.kind,
    message,
    ...(Object.keys(context).length ? { context } : {}),
    page: clip(`${window.location.pathname}${window.location.search}`, 300),
    lang: input.lang,
    status: 'new',
    createdAt: serverTimestamp(),
  });
  batch.set(limitRef, {
    lastAt: serverTimestamp(),
    windowStart: sameWindow ? previous!.windowStart! : serverTimestamp(),
    count,
    lastReportId: reportRef.id,
  });
  await batch.commit();
  return reportRef.id;
}

// ---- Admin side ----

export async function listReports(max = 200): Promise<BugReport[]> {
  const snap = await getDocs(query(collection(db, 'bugReports'), orderBy('createdAt', 'desc'), limit(max)));
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<BugReport, 'id'>) }));
}

export async function setReportStatus(id: string, status: ReportStatus, adminNote?: string) {
  await updateDoc(doc(db, 'bugReports', id), {
    status,
    ...(adminNote !== undefined ? { adminNote: adminNote.slice(0, 500) } : {}),
    updatedAt: serverTimestamp(),
  });
}

// ---- «Платформаны қайдан білдіңіз?» ----

export const REFERRAL_SOURCES = ['tiktok', 'instagram', 'youtube', 'telegram', 'friend', 'teacher', 'google', 'other'] as const;
export type ReferralSource = (typeof REFERRAL_SOURCES)[number] | 'skipped';

export async function hasAnsweredReferral(uid: string) {
  const snap = await getDoc(doc(db, 'referralSurvey', uid));
  return snap.exists();
}

/** One answer per student: the stats document (id = uid) and a copy on the profile. */
export async function saveReferral(uid: string, source: ReferralSource, other: string, lang: 'kk' | 'ru') {
  await setDoc(doc(db, 'referralSurvey', uid), {
    uid,
    source,
    other: source === 'other' ? clip(other, 120) : '',
    lang,
    createdAt: serverTimestamp(),
  });
  // The profile copy is a convenience; the stats document above is the record.
  await updateDoc(doc(db, 'users', uid), { referralSource: source }).catch(() => {});
}

export async function countReferrals(): Promise<{ counts: Record<ReferralSource, number>; others: string[] }> {
  const all: ReferralSource[] = [...REFERRAL_SOURCES, 'skipped'];
  const ref = collection(db, 'referralSurvey');
  const numbers = await Promise.all(all.map((source) => getCountFromServer(query(ref, where('source', '==', source))).then((r) => r.data().count)));
  const counts = Object.fromEntries(all.map((source, i) => [source, numbers[i]])) as Record<ReferralSource, number>;
  const otherSnap = await getDocs(query(ref, where('source', '==', 'other'), limit(40)));
  const others = otherSnap.docs.map((d) => String(d.data().other || '')).filter(Boolean);
  return { counts, others };
}
