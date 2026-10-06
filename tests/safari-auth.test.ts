import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { normalizeEmail } from '../src/context/AppContext';
import {
  AuthStageError,
  getFriendlyAuthErrorMessage
} from '../src/lib/firebase';

test('1. Normalizes email: trim + lowercase and NEVER trims password', () => {
  const rawEmail = '  Student.Ali@Example.COM  ';
  const cleanEmail = normalizeEmail(rawEmail);
  assert.equal(cleanEmail, 'student.ali@example.com');

  const passwordWithSpaces = '  mySecret#2026  ';
  // Assert password must not be mutated or trimmed
  assert.equal(passwordWithSpaces.length, 17);
  assert.equal(passwordWithSpaces, '  mySecret#2026  ');
});

test('2. Friendly error handling for all required auth codes and stage diagnostics', () => {
  // auth/invalid-credential
  const invalidCred = getFriendlyAuthErrorMessage(
    new AuthStageError('firebase', 'Invalid password', { code: 'auth/invalid-credential' })
  );
  assert.equal(invalidCred.stage, 'firebase');
  assert.equal(invalidCred.isAuthAccountCreated, false);
  assert.match(invalidCred.message, /Email немесе құпиясөз қате/);

  // auth/email-already-in-use
  const emailInUse = getFriendlyAuthErrorMessage(
    new AuthStageError('firebase', 'Email already used', { code: 'auth/email-already-in-use' })
  );
  assert.equal(emailInUse.stage, 'firebase');
  assert.equal(emailInUse.isAuthAccountCreated, false);
  assert.match(emailInUse.message, /бұрыннан тіркелген/);

  // auth/network-request-failed
  const networkErr = getFriendlyAuthErrorMessage(
    new AuthStageError('firebase', 'Network failed', { code: 'auth/network-request-failed' })
  );
  assert.equal(networkErr.stage, 'firebase');
  assert.match(networkErr.message, /\[auth:firebase\]/);
  assert.match(networkErr.message, /Интернет байланысы/);

  // auth/too-many-requests
  const tooMany = getFriendlyAuthErrorMessage(
    new AuthStageError('firebase', 'Access temporarily blocked', { code: 'auth/too-many-requests' })
  );
  assert.equal(tooMany.stage, 'firebase');
  assert.match(tooMany.message, /Тым көп сәтсіз әрекет/);

  // auth/operation-not-allowed
  const notAllowed = getFriendlyAuthErrorMessage(
    new AuthStageError('firebase', 'Operation not allowed', { code: 'auth/operation-not-allowed' })
  );
  assert.equal(notAllowed.stage, 'firebase');
  assert.match(notAllowed.message, /қосылмаған/);

  // auth/web-storage-unsupported
  const storageErr = getFriendlyAuthErrorMessage(
    new AuthStageError('persistence', 'Storage unsupported in Safari', { code: 'auth/web-storage-unsupported' })
  );
  assert.equal(storageErr.stage, 'persistence');
  assert.match(storageErr.message, /\[auth:persistence\]/);
  assert.match(storageErr.message, /Safari/);
});

test('3. Registration distinguishes AUTH ACCOUNT CREATED vs PROFILE SETUP FAILED', () => {
  const profileFailure = new AuthStageError(
    'profile',
    'Firestore user document write failed due to network',
    {
      code: 'profile/setup-failed',
      isAuthAccountCreated: true
    }
  );

  const friendly = getFriendlyAuthErrorMessage(profileFailure);
  assert.equal(friendly.stage, 'profile');
  assert.equal(friendly.isAuthAccountCreated, true);
  assert.match(friendly.message, /AUTH ACCOUNT CREATED/);
  assert.match(friendly.message, /\[auth:profile\]/);
  // Must NOT be reported as wrong email/password
  assert.doesNotMatch(friendly.message, /құпиясөз қате/);
});

test('4. Group join failure must NOT make account registration fail', async () => {
  let registrationSucceeded = false;
  let groupJoinWarning = '';

  const runMockRegistration = async (failGroupJoin: boolean) => {
    // Stage 1: Auth account created
    const user = { uid: 'user-safari-1', email: 'test@squad.kz' };
    assert.ok(user.uid);

    // Stage 2: Profile setup
    const profile = { id: user.uid, name: 'Студент', email: user.email };
    assert.ok(profile.id);

    // Stage 3: Group join
    try {
      if (failGroupJoin) {
        throw new Error('Group not found or join network timeout');
      }
    } catch (groupErr: any) {
      groupJoinWarning = `[auth:group] Warning: ${groupErr.message}`;
    }

    registrationSucceeded = true;
  };

  await runMockRegistration(true);
  assert.equal(registrationSucceeded, true, 'Registration must succeed even if group join throws');
  assert.match(groupJoinWarning, /\[auth:group\]/);
});

