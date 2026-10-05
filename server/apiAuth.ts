import type { RequestHandler, Request } from 'express';
import type { DecodedIdToken } from 'firebase-admin/auth';
import { serverAuth } from './firebaseServer';
import { timingSafeEqual } from 'node:crypto';

export const FOUNDER_EMAIL = 'dalelhanali517@gmail.com';
export type AuthenticatedRequest = Request & { firebaseUser?: DecodedIdToken };

export function isFounder(token: DecodedIdToken): boolean {
  return token.email === FOUNDER_EMAIL && token.email_verified === true;
}

export function createRequireFirebaseAuth(
  verify: (token: string) => Promise<DecodedIdToken> = (token) => serverAuth.verifyIdToken(token)
): RequestHandler {
  return async (req: AuthenticatedRequest, res, next) => {
    const match = req.get('authorization')?.match(/^Bearer ([^\s]+)$/i);
    if (!match) {
      res.status(401).json({ error: 'Firebase ID token required.' });
      return;
    }
    try {
      req.firebaseUser = await verify(match[1]);
      next();
    } catch (err: any) {
      console.warn('[apiAuth] Token verification failed:', err?.message || err);
      res.status(401).json({ error: 'Invalid or expired Firebase ID token.' });
    }
  };
}

export const requireFirebaseAuth = createRequireFirebaseAuth();
export const requireFounder: RequestHandler = (req: AuthenticatedRequest, res, next) => {
  if (!req.firebaseUser || !isFounder(req.firebaseUser)) {
    res.status(403).json({ error: 'Administrator access required.' });
    return;
  }
  next();
};

export const requireTelegramWebhookSecret: RequestHandler = (req, res, next) => {
  const expected = process.env.TELEGRAM_WEBHOOK_SECRET;
  const supplied = req.get('x-telegram-bot-api-secret-token');
  if (!expected || !supplied || Buffer.byteLength(expected) !== Buffer.byteLength(supplied) ||
      !timingSafeEqual(Buffer.from(expected), Buffer.from(supplied))) {
    res.status(403).json({ error: 'Invalid Telegram webhook secret.' });
    return;
  }
  next();
};

// Per-process guard for costly AI calls and invitation guessing.
export function createUserRateLimit(maxRequests: number, windowMs = 60_000): RequestHandler {
  const buckets = new Map<string, { count: number; resetAt: number }>();
  return (req: AuthenticatedRequest, res, next) => {
    const uid = req.firebaseUser?.uid;
    if (!uid) { res.status(401).json({ error: 'Authentication required' }); return; }
    const now = Date.now();
    for (const [key, bucket] of buckets) if (bucket.resetAt <= now) buckets.delete(key);
    const bucket = buckets.get(uid) || { count: 0, resetAt: now + windowMs };
    if (bucket.count >= maxRequests) {
      res.set('Retry-After', String(Math.ceil((bucket.resetAt - now) / 1000)));
      res.status(429).json({ error: 'Too many requests. Please try again shortly.' }); return;
    }
    bucket.count++; buckets.set(uid, bucket); next();
  };
}
