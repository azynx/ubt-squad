import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  initializeAuth,
  indexedDBLocalPersistence,
  browserLocalPersistence,
  inMemoryPersistence,
  GoogleAuthProvider
} from 'firebase/auth';
import { getFirestore, doc, getDocFromServer } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

// Initialize Firebase App singleton
const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

// CRITICAL: Connect to specific firestoreDatabaseId
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);

/**
 * Configure resilient persistence for iPhone Safari / WebKit.
 * Falls back gracefully: IndexedDB -> localStorage -> inMemory.
 */
function initResilientAuth() {
  try {
    return initializeAuth(app, {
      persistence: [indexedDBLocalPersistence, browserLocalPersistence, inMemoryPersistence]
    });
  } catch (err: any) {
    const code = err?.code;
    if (code === 'auth/already-initialized' || err?.message?.includes('already-initialized')) {
      return getAuth(app);
    }
    console.warn('[auth:persistence] initializeAuth fallback to getAuth:', err);
    try {
      return getAuth(app);
    } catch (fallbackErr) {
      console.error('[auth:persistence] initializeAuth fallback failed:', fallbackErr);
      throw new AuthStageError('persistence', 'Браузер жадына қосылу мүмкін болмады (persistence error)', {
        code: (fallbackErr as any)?.code || 'auth/web-storage-unsupported',
        originalError: fallbackErr
      });
    }
  }
}

export const auth = initResilientAuth();
export const googleProvider = new GoogleAuthProvider();

export type AuthStage = 'firebase' | 'persistence' | 'profile' | 'group';

export class AuthStageError extends Error {
  stage: AuthStage;
  code?: string;
  originalError: unknown;
  isAuthAccountCreated: boolean;

  constructor(
    stage: AuthStage,
    message: string,
    options?: {
      code?: string;
      originalError?: unknown;
      isAuthAccountCreated?: boolean;
    }
  ) {
    super(`[auth:${stage}] ${message}`);
    this.name = 'AuthStageError';
    this.stage = stage;
    this.code = options?.code;
    this.originalError = options?.originalError;
    this.isAuthAccountCreated = options?.isAuthAccountCreated ?? false;
  }
}

export interface FriendlyAuthResult {
  message: string;
  stage: AuthStage;
  code: string;
  isAuthAccountCreated: boolean;
}

export function getFriendlyAuthErrorMessage(err: unknown): FriendlyAuthResult {
  let stage: AuthStage = 'firebase';
  let isAuthAccountCreated = false;
  let code = '';
  let rawMsg = '';

  if (err instanceof AuthStageError) {
    stage = err.stage;
    isAuthAccountCreated = err.isAuthAccountCreated;
    code = err.code || '';
    rawMsg = err.message;
  } else if (err && typeof err === 'object') {
    code = (err as any).code || '';
    rawMsg = (err as any).message || String(err);
  } else {
    rawMsg = String(err);
  }

  const lowerMsg = (rawMsg + ' ' + code).toLowerCase();

  if (
    code === 'auth/invalid-credential' ||
    code === 'auth/wrong-password' ||
    code === 'auth/user-not-found' ||
    lowerMsg.includes('invalid-credential') ||
    lowerMsg.includes('wrong-password') ||
    lowerMsg.includes('user-not-found')
  ) {
    return {
      stage: 'firebase',
      code: code || 'auth/invalid-credential',
      isAuthAccountCreated: false,
      message: 'Email немесе құпиясөз қате. Қайта тексеріп көріңіз.'
    };
  }

  if (code === 'auth/email-already-in-use' || lowerMsg.includes('email-already-in-use')) {
    return {
      stage: 'firebase',
      code: 'auth/email-already-in-use',
      isAuthAccountCreated: false,
      message: 'Бұл email бұрыннан тіркелген. Кіру бөлімін пайдаланыңыз.'
    };
  }

  if (code === 'auth/network-request-failed' || lowerMsg.includes('network-request-failed')) {
    return {
      stage: 'firebase',
      code: 'auth/network-request-failed',
      isAuthAccountCreated,
      message: 'Интернет байланысы нашар немесе желі қатесі орын алды ([auth:firebase]). Желіні тексеріп, қайталаңыз.'
    };
  }

  if (code === 'auth/too-many-requests' || lowerMsg.includes('too-many-requests')) {
    return {
      stage: 'firebase',
      code: 'auth/too-many-requests',
      isAuthAccountCreated,
      message: 'Тым көп сәтсіз әрекет жасалды ([auth:firebase]). Қауіпсіздік үшін уақытша бұғатталды. Біраздан соң қайталаңыз немесе құпиясөзді қалпына келтіріңіз.'
    };
  }

  if (code === 'auth/operation-not-allowed' || lowerMsg.includes('operation-not-allowed')) {
    return {
      stage: 'firebase',
      code: 'auth/operation-not-allowed',
      isAuthAccountCreated,
      message: 'Email/құпиясөзбен кіру әдісі Firebase жүйесінде қосылмаған ([auth:firebase]).'
    };
  }

  if (
    code === 'auth/web-storage-unsupported' ||
    lowerMsg.includes('web-storage-unsupported') ||
    lowerMsg.includes('storage-unsupported')
  ) {
    return {
      stage: 'persistence',
      code: 'auth/web-storage-unsupported',
      isAuthAccountCreated,
      message: 'Safari құпиялылық режимі немесе браузер жады шектеулі ([auth:persistence]). Safari баптауларынан Cookie рұқсат етіңіз.'
    };
  }

  if (code === 'auth/weak-password' || lowerMsg.includes('weak-password')) {
    return {
      stage: 'firebase',
      code: 'auth/weak-password',
      isAuthAccountCreated: false,
      message: 'Құпиясөз тым қарапайым (кем дегенде 6 таңба қажет).'
    };
  }

  if (code === 'auth/invalid-email' || lowerMsg.includes('invalid-email')) {
    return {
      stage: 'firebase',
      code: 'auth/invalid-email',
      isAuthAccountCreated: false,
      message: 'Email форматы қате. Мысалы: student@squad.kz'
    };
  }

  if (stage === 'profile') {
    return {
      stage: 'profile',
      code: code || 'profile/setup-failed',
      isAuthAccountCreated: true,
      message: isAuthAccountCreated
        ? 'AUTH ACCOUNT CREATED: Аккаунт сәтті жасалды! Бірақ профильді дерекқорға баптау сәтсіз аяқталды [auth:profile]. Төмендегі «Қайта баптау» түймесін басыңыз.'
        : 'Профиль баптауы сәтсіз аяқталды [auth:profile]. Қайта байқап көріңіз.'
    };
  }

  if (stage === 'group') {
    return {
      stage: 'group',
      code: code || 'group/join-failed',
      isAuthAccountCreated: true,
      message: 'Сквадқа қосылу кезінде ескерту орын алды [auth:group], бірақ аккаунтыңыз сәтті дайын.'
    };
  }

  if (stage === 'persistence') {
    return {
      stage: 'persistence',
      code: code || 'auth/persistence-failed',
      isAuthAccountCreated,
      message: 'Браузер жадына сақтау сәтсіз аяқталды [auth:persistence].'
    };
  }

  return {
    stage,
    code,
    isAuthAccountCreated,
    message: rawMsg || 'Белгісіз қате орын алды.'
  };
}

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

