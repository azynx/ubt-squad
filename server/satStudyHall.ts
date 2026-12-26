// Study Hall: the SAT community. Browsers never touch these collections directly; every post
// passes the filter here, shows a first name only, and hides itself after three reports.
import { createHash } from 'node:crypto';
import type { Express, RequestHandler } from 'express';
import { FieldValue, type DocumentData, type DocumentReference } from 'firebase-admin/firestore';
import { serverDb } from './firebaseServer';
import { createUserRateLimit, isFounder, type AuthenticatedRequest } from './apiAuth';
import { sharedFirestoreCache } from './firestoreCache';
import { getQuestion } from '../src/features/sat/bank';
import {
  POST_KINDS, POST_LIMITS, checkText, cleanText, publicName,
  type HallPost, type HallReply, type PostKind,
} from '../src/features/sat/community';

export class SatError extends Error {
  constructor(readonly code: string, readonly status = 400) { super(code); }
}

type Handle = (work: (req: AuthenticatedRequest, uid: string) => Promise<unknown>) => RequestHandler;

const FEED_SIZE = 80;
const REPLIES_SIZE = 100;
const VOTERS_MAX = 2000;
const REPLIES_MAX = 300;

const posts = () => serverDb.collection('satPosts');
// A stable key for "mute this student" that does not reveal the account id.
const authorKey = (uid: string) => createHash('sha256').update(`sat-hall:${uid}`).digest('hex').slice(0, 12);

const idOf = (value: unknown) => {
  if (typeof value !== 'string' || !/^[A-Za-z0-9]{8,40}$/.test(value)) throw new SatError('bad-request');
  return value;
};
const list = (value: unknown): string[] => (Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : []);

function safeText(raw: unknown, min: number, max: number) {
  const text = cleanText(raw);
  const blocked = checkText(text, min, max);
  if (blocked) throw new SatError(blocked, 422);
  return text;
}

async function nameOf(uid: string) {
  return sharedFirestoreCache.getOrLoad(`user:publicName:${uid}`, 600_000, async () => {
    const user = (await serverDb.doc(`users/${uid}`).get()).data() ?? {};
    return publicName(user.displayName || user.name);
  });
}

function postView(id: string, data: DocumentData, uid: string): HallPost {
  const helpfulBy = list(data.helpfulBy);
  return {
    id,
    kind: POST_KINDS.includes(data.kind) ? data.kind : 'question',
    text: String(data.text ?? ''),
    ...(typeof data.questionId === 'string' ? { questionId: data.questionId } : {}),
    name: String(data.name ?? 'Student'),
    author: authorKey(String(data.uid)),
    mine: data.uid === uid,
    at: Number(data.at ?? 0),
    replies: Number(data.replies ?? 0),
    helpful: helpfulBy.length,
    voted: helpfulBy.includes(uid),
    ...(data.hidden ? { hidden: true } : {}),
  };
}

function replyView(id: string, data: DocumentData, uid: string): HallReply {
  return {
    id,
    text: String(data.text ?? ''),
    name: String(data.name ?? 'Student'),
    author: authorKey(String(data.uid)),
    mine: data.uid === uid,
    at: Number(data.at ?? 0),
    ...(data.hidden ? { hidden: true } : {}),
  };
}

/** Hidden content stays visible to the moderator and to nobody else. */
async function visiblePost(id: string, moderator: boolean) {
  const snap = await posts().doc(id).get();
  if (!snap.exists || (snap.data()!.hidden && !moderator)) throw new SatError('not-found', 404);
  return snap;
}

async function feed(uid: string, moderator: boolean) {
  const rawDocs = await sharedFirestoreCache.getOrLoad('sat:hall:feed', 25_000, async () => {
    const snap = await posts().orderBy('at', 'desc').limit(FEED_SIZE).get();
    return snap.docs.map((doc) => ({ id: doc.id, data: doc.data() }));
  });
  return {
    moderator,
    posts: rawDocs.filter((doc) => moderator || !doc.data.hidden).map((doc) => postView(doc.id, doc.data, uid)),
  };
}

async function createPost(uid: string, body: Record<string, unknown>) {
  const text = safeText(body.text, POST_LIMITS.min, POST_LIMITS.max);
  const kind: PostKind = POST_KINDS.includes(body.kind as PostKind) ? (body.kind as PostKind) : 'question';
  const question = typeof body.questionId === 'string' ? getQuestion(body.questionId) : null;
  const data = {
    uid, kind, text, name: await nameOf(uid), at: Date.now(),
    replies: 0, helpfulBy: [], reportedBy: [], hidden: false,
    ...(question ? { questionId: question.id } : {}),
  };
  const ref = await posts().add(data);
  sharedFirestoreCache.invalidate('sat:hall:feed');
  return { post: postView(ref.id, data, uid) };
}

async function readReplies(uid: string, postId: string, moderator: boolean) {
  const post = await visiblePost(postId, moderator);
  const snap = await post.ref.collection('replies').orderBy('at').limit(REPLIES_SIZE).get();
  return { replies: snap.docs.filter((doc) => moderator || !doc.data().hidden).map((doc) => replyView(doc.id, doc.data(), uid)) };
}

