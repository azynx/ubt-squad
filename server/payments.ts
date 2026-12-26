import type express from 'express';
import type { AuthenticatedRequest } from './apiAuth';
import { requireFounder } from './apiAuth';
import { serverDb } from './firebaseServer';
import { randomInt } from 'node:crypto';

/**
 * Kaspi payments, semi-automatic: the learner transfers the amount with a code in the comment
 * and presses «Мен төледім»; the founder checks Kaspi and approves, which grants Pro.
 * Prices and periods live only here, so a client cannot change what it pays for.
 */
export const PLANS: Record<string, { months: number; amount: number }> = {
  'pro-1': { months: 1, amount: 2490 },
  'pro-3': { months: 3, amount: 5990 },
  'pro-6': { months: 6, amount: 8990 },
};

const code = () => 'SQ-' + Array.from({ length: 5 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[randomInt(32)]).join('');

export function registerPayments(app: express.Express) {
  /** Starts (or reuses) a pending request for a plan and returns its code. */
  app.post('/api/payments/request', async (req: AuthenticatedRequest, res) => {
    const user = req.firebaseUser;
    const plan = PLANS[String(req.body?.planId)];
    if (!user) return res.status(401).json({ error: 'Кіру қажет.' });
    if (!plan) return res.status(400).json({ error: 'Тариф табылмады.' });
    try {
      // One field per query, so no composite index is needed.
      const mine = await serverDb.collection('paymentRequests').where('uid', '==', user.uid).get();
      const same = mine.docs.find((d) => d.data().planId === req.body.planId && ['draft', 'pending'].includes(d.data().status));
      if (same) return res.json({ id: same.id, ...same.data() });
      const doc = serverDb.collection('paymentRequests').doc();
      const data = {
        uid: user.uid, email: user.email ?? '', name: user.name ?? '', planId: req.body.planId,
        months: plan.months, amount: plan.amount, code: code(), status: 'draft', createdAt: new Date().toISOString(),
      };
      await doc.set(data);
      res.json({ id: doc.id, ...data });
    } catch (error) {
      console.error('payment request error:', error);
      res.status(500).json({ error: 'Өтінім жасалмады. Қайта көр.' });
    }
  });

  /** The learner says the transfer is done: the request goes to the founder's list. */
  app.post('/api/payments/:id/paid', async (req: AuthenticatedRequest, res) => {
    const uid = req.firebaseUser?.uid;
    const ref = serverDb.doc(`paymentRequests/${String(req.params.id)}`);
    try {
      const snap = await ref.get();
      if (!uid || !snap.exists || snap.data()?.uid !== uid) return res.status(404).json({ error: 'Өтінім табылмады.' });
      if (snap.data()?.status === 'draft') await ref.update({ status: 'pending', paidAt: new Date().toISOString() });
      res.json({ id: snap.id, ...snap.data(), status: snap.data()?.status === 'draft' ? 'pending' : snap.data()?.status });
    } catch (error) {
      console.error('payment paid error:', error);
      res.status(500).json({ error: 'Сақталмады. Қайта көр.' });
    }
  });

  /** The learner's latest request, to show «тексерілуде» or «Pro қосылды». */
  app.get('/api/payments/mine', async (req: AuthenticatedRequest, res) => {
    const uid = req.firebaseUser?.uid;
    if (!uid) return res.status(401).json({ error: 'Кіру қажет.' });
    try {
      const snap = await serverDb.collection('paymentRequests').where('uid', '==', uid).get();
      const list = snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) })).sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
      res.json({ latest: list[0] ?? null });
    } catch (error) {
      console.error('payment mine error:', error);
      res.status(500).json({ error: 'Тексеру мүмкін болмады.' });
    }
  });

  app.use('/api/admin/payments', requireFounder);

  app.get('/api/admin/payments', async (_req, res) => {
    try {
      const snap = await serverDb.collection('paymentRequests').where('status', '==', 'pending').get();
      res.json({ items: snap.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a: any, b: any) => String(a.paidAt).localeCompare(String(b.paidAt))) });
    } catch (error) {
      console.error('admin payments error:', error);
      res.status(500).json({ error: 'Тізім жүктелмеді.' });
    }
  });

  /** Approve: extend Pro from today or from the current end, whichever is later. */
  app.post('/api/admin/payments/:id/:action', async (req: AuthenticatedRequest, res) => {
    const action = req.params.action;
    if (action !== 'approve' && action !== 'reject') return res.status(400).json({ error: 'Белгісіз әрекет.' });
    const ref = serverDb.doc(`paymentRequests/${String(req.params.id)}`);
    try {
      const result = await serverDb.runTransaction(async (tx) => {
        const snap = await tx.get(ref);
        const p = snap.data();
        if (!snap.exists || !p || p.status !== 'pending') return null;
        const now = new Date().toISOString();
        if (action === 'reject') {
          tx.update(ref, { status: 'rejected', decidedAt: now, decidedBy: req.firebaseUser?.email ?? '' });
          return { status: 'rejected' };
        }
        const entRef = serverDb.doc(`entitlements/${p.uid}`);
        const ent = (await tx.get(entRef)).data();
        const from = ent?.until && Date.parse(ent.until) > Date.now() ? new Date(ent.until) : new Date();
        from.setMonth(from.getMonth() + Number(p.months));
        const until = from.toISOString();
        tx.set(entRef, { plan: 'pro', until, updatedAt: now, lastPaymentId: ref.id }, { merge: true });
        tx.update(ref, { status: 'approved', decidedAt: now, decidedBy: req.firebaseUser?.email ?? '', until });
        return { status: 'approved', until };
      });
      if (!result) return res.status(409).json({ error: 'Өтінім бұрын шешілген немесе табылмады.' });
      res.json(result);
    } catch (error) {
      console.error('admin payment decide error:', error);
      res.status(500).json({ error: 'Сақталмады.' });
    }
  });
}
