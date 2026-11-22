#!/usr/bin/env node
// Removes private profile data from the copies other students can read. The users/{uid} document
// keeps its e-mail: the rules show it to the owner and the founder only.
//
//   node migrate-user-privacy.mjs --project=<id> --database=<id>                     dry run, writes nothing
//   node migrate-user-privacy.mjs --project=<id> --database=<id> --apply             writes
//   ... --mask-email-names   also replaces names that equal the part of the e-mail before "@"
//
// Needs only firebase-admin and Google default credentials, so it can run alone in Cloud Shell.
// Safe to repeat. Prints counts and field names only: no e-mails, names, values or document ids.
// Run it after the new code and rules are live, otherwise old code writes the copies again.
import { parseArgs } from 'node:util';
import { initializeApp } from 'firebase-admin/app';
import { FieldPath, FieldValue, getFirestore } from 'firebase-admin/firestore';

const DEFAULT_NAME = 'Сквад мүшесі';
const SAT_DEFAULT_NAME = 'Student';
const SAT_NAME_LENGTH = 20; // publicName in src/features/sat/community.ts cuts here
const FOUNDER_EMAIL = 'dalelhanali517@gmail.com'; // public already: it is in the rules and the client
const PAGE = 300;

// groups/{id}/members/{uid}: copies of users/{uid}, older code copied the whole profile.
const PRIVATE_IN_MEMBER = new Set([
  'email', 'userEmail', 'currentGroupId', 'referralSource', 'isAdmin', 'verifiedBy', 'ali_access', 'alinur_djt_access',
  'telegram_id', 'telegramId', 'altynSpent', 'clanRequests',
]);
const EXPECTED_IN_MEMBER = new Set([
  'id', 'uid', 'userId', 'groupId', 'name', 'displayName', 'avatar', 'username', 'bio', 'selectedSubjects', 'status', 'statusText',
  'lastSeen', 'targetToday', 'strongestSubject', 'weakestSubject', 'isCurrentUser', 'xp', 'weeklyXp', 'streak', 'longestStreak',
  'lastStudyDate', 'questionsToday', 'questionsDate', 'totalQuestions', 'correctQuestions', 'accuracy', 'studyMinutes', 'role',
  'joinedAt', 'inviteCode', 'createdAt', 'updatedAt', 'isVerified', 'verificationType', 'verifiedAt', 'creatorReputation',
]);
// Every signed-in student can read these collections, and older code put e-mails into these fields.
const SHARED = ['examVariants', 'questionBank', 'questions', 'sourceMaterials', 'examBlueprints', 'videoLessons', 'flowMusicTracks'];
const AUTHOR_FIELDS = ['createdBy', 'verifiedBy', 'authorId'];

let options;
try {
  options = parseArgs({
    options: {
      project: { type: 'string' },
      database: { type: 'string' },
      apply: { type: 'boolean', default: false },
      'mask-email-names': { type: 'boolean', default: false },
    },
  }).values;
  if (!options.project || !options.database) throw new Error('--project and --database are required');
} catch (error) {
  console.error(`${error.message}\nUsage: node migrate-user-privacy.mjs --project=<id> --database=<id> [--apply] [--mask-email-names]`);
  process.exit(1);
}

const db = getFirestore(initializeApp({ projectId: options.project }), options.database);
const report = {
  mode: options.apply ? 'apply' : 'dry-run',
  target: process.env.FIRESTORE_EMULATOR_HOST ? 'emulator' : 'live',
  documentsRead: 0,
  docsToChange: 0,
  docsChanged: 0,
  writesFailed: 0, // another write got there first, or the document is gone: run again
  usersWithoutEmail: 0,
  namesWithFullEmail: 0,
  namesFromEmailLocalPart: 0,
  fieldsRemoved: {},
  sharedEmailsRedacted: {},
  unexpectedMemberFields: {},
};
const count = (bucket, key) => { bucket[key] = (bucket[key] ?? 0) + 1; };
// A field name is free text too, so only plain identifiers are printed.
const printable = (key) => (/^[A-Za-z_][A-Za-z0-9_]{0,39}$/.test(key) ? key : '(other)');

async function* pages(base) {
  let last;
  for (;;) {
    let next = base.orderBy(FieldPath.documentId()).limit(PAGE);
    if (last) next = next.startAfter(last);
    const { docs } = await next.get();
    if (!docs.length) return;
    report.documentsRead += docs.length;
    yield docs;
    last = docs[docs.length - 1];
  }
}

/** New values for public names that give the e-mail away. */
function nameFixes(data, emails) {
  const fixes = [];
  let full = false;
  let localPart = false;
  for (const field of ['name', 'displayName']) {
    const value = data[field];
    if (typeof value !== 'string') continue;
    if (emails.some((email) => value.toLowerCase().includes(email.toLowerCase()))) {
      full = true;
      fixes.push([field, DEFAULT_NAME]);
    } else if (emails.some((email) => value === email.split('@')[0] || value === email.toLowerCase().split('@')[0])) {
      localPart = true;
      if (options['mask-email-names']) fixes.push([field, DEFAULT_NAME]);
    }
  }
  if (full) report.namesWithFullEmail++;
  if (localPart) report.namesFromEmailLocalPart++;
  return fixes;
}

