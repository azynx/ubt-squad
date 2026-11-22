// users/{uid} holds the e-mail, so only its owner and the founder may read it. Everyone else gets
// the allow-listed public profile from the server, and shared copies never carry private fields.
//
// Emulator part (the Firestore emulator needs Java 11+):
//   FIRESTORE_EMULATOR_HOST=127.0.0.1:8088 FIREBASE_PROJECT_ID=demo-ubt-privacy \
//   FIRESTORE_DATABASE_ID="(default)" npx tsx --test tests/user-privacy.test.ts
// FIRESTORE_RULES_FILE runs the same checks against another copy of the rules.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import type { Server } from 'node:http';
import express from 'express';
import { deleteApp, initializeApp, type FirebaseApp } from 'firebase/app';
import {
  collection, collectionGroup, connectFirestoreEmulator, doc, getDoc, getDocs, getFirestore,
  limit, orderBy, query, setDoc, terminate, updateDoc, where, type Firestore,
} from 'firebase/firestore';
import { deleteApp as deleteAdminApp, initializeApp as initializeAdminApp } from 'firebase-admin/app';
import { getFirestore as getAdminFirestore } from 'firebase-admin/firestore';

const PROJECT = 'demo-ubt-privacy';
const FOUNDER = 'dalelhanali517@gmail.com'; // the address hard-coded in firestore.rules
const mail = (who: string) => `${who}@example.com`;

