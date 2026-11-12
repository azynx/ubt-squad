import type { Express } from 'express';
import type { AuthenticatedRequest } from './apiAuth';
import { hasPaidAccess } from './ieltsAiService';
import { IELTS_PAID, type PaidEntry } from '../src/features/ielts/paidSpec';
import * as lessonsA from '../src/features/ielts/data/lessonsA';
import * as lessonsB from '../src/features/ielts/data/lessonsB';
import * as lessonsC from '../src/features/ielts/data/lessonsC';
import * as lessonsF from '../src/features/ielts/data/lessonsF';
import * as reading from '../src/features/ielts/data/reading';
import * as listening from '../src/features/ielts/data/listening';
import * as writing from '../src/features/ielts/data/writing';
import * as speaking from '../src/features/ielts/data/speaking';
import * as vocab from '../src/features/ielts/data/vocab';
import * as book from '../src/features/ielts/data/book';
import * as textbook from '../src/features/ielts/data/textbook/index';

/** The real course modules; the browser bundle only has stripped copies (scripts/vitePaidContent.ts). */
const MODULES: Record<string, Record<string, any>> = {
  'src/features/ielts/data/lessonsA.ts': lessonsA,
  'src/features/ielts/data/lessonsB.ts': lessonsB,
  'src/features/ielts/data/lessonsC.ts': lessonsC,
  'src/features/ielts/data/lessonsF.ts': lessonsF,
  'src/features/ielts/data/reading.ts': reading,
  'src/features/ielts/data/listening.ts': listening,
  'src/features/ielts/data/writing.ts': writing,
  'src/features/ielts/data/speaking.ts': speaking,
  'src/features/ielts/data/vocab.ts': vocab,
  'src/features/ielts/data/book.ts': book,
  'src/features/ielts/data/textbook/index.ts': textbook,
};

/** pack → id → item and whether it is free. */
export function buildPaidIndex(): Map<string, Map<string, PaidEntry>> {
  const index = new Map<string, Map<string, PaidEntry>>();
  for (const spec of IELTS_PAID) {
    const exports = MODULES[spec.file];
    if (!exports) throw new Error(`Paid content module is not wired on the server: ${spec.file}`);
    for (const collection of spec.collections) {
      const pack = index.get(collection.pack) ?? new Map<string, PaidEntry>();
      index.set(collection.pack, pack);
      for (const entry of collection.entries(exports)) {
        if (pack.has(entry.item.id)) console.warn(`[paid-content] duplicate id ${collection.pack}/${entry.item.id}`);
        pack.set(entry.item.id, entry);
      }
    }
  }
  return index;
}

export function registerPaidContent(app: Express) {
  const index = buildPaidIndex();
  /** One course item. Free items for any signed-in learner, paid ones after the access check. */
  app.get('/api/content/ielts/:pack/:id', async (req: AuthenticatedRequest, res) => {
    const user = req.firebaseUser;
    if (!user) return res.status(401).json({ error: 'Sign in required', code: 'auth/missing-token' });
    const entry = index.get(String(req.params.pack))?.get(String(req.params.id));
    if (!entry) return res.status(404).json({ error: 'Not found', code: 'content/not-found' });
    res.set('Cache-Control', 'private, no-store');
    try {
      if (!entry.free && !(await hasPaidAccess(user))) {
        return res.status(403).json({ error: 'Full course required', code: 'content/paywall' });
      }
      return res.json(entry.item);
    } catch (error: any) {
      console.error('paid content error:', error?.message || error);
      return res.status(500).json({ error: 'Could not load', code: 'content/failed' });
    }
  });
}
