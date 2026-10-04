import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import express from 'express';
import { initializeApp, deleteApp } from 'firebase/app';
import { getFirestore, connectFirestoreEmulator, doc, setDoc, updateDoc, deleteDoc, getDoc, terminate } from 'firebase/firestore';
import { createRequireFirebaseAuth, requireFounder, requireTelegramWebhookSecret, createUserRateLimit } from '../server/apiAuth';
import { removeUndefined } from '../src/utils/firestorePayload';
import { serverDb } from '../server/firebaseServer';
import { registerTrustedMutations } from '../server/trustedMutations';
import { isPublicPublishedQuestion } from '../src/utils/questionPublication';
import { build } from 'esbuild';
import { createContext, runInContext } from 'node:vm';
import { ALL_COMBINED_STARTER_QUESTIONS } from '../src/data/questionBank';

test('questionBankService returns a real write error, preserves cache and sanitizes successful payloads', async () => {
  // Execute the actual service with an injected failing Firestore transport, without contacting Firebase.
  const compiled = await build({ entryPoints: ['src/services/questionBankService.ts'], bundle: true, write: false, format: 'cjs', platform: 'node', plugins: [{ name: 'test-firestore-transport', setup(builder) {
    builder.onResolve({ filter: /^firebase\/firestore$/ }, () => ({ path: 'sdk', namespace: 'test-sdk' }));
    builder.onResolve({ filter: /^\.\.\/lib\/firebase$/ }, () => ({ path: 'db', namespace: 'test-sdk' }));
    builder.onLoad({ filter: /.*/, namespace: 'test-sdk' }, args => ({ contents: args.path === 'db' ? 'export const db = {};' : `
      export const doc = (...path) => ({ path });
      export const collection = (...path) => ({ path });
      export const getDoc = async () => ({ exists: () => false });
      export const setDoc = async (_ref, data) => { if (globalThis.failWrite) throw new Error('permission-denied: injected'); globalThis.savedData = data; };
      export const updateDoc = setDoc, deleteDoc = setDoc;
      export const getDocs = async ref => { const records = ref.path?.[1] === 'questionBank' ? globalThis.canonicalRecords || [] : []; return { forEach(fn) { records.forEach(record => fn({ id: record.id, data: () => record })); }, empty: records.length === 0 }; };
      export const getDocsFromServer = async ref => { if (globalThis.failRead) throw new Error('offline: injected'); return getDocs(ref); };
      export const query = () => ({}), where = () => ({}), orderBy = () => ({}), limit = () => ({});
      export const writeBatch = () => ({ set() {}, commit: async () => {} });
      export const serverTimestamp = () => ({});
    ` }));
  } }] });
  const sandbox: any = createContext({ module: { exports: {} }, console, failWrite: true });
  runInContext(compiled.outputFiles[0].text, sandbox);
  const service = sandbox.module.exports;
  const item = runInContext(`({ id: 'p0-write-test', questionText: 'P0 persistence transport test unique', explanation: 'Explanation', subjectId: 'history', topicId: 'stone_age', options: ['A', 'B', 'C', 'D'].map(id => ({ id, text: id, nested: { missing: undefined, keep: 0 } })), correctAnswer: 'A' })`, sandbox);
  const failed = await service.saveQuestionToBank(item);
  assert.equal(failed.success, false);
  assert.match(failed.error, /permission-denied: injected/);
  assert.equal(service.checkForDuplicate(item.questionText), undefined);
  sandbox.failWrite = false;
  assert.equal((await service.saveQuestionToBank(item)).success, true);
  assert.equal('verifiedBy' in sandbox.savedData, false);
  assert.equal('missing' in sandbox.savedData.options[0].nested, false);
  assert.equal(sandbox.savedData.options[0].nested.keep, 0);
  assert.equal(service.checkForDuplicate(item.questionText)?.id, item.id);
  const starter = ALL_COMBINED_STARTER_QUESTIONS[0];
  sandbox.canonicalRecords = [{ ...starter, status: 'archived', visibility: 'public' }, { ...starter, id: 'private-test', questionText: 'Unique private test', status: 'published', visibility: 'private' }, { ...starter, id: 'missing-visibility-test', questionText: 'Unique missing visibility test', status: 'published', visibility: undefined }];
  const bank = await service.loadQuestionBank(true, true);
  assert.equal(bank.find((q: any) => q.id === starter.id)?.status, 'archived');
  assert.equal(bank.some((q: any) => ['private-test', 'missing-visibility-test', starter.id].includes(q.id) && isPublicPublishedQuestion(q)), false);
  sandbox.failRead = true;
  await assert.rejects(service.loadQuestionBank(true, true), /offline: injected/);
});