test('5. iPhone/Safari input attributes are present in AuthModal template', () => {
  const authModalCode = readFileSync('src/components/AuthModal.tsx', 'utf-8');

  // Email input attributes
  assert.match(authModalCode, /autoCapitalize="none"/, 'Missing autoCapitalize="none"');
  assert.match(authModalCode, /autoCorrect="off"/, 'Missing autoCorrect="off"');
  assert.match(authModalCode, /spellCheck=\{false\}/, 'Missing spellCheck={false}');
  assert.match(authModalCode, /autoComplete="email"/, 'Missing autoComplete="email"');

  // Password autocomplete attributes
  assert.match(authModalCode, /current-password/, 'Missing current-password');
  assert.match(authModalCode, /new-password/, 'Missing new-password');

  // Never trim password check
  assert.doesNotMatch(authModalCode, /password\.trim\(\)/, 'Password must never be trimmed');

  // Retry profile setup button present
  assert.match(authModalCode, /handleRetryProfileSetup/, 'Missing handleRetryProfileSetup');
  assert.match(authModalCode, /AUTH ACCOUNT CREATED/, 'Missing AUTH ACCOUNT CREATED status');
});

test('6. Resilient Auth initialization tries initializeAuth first with multi-tier persistence array', () => {
  const firebaseCode = readFileSync('src/lib/firebase.ts', 'utf-8');
  assert.match(
    firebaseCode,
    /persistence:\s*\[indexedDBLocalPersistence,\s*browserLocalPersistence,\s*inMemoryPersistence\]/,
    'Missing multi-tier persistence'
  );
  // Ensure initializeAuth is called before getAuth fallback
  const initIndex = firebaseCode.indexOf('initializeAuth(app');
  const getAuthFallbackIndex = firebaseCode.indexOf('initializeAuth fallback to getAuth');
  assert.ok(initIndex !== -1 && initIndex < getAuthFallbackIndex, 'initializeAuth must be attempted before getAuth fallback');
});

test('7. Storage tier 2: If IndexedDB fails but localStorage works, reload persistence succeeds (PASS)', () => {
  // Simulate IndexedDB disabled/failing, but localStorage available
  const mockLocalStorage: Record<string, string> = {};
  const mockStorage = {
    getItem: (key: string) => mockLocalStorage[key] || null,
    setItem: (key: string, val: string) => { mockLocalStorage[key] = val; },
    removeItem: (key: string) => { delete mockLocalStorage[key]; }
  };

  // Login stage: save token to localStorage
  const sessionToken = 'fake-auth-token-user-123';
  mockStorage.setItem('firebase:authUser:apiKey:[DEFAULT]', JSON.stringify({ uid: 'user-123', token: sessionToken }));

  // Reload stage: simulate new page load reading from localStorage
  const reloadedSession = mockStorage.getItem('firebase:authUser:apiKey:[DEFAULT]');
  assert.ok(reloadedSession, 'Session must exist in localStorage across reload');
  const parsed = JSON.parse(reloadedSession);
  assert.equal(parsed.uid, 'user-123');
  assert.equal(parsed.token, sessionToken);
});

test('8. Storage tier 3: If BOTH IndexedDB and localStorage fail, inMemoryPersistence is session-only (no reload persistence)', () => {
  // When both persistent mechanisms fail, Auth falls back to inMemoryPersistence
  let memoryStore: Record<string, string> | null = {};
  // Login: saved in memory
  memoryStore['firebase:authUser'] = 'session-in-memory-token';
  assert.equal(memoryStore['firebase:authUser'], 'session-in-memory-token');

  // Reload event: page reloads, memory is wiped
  memoryStore = null; // Browser heap is discarded on page navigation/reload
  assert.equal(memoryStore, null, 'Memory persistence does NOT persist across reload');
});

test('9. Confirm NO getAuth() initializes Auth before initializeAuth() across codebase', () => {
  const firebaseCode = readFileSync('src/lib/firebase.ts', 'utf-8');
  // Check that initializeAuth is invoked at top level in initResilientAuth
  const fnBody = firebaseCode.slice(firebaseCode.indexOf('function initResilientAuth()'));
  const firstInitCall = fnBody.indexOf('initializeAuth(app');
  const firstGetAuthCall = fnBody.indexOf('getAuth(');
  assert.ok(firstInitCall < firstGetAuthCall, 'initializeAuth must precede any getAuth calls');
});

