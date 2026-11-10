// Entitlement for the paid part of the IELTS course. The founder grants access
// by e-mail after a Kaspi payment (IeltsAdmin.tsx); the record lives in
// `ielts_course_access` and is readable only by its owner (firestore.rules).
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../../lib/firebase';

export const IELTS_FOUNDER_EMAIL = 'dalelhanali517@gmail.com';
export const IELTS_ACCESS_COLLECTION = 'ielts_course_access';

export const accessKey = (emailOrUid: string) => emailOrUid.trim().replace(/[^a-zA-Z0-9_-]/g, '_');

export interface IeltsAccess {
  hasAccess: boolean;
  isAdmin: boolean;
  signedIn: boolean;
}

async function isActive(id: string): Promise<boolean> {
  try {
    const snap = await getDoc(doc(db, IELTS_ACCESS_COLLECTION, id));
    return snap.exists() && snap.data().active !== false;
  } catch {
    // Not the owner of this record, offline, or rules not deployed yet: no access.
    return false;
  }
}

/** Dev-only preview of the unlocked course: /?shell-preview=ielts_course&ielts-unlock */
const devUnlock = () =>
  import.meta.env.DEV && typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('ielts-unlock');

export async function checkIeltsAccess(): Promise<IeltsAccess> {
  if (devUnlock()) return { hasAccess: true, isAdmin: false, signedIn: true };
  const user = auth.currentUser;
  if (!user) return { hasAccess: false, isAdmin: false, signedIn: false };
  const email = (user.email || '').toLowerCase();
  if (email === IELTS_FOUNDER_EMAIL && user.emailVerified) return { hasAccess: true, isAdmin: true, signedIn: true };
  const checks = [isActive(user.uid)];
  if (email && user.emailVerified) checks.push(isActive(accessKey(email)));
  const results = await Promise.all(checks);
  return { hasAccess: results.some(Boolean), isAdmin: false, signedIn: true };
}