test('shared courseAccess ignores local grants, profile roles and Telegram IDs; honors trusted grants and revocation', async () => {
  const compiled = await build({ entryPoints: ['src/utils/courseAccess.ts'], bundle: true, write: false, format: 'cjs', platform: 'node', plugins: [{ name: 'test-entitlements', setup(builder) {
    builder.onResolve({ filter: /^firebase\/firestore$/ }, () => ({ path: 'sdk', namespace: 'test-access' }));
    builder.onResolve({ filter: /^\.\.\/lib\/firebase$/ }, () => ({ path: 'db', namespace: 'test-access' }));
    builder.onLoad({ filter: /.*/, namespace: 'test-access' }, args => ({ contents: args.path === 'db' ? `export const db = {}; export const auth = { authStateReady: async () => {}, currentUser: { uid: 'student', getIdTokenResult: async () => ({ claims: globalThis.claims }) } };` : `export const doc = (_db, collection, id) => collection + '/' + id; export const getDocFromServer = async key => { if(globalThis.offline) throw new Error('offline'); return { exists: () => !!globalThis.records[key], data: () => globalThis.records[key] }; };` }));
  } }] });
  const sandbox: any = createContext({ module: { exports: {} }, console, records: {}, claims: { email: 'student@example.com', email_verified: true }, localStorage: { getItem: () => 'granted' } });
  runInContext(compiled.outputFiles[0].text, sandbox);
  const { checkAliCourseAccess, checkDjtCourseAccess } = sandbox.module.exports;
  const user = { id: 'student', email: 'dalelhanali517@gmail.com', role: 'admin', ali_access: true, telegram_id: '12345' };
  assert.equal((await checkAliCourseAccess(user)).hasAccess, false);
  assert.equal((await checkAliCourseAccess({ ...user, id: 'victim' })).hasAccess, false);
  sandbox.records['ali_course_access/student_example_com'] = { email: 'student@example.com', active: true };
  assert.equal((await checkAliCourseAccess(user)).hasAccess, true);
  assert.equal((await checkDjtCourseAccess(user)).hasAccess, false);
  sandbox.records['ali_course_access/student'] = { email: 'student', active: false };
  assert.equal((await checkAliCourseAccess(user)).hasAccess, false);
  delete sandbox.records['ali_course_access/student'];
  sandbox.claims.email_verified = false;
  assert.equal((await checkAliCourseAccess(user)).hasAccess, false);
  sandbox.records['ali_course_access/tg_12345'] = { active: true };
  assert.equal((await checkAliCourseAccess(user)).hasAccess, false);
  sandbox.claims.telegram_id = '12345';
  assert.equal((await checkAliCourseAccess(user)).hasAccess, true);
  sandbox.offline = true;
  assert.equal((await checkAliCourseAccess(user)).hasAccess, false);
});

test('FLOW publication rejects every non-public or non-published state', () => {
  assert.equal(isPublicPublishedQuestion({ status: 'published', visibility: 'public' }), true);
  for (const status of ['draft', 'needs_review', 'archived', 'reviewed', undefined]) assert.equal(isPublicPublishedQuestion({ status, visibility: 'public' }), false);
  for (const visibility of ['private', 'group', 'squad', undefined]) assert.equal(isPublicPublishedQuestion({ status: 'published', visibility }), false);
});

test('undefined sanitation preserves nested values and SDK objects', () => {
  const date = new Date();
  assert.deepEqual(removeUndefined({ missing: undefined, nested: { missing: undefined, keep: false }, array: [undefined, 0, null], date }), { nested: { keep: false }, array: [0, null], date });
  assert.equal(removeUndefined({ date }).date, date);
});

