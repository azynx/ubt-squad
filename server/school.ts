// SQUAD School: canteen purchases. Алтын is spent only here, inside a transaction, so the price
// and the balance check cannot be skipped from the browser.
import type { Express } from 'express';
import { FieldValue } from 'firebase-admin/firestore';
import { serverDb } from './firebaseServer';
import type { AuthenticatedRequest } from './apiAuth';
import { altynBalance } from '../src/features/clans/model';
import { menuItem } from '../src/features/school/menu';
import { registerSchoolChess } from './schoolChess';
import { registerSchoolLive } from './schoolLive';

const num = (v: unknown) => (Number.isFinite(Number(v)) ? Number(v) : 0);

export function registerSchool(app: Express): void {
  registerSchoolChess(app);
  registerSchoolLive(app);
  app.post('/api/school/buy', async (req: AuthenticatedRequest, res) => {
    const uid = req.firebaseUser?.uid;
    if (!uid) return res.status(401).json({ error: 'Кіру қажет.' });
    const item = menuItem(req.body?.item);
    if (!item) return res.status(400).json({ error: 'Мұндай тағам жоқ.' });
    try {
      const balance = await serverDb.runTransaction(async (tx) => {
        const ref = serverDb.doc(`users/${uid}`);
        const snap = await tx.get(ref);
        if (!snap.exists) throw Object.assign(new Error('Профиль табылмады.'), { status: 404 });
        const d = snap.data()!;
        const left = altynBalance(num(d.xp), num(d.altynSpent));
        if (left < item.price) throw Object.assign(new Error('Алтын жетпейді.'), { status: 400 });
        tx.update(ref, { altynSpent: FieldValue.increment(item.price) });
        return left - item.price;
      });
      res.json({ ok: true, item: item.id, energy: item.energy, balance });
    } catch (error: any) {
      const status = typeof error?.status === 'number' ? error.status : 500;
      if (status === 500) console.error('[school] buy', error);
      res.status(status).json({ error: status === 500 ? 'Қате шықты. Қайта көр.' : error.message });
    }
  });
}