test('client code never queries the users collection outside the founder tools', () => {
  const found: Record<string, number> = {};
  for (const path of readdirSync('src', { recursive: true, encoding: 'utf8' })) {
    if (!/\.tsx?$/.test(path)) continue;
    const count = readFileSync(`src/${path}`, 'utf8').match(/collection\(\s*db,\s*['"`]users['"`]\s*\)/g)?.length;
    if (count) found[path.replaceAll('\\', '/')] = count;
  }
  assert.deepEqual(found, {
    'components/aliCourse/AliAdminModal.tsx': 2, // grant and revoke by e-mail
    'components/alinurDjtCourse/AlinurDjtAdminModal.tsx': 1, // grant by e-mail
    'services/flowService.ts': 2, // verified list and verification search
  });
});

test('the code no longer derives a public name from an e-mail', () => {
  for (const file of ['src/context/AppContext.tsx', 'src/components/AuthModal.tsx']) {
    assert.doesNotMatch(readFileSync(file, 'utf8'), /split\(['"]@['"]\)/, file);
  }
});

test('user privacy on the Firestore emulator', { skip: !process.env.FIRESTORE_EMULATOR_HOST }, async (t) => {
  const host = process.env.FIRESTORE_EMULATOR_HOST!;
  assert.match(host, /^(127\.0\.0\.1|localhost):\d+$/);
  assert.equal(process.env.FIREBASE_PROJECT_ID, PROJECT);
  assert.equal(process.env.FIRESTORE_DATABASE_ID, '(default)');

  const emulator = `http://${host}/emulator/v1/projects/${PROJECT}`;
  const content = readFileSync(process.env.FIRESTORE_RULES_FILE || 'firestore.rules', 'utf8');
  const loaded = await fetch(`${emulator}:securityRules`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ rules: { files: [{ name: 'firestore.rules', content }] } }),
  });
  assert.equal(loaded.status, 200, await loaded.text());
  assert.equal((await fetch(`${emulator}/databases/(default)/documents`, { method: 'DELETE' })).status, 200);

  const adminApp = initializeAdminApp({ projectId: PROJECT }, 'privacy-seed');
  const admin = getAdminFirestore(adminApp);
  const clients: { app: FirebaseApp; db: Firestore }[] = [];
  const [hostname, port] = host.split(':');
  const client = (name: string, token?: Record<string, unknown>) => {
    const app = initializeApp({ projectId: PROJECT }, name);
    const db = getFirestore(app);
    connectFirestoreEmulator(db, hostname, Number(port), token ? { mockUserToken: token as any } : undefined);
    clients.push({ app, db });
    return db;
  };
  const alice = client('alice', { sub: 'alice', email: mail('alice'), email_verified: true });
  const bob = client('bob', { sub: 'bob', email: mail('bob'), email_verified: true });
  const founder = client('founder', { sub: 'founder', email: FOUNDER, email_verified: true });
  const impostor = client('impostor', { sub: 'impostor', email: FOUNDER, email_verified: false });
  const noEmail = client('no-email', { sub: 'no-email' });
  const newcomer = client('newcomer', { sub: 'newcomer', email: mail('newcomer') });
  const guest = client('guest');
  const deny = (action: Promise<unknown>) => assert.rejects(action, (error: any) => error.code === 'permission-denied');
  // safeMemberCreate compares the counters with the profile, so they must match the seeds below.
  const member = (uid: string, extra = {}) => ({
    id: uid, role: 'member', xp: 200, weeklyXp: uid === 'bob' ? 900 : 200, streak: 1, joinedAt: '2026-11-22', ...extra,
  });
  let http: Server | undefined;

  try {
    await Promise.all([
      admin.doc('users/alice').set({
        id: 'alice', email: mail('alice'), name: 'Alice', displayName: 'Alice', username: 'alice_one', avatar: 'A', bio: 'Bio',
        selectedSubjects: ['Math'], createdAt: '2026-01-02T00:00:00Z', xp: 200, weeklyXp: 200, streak: 1, bestCombo: 4,
        isVerified: true, verificationType: 'creator', verifiedBy: FOUNDER, isAdmin: false, currentGroupId: 'alpha',
        referralSource: 'friend', ali_access: true, telegram_id: '123456', clanRequests: ['clan-x'], lastSeen: '2026-11-22',
      }),
      admin.doc('users/bob').set({ id: 'bob', email: mail('bob'), name: 'Bob', username: 'bob_two', xp: 200, weeklyXp: 900, streak: 1 }),
      admin.doc('users/no-email').set({ id: 'no-email', name: 'No mail', xp: 200, weeklyXp: 1 }),
      admin.doc('usernames/alice_one').set({ username: 'alice_one', userId: 'alice' }),
      admin.doc('groups/alpha').set({ id: 'alpha', name: 'Alpha', ownerId: 'alice', inviteCode: 'ALPHA-1' }),
      admin.doc('groups/beta').set({ id: 'beta', name: 'Beta', ownerId: 'alice', inviteCode: 'BETA-1' }),
      admin.doc('groups/alpha/members/alice').set(member('alice', { role: 'owner', name: 'Alice' })),
    ]);

    await t.test('another student cannot get a profile', async () => {
      await deny(getDoc(doc(bob, 'users/alice')));
    });
    await t.test('a student cannot probe for a profile that does not exist', async () => {
      await deny(getDoc(doc(bob, 'users/missing')));
    });
    await t.test('a student cannot list profiles', async () => {
      await deny(getDocs(collection(bob, 'users')));
      await deny(getDocs(query(collection(bob, 'users'), limit(1))));
    });
    await t.test('public-looking queries cannot return whole documents', async () => {
      const users = collection(bob, 'users');
      await deny(getDocs(query(users, orderBy('weeklyXp', 'desc'), limit(10))));
      await deny(getDocs(query(users, where('username', '==', 'alice_one'), limit(1))));
      await deny(getDocs(query(users, where('isVerified', '==', true))));
    });
    await t.test('an e-mail address cannot be looked up', async () => {
      await deny(getDocs(query(collection(bob, 'users'), where('email', '==', mail('alice')))));
      await deny(getDocs(collectionGroup(bob, 'users')));
    });
    await t.test('guests, accounts without e-mail and unverified founder look-alikes read nothing', async () => {
      for (const db of [guest, noEmail, impostor]) {
        await deny(getDoc(doc(db, 'users/alice')));
        await deny(getDocs(collection(db, 'users')));
      }
    });
    await t.test('owners still read and edit their own profile', async () => {
      assert.equal((await getDoc(doc(alice, 'users/alice'))).data()?.email, mail('alice'));
      assert.equal((await getDoc(doc(noEmail, 'users/no-email'))).exists(), true);
      await updateDoc(doc(alice, 'users/alice'), { bio: 'New bio', currentGroupId: 'alpha', referralSource: 'friend' });
      await deny(updateDoc(doc(alice, 'users/alice'), { email: mail('someone-else') }));
      await deny(updateDoc(doc(bob, 'users/alice'), { bio: 'hijack' }));
    });
    await t.test('a new account can check and create its own profile', async () => {
      const ref = doc(newcomer, 'users/newcomer');
      assert.equal((await getDoc(ref)).exists(), false);
      await deny(setDoc(ref, { id: 'newcomer', email: mail('alice'), xp: 200, weeklyXp: 200 }));
      await setDoc(ref, { id: 'newcomer', email: mail('newcomer'), name: 'New', xp: 200, weeklyXp: 200, streak: 1, role: 'member' });
    });
    await t.test('the founder keeps every admin lookup', async () => {
      const users = collection(founder, 'users');
      assert.equal((await getDoc(doc(founder, 'users/alice'))).data()?.email, mail('alice'));
      assert.equal((await getDocs(users)).size, 4);
      assert.equal((await getDocs(query(users, where('email', '==', mail('bob'))))).docs[0].id, 'bob');
      assert.deepEqual((await getDocs(query(users, where('isVerified', '==', true)))).docs.map((d) => d.id), ['alice']);
      await updateDoc(doc(founder, 'users/bob'), { ali_access: true });
    });

    await t.test('a membership cannot be created with an e-mail', async () => {
      await deny(setDoc(doc(newcomer, 'groups/group-koktuma/members/newcomer'), member('newcomer', { email: mail('newcomer') })));
    });
    await t.test('a membership cannot be created with private profile fields', async () => {
      await deny(setDoc(doc(alice, 'groups/group-koktuma/members/alice'), member('alice', { referralSource: 'friend' })));
      await deny(setDoc(doc(alice, 'groups/beta/members/alice'), member('alice', { role: 'owner', currentGroupId: 'alpha' })));
    });
    await t.test('a membership cannot be updated with private profile fields', async () => {
      await deny(updateDoc(doc(alice, 'groups/alpha/members/alice'), { currentGroupId: 'alpha' }));
      await deny(updateDoc(doc(alice, 'groups/alpha/members/alice'), { referralSource: 'friend' }));
    });
    await t.test('joining, presence and squad lists still work', async () => {
      await setDoc(doc(bob, 'groups/group-koktuma/members/bob'), member('bob', { name: 'Bob', status: 'online' }));
      await setDoc(doc(bob, 'groups/alpha/members/bob'), member('bob', { inviteCode: 'ALPHA-1', name: 'Bob' }));
      await updateDoc(doc(bob, 'groups/alpha/members/bob'), { status: 'offline', lastSeen: '2026-11-22T10:00:00Z' });
      await setDoc(doc(bob, 'groups/alpha/members/bob'), { avatar: 'B', bio: 'Hi' }, { merge: true });
      assert.equal((await getDocs(collection(bob, 'groups/alpha/members'))).size, 2);
    });
    await t.test('rules that read the caller profile still work', async () => {
      await setDoc(doc(bob, 'groups/bob-squad'), { id: 'bob-squad', ownerId: 'bob', name: 'Bob squad', inviteCode: 'B-1', currentXp: 200 });
      await setDoc(doc(bob, 'groups/bob-squad/members/bob'), member('bob', { role: 'owner' }));
      await setDoc(doc(alice, 'flowPosts/post-1'), {
        authorId: 'alice', sourceType: 'user_post', visibility: 'public', status: 'published', authorIsVerified: true,
        authorVerificationType: 'creator', answerCount: 0, correctCount: 0, optionCounts: { A: 0, B: 0, C: 0, D: 0 },
        likeCount: 0, saveCount: 0, commentCount: 0,
      });
    });

    await t.test('the server gives out allow-listed profiles and leaderboards', async () => {
      const { registerPublicProfiles } = await import('../server/publicProfiles');
      const { registerTrustedMutations } = await import('../server/trustedMutations');
      const api = express();
      api.use(express.json());
      api.use((req: any, _res, next) => { req.firebaseUser = { uid: req.get('x-test-uid') || 'bob' }; next(); });
      registerPublicProfiles(api);
      registerTrustedMutations(api);
      http = await new Promise<Server>((resolve) => {
        const server = api.listen(0, '127.0.0.1', () => resolve(server));
      });
      const base = `http://127.0.0.1:${(http.address() as any).port}`;
      const get = async (path: string) => {
        const response = await fetch(base + path);
        assert.equal(response.status, 200, path);
        return response.json() as Promise<any>;
      };

      await admin.doc('users/mail-name').set({
        id: 'mail-name', email: mail('mail-name'), displayName: mail('mail-name').toUpperCase(), name: mail('mail-name'),
        bio: `write to ${mail('mail-name')}`, username: 'mail_name', weeklyXp: 5000,
      });
      await admin.doc('users/odd-types').set({ displayName: { nested: true }, bio: 42, selectedSubjects: 'x', weeklyXp: 3 });

      const { profile } = await get('/api/profiles/user?id=alice');
      assert.deepEqual(profile, {
        id: 'alice', displayName: 'Alice', name: 'Alice', username: 'alice_one', avatar: 'A', bio: 'New bio', statusText: '',
        selectedSubjects: ['Math'], createdAt: '2026-01-02T00:00:00Z', xp: 200, bestCombo: 4, isVerified: true, verificationType: 'creator',
      });
      assert.equal((await get('/api/profiles/username?name=alice_one')).profile.id, 'alice');
      for (const path of ['user?id=missing', 'user?id=a%2Fb', 'user?id=..', 'user?id=__reserved__', 'user', 'user?id=a&id=b', 'username?name=nobody']) {
        assert.equal((await get(`/api/profiles/${path}`)).profile, null, path);
      }

      const top = (await get('/api/profiles/leaderboard?limit=3')).users;
      assert.equal(top.length, 3);
      assert.deepEqual(top.slice(0, 2).map((row: any) => row.id), ['mail-name', 'bob']); // third place is a tie
      for (const row of top) assert.deepEqual(Object.keys(row).sort(), ['id', 'name', 'weeklyXp']);
      assert.ok((await get('/api/profiles/leaderboard?limit=500')).users.length <= 10);
      assert.equal((await get('/api/profiles/leaderboard?limit=-4')).users.length, 1);

      const masked = await get('/api/profiles/user?id=mail-name');
      assert.doesNotMatch(JSON.stringify([masked, top]), /@example\.com/i);
      assert.equal((await get('/api/profiles/user?id=odd-types')).profile.displayName, '');

      const joined = await fetch(`${base}/api/groups/join`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-test-uid': 'newcomer' },
        body: JSON.stringify({ inviteCode: 'ALPHA-1' }),
      });
      assert.equal(joined.status, 200);
      const copy = (await admin.doc('groups/alpha/members/newcomer').get()).data()!;
      assert.equal(copy.name, 'New');
      assert.equal('email' in copy, false);
    });

    await t.test('SAT shows no e-mail on writing or on reading older copies', async () => {
      const { registerSat } = await import('../server/sat');
      const { dailyKey } = await import('../src/features/sat/practice');
      const api = express();
      api.use((req: any, _res, next) => { req.firebaseUser = { uid: req.get('x-test-uid') || 'bob' }; next(); });
      registerSat(api);
      const server = await new Promise<Server>((resolve) => {
        const listening = api.listen(0, '127.0.0.1', () => resolve(listening));
      });
      try {
        const base = `http://127.0.0.1:${(server.address() as any).port}/api/sat`;
        const call = async (path: string, uid = 'bob', body?: unknown) => {
          const response = await fetch(base + path, {
            method: body ? 'POST' : 'GET',
            headers: { 'Content-Type': 'application/json', 'x-test-uid': uid },
            body: body && JSON.stringify(body),
          });
          assert.equal(response.status, 200, path);
          return response.json() as Promise<any>;
        };
        const day = dailyKey();
        const address = mail('verylongname2009');
        const cut = address.slice(0, 20); // what the old filter stored
        await admin.doc('users/satwriter').set({ email: address, name: address, displayName: address });
        const { post } = await call('/hall', 'satwriter', { kind: 'question', text: 'How do I solve linear equations faster?' });
        await call(`/hall/${post.id}/replies`, 'satwriter', { text: 'Use substitution first' });
        await call('/daily', 'satwriter', { day, answers: {} });
        for (const path of [`satPosts/${post.id}`, `satDaily/${day}/results/satwriter`]) {
          assert.equal((await admin.doc(path).get()).data()!.name, 'Student', path);
        }
        assert.equal((await admin.collection(`satPosts/${post.id}/replies`).get()).docs[0].data().name, 'Student');

        await Promise.all([
          admin.doc('satPosts/oldpost00001').set({ uid: 'satold', name: cut, text: 'An older post', kind: 'win', at: 1, hidden: false }),
          admin.doc('satPosts/oldpost00001/replies/oldreply0001').set({ uid: 'satold', name: cut, text: 'An older reply', at: 1 }),
          admin.doc(`satDaily/${day}/results/satold`).set({ name: cut, correct: 5, at: 1, rankKey: '0-1' }),
        ]);
        const seen = JSON.stringify([await call('/hall'), await call('/hall/oldpost00001/replies'), await call('/daily')]);
        assert.doesNotMatch(seen, /verylongname2009|@exa/i);
      } finally {
        await new Promise((resolve) => server.close(resolve));
      }
    });

    await t.test('the migration is a dry run by default, complete and idempotent', async () => {
      // A cut e-mail can lose the "@", so only the migration, which knows the address, can spot it.
      const longAddress = mail('averyveryverylongname');
      await Promise.all([
        admin.doc('users/satlong').set({ id: 'satlong', email: longAddress, name: 'Renamed' }),
        admin.doc('satPosts/longpost0001').set({ uid: 'satlong', name: longAddress.slice(0, 20), text: 'kept', at: 2 }),
        admin.doc('satPosts/longpost0001/replies/longreply001').set({ uid: 'satlong', name: longAddress.slice(0, 20), at: 2 }),
        admin.doc('satDaily/2026-11-22/results/satlong').set({ name: longAddress.slice(0, 20), correct: 4 }),
        admin.doc('satPosts/localpost001').set({ uid: 'legacy', name: 'legacy', at: 3 }),
        admin.doc('satPosts/goodpost0001').set({ uid: 'alice', name: 'Alice', at: 4 }),
        admin.doc('elsewhere/x/replies/r').set({ uid: 'satlong', name: longAddress.slice(0, 20) }),
        admin.doc('elsewhere/x/results/satlong').set({ name: longAddress.slice(0, 20) }),
        admin.doc('users/legacy').set({ id: 'legacy', email: mail('legacy'), name: 'legacy', displayName: 'legacy' }),
        // The parent group document does not exist, as is possible for the default squad.
        admin.doc('groups/orphan/members/legacy').set(member('legacy', {
          email: mail('legacy'), userEmail: mail('legacy'), 'contact.email': mail('legacy'), name: 'legacy',
          currentGroupId: 'alpha', referralSource: 'friend', isAdmin: false, oddField: 'kept',
        })),
        admin.doc('groups/alpha/members/mail-name').set(member('mail-name', { name: mail('mail-name') })),
        admin.doc('clans/clan-x/members/legacy').set({ uid: 'legacy', name: 'legacy', note: 'not a squad member' }),
        admin.doc('examVariants/old').set({ createdBy: mail('legacy'), title: 'Old' }),
        admin.doc('examVariants/official').set({ createdBy: FOUNDER, title: 'Official' }),
        admin.doc('questions/own').set({ createdBy: 'bob', text: 'Q' }),
      ]);
      const snapshot = async () => {
        const paths = ['users/legacy', 'users/mail-name', 'groups/orphan/members/legacy', 'groups/alpha/members/mail-name', 'examVariants/old'];
        return Promise.all(paths.map(async (path) => (await admin.doc(path).get()).data()));
      };
      const migrate = (...args: string[]) => {
        const run = spawnSync(process.execPath, ['scripts/migrate-user-privacy.mjs', `--project=${PROJECT}`, '--database=(default)', ...args], { encoding: 'utf8' });
        assert.equal(run.status, 0, run.stderr);
        assert.doesNotMatch(run.stdout + run.stderr, /@example\.com|@gmail\.com|legacy|mail-name|alice/i, 'output must not identify anyone');
        return JSON.parse(run.stdout);
      };

      const before = await snapshot();
      const plan = migrate();
      assert.equal(plan.mode, 'dry-run');
      assert.ok(plan.docsToChange >= 4);
      assert.equal(plan.docsChanged, 0);
      assert.equal(plan.namesFromEmailLocalPart, 3);
      assert.deepEqual(await snapshot(), before);

      assert.equal(migrate('--apply').docsChanged, plan.docsToChange);
      const [user, named, copy, namedCopy, variant] = await snapshot();
      assert.equal(user!.email, mail('legacy'), 'the private original stays');
      assert.equal(user!.name, 'legacy', 'renaming local-part names is opt-in');
      for (const key of ['email', 'userEmail', 'contact.email', 'currentGroupId', 'referralSource', 'isAdmin']) {
        assert.equal(key in copy!, false, key);
      }
      assert.equal(copy!.oddField, 'kept');
      assert.equal(copy!.xp, 200);
      for (const value of [named!.name, named!.displayName, namedCopy!.name]) assert.equal(value, 'Сквад мүшесі');
      assert.equal(variant!.createdBy, 'redacted');
      assert.equal((await admin.doc('examVariants/official').get()).data()!.createdBy, FOUNDER);
      assert.equal((await admin.doc('questions/own').get()).data()!.createdBy, 'bob');
      const satName = async (path: string) => (await admin.doc(path).get()).data()!.name;
      for (const path of ['satPosts/longpost0001', 'satPosts/longpost0001/replies/longreply001', 'satDaily/2026-11-22/results/satlong', 'satPosts/oldpost00001']) {
        assert.equal(await satName(path), 'Student', path);
      }
      assert.equal((await admin.doc('satPosts/longpost0001').get()).data()!.text, 'kept');
      assert.equal(await satName('satPosts/goodpost0001'), 'Alice');
      assert.equal(await satName('satPosts/localpost001'), 'legacy', 'local-part names stay opt-in');
      for (const path of ['elsewhere/x/replies/r', 'elsewhere/x/results/satlong']) {
        assert.equal(await satName(path), longAddress.slice(0, 20), 'only SAT collections are touched');
      }
      assert.equal(migrate('--apply').docsToChange, 0);

      assert.equal(migrate('--apply', '--mask-email-names').docsChanged, 3);
      assert.equal(await satName('satPosts/localpost001'), 'Student');
      const [renamed, , renamedCopy] = await snapshot();
      assert.equal(renamed!.name, 'Сквад мүшесі');
      assert.equal(renamedCopy!.name, 'Сквад мүшесі');
      assert.equal((await admin.doc('clans/clan-x/members/legacy').get()).data()!.note, 'not a squad member');
      assert.equal(migrate('--apply', '--mask-email-names').docsToChange, 0);
    });
  } finally {
    if (http) await new Promise((resolve) => http!.close(resolve));
    await Promise.all(clients.map(async ({ app, db }) => { await terminate(db); await deleteApp(app); }));
    await deleteAdminApp(adminApp);
    // server/firebaseServer keeps its own app; close it so the runner can exit.
    const { getApps } = await import('firebase-admin/app');
    await Promise.all(getApps().map((app) => deleteAdminApp(app)));
  }
});
