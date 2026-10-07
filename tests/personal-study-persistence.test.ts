import { test } from "node:test";
import assert from "node:assert/strict";
import { build } from "esbuild";
import { createContext, runInContext } from "node:vm";

async function transport() {
  const compiled = await build({
    entryPoints: ["src/services/personalStudyService.ts"],
    bundle: true,
    write: false,
    format: "cjs",
    platform: "node",
    plugins: [
      {
        name: "study-transport",
        setup(b) {
          b.onResolve({ filter: /firebase\/firestore$/ }, () => ({
            path: "sdk",
            namespace: "study",
          }));
          b.onResolve({ filter: /lib\/firebase$/ }, () => ({
            path: "db",
            namespace: "study",
          }));
          b.onResolve({ filter: /lib\/apiFetch$/ }, () => ({
            path: "api",
            namespace: "study",
          }));
          b.onLoad({ filter: /.*/, namespace: "study" }, (a) => ({
            contents:
              a.path === "db"
                ? `export const auth={currentUser:{uid:'student'}},db={};globalThis.testAuth=auth;`
                : a.path === "api"
                  ? `export const apiFetch=async()=>{throw Error('offline reward');};`
                  : `
    export const doc=(_db,...path)=>({path:path.join('/')});export const collection=doc;
    export const where=(...args)=>args,limit=n=>n,query=(ref,...filters)=>({...ref,filters});
    export const onSnapshot=(ref,_opts,callback,error)=>{globalThis.listeners[ref.path]={callback,error};return()=>{globalThis.closed++;};};
    export const writeBatch=()=>{const writes=[];return{set:(ref,data)=>writes.push({ref,data}),update:(ref,data)=>writes.push({ref,data}),commit:async()=>{if(globalThis.failCommit)throw Error('permission-denied');globalThis.writes=writes;if(globalThis.switchAccount)globalThis.testAuth.currentUser={uid:'other'};}};};
    export const setDoc=async()=>{globalThis.sessionWrites++;if(globalThis.failCommit)throw Error('permission-denied');};`,
          }));
        },
      },
    ],
  });
  const sandbox: any = createContext({
    module: { exports: {} },
    console,
    listeners: {},
    writes: [],
    closed: 0,
    sessionWrites: 0,
  });
  runInContext(compiled.outputFiles[0].text, sandbox);
  return { sandbox, service: sandbox.module.exports };
}
const profile = {
  version: 1,
  userId: "student",
  language: "kk",
  configurationId: "standard",
  targetScore: 120,
  examDate: "2027-06-01",
  studyDaysPerWeek: 5,
  availableMinutesPerDay: 30,
  profileSubjectIds: ["biology", "chemistry"],
  selfAssessedLevels: {},
  updatedAt: "",
};
test("private profile and legacy subject labels commit atomically; permission failure and account change reject", async () => {
  const { sandbox, service } = await transport();
  sandbox.failCommit = true;
  await assert.rejects(
    service.savePersonalStudyProfile(profile),
    /permission-denied/,
  );
  assert.equal(sandbox.writes.length, 0);
  sandbox.failCommit = false;
  const saved = await service.savePersonalStudyProfile(profile);
  assert.equal(saved.userId, "student");
  assert.equal(sandbox.writes.length, 2);
  assert.equal(
    sandbox.writes[0].ref.path,
    "users/student/studyProfiles/current",
  );
  assert.equal(sandbox.writes[1].ref.path, "users/student");
  assert.equal("targetScore" in sandbox.writes[1].data, false);
  await assert.rejects(
    service.savePersonalStudyProfile({ ...profile, userId: "victim" }),
    /Invalid study profile/,
  );
  sandbox.switchAccount = true;
  await assert.rejects(
    service.savePersonalStudyProfile(profile),
    /account changed/,
  );
});
test("empty cache/pending writes never prove no data; failed reads and old-account callbacks cannot publish", async () => {
  const { sandbox, service } = await transport();
  const snapshots: any[] = [],
    errors: string[] = [];
  const stop = service.watchPersonalStudy(
    "student",
    (snapshot: any) => snapshots.push(snapshot),
    (error: Error) => errors.push(error.message),
  );
  const empty = (cache = false, pending = false) => ({
    exists: () => false,
    metadata: { fromCache: cache, hasPendingWrites: pending },
    docs: [],
    empty: true,
    size: 0,
  });
  sandbox.listeners["users/student/studyProfiles/current"].callback(
    empty(true),
  );
  for (const key of ["learningEvents", "examAttempts", "studySessions"])
    sandbox.listeners[key].callback(empty());
  assert.equal(snapshots.length, 0);
  sandbox.listeners["users/student/studyProfiles/current"].callback(
    empty(false, true),
  );
  assert.equal(snapshots.length, 0);
  sandbox.listeners["users/student/studyProfiles/current"].callback(empty());
  assert.equal(snapshots.length, 1);
  assert.equal(snapshots[0].profile, null);
  sandbox.listeners.learningEvents.error(new Error("permission-denied"));
  sandbox.listeners.examAttempts.callback(empty());
  assert.deepEqual(errors, ["permission-denied"]);
  assert.equal(snapshots.length, 1);
  sandbox.testAuth.currentUser = { uid: "other" };
  sandbox.listeners.learningEvents.callback(empty());
  assert.equal(snapshots.length, 1);
  stop();
  assert.equal(sandbox.closed, 4);
  sandbox.testAuth.currentUser = { uid: "student" };
  sandbox.listeners.learningEvents.callback(empty());
  assert.equal(snapshots.length, 1);
});
test("timer evidence is acknowledged once even if reward server fails; failed evidence never grants reward", async () => {
  const { sandbox, service } = await transport();
  const saved = await service.recordSubjectStudySession("biology", 2);
  assert.match(saved.rewardError, /Session saved/);
  assert.equal(sandbox.sessionWrites, 1);
  sandbox.failCommit = true;
  await assert.rejects(
    service.recordSubjectStudySession("biology", 2),
    /permission-denied/,
  );
  await assert.rejects(
    service.recordSubjectStudySession("invented", 2),
    /Invalid study session/,
  );
});