async function write(changes) {
  report.docsToChange += changes.length;
  if (!options.apply) return;
  for (let i = 0; i < changes.length; i += 20) {
    await Promise.all(changes.slice(i, i + 20).map(async ({ snap, remove = [], set = [] }) => {
      // FieldPath keeps a key such as "contact.email" one field instead of a nested path.
      const pairs = [...remove.map((key) => [key, FieldValue.delete()]), ...set]
        .flatMap(([key, value]) => [new FieldPath(key), value]);
      // A deletion is always safe; a replaced value must not overwrite a newer edit.
      if (set.length) pairs.push({ lastUpdateTime: snap.updateTime });
      try {
        await snap.ref.update(...pairs);
        report.docsChanged++;
      } catch (error) {
        // 5 = NOT_FOUND, 9 = FAILED_PRECONDITION. Anything else (quota, permission) stops the run.
        if (error?.code !== 5 && error?.code !== 9) throw error;
        report.writesFailed++;
      }
    }));
  }
}

async function scanUsers() {
  const emailByUid = new Map();
  for await (const docs of pages(db.collection('users').select('email', 'name', 'displayName'))) {
    const changes = [];
    for (const snap of docs) {
      const data = snap.data();
      const email = typeof data.email === 'string' ? data.email.trim() : '';
      if (!email.includes('@')) {
        report.usersWithoutEmail++;
        continue;
      }
      emailByUid.set(snap.id, email);
      const set = nameFixes(data, [email]);
      if (set.length) changes.push({ snap, set });
    }
    await write(changes);
  }
  return emailByUid;
}

async function cleanMembers(emailByUid) {
  // collectionGroup also finds members of a group whose own document does not exist.
  for await (const docs of pages(db.collectionGroup('members'))) {
    const changes = [];
    for (const snap of docs) {
      const path = snap.ref.path.split('/');
      if (path.length !== 4 || path[0] !== 'groups') continue; // clans have members too
      const data = snap.data();
      const remove = [];
      for (const key of Object.keys(data)) {
        if (PRIVATE_IN_MEMBER.has(key) || /e-?mail|phone/i.test(key)) {
          remove.push(key);
          count(report.fieldsRemoved, printable(key));
        } else if (!EXPECTED_IN_MEMBER.has(key)) {
          count(report.unexpectedMemberFields, printable(key));
        }
      }
      const emails = [emailByUid.get(snap.id), data.email]
        .filter((value) => typeof value === 'string' && value.includes('@')).map((value) => value.trim());
      const set = nameFixes(data, emails);
      if (remove.length || set.length) changes.push({ snap, remove, set });
    }
    await write(changes);
  }
}

/** Study Hall posts, replies and daily boards keep a copy of the name; older code stored cut e-mails. */
async function cleanSat(emailByUid) {
  const sources = [
    [db.collection('satPosts'), 'satPosts'],
    [db.collectionGroup('replies'), 'satPosts'],
    [db.collectionGroup('results'), 'satDaily'],
  ];
  for (const [source, root] of sources) {
    for await (const docs of pages(source.select('uid', 'name'))) {
      const changes = [];
      for (const snap of docs) {
        if (snap.ref.path.split('/')[0] !== root) continue; // other features may use the same collection names
        const { uid, name } = snap.data();
        if (typeof name !== 'string') continue;
        // A board row has no uid field: its document id is the uid.
        const email = emailByUid.get(root === 'satDaily' ? snap.id : uid) ?? '';
        // A cut e-mail either still has "@" or is exactly the first 20 characters of the address.
        const cut = name.includes('@') ||
          (name.length === SAT_NAME_LENGTH && email.toLowerCase().startsWith(name.toLowerCase()));
        let set;
        if (cut) {
          report.namesWithFullEmail++;
          set = [['name', SAT_DEFAULT_NAME]];
        } else {
          set = nameFixes({ name }, email ? [email] : []).map(([field]) => [field, SAT_DEFAULT_NAME]);
        }
        if (set.length) changes.push({ snap, set });
      }
      await write(changes);
    }
  }
}

async function cleanShared() {
  for (const name of SHARED) {
    for await (const docs of pages(db.collection(name).select(...AUTHOR_FIELDS))) {
      const changes = [];
      for (const snap of docs) {
        const set = Object.entries(snap.data())
          .filter(([, value]) => typeof value === 'string' && value.length <= 320 &&
            value.trim().toLowerCase() !== FOUNDER_EMAIL && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()))
          .map(([field]) => [field, 'redacted']);
        for (const [field] of set) count(report.sharedEmailsRedacted, `${name}.${field}`);
        if (set.length) changes.push({ snap, set });
      }
      await write(changes);
    }
  }
}

try {
  const emailByUid = await scanUsers();
  await cleanMembers(emailByUid);
  await cleanSat(emailByUid);
  await cleanShared();
  console.log(JSON.stringify(report, null, 2));
  if (report.writesFailed) process.exitCode = 2;
} catch (error) {
  // Error texts can quote document paths or values, so only the code is printed.
  console.error(`Migration stopped (code ${String(error?.code ?? error?.name ?? 'unknown').slice(0, 60)}). It is safe to run again.`);
  console.error(`So far: ${JSON.stringify({ documentsRead: report.documentsRead, docsChanged: report.docsChanged })}`);
  process.exitCode = 1;
}
