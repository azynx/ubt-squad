import { doc, getDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { SquadMember } from '../types';

export interface CourseAccessResult {
  hasAccess: boolean;
  isAdmin: boolean;
  reason?: string;
}

/**
 * Checks if the user has purchased / unlocked Ali's History Course
 */
export async function checkAliCourseAccess(user: SquadMember | null | undefined): Promise<CourseAccessResult> {
  if (!user) {
    return { hasAccess: false, isAdmin: false, reason: 'Пайдаланушы анықталмады' };
  }

  // 1. Admin always has full access
  const isAdmin = user.email === 'dalelhanali517@gmail.com' || (user as any).role === 'admin';
  if (isAdmin) {
    return { hasAccess: true, isAdmin: true, reason: 'Әкімші рұқсаты' };
  }

  // 2. Check user profile field in Firestore (ali_access or hasAliCourse)
  if (user.id) {
    try {
      const userDoc = await getDoc(doc(db, 'users', user.id));
      if (userDoc.exists()) {
        const data = userDoc.data();
        if (data?.ali_access === true || data?.hasAliCourse === true || data?.coursePurchased === true) {
          return { hasAccess: true, isAdmin: false, reason: 'Сатып алынған' };
        }
      }
    } catch (e) {
      console.warn('Error reading user access doc:', e);
    }
  }

  // 3. Check ali_course_access collection by email or clean ID or telegram_id
  if (user.email) {
    try {
      const cleanEmail = user.email.toLowerCase().replace(/[^a-zA-Z0-9_-]/g, '_');
      const accessDoc = await getDoc(doc(db, 'ali_course_access', cleanEmail));
      if (accessDoc.exists() && accessDoc.data()?.active !== false) {
        return { hasAccess: true, isAdmin: false, reason: 'Белсенді жазылым' };
      }
    } catch (e) {
      console.warn('Error reading ali_course_access:', e);
    }
  }

  // Telegram user specific check (ali_course_access and telegramUsers collection)
  if (user.telegram_id) {
    try {
      const tgAccessDoc = await getDoc(doc(db, 'ali_course_access', `tg_${user.telegram_id}`));
      if (tgAccessDoc.exists() && tgAccessDoc.data()?.active !== false) {
        return { hasAccess: true, isAdmin: false, reason: 'Telegram жазылымы' };
      }

      const tgUserDoc = await getDoc(doc(db, 'telegramUsers', String(user.telegram_id)));
      if (tgUserDoc.exists()) {
        const d = tgUserDoc.data();
        if (d?.hasAliCourse === true || d?.ali_access === true || d?.coursePurchased === true) {
          return { hasAccess: true, isAdmin: false, reason: 'Telegram курс рұқсаты' };
        }
      }
    } catch (e) {
      console.warn('Error checking Telegram user course access:', e);
    }
  }

  // 4. Local storage grant fallback
  const local = localStorage.getItem(`ali_access_${user.id || 'guest'}`) || (user.telegram_id ? localStorage.getItem(`ali_access_tg_${user.telegram_id}`) : null);
  if (local === 'granted') {
    return { hasAccess: true, isAdmin: false, reason: 'Жергілікті қолжетімділік' };
  }

  return { hasAccess: false, isAdmin: false, reason: 'Курс сатып алынбаған' };
}

/**
 * Checks if the user has purchased / unlocked Alinur's DJT Course
 */
export async function checkDjtCourseAccess(user: SquadMember | null | undefined): Promise<CourseAccessResult> {
  if (!user) {
    return { hasAccess: false, isAdmin: false, reason: 'Пайдаланушы анықталмады' };
  }

  // 1. Admin always has full access
  const isAdmin = user.email === 'dalelhanali517@gmail.com' || (user as any).role === 'admin';
  if (isAdmin) {
    return { hasAccess: true, isAdmin: true, reason: 'Әкімші рұқсаты' };
  }

  // 2. Check user profile field in Firestore (alinur_djt_access)
  if (user.id) {
    try {
      const userDoc = await getDoc(doc(db, 'users', user.id));
      if (userDoc.exists()) {
        const data = userDoc.data();
        if (data?.alinur_djt_access === true || data?.djt_access === true || data?.hasDjtCourse === true) {
          return { hasAccess: true, isAdmin: false, reason: 'Сатып алынған' };
        }
      }
    } catch (e) {
      console.warn('Error reading user djt access doc:', e);
    }
  }

  // 3. Check alinur_djt_access collection
  if (user.email) {
    try {
      const cleanEmail = user.email.toLowerCase().replace(/[^a-zA-Z0-9_-]/g, '_');
      const accessDoc = await getDoc(doc(db, 'alinur_djt_access', cleanEmail));
      if (accessDoc.exists() && accessDoc.data()?.active !== false) {
        return { hasAccess: true, isAdmin: false, reason: 'Белсенді жазылым' };
      }
    } catch (e) {
      console.warn('Error reading alinur_djt_access:', e);
    }
  }

  // 4. Local storage fallback
  const local = localStorage.getItem(`alinur_djt_access_${user.id || 'guest'}`);
  if (local === 'granted') {
    return { hasAccess: true, isAdmin: false, reason: 'Жергілікті қолжетімділік' };
  }

  return { hasAccess: false, isAdmin: false, reason: 'Курс сатып алынбаған' };
}

