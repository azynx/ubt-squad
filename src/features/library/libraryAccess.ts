import { useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { collection, doc, getDoc, getDocs, setDoc, updateDoc } from 'firebase/firestore';
import { auth, db } from '../../lib/firebase';

/**
 * Paid access to the library: one Kaspi transfer, checked by the founder, then a
 * `library_access` record opens every topic and comic for that account.
 * Firestore rules let a student read only their own record; only the founder writes.
 */

export const LIBRARY_PRICE = 500;
export const KASPI_NUMBER = '+7 778 782 7809';
const KASPI_DIGITS = '87787827809';
const WHATSAPP = '77787827809';
const FOUNDER_EMAIL = 'dalelhanali517@gmail.com';
const COLLECTION = 'library_access';

export type AccessStatus = 'loading' | 'guest' | 'locked' | 'open';

export interface LibraryAccess {
  status: AccessStatus;
  isAdmin: boolean;
  email: string | null;
  refresh: () => void;
}

/** Same key as the Firestore rules build from a verified email. */
export const accessKey = (input: string) => {
  const clean = input.trim();
  return (clean.includes('@') ? clean.toLowerCase() : clean).replace(/[^a-zA-Z0-9_-]/g, '_');
};

export const copyKaspiNumber = () => navigator.clipboard?.writeText(KASPI_DIGITS);

export const whatsappLink = (email: string | null) =>
  `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(
    `Сәлеметсіз бе, Али! ҰБТ SQUAD Кітапханасы үшін Kaspi-ге ${LIBRARY_PRICE} ₸ аудардым. Чекті жіберемін. Менің поштам: ${email ?? '—'}`,
  )}`;

async function readAccess(user: User | null): Promise<Omit<LibraryAccess, 'refresh'>> {
  if (!user) return { status: 'guest', isAdmin: false, email: null };
  const isAdmin = user.email === FOUNDER_EMAIL && user.emailVerified;
  if (isAdmin) return { status: 'open', isAdmin, email: user.email };
  const keys = [user.uid];
  if (user.email && user.emailVerified) keys.push(accessKey(user.email));
  const records = await Promise.all(
    keys.map(key =>
      getDoc(doc(db, COLLECTION, key))
        .then(snap => (snap.exists() ? snap.data() : null))
        // No rule yet or no permission: treat as not paid.
        .catch(() => null),
    ),
  );
  // Like the course rules: one revoked record closes access even if another is active.
  const revoked = records.some(r => r?.active === false);
  const active = records.some(r => r?.active === true);
  return { status: active && !revoked ? 'open' : 'locked', isAdmin, email: user.email };
}

export function useLibraryAccess(): LibraryAccess {
  const [state, setState] = useState<Omit<LibraryAccess, 'refresh'>>({ status: 'loading', isAdmin: false, email: null });
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let live = true;
    const stop = onAuthStateChanged(auth, user => {
      readAccess(user).then(next => {
        if (live) setState(next);
      });
    });
    return () => {
      live = false;
      stop();
    };
  }, [tick]);

  return { ...state, refresh: () => setTick(t => t + 1) };
}

/* ---- founder tools ---- */

export interface AccessRecord {
  id: string;
  email: string;
  grantedAt?: string;
}

export async function listAccess(): Promise<AccessRecord[]> {
  const snap = await getDocs(collection(db, COLLECTION));
  return snap.docs
    .map(d => ({ id: d.id, ...(d.data() as { email?: string; grantedAt?: string; active?: boolean }) }))
    .filter(r => r.active !== false)
    .map(r => ({ id: r.id, email: r.email ?? r.id, grantedAt: r.grantedAt }))
    .sort((a, b) => (b.grantedAt ?? '').localeCompare(a.grantedAt ?? ''));
}

export async function grantAccess(input: string) {
  const clean = input.trim();
  const email = clean.includes('@') ? clean.toLowerCase() : clean;
  await setDoc(doc(db, COLLECTION, accessKey(clean)), {
    email,
    grantedBy: auth.currentUser?.email ?? 'admin',
    grantedAt: new Date().toISOString(),
    active: true,
  });
  return email;
}

export const revokeAccess = (id: string) => updateDoc(doc(db, COLLECTION, id), { active: false });