test('ID token verification rejects missing/invalid tokens and admin requires verified founder', async () => {
  const app = express();
  app.get('/health', (_req, res) => res.json({ status: 'ok' }));
  const verify = createRequireFirebaseAuth(async token => {
    if (token === 'bad') throw new Error('Invalid signature');
    return { uid: 'student', email: 'dalelhanali517@gmail.com', email_verified: token === 'founder' } as any;
  });
  app.get('/sensitive', verify, (_req, res) => res.json({ ok: true }));
  app.get('/admin', verify, requireFounder, (_req, res) => res.json({ ok: true }));
  app.get('/limited', verify, createUserRateLimit(1), (_req, res) => res.json({ ok: true }));
  app.post('/webhook', requireTelegramWebhookSecret, (_req, res) => res.json({ ok: true }));
  const server = app.listen(0, '127.0.0.1');
  await new Promise<void>(resolve => server.once('listening', resolve));
  const url = `http://127.0.0.1:${(server.address() as any).port}`;
  try {
    assert.equal((await fetch(url + '/health')).status, 200);
    assert.equal((await fetch(url + '/sensitive')).status, 401);
    assert.equal((await fetch(url + '/sensitive', { headers: { Authorization: 'Bearer bad' } })).status, 401);
    assert.equal((await fetch(url + '/sensitive', { headers: { Authorization: 'Bearer student' } })).status, 200);
    assert.equal((await fetch(url + '/admin', { headers: { Authorization: 'Bearer student' } })).status, 403);
    assert.equal((await fetch(url + '/admin', { headers: { Authorization: 'Bearer founder' } })).status, 200);
    assert.equal((await fetch(url + '/limited', { headers: { Authorization: 'Bearer student' } })).status, 200);
    assert.equal((await fetch(url + '/limited', { headers: { Authorization: 'Bearer student' } })).status, 429);
    process.env.TELEGRAM_WEBHOOK_SECRET = 'test-only';
    assert.equal((await fetch(url + '/webhook', { method: 'POST' })).status, 403);
    assert.equal((await fetch(url + '/webhook', { method: 'POST', headers: { 'x-telegram-bot-api-secret-token': 'test-only' } })).status, 200);
  } finally { server.close(); delete process.env.TELEGRAM_WEBHOOK_SECRET; }
});

