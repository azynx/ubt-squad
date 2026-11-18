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
    export const doc=(_db,...path)=>({path:path.length?path.join('/'):_db.path+'/session',id:'session'});export const collection=doc;
    export const where=(...args)=>args,limit=n=>n,query=(ref,...filters)=>({...ref,filters});
    export const onSnapshot=(ref,_opts,callback,error)=>{globalThis.listeners[ref.path]={callback,error};return()=>{globalThis.closed++;};};
    const denied=()=>Object.assign(Error('private transport details'),{code:'permission-denied'});
    export const setDoc=async(ref,data)=>{if(ref.path.startsWith('studySessions')){globalThis.sessionWrites++;if(globalThis.failCommit)throw denied();return;}if(globalThis.failProfile)throw denied();globalThis.writes.push({ref,data});if(globalThis.switchAccount)globalThis.testAuth.currentUser={uid:'other'};};
    export const updateDoc=async(ref,data)=>{globalThis.legacyAttempts++;if(globalThis.legacyPending)await globalThis.legacyPending;if(globalThis.failLegacy)throw denied();globalThis.writes.push({ref,data});};`,
          }));
        },
      },
    ],
  });
  const diagnostics: any[] = [];
  const sandbox: any = createContext({
    module: { exports: {} },
    console: {error: (value: any) => diagnostics.push({level: "error", ...value}), warn: (value: any) => diagnostics.push({level: "warn", ...value})},
    listeners: {},
    writes: [],
    diagnostics,
    legacyAttempts: 0,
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
test("primary denial identifies only operation/path/code and never attempts legacy sync", async () => {
  const {sandbox,service}=await transport();
  sandbox.failProfile=true;
  await assert.rejects(service.savePersonalStudyProfile(profile), (e:any)=>e.code==='permission-denied');
  assert.equal(sandbox.writes.length,0);
  assert.equal(sandbox.legacyAttempts,0);
  assert.deepEqual(JSON.parse(JSON.stringify(sandbox.diagnostics)),[{level:'error',operation:'saveStudyProfile',path:'users/student/studyProfiles/current',code:'permission-denied'}]);
});
test("existing user's Math + Informatics profile survives legacy permission failure", async () => {
  const {sandbox,service}=await transport();
  sandbox.failLegacy=true;
  const saved=await service.savePersonalStudyProfile({...profile,profileSubjectIds:['math','cs']});
  assert.equal(saved.userId,'student');
  assert.deepEqual(Array.from(saved.profileSubjectIds),['math','cs']);
  assert.equal(sandbox.writes.length,1);
  assert.equal(sandbox.writes[0].ref.path,'users/student/studyProfiles/current');
  assert.deepEqual(JSON.parse(JSON.stringify(sandbox.diagnostics)),[{level:'warn',operation:'syncSelectedSubjects',path:'users/student',code:'permission-denied'}]);
});
test("pending legacy sync does not block primary acknowledgement; only labels are copied", async () => {
  const {sandbox,service}=await transport();
  let release!:()=>void;
  sandbox.legacyPending=new Promise<void>(r=>release=r);
  const saved=await service.savePersonalStudyProfile(profile);
  assert.equal(saved.userId,'student');
  assert.equal(sandbox.writes.length,1);
  release();
  await new Promise(r=>setImmediate(r));
  assert.equal(sandbox.writes.length,2);
  assert.deepEqual(Object.keys(sandbox.writes[1].data),['selectedSubjects']);
  await assert.rejects(service.savePersonalStudyProfile({...profile,userId:'victim'}),/Invalid study profile/);
  sandbox.switchAccount=true;
  const before=sandbox.legacyAttempts;
  await assert.rejects(service.savePersonalStudyProfile(profile),/account changed/);
  assert.equal(sandbox.legacyAttempts,before);
  sandbox.testAuth.currentUser=null;
  await assert.rejects(service.savePersonalStudyProfile(profile),/Authentication required/);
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
    (e: any) => e.code === "permission-denied",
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
