import assert from "node:assert/strict";
import { test } from "node:test";
import { build } from "esbuild";
import { createContext, runInContext } from "node:vm";
import { SEED_LEARNING_UNITS } from "../src/features/subjectHub/seedContent";

async function transport() {
  const compiled = await build({
    entryPoints: ["src/features/subjectHub/service.ts"],
    bundle: true,
    write: false,
    format: "cjs",
    platform: "node",
    plugins: [
      {
        name: "hub-transport",
        setup(b) {
          b.onResolve({ filter: /firebase\/firestore$/ }, () => ({
            path: "sdk",
            namespace: "test",
          }));
          b.onResolve({ filter: /lib\/firebase$/ }, () => ({
            path: "auth",
            namespace: "test",
          }));
          b.onResolve({ filter: /knowledgeMap\/service$/ }, () => ({
            path: "map",
            namespace: "test",
          }));
          b.onLoad({ filter: /.*/, namespace: "test" }, (a) => ({
            contents:
              a.path === "auth"
                ? `export const auth={currentUser:{uid:'student'}},db={};globalThis.auth=auth;`
                : a.path === "map"
                  ? `export const watchKnowledgeMap=(uid,next,fail)=>{globalThis.bankWatch={uid,next,fail};return()=>globalThis.closed++;};`
                  : `
    export const doc=(_db,...path)=>({path:path.join('/')}),collection=doc;
    export const where=(...args)=>args,limit=n=>['limit',n],query=(ref,...filters)=>({...ref,filters});
    export const serverTimestamp=()=>({serverTimestamp:true});
    export const onSnapshot=(ref,opts,next,fail)=>{globalThis.listener={ref,opts,next,fail};globalThis.listeners[ref.path]=globalThis.listener;return()=>globalThis.closed++;};
    export const writeBatch=()=>{const pending=[];return{set:(ref,data)=>pending.push({ref,data}),commit:async()=>{globalThis.commits++;if(globalThis.switchAccount)globalThis.auth.currentUser={uid:'other'};if(globalThis.failCommit&&!globalThis.loseAck)throw Object.assign(Error('private message'),{code:'permission-denied'});for(const v of pending){if(globalThis.records[v.ref.path])throw Object.assign(Error('append-only'),{code:'permission-denied'});}for(const v of pending)globalThis.records[v.ref.path]=v.data;if(globalThis.loseAck)throw Object.assign(Error('lost acknowledgement'),{code:'unavailable'});}};};
    export const getDocFromServer=async ref=>{const value=globalThis.records[ref.path];return{exists:()=>!!value,data:()=>value};};`,
          }));
        },
      },
    ],
  });
  const sandbox: any = createContext({
    module: { exports: {} },
    console: { warn: (value: unknown) => sandbox.warnings.push(value) },
    Date,
    records: {},
    listeners: {},
    warnings: [],
    commits: 0,
    closed: 0,
  });
  runInContext(compiled.outputFiles[0].text, sandbox);
  return { sandbox, service: sandbox.module.exports };
}
const units = SEED_LEARNING_UNITS.filter(
  (u) => u.subjectId === "cs" && u.language === "kk" && u.action === "apply",
);
const result = {
  sessionId: "session_test_service",
  unitIds: units.map((u) => u.id),
  submissions: units.map((u) => ({
    unitId: u.id,
    selected: [u.content.correctAnswerIds![0]],
    responseTimeMs: 1200,
  })),
};

