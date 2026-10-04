import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore, doc, getDocFromServer } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

// Initialize Firebase App singleton
const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

// CRITICAL: Connect to specific firestoreDatabaseId
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write'
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Connection check
let quotaExceededState = typeof sessionStorage !== 'undefined' ? sessionStorage.getItem('squad_firestore_quota_exceeded') === 'true' : false;
const quotaListeners = new Set<(isExceeded: boolean) => void>();

export function isQuotaExceededError(error: unknown): boolean {
  if (!error) return false;
  const str = error instanceof Error ? error.message : String(error);
  const code = (error as any)?.code;
  return (
    code === 'resource-exhausted' ||
    str.includes('resource-exhausted') ||
    str.includes('Quota limit exceeded') ||
    str.includes('Quota exceeded') ||
    str.includes('Free daily write units') ||
    str.includes('Free daily read units')
  );
}

export function isFirestoreQuotaExceeded(): boolean {
  return quotaExceededState;
}

export function setFirestoreQuotaExceeded(exceeded = true) {
  if (quotaExceededState !== exceeded) {
    quotaExceededState = exceeded;
    try {
      if (typeof sessionStorage !== 'undefined') {
        if (exceeded) sessionStorage.setItem('squad_firestore_quota_exceeded', 'true');
        else sessionStorage.removeItem('squad_firestore_quota_exceeded');
      }
    } catch {}
    quotaListeners.forEach((fn) => {
      try { fn(exceeded); } catch {}
    });
  }
}

export function onFirestoreQuotaChange(fn: (isExceeded: boolean) => void): () => void {
  quotaListeners.add(fn);
  return () => { quotaListeners.delete(fn); };
}

export async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (isQuotaExceededError(error)) {
      setFirestoreQuotaExceeded(true);
      console.warn('Firebase connection: Firestore quota limit reached for free tier.');
    } else if (error instanceof Error && error.message.includes('the client is offline')) {
      console.warn('Firebase connection: client appears offline.');
    }
  }
}

testConnection();