test('Firestore P0 rules and backend transactions', { skip: !process.env.FIRESTORE_EMULATOR_HOST }, async () => {
  // Never run these seed/mutation tests against production Firebase.
  assert.equal(process.env.FIREBASE_PROJECT_ID, 'demo-ubt-p0');
  assert.equal(process.env.FIRESTORE_DATABASE_ID, '(default)');
  const project = 'demo-ubt-p0';
  const [host, port] = process.env.FIRESTORE_EMULATOR_HOST!.split(':');
  const rulesResponse = await fetch(`http://${host}:${port}/emulator/v1/projects/${project}:securityRules`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ rules: { files: [{ name: 'firestore.rules', content: readFileSync('firestore.rules', 'utf8') }] } }) });
  assert.equal(rulesResponse.status, 200, await rulesResponse.text());
  const cleared = await fetch(`http://${host}:${port}/emulator/v1/projects/${project}/databases/(default)/documents`, { method: 'DELETE' });
  assert.equal(cleared.status, 200);
  const app = initializeApp({ projectId: project }, 'p0-student');
  const db = getFirestore(app);
  connectFirestoreEmulator(db, host, Number(port), { mockUserToken: { sub: 'student', email: 'student@example.com', email_verified: true } });
  const profile = { id: 'student', email: 'student@example.com', name: 'Student', role: 'member', xp: 150, weeklyXp: 150, streak: 1, questionsToday: 0, totalQuestions: 0, correctQuestions: 0, accuracy: 0, studyMinutes: 0 };
  const deny = async (promise: Promise<unknown>) => assert.rejects(promise, (error: any) => error.code === 'permission-denied');
  const user = doc(db, 'users/student');
  const story = { userId: 'student', courseId: 'physics_project_zero', currentChapterId: 'ch_00_prologue', completedChapterIds: [], chapterStates: { ch_00_prologue: { status: 'available' }, ch_01_motion: { status: 'locked' } }, totalXpEarned: 0 };
  const post = { authorId: 'student', sourceType: 'user_post', visibility: 'public', status: 'published', questionText: 'test', options: [{ id: 'A', text: 'a' }, { id: 'B', text: 'b' }], correctAnswer: 'A', answerCount: 0, correctCount: 0, optionCounts: { A: 0, B: 0, C: 0, D: 0 }, likeCount: 0, saveCount: 0, commentCount: 0 };
  try {
    await serverDb.recursiveDelete(serverDb.collection('users'));
    await serverDb.recursiveDelete(serverDb.collection('learningRewards'));
    await serverDb.recursiveDelete(serverDb.collection('flowEngagements'));
    await serverDb.recursiveDelete(serverDb.collection('flowResponses'));
    await serverDb.recursiveDelete(serverDb.collection('flowQuestionStats'));
    await serverDb.doc('flowSaved/save_test_student').delete();
    await serverDb.doc('groups/test').delete();
    await serverDb.doc('groups/test/members/student').delete();
    await serverDb.doc('storyProgress/student_physics_project_zero').delete();
    await deny(setDoc(user, { ...profile, ali_access: true }));
    await deny(setDoc(user, { ...profile, role: 'admin' }));
    await setDoc(user, profile);
    for (const key of ['ali_access', 'hasAliCourse', 'alinur_djt_access', 'entitlement', 'role', 'isAdmin', 'isVerified', 'verificationType', 'telegram_id', 'xp', 'weeklyXp', 'totalQuestions', 'totalFlowAnswers']) await deny(updateDoc(user, { [key]: key === 'role' ? 'admin' : 999 }));
    await updateDoc(user, { displayName: 'Normal edit', updatedAt: 'now' });
    await serverDb.doc('videoLessons/paid-test').set({ courseId: 'ali_course', title: 'Paid video' });
    await serverDb.doc('ali_course_access/other_example_com').set({ email: 'other@example.com', active: true });
    await assert.rejects(getDoc(doc(db, 'ali_course_access/other_example_com')), (error: any) => error.code === 'permission-denied');
    assert.equal((await getDoc(doc(db, 'ali_course_access/student'))).exists(), false);
    await assert.rejects(getDoc(doc(db, 'videoLessons/paid-test')), (error: any) => error.code === 'permission-denied');
    await serverDb.doc('ali_course_access/student_example_com').set({ email: 'student@example.com', active: true });
    assert.equal((await getDoc(doc(db, 'videoLessons/paid-test'))).exists(), true);
    await serverDb.doc('users/student').update({ ali_access: true });
    await serverDb.doc('ali_course_access/student_example_com').update({ active: false });
    await assert.rejects(getDoc(doc(db, 'videoLessons/paid-test')), (error: any) => error.code === 'permission-denied');
    await serverDb.doc('users/student').update({ ali_access: false });
    await serverDb.doc('ali_course_access/student_example_com').delete();
    await serverDb.doc('users/student').update({ ali_access: true });
    await assert.rejects(getDoc(doc(db, 'videoLessons/paid-test')), (error: any) => error.code === 'permission-denied');
    await serverDb.doc('users/student').update({ ali_access: false });
    await deny(deleteDoc(user));
    for (const collection of ['ali_course_access', 'alinur_djt_access', 'telegramUsers', 'telegramQuizState', 'telegramGroupScores', 'dailyMissions']) await deny(setDoc(doc(db, collection, 'test'), { active: true, userId: 'student' }));
    await serverDb.doc('groups/test').set({ id: 'test', ownerId: 'owner', inviteCode: 'INVITE', currentXp: 0 });
    await assert.rejects(getDoc(doc(db, 'groups/test')), (error: any) => error.code === 'permission-denied');
    await deny(setDoc(doc(db, 'groups/test/members/student'), { ...profile, inviteCode: 'WRONG' }));
    await setDoc(doc(db, 'groups/test/members/student'), { ...profile, inviteCode: 'INVITE' });
    await deny(updateDoc(doc(db, 'groups/test/members/student'), { role: 'owner' }));
    await deny(updateDoc(doc(db, 'groups/test'), { ownerId: 'student' }));
    await deny(updateDoc(doc(db, 'groups/test'), { currentXp: 999 }));
    await updateDoc(user, { currentGroupId: 'test' });
    await setDoc(doc(db, 'flowPosts/test'), post);
    await updateDoc(doc(db, 'flowPosts/test'), { questionText: 'Normal post edit' });
    await deny(updateDoc(doc(db, 'flowPosts/test'), { authorId: 'other' }));
    await deny(updateDoc(doc(db, 'flowPosts/test'), { likeCount: 100 }));
    await deny(setDoc(doc(db, 'flowResponses/forged'), { userId: 'student', isCorrect: true }));
    await deny(setDoc(doc(db, 'flowQuestionStats/test'), { answerCount: 999 }));
    await setDoc(doc(db, 'storyProgress/student_physics_project_zero'), story);
    await deny(updateDoc(doc(db, 'storyProgress/student_physics_project_zero'), { completedChapterIds: ['ch_00_prologue'], totalXpEarned: 999 }));
    await updateDoc(doc(db, 'storyProgress/student_physics_project_zero'), { currentChapterId: 'ch_00_prologue' });

    const api = express();
    api.use((req: any, _res, next) => { req.firebaseUser = { uid: 'student' }; next(); });
    api.use(express.json()); registerTrustedMutations(api);
    const server = api.listen(0, '127.0.0.1');
    await new Promise<void>(resolve => server.once('listening', resolve));
    const url = `http://127.0.0.1:${(server.address() as any).port}`;
    const call = async (endpoint: string, body: any) => { const response = await fetch(url + endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }); return { status: response.status, body: await response.json() }; };
    try {
      const storyResults = await Promise.all(Array.from({ length: 5 }, () => call('/api/story/complete-chapter', { courseId: 'physics_project_zero', chapterId: 'ch_00_prologue', xpEarned: 999999 })));
      assert.equal(storyResults.every(r => r.status === 200), true);
      assert.equal(storyResults.reduce((sum, r) => sum + r.body.xpAwarded, 0), 30);
      assert.equal((await serverDb.doc('storyProgress/student_physics_project_zero').get()).data()?.totalXpEarned, 30);
      const answers = await Promise.all(Array.from({ length: 4 }, () => call('/api/flow/answer', { postId: 'test', selectedAnswer: 'B', isCorrect: true, userId: 'victim' })));
      assert.equal(answers.filter(r => r.body.isFirstAnswer).length, 1);
      assert.equal(answers.every(r => r.body.response?.isCorrect === false && r.body.response?.userId === 'student'), true);
      assert.equal((await serverDb.doc('flowQuestionStats/test').get()).data()?.answerCount, 1);
      await Promise.all(Array.from({ length: 4 }, () => call('/api/flow/engagement', { postId: 'test', action: 'like', active: true })));
      assert.equal((await serverDb.doc('flowPosts/test').get()).data()?.likeCount, 1);
      await call('/api/flow/engagement', { postId: 'test', action: 'like', active: false });
      assert.equal((await serverDb.doc('flowPosts/test').get()).data()?.likeCount, 0);
      await serverDb.doc('questionBank/hidden').set({ status: 'draft', visibility: 'public', correctAnswer: 'A', options: [{ id: 'A', text: 'a' }] });
      assert.equal((await call('/api/flow/answer', { postId: 'qb_flow_hidden', selectedAnswer: 'A' })).status, 400);
      await serverDb.doc('questionBank/hidden').update({ status: 'published', visibility: 'private' });
      assert.equal((await call('/api/flow/answer', { postId: 'qb_flow_hidden', selectedAnswer: 'A' })).status, 400);
      await serverDb.doc('questionBank/reward-test').set({ status: 'published', visibility: 'public', subjectId: 'history', correctAnswer: 'A', options: [{ id: 'A', text: 'a' }], xpReward: 20 });
      const rewards = await Promise.all(Array.from({ length: 4 }, () => call('/api/learning/reward', { kind: 'question', questionId: 'reward-test', optionId: 'A', xp: 9999, userId: 'victim' })));
      assert.equal(rewards.reduce((sum, r) => sum + r.body.xpAwarded, 0), 20);
      assert.equal((await serverDb.doc('users/student').get()).data()?.xp, 170);
      assert.equal((await serverDb.doc('groups/test/members/student').get()).data()?.xp, 170);
      assert.equal((await call('/api/learning/reward', { kind: 'daily' })).status, 400);
      await serverDb.doc('groups/private').set({ id: 'private', ownerId: 'owner', inviteCode: 'PRIVATE', currentXp: 0 });
      assert.equal((await call('/api/groups/join', { inviteCode: 'WRONG', userId: 'victim' })).body.group, null);
      const joined = await call('/api/groups/join', { inviteCode: 'PRIVATE', userId: 'victim', role: 'owner', xp: 9999 });
      assert.equal(joined.status, 200);
      const membership = (await serverDb.doc('groups/private/members/student').get()).data();
      assert.equal(membership?.role, 'member');
      assert.equal(membership?.xp, 170);
      assert.equal((await getDoc(doc(db, 'groups/private'))).exists(), true);
      assert.equal((await serverDb.doc('groups/private/members/victim').get()).exists, false);
    } finally { server.close(); }
  } finally { await terminate(db); await deleteApp(app); await serverDb.terminate(); }
});
