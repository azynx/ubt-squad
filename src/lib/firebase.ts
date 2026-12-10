import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  initializeAuth,
  indexedDBLocalPersistence,
  browserLocalPersistence,
  inMemoryPersistence,
  browserPopupRedirectResolver,
  GoogleAuthProvider,
  FacebookAuthProvider
} from 'firebase/auth';
import {
  getFirestore,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  doc,
  getDocFromServer,
  type Firestore
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

// Initialize Firebase App singleton
const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

// CRITICAL: Connect to specific firestoreDatabaseId with IndexedDB persistent multi-tab cache
// so page reloads & extra tabs reuse locally cached documents instead of burning Firestore quota!
const targetDatabaseId = firebaseConfig.firestoreDatabaseId || '(default)';
function createFirestoreInstance(): Firestore {
  if (typeof window !== 'undefined' && typeof indexedDB !== 'undefined') {
    try {
      return initializeFirestore(
        app,
        {
          localCache: persistentLocalCache({
            tabManager: persistentMultipleTabManager()
          })
        },
        targetDatabaseId
      );
    } catch {
      // Already initialized (HMR) or restricted private mode -> fall back cleanly
    }
  }
  return getFirestore(app, targetDatabaseId);
}
export const db = createFirestoreInstance();

export type AuthStage = 'firebase' | 'persistence' | 'profile' | 'group';

/** A sign-in failure with the step it happened at and the Firebase code, so the screen can say what went wrong. */
export class AuthStageError extends Error {
  stage: AuthStage;
  code?: string;
  originalError: unknown;
  isAuthAccountCreated: boolean;

  constructor(
    stage: AuthStage,
    message: string,
    options?: { code?: string; originalError?: unknown; isAuthAccountCreated?: boolean }
  ) {
    super(message);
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

/** Sign-in screens run before the account exists, so they read the interface language straight from storage. */
const interfaceIsRussian = () => {
  try { return localStorage.getItem('ubt_landing_language') === 'ru'; } catch { return false; }
};

/** Firebase code → [Kazakh, Russian] text a student understands. */
const MESSAGES: [RegExp, string, string][] = [
  [/invalid-credential|wrong-password|user-not-found|invalid-login/, 'Email немесе құпиясөз қате. Қайта тексеріп көр.', 'Неверный email или пароль. Проверь и попробуй ещё раз.'],
  [/email-already-in-use/, 'Бұл email бұрыннан тіркелген. «Кіру» бөлімін пайдалан.', 'Этот email уже зарегистрирован. Используй вкладку «Вход».'],
  [/weak-password/, 'Құпиясөз тым қарапайым: кемінде 6 таңба керек.', 'Пароль слишком простой: нужно минимум 6 символов.'],
  [/invalid-email|missing-email/, 'Email форматы қате. Мысалы: student@gmail.com', 'Неверный формат email. Например: student@gmail.com'],
  [/missing-password/, 'Құпиясөзді жаз.', 'Введи пароль.'],
  [/network-request-failed/, 'Интернет байланысы жоқ. Желіні тексеріп, қайталап көр.', 'Нет соединения с интернетом. Проверь сеть и попробуй снова.'],
  [/too-many-requests/, 'Тым көп әрекет жасалды. Біраздан соң қайталап көр немесе құпиясөзді қалпына келтір.', 'Слишком много попыток. Попробуй позже или восстанови пароль.'],
  [/popup-closed-by-user|cancelled-popup-request|user-cancelled/, 'Кіру терезесі жабылды. Қайта бас немесе төменде Email (Gmail / iCloud) арқылы 10 секундта кір.', 'Окно входа закрыто. Нажми ещё раз или войди через Email (Gmail / iCloud) ниже за 10 секунд.'],
  [/popup-blocked/, 'Браузер кіру терезесін бұғаттады. Safari/Chrome-да аш немесе поштамен кір.', 'Браузер заблокировал окно входа. Открой в Safari/Chrome или войди по почте.'],
  [/disallowed_useragent/, 'Қолданба ішіндегі браузерде Google кіруге тыйым салады. Safari-де аш немесе поштамен кір.', 'Встроенный браузер блокирует Google-вход. Открой в Safari или войди по почте.'],
  [/account-exists-with-different-credential/, 'Бұл email басқа әдіспен тіркелген (мыс. Google не Пошта). Сол арқылы кір.', 'Этот email уже привязан к другому способу входа (Google или Почта). Войди через него.'],
  [/unauthorized-domain/, 'Бұл мекенжайдан Google/Facebook кіруі әзірге қосылмаған. Пошта арқылы кір.', 'Вход через Google/Facebook с этого адреса пока не включён. Войди по почте.'],
  [/operation-not-allowed/, 'Бұл кіру тәсілі Firebase-те әлі қосылмаған. Google немесе пошта арқылы кір.', 'Этот способ входа ещё не включён в Firebase. Войди через Google или почту.'],
  [/web-storage-unsupported|storage-unsupported/, 'Браузер деректерді сақтауға рұқсат бермейді. Жеке режимді өшіріп, cookie-ге рұқсат бер.', 'Браузер не разрешает сохранять данные. Выключи приватный режим и разреши cookie.'],
  [/user-disabled/, 'Бұл аккаунт бұғатталған. Әкімшіге жаз: squadubt@gmail.com', 'Этот аккаунт заблокирован. Напиши администратору: squadubt@gmail.com'],
];

export function getFriendlyAuthErrorMessage(err: unknown): FriendlyAuthResult {
  const ru = interfaceIsRussian();
  let stage: AuthStage = 'firebase';
  let isAuthAccountCreated = false;
  let code = '';
  let raw = '';
  if (err instanceof AuthStageError) {
    stage = err.stage;
    isAuthAccountCreated = err.isAuthAccountCreated;
    code = err.code || '';
    raw = err.message;
  } else if (err && typeof err === 'object') {
    code = (err as any).code || '';
    raw = (err as any).message || '';
  } else {
    raw = String(err ?? '');
  }

  const haystack = `${code} ${raw}`.toLowerCase();
  for (const [pattern, kk, ruText] of MESSAGES) {
    if (pattern.test(haystack)) return { stage: 'firebase', code: code || pattern.source.split('|')[0], isAuthAccountCreated: false, message: ru ? ruText : kk };
  }
  if (stage === 'profile') {
    return {
      stage, code: code || 'profile/setup-failed', isAuthAccountCreated: true,
      message: ru
        ? 'Аккаунт создан, но профиль не сохранился. Нажми «Настроить профиль заново».'
        : 'Аккаунт ашылды, бірақ профиль сақталмады. «Профильді қайта баптау» түймесін бас.',
    };
  }
  if (stage === 'group') {
    return {
      stage, code: code || 'group/join-failed', isAuthAccountCreated: true,
      message: ru ? 'Вход выполнен, но присоединиться к скваду не удалось. Попробуй позже.' : 'Кірдің, бірақ сквадқа қосылу мүмкін болмады. Кейін қайталап көр.',
    };
  }
  return {
    stage, code: code || 'auth/unknown', isAuthAccountCreated,
    message: ru ? 'Не получилось войти. Попробуй ещё раз.' : 'Кіру мүмкін болмады. Қайталап көр.',
  };
}

/**
 * Configure resilient persistence for iPhone Safari / WebKit.
 * Falls back gracefully: IndexedDB -> localStorage -> inMemory.
 * initializeAuth (unlike getAuth) has no popup/redirect resolver by default,
 * so it is passed here for signInWithPopup / signInWithRedirect.
 */
function initResilientAuth() {
  try {
    return initializeAuth(app, {
      persistence: [indexedDBLocalPersistence, browserLocalPersistence, inMemoryPersistence],
      popupRedirectResolver: browserPopupRedirectResolver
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

// Created after AuthStageError so the persistence fallback can throw it during module init.
export const auth = initResilientAuth();
export const googleProvider = new GoogleAuthProvider();
// Always show the account list, so a student on a shared phone picks their own Google account.
googleProvider.setCustomParameters({ prompt: 'select_account' });

export const facebookProvider = new FacebookAuthProvider();
facebookProvider.addScope('email');
facebookProvider.setCustomParameters({ display: 'popup' });

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  READ = 'read',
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

// Only probe the server on startup if we are recovering from a prior quota-exceeded flag;
// normal sign-in already syncs `users/{uid}` in AppContext without forcing an extra uncached read.
if (quotaExceededState) {
  void testConnection();
}