// Connection check & quota state management
const QUOTA_STORAGE_KEY = 'squad_firestore_quota_exceeded_timestamp';
const QUOTA_WINDOW_MS = 24 * 60 * 60 * 1000; // 24-hour daily quota cycle

function getInitialQuotaExceeded(): boolean {
  try {
    if (typeof localStorage !== 'undefined') {
      const stored = localStorage.getItem(QUOTA_STORAGE_KEY);
      if (stored) {
        const time = Number(stored);
        const age = Date.now() - time;
        if (Number.isFinite(time) && time > 0 && age >= 0 && age < QUOTA_WINDOW_MS) {
          return true;
        } else {
          localStorage.removeItem(QUOTA_STORAGE_KEY);
        }
      }
    }
  } catch {}
  return false;
}

let quotaExceededState = getInitialQuotaExceeded();
const quotaListeners = new Set<(isExceeded: boolean) => void>();
const RECOVERY_INTERVAL_MS = 60_000;
let recoveryTimer: ReturnType<typeof setTimeout> | undefined;
let connectionCheckInFlight = false;

function scheduleQuotaRecovery() {
  if (!quotaExceededState || recoveryTimer !== undefined || typeof window === 'undefined') return;
  recoveryTimer = setTimeout(() => {
    recoveryTimer = undefined;
    if (document.visibilityState === 'hidden' || navigator.onLine === false) {
      scheduleQuotaRecovery();
      return;
    }
    void testConnection();
  }, RECOVERY_INTERVAL_MS);
}

export function isQuotaExceededError(error: unknown): boolean {
  if (!error) return false;
  const code = (error as any)?.code;
  const msg = (error as any)?.message || String(error);
  return (
    code === 'resource-exhausted' ||
    code === 'firestore/resource-exhausted' ||
    code === 8 ||
    (typeof msg === 'string' && (
      msg.includes('Quota limit exceeded') ||
      msg.includes('Quota exceeded') ||
      msg.includes('RESOURCE_EXHAUSTED') ||
      msg.includes('resource-exhausted') ||
      msg.includes('exceeded its quota') ||
      msg.includes('daily write units')
    ))
  );
}

export function isFirestoreQuotaExceeded(): boolean {
  return quotaExceededState;
}

export function setFirestoreQuotaExceeded(exceeded = false) {
  // Only quota metadata is touched; Story progress and outbox remain intact.
  try {
    if (typeof localStorage !== 'undefined') {
      if (exceeded) localStorage.setItem(QUOTA_STORAGE_KEY, Date.now().toString());
      else localStorage.removeItem(QUOTA_STORAGE_KEY);
    }
  } catch {}
  if (!exceeded && recoveryTimer !== undefined) {
    clearTimeout(recoveryTimer);
    recoveryTimer = undefined;
  }
  if (quotaExceededState !== exceeded) {
    quotaExceededState = exceeded;
    quotaListeners.forEach((fn) => {
      try { fn(exceeded); } catch {}
    });
  }
  if (exceeded) scheduleQuotaRecovery();
}

export function onFirestoreQuotaChange(fn: (isExceeded: boolean) => void): () => void {
  quotaListeners.add(fn);
  return () => { quotaListeners.delete(fn); };
}

export async function testConnection() {
  if (connectionCheckInFlight) return;
  connectionCheckInFlight = true;
  try {
    await auth.authStateReady();
    // The signed-in user's own profile is readable under the existing rules.
    // A cached snapshot is not evidence of recovery, so use a server-only read.
    const uid = auth.currentUser?.uid;
    if (!uid) return;
    await getDocFromServer(doc(db, 'users', uid));
    setFirestoreQuotaExceeded(false);
  } catch (error) {
    if (isQuotaExceededError(error)) {
      setFirestoreQuotaExceeded(true);
      console.warn('Firebase connection: Firestore quota limit reached for free tier.');
    } else if (error instanceof Error && error.message.includes('the client is offline')) {
      console.warn('Firebase connection: client appears offline.');
    }
  } finally {
    connectionCheckInFlight = false;
    scheduleQuotaRecovery();
  }
}

testConnection();
