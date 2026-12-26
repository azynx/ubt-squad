import { doc, getDocFromServer } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import { SquadMember } from '../types';

export interface CourseAccessResult { hasAccess: boolean; isAdmin: boolean; reason?: string; }

async function checkCourseAccess(user: SquadMember | null | undefined, course: 'ali' | 'djt'): Promise<CourseAccessResult> {
  const denied = { hasAccess: false, isAdmin: false, reason: 'Курс сатып алынбаған' };
  try {
    await auth.authStateReady();
    const identity = auth.currentUser;
    if (!identity || identity.uid !== user?.id) return denied;
    const token = await identity.getIdTokenResult();
    const email = typeof token.claims.email === 'string' ? token.claims.email.toLowerCase() : '';
    if (token.claims.email_verified === true && email === 'dalelhanali517@gmail.com') {
      return { hasAccess: true, isAdmin: true, reason: 'Әкімші рұқсаты' };
    }
    const collection = course === 'ali' ? 'ali_course_access' : 'alinur_djt_access';
    const keys = [identity.uid];
    if (email && token.claims.email_verified === true) keys.push(email.replace(/[^a-zA-Z0-9_-]/g, '_'));
    // Telegram identity comes only from backend-issued custom claims.
    if (course === 'ali' && token.claims.telegram_id) keys.push(`tg_${token.claims.telegram_id}`);
    let granted = false;
    for (const key of keys) {
      const snap = await getDocFromServer(doc(db, collection, key));
      if (!snap.exists()) continue;
      const data = snap.data();
      if (data.userId && data.userId !== identity.uid) continue;
      const recordIdentity = String(data.email || '').toLowerCase();
      if (recordIdentity && recordIdentity !== email &&
          !(key === identity.uid && recordIdentity === identity.uid.toLowerCase()) &&
          !(token.claims.telegram_id && key === `tg_${token.claims.telegram_id}` &&
            [String(token.claims.telegram_id), key].includes(recordIdentity))) continue;
      // A revocation takes precedence over legacy profile flags.
      if (data.active === false) return denied;
      if (data.active === true) granted = true;
    }
    // Legacy profile flags were previously self-writable and have no trustworthy provenance.
    // Retain the data, but require an administrator-managed entitlement record.
    return { hasAccess: granted, isAdmin: false };
  } catch (error) {
    console.warn('Course entitlement could not be verified:', error);
    return denied;
  }
}

export const checkAliCourseAccess = (user: SquadMember | null | undefined) => checkCourseAccess(user, 'ali');
export const checkDjtCourseAccess = (user: SquadMember | null | undefined) => checkCourseAccess(user, 'djt');
