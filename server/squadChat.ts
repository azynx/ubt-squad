import type express from 'express';
import { FieldValue } from 'firebase-admin/firestore';
import type { AuthenticatedRequest } from './apiAuth';
import { generateContentSafe, hasApiKey } from './aiService';
import { serverDb } from './firebaseServer';

export const FREE_DAILY_MESSAGES = 5;
// Pro is unlimited for the learner; this ceiling only protects the AI budget from abuse.
const PRO_DAILY_CEILING = 300;

/** The learner's plan lives in entitlements/{uid}, written only by the server or an admin (never by the client). */
export async function getPlan(uid: string): Promise<{ plan: 'free' | 'pro'; until?: string }> {
  const snap = await serverDb.doc(`entitlements/${uid}`).get();
  const data = snap.data();
  if (data?.plan === 'pro' && (!data.until || Date.parse(data.until) > Date.now())) return { plan: 'pro', until: data.until };
  return { plan: 'free' };
}

/** Day in Almaty time (UTC+5), so the limit resets at local midnight. */
const almatyDay = (now = new Date()) => new Date(now.getTime() + 5 * 3600 * 1000).toISOString().slice(0, 10);

async function usage(uid: string) {
  const snap = await serverDb.doc(`chatUsage/${uid}_${almatyDay()}`).get();
  return Number(snap.data()?.count) || 0;
}

/** Atomically counts one message; false when today's limit is used up. */
async function take(uid: string, limit: number): Promise<number | null> {
  const ref = serverDb.doc(`chatUsage/${uid}_${almatyDay()}`);
  return serverDb.runTransaction(async (tx) => {
    const count = Number((await tx.get(ref)).data()?.count) || 0;
    if (count >= limit) return null;
    tx.set(ref, { uid, day: almatyDay(), count: FieldValue.increment(1), updatedAt: new Date().toISOString() }, { merge: true });
    return count + 1;
  });
}

/**
 * Daily AI quota for other features (e.g. quiz generation from materials), counted in
 * aiUsage/{uid}_{kind}_{day}. Returns the plan so the caller can word the refusal.
 */
export async function takeAiQuota(uid: string, kind: string, freeLimit: number, proLimit: number) {
  const { plan } = await getPlan(uid);
  const limit = plan === 'pro' ? proLimit : freeLimit;
  const ref = serverDb.doc(`aiUsage/${uid}_${kind}_${almatyDay()}`);
  const ok = await serverDb.runTransaction(async (tx) => {
    const count = Number((await tx.get(ref)).data()?.count) || 0;
    if (count >= limit) return false;
    tx.set(ref, { uid, kind, day: almatyDay(), count: FieldValue.increment(1), updatedAt: new Date().toISOString() }, { merge: true });
    return true;
  });
  return { ok, plan, limit };
}

const SYSTEM = `Сен — «ҰБТ SQUAD көмекшісі», Қазақстандағы ҰБТ-ға дайындалатын оқушыларға көмектесетін жылы, қысқа сөйлейтін тәлімгерсің.
Ережелер:
- Оқушы қай тілде жазса, сол тілде жауап бер (әдетте қазақша).
- Жауап қысқа әрі түсінікті болсын: 3–8 сөйлем, қажет болса қадамдар.
- Тек сенімді фактілерді айт. Білмесең немесе күмәнді болса, ашық айт және оқулықтан не ресми дереккөзден (testcenter.kz) тексеруге кеңес бер.
- Есептің дайын жауабын бірден берме: алдымен бағыт бер, оқушы сұраса толық шешімін көрсет.
- ҰБТ-ға, оқуға, уақытты жоспарлауға және мотивацияға қатысты сұрақтарға жауап бер. Басқа тақырыпта сыпайы түрде оқуға қайтар.`;

interface ChatMessage { role: 'user' | 'bot'; text: string }
function parseMessages(body: any): ChatMessage[] | null {
  const list = Array.isArray(body?.messages) ? body.messages : null;
  if (!list || !list.length) return null;
  const clean = list.slice(-12).map((m: any) => ({ role: m?.role === 'bot' ? 'bot' : 'user', text: String(m?.text ?? '').slice(0, 2000) }))
    .filter((m: ChatMessage) => m.text.trim());
  return clean.length && clean[clean.length - 1].role === 'user' ? clean : null;
}

export function registerSquadChat(app: express.Express) {
  app.get('/api/me/plan', async (req: AuthenticatedRequest, res) => {
    const uid = req.firebaseUser?.uid;
    if (!uid) return res.status(401).json({ error: 'Кіру қажет.' });
    try {
      const plan = await getPlan(uid);
      const used = await usage(uid);
      res.json({ ...plan, chat: { used, limit: plan.plan === 'pro' ? null : FREE_DAILY_MESSAGES } });
    } catch (error) {
      console.error('plan error:', error);
      res.status(500).json({ error: 'Тарифті тексеру мүмкін болмады.' });
    }
  });

  app.post('/api/ai/squad-chat', async (req: AuthenticatedRequest, res) => {
    const uid = req.firebaseUser?.uid;
    if (!uid) return res.status(401).json({ error: 'Кіру қажет.' });
    const messages = parseMessages(req.body);
    if (!messages) return res.status(400).json({ error: 'Хабарлама бос.' });
    if (!hasApiKey()) return res.status(503).json({ error: 'Көмекші уақытша қолжетімсіз.' });
    try {
      const { plan } = await getPlan(uid);
      const limit = plan === 'pro' ? PRO_DAILY_CEILING : FREE_DAILY_MESSAGES;
      const count = await take(uid, limit);
      if (count === null) {
        return res.status(429).json({ error: plan === 'pro' ? 'Бүгінгі лимит бітті. Ертең қайта жаз.' : `Тегін тарифте күніне ${FREE_DAILY_MESSAGES} хабарлама. Pro-да шексіз.`, plan, limitReached: true });
      }
      const transcript = messages.map((m) => `${m.role === 'user' ? 'ОҚУШЫ' : 'КӨМЕКШІ'}: ${m.text}`).join('\n');
      const response = await generateContentSafe({
        contents: `${transcript}\nКӨМЕКШІ:`,
        config: { systemInstruction: SYSTEM, temperature: 0.5, maxOutputTokens: 700 },
        fast: true,
      });
      const reply = (response.text ?? '').trim();
      if (!reply) return res.status(502).json({ error: 'Көмекші жауап бере алмады. Қайта көр.' });
      res.json({ reply, plan, remaining: plan === 'pro' ? null : Math.max(0, FREE_DAILY_MESSAGES - count) });
    } catch (error) {
      console.error('squad-chat error:', error);
      res.status(502).json({ error: 'Көмекші жауап бере алмады. Қайта көр.' });
    }
  });
}