test("private profile presence resolves independently of analytics; cache, failures and account changes remain unknown", async () => {
  const { sandbox, service } = await transport();
  const profiles: any[] = [],
    snapshots: any[] = [],
    errors: string[] = [];
  let profileErrors = 0;
  const stop = service.watchPersonalStudy(
    "student",
    (snapshot: any) => snapshots.push(snapshot),
    (error: Error) => errors.push(error.message),
    {
      onProfile: (profile: any) => profiles.push(profile),
      onError: () => profileErrors++,
    },
  );
  const snapshot = (cache = false, pending = false, value: any = null) => ({
    exists: () => value !== null,
    data: () => value,
    metadata: { fromCache: cache, hasPendingWrites: pending },
  });
  const listener = sandbox.listeners["users/student/studyProfiles/current"];
  listener.callback(snapshot(true));
  listener.callback(snapshot(false, true));
  assert.equal(profiles.length, 0);
  listener.callback(snapshot());
  assert.equal(profiles.length,1);
  assert.equal(profiles[0],null);
  assert.equal(snapshots.length, 0);
  sandbox.listeners.learningEvents.error(new Error("analytics denied"));
  assert.equal(profileErrors, 0);
  assert.deepEqual(errors, ["analytics denied"]);
  listener.callback(snapshot(false, false, profile));
  assert.equal(profiles[1].userId, "student");
  sandbox.testAuth.currentUser = { uid: "other" };
  listener.callback(snapshot());
  listener.error(new Error("stale profile error"));
  assert.equal(profiles.length, 2);
  assert.equal(profileErrors, 0);
  sandbox.testAuth.currentUser = { uid: "student" };
  listener.error(new Error("profile denied"));
  assert.equal(profileErrors, 1);
  stop();
  listener.callback(snapshot());
  assert.equal(profiles.length, 2);
});
