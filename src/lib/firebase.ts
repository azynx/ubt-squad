import { initializeApp, getApps } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
export const auth = getAuth(app);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId || '(default)');
export const googleProvider = new GoogleAuthProvider();
// Always show the account list, so a student on a shared phone picks their own Google account.
googleProvider.setCustomParameters({ prompt: 'select_account' });

export enum OperationType {
  READ = 'read',
  WRITE = 'write',
  LIST = 'list',
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete'
}

export function handleFirestoreError(error: any, op?: OperationType | string, path?: string) {
  console.warn('Firestore error:', op, path, error);
}

export function isQuotaExceededError(error: any): boolean {
  return error?.code === 'resource-exhausted';
}

let quotaExceeded = false;
const quotaListeners: ((exceeded: boolean) => void)[] = [];

export function setFirestoreQuotaExceeded(exceeded: boolean) {
  quotaExceeded = exceeded;
  quotaListeners.forEach(l => {
    if (typeof l === 'function') l(exceeded);
  });
}

export function isFirestoreQuotaExceeded(): boolean {
  return quotaExceeded;
}

export function onFirestoreQuotaChange(fn: (exceeded: boolean) => void): () => void {
  if (typeof fn === 'function') {
    quotaListeners.push(fn);
  }
  return () => {
    const idx = quotaListeners.indexOf(fn);
    if (idx >= 0) quotaListeners.splice(idx, 1);
  };
}

export type AuthStage = 'login' | 'register' | 'google' | 'reset' | 'profile';

export class AuthStageError extends Error {
  stage: AuthStage;
  constructor(message: string, stage: AuthStage = 'login') {
    super(message);
    this.name = 'AuthStageError';
    this.stage = stage;
  }
}

export function getFriendlyAuthErrorMessage(error: any): string {
  if (!error) return 'Қате орын алды.';
  if (typeof error === 'string') return error;
  if (error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password' || error.code === 'auth/invalid-credential') {
    return 'Email немесе құпия сөз қате.';
  }
  if (error.code === 'auth/email-already-in-use') {
    return 'Бұл email тіркелген.';
  }
  if (error.code === 'auth/weak-password') {
    return 'Құпия сөз тым оңай (кемінде 6 таңба).';
  }
  if (error.code === 'auth/invalid-email') {
    return 'Email форматы дұрыс емес.';
  }
  return error.message || 'Белгісіз қате орын алды.';
}
