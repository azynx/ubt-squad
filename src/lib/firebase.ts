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
  [/popup-closed-by-user|cancelled-popup-request|user-cancelled/, 'Кіру терезесі жабылды. Қайта бас.', 'Окно входа закрыто. Нажми ещё раз.'],
  [/popup-blocked/, 'Браузер кіру терезесін бұғаттады. Қалқымалы терезелерге рұқсат бер.', 'Браузер заблокировал окно входа. Разреши всплывающие окна.'],
  [/unauthorized-domain/, 'Бұл мекенжайдан Google арқылы кіру әзірге қосылмаған. Пошта арқылы кір.', 'Вход через Google с этого адреса пока не включён. Войди по почте.'],
  [/operation-not-allowed/, 'Бұл кіру тәсілі әзірге қосылмаған.', 'Этот способ входа пока не включён.'],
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