async function createReply(uid: string, postId: string, body: Record<string, unknown>) {
  const text = safeText(body.text, POST_LIMITS.replyMin, POST_LIMITS.replyMax);
  const post = await visiblePost(postId, false);
  if (Number(post.data()!.replies ?? 0) >= REPLIES_MAX) throw new SatError('full', 409);
  const data = { uid, text, name: await nameOf(uid), at: Date.now(), reportedBy: [], hidden: false };
  const ref = post.ref.collection('replies').doc();
  const batch = serverDb.batch();
  batch.create(ref, data);
  batch.update(post.ref, { replies: FieldValue.increment(1) });
  await batch.commit();
  sharedFirestoreCache.invalidate('sat:hall:feed');
  return { reply: replyView(ref.id, data, uid) };
}

async function toggleHelpful(uid: string, postId: string) {
  const ref = posts().doc(postId);
  const res = await serverDb.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists || snap.data()!.hidden) throw new SatError('not-found', 404);
    if (snap.data()!.uid === uid) throw new SatError('own', 409);
    const voters = list(snap.data()!.helpfulBy);
    const voted = !voters.includes(uid);
    if (voted && voters.length >= VOTERS_MAX) throw new SatError('full', 409);
    const next = voted ? [...voters, uid] : voters.filter((voter) => voter !== uid);
    tx.update(ref, { helpfulBy: next });
    return { voted, helpful: next.length };
  });
  sharedFirestoreCache.invalidate('sat:hall:feed');
  return res;
}

function target(postId: string, replyId: unknown): DocumentReference {
  const post = posts().doc(postId);
  return replyId === undefined ? post : post.collection('replies').doc(idOf(replyId));
}

async function report(uid: string, ref: DocumentReference) {
  return serverDb.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists) throw new SatError('not-found', 404);
    const reporters = list(snap.data()!.reportedBy);
    if (snap.data()!.uid === uid || reporters.includes(uid)) return { ok: true };
    const next = [...reporters, uid].slice(0, 50);
    tx.update(ref, { reportedBy: next, ...(next.length >= POST_LIMITS.hideAfterReports ? { hidden: true } : {}) });
    return { ok: true };
  });
}

async function remove(uid: string, moderator: boolean, postId: string, replyId?: unknown) {
  const ref = target(postId, replyId);
  const snap = await ref.get();
  if (!snap.exists) return { ok: true };
  if (!moderator && snap.data()!.uid !== uid) throw new SatError('forbidden', 403);
  if (replyId === undefined) {
    await serverDb.recursiveDelete(ref);
  } else {
    await serverDb.runTransaction(async (tx) => {
      if (!(await tx.get(ref)).exists) return;
      tx.delete(ref);
      tx.update(posts().doc(postId), { replies: FieldValue.increment(-1) });
    });
  }
  sharedFirestoreCache.invalidate('sat:hall:feed');
  return { ok: true };
}

async function restore(moderator: boolean, postId: string, replyId?: unknown) {
  if (!moderator) throw new SatError('forbidden', 403);
  await target(postId, replyId).update({ hidden: false, reportedBy: [] });
  sharedFirestoreCache.invalidate('sat:hall:feed');
  return { ok: true };
}

export function registerStudyHall(app: Express, handle: Handle): void {
  const base = '/api/sat/hall';
  const staff = (req: AuthenticatedRequest) => isFounder(req.firebaseUser!);
  // The shared limiter guards reads; these keep writing to a human pace.
  const postLimit = createUserRateLimit(8, 86_400_000);
  const replyBurst = createUserRateLimit(6);
  const replyDay = createUserRateLimit(60, 86_400_000);
  const reportLimit = createUserRateLimit(20, 86_400_000);

  app.get(base, handle((req, uid) => feed(uid, staff(req))));
  app.post(base, postLimit, handle((req, uid) => createPost(uid, req.body ?? {})));
  app.get(`${base}/:id/replies`, handle((req, uid) => readReplies(uid, idOf(req.params.id), staff(req))));
  app.post(`${base}/:id/replies`, replyBurst, replyDay, handle((req, uid) => createReply(uid, idOf(req.params.id), req.body ?? {})));
  app.post(`${base}/:id/helpful`, handle((req, uid) => toggleHelpful(uid, idOf(req.params.id))));
  app.post(`${base}/:id/report`, reportLimit, handle((req, uid) => report(uid, target(idOf(req.params.id), req.body?.replyId))));
  app.post(`${base}/:id/restore`, handle((req) => restore(staff(req), idOf(req.params.id), req.body?.replyId)));
  app.delete(`${base}/:id`, handle((req, uid) => remove(uid, staff(req), idOf(req.params.id))));
  app.delete(`${base}/:id/replies/:reply`, handle((req, uid) => remove(uid, staff(req), idOf(req.params.id), idOf(req.params.reply))));
}