test("session write uses Firebase UID, server timestamp, immutable event IDs and no reward/mastery writes", async () => {
  const { sandbox, service } = await transport();
  await assert.rejects(service.saveHubSession("other", result, units));
  assert.equal(sandbox.commits, 0);
  sandbox.auth.currentUser = null;
  await assert.rejects(service.saveHubSession("student", result, units));
  assert.equal(sandbox.commits, 0);
  sandbox.auth.currentUser = { uid: "student" };
  const ids = await service.saveHubSession("student", result, units);
  assert.equal(ids.length, 1);
  assert.equal(sandbox.commits, 1);
  const path = Object.keys(sandbox.records)[0],
    event = sandbox.records[path];
  assert.equal(path, `learningEvents/${ids[0]}`);
  assert.equal(event.userId, "student");
  assert.equal(event.createdAt.serverTimestamp, true);
  assert.equal(event.correct, true);
  assert.equal(event.metadata.officialTopicId, "cs@2026/topic/06");
  assert.equal(event.metadata.hubSessionFinished, true);
  assert.ok(!("mastery" in event) && !("xp" in event));
});
test("permission failure is not an acknowledged offline fallback; logs only operation/path/code", async () => {
  const { sandbox, service } = await transport();
  sandbox.failCommit = true;
  await assert.rejects(service.saveHubSession("student", result, units));
  assert.equal(Object.keys(sandbox.records).length, 0);
  assert.deepEqual(Object.keys(sandbox.warnings[0]).sort(), [
    "code",
    "operation",
    "path",
  ]);
  assert.equal(sandbox.warnings[0].code, "permission-denied");
});
test("lost acknowledgement and append-only retry only succeed for matching server-confirmed records", async () => {
  const { sandbox, service } = await transport();
  sandbox.loseAck = true;
  const first = await service.saveHubSession("student", result, units);
  sandbox.loseAck = false;
  const retry = await service.saveHubSession("student", result, units);
  assert.deepEqual(Array.from(retry), Array.from(first));
  assert.equal(Object.keys(sandbox.records).length, 1);
  sandbox.records[Object.keys(sandbox.records)[0]].correct = false;
  await assert.rejects(service.saveHubSession("student", result, units));
});
test("account changes during save cannot acknowledge the prior account in the new UI", async () => {
  const { sandbox, service } = await transport();
  sandbox.switchAccount = true;
  await assert.rejects(
    service.saveHubSession("student", result, units),
    /account changed/,
  );
});
test("independent event listener scopes its query, excludes pending/foreign evidence and ignores stale callbacks", async () => {
  const { sandbox, service } = await transport();
  const values: any[] = [],
    errors: any[] = [];
  const stop = service.watchHubEvidence(
    "student",
    false,
    (v: any) => values.push(v),
    (e: any) => errors.push(e),
  );
  assert.equal(sandbox.listener.ref.path, "learningEvents");
  assert.deepEqual(
    JSON.parse(JSON.stringify(sandbox.listener.ref.filters[0])),
    ["userId", "==", "student"],
  );
  const snapshot = (cache: boolean, docs: any[]) => ({
    metadata: { fromCache: cache, hasPendingWrites: false },
    empty: docs.length === 0,
    size: docs.length,
    docs,
  });
  sandbox.listener.next(snapshot(true, []));
  assert.equal(values.length, 0);
  const row = (id: string, uid: string, pending = false) => ({
    id,
    metadata: { hasPendingWrites: pending },
    data: () => ({ userId: uid, subjectId: "cs" }),
  });
  sandbox.listener.next(
    snapshot(false, [
      row("own", "student"),
      row("other", "other"),
      row("pending", "student", true),
    ]),
  );
  assert.equal(values.length, 1);
  assert.equal(values[0].events.length, 1);
  assert.equal(values[0].events[0].id, "own");
  sandbox.auth.currentUser = { uid: "other" };
  sandbox.listener.next(snapshot(false, [row("stale", "student")]));
  assert.equal(values.length, 1);
  sandbox.auth.currentUser = { uid: "student" };
  stop();
  sandbox.listener.next(snapshot(false, [row("stale", "student")]));
  assert.equal(values.length, 1);
  assert.equal(sandbox.closed, 1);
  service.watchHubEvidence(
    "other",
    false,
    () => {},
    () => {},
  );
  assert.equal(sandbox.closed, 1);
});
test("failed event source cannot recover through a stale callback or publish fake zero progress", async () => {
  const { sandbox, service } = await transport();
  const values: any[] = [],
    errors: any[] = [];
  service.watchHubEvidence(
    "student",
    false,
    (v: any) => values.push(v),
    (e: any) => errors.push(e),
  );
  sandbox.listener.fail(Error("permission-denied"));
  sandbox.listener.next({
    metadata: { fromCache: false, hasPendingWrites: false },
    empty: true,
    size: 0,
    docs: [],
  });
  assert.equal(errors.length, 1);
  assert.equal(values.length, 1);
  assert.equal(values[0].status, "error");
});
test("public bank and private events fail independently; no cache or unpublished override is trusted", async () => {
  const { sandbox, service } = await transport();
  const values: any[] = [],
    errors: any[] = [];
  service.watchHubEvidence(
    "student",
    true,
    (v: any) => values.push(v),
    (e: any) => errors.push(e),
  );
  const snapshot = {
    metadata: { fromCache: false, hasPendingWrites: false },
    empty: true,
    size: 0,
    docs: [],
  };
  sandbox.listeners.questionBank.next({
    ...snapshot,
    metadata: { ...snapshot.metadata, fromCache: true },
  });
  assert.equal(values.length, 0);
  sandbox.listeners.questionBank.next(snapshot);
  assert.ok(values[0].questions.length > 0);
  assert.equal(values[0].status, "loading");
  sandbox.listeners.learningEvents.fail(Error("permission-denied"));
  assert.equal(values.at(-1).status, "error");
  assert.equal(values.at(-1).bankStatus, "ready");
  assert.ok(values.at(-1).questions.length > 0);
  sandbox.listeners.questionBank.fail(Error("bank denied"));
  assert.equal(values.at(-1).bankStatus, "error");
  assert.equal(values.at(-1).questions.length, 0);
  assert.equal(errors.length, 1);
});
