import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { resolve, join } from "node:path";
import { execFileSync } from "node:child_process";
import express from "express";
import { BATCH_CATALOG } from "../server/contentFactory/batchCatalog.generated";
import { batchReport, approveBatchChunk, publishBatchChunk } from "../server/contentFactory/batches";
import { contentDigest, buildDuplicateIndex } from "../server/contentFactory/validation";
import { mergeUnits, draftUnit, transition } from "../server/contentFactory/workflow";
import { registerContentFactory } from "../server/contentFactory/routes";
import { createRequireFirebaseAuth, FOUNDER_EMAIL } from "../server/apiAuth";
import { blockPrivateArtifacts } from "../server/privateArtifacts";
import { INTERNAL_SKILLS } from "../src/curriculum/skills";
import { activeSpecification } from "../src/curriculum/catalog";
import { LEARNING_RECIPES } from "../src/curriculum/recipes";
import type { BatchCatalogEntry } from "../server/contentFactory/batchTypes";
import type { FactoryUnit, FactoryRequest } from "../server/contentFactory/types";
import type { FactoryStore } from "../server/contentFactory/store";
import { publishedUnits } from "../server/contentFactory/provider";

const at = "2026-10-10T12:00:00Z";
const all = BATCH_CATALOG.flatMap(b => b.seeds), index = buildDuplicateIndex(all);
export function fixtureBatch(units: FactoryUnit[], key = "future-subject-z"): BatchCatalogEntry {
  return { manifest: {schemaVersion:1, key, subjectId: units[0].subjectId, batchId:"Z", language:units[0].language,
    requiredUnitIds:units.map(u=>u.id), requiredSkillIds:[...new Set(units.map(u=>u.skillId))],
    unitsFile:"server/contentFactory/data/fixture.json", auditFile:"docs/fixture/audit.json",
    auditMapping:{unitsField:"units",blockersField:"blockers",dateField:"date"}}, seeds: units,
    audit:{units:units.map(u=>({id:u.id,contentDigest:contentDigest(u)})),blockers:[],date:"2026-10-10"} };
}

test("repository discovery covers every manifest and actual private batch without hardcoded display counts", () => {
  assert.equal(BATCH_CATALOG.length, readdirSync("server/contentFactory/batch-manifests").filter(n=>n.endsWith(".json")).length);
  for (const entry of BATCH_CATALOG) {
    assert.deepEqual(entry.seeds, JSON.parse(readFileSync(entry.manifest.unitsFile,"utf8")));
    const report = batchReport(entry, all, at, index);
    const audit = entry.audit as Record<string,unknown>;
    const outcome = audit[entry.manifest.auditMapping.blockersField];
    const blocked = !(outcome === 0 || (Array.isArray(outcome) && outcome.length === 0));
    assert.deepEqual(report.blockers, blocked ? ["Audit has unresolved blockers or no explicit blocker outcome"] : [], entry.manifest.key);
    assert.equal(report.approvalReady, !blocked, entry.manifest.key);
    if (blocked) assert.throws(()=>approveBatchChunk(entry,all,{reviewToken:report.reviewToken,note:"Founder cannot bypass unresolved editorial blockers",acknowledgedWarnings:report.warnings},"founder-fixture",at),/block|ready/i);
    assert.equal(report.totalUnits, entry.seeds.length);
    assert.equal(report.digestMatches, entry.seeds.length);
    assert.equal(report.auditedUnits, entry.seeds.length);
    assert.equal(report.needsReview, entry.seeds.length);
    assert.equal(report.approved + report.published, 0);
  }
});

test("adding manifests discovers arbitrary future batch IDs without changing registration code", () => {
  const prefix=resolve(tmpdir(),"ubt-batch-discovery-"), root=mkdtempSync(prefix);
  try {
    mkdirSync(join(root,"server/contentFactory/batch-manifests"),{recursive:true});
    mkdirSync(join(root,"server/contentFactory/data"),{recursive:true});
    mkdirSync(join(root,"docs/fixture"),{recursive:true});
    for(const [i,key] of ["future-z","future-aa"].entries()){
      const entry=fixtureBatch(structuredClone(all.slice(i*2,i*2+2)),key);
      entry.manifest.batchId=key;
      entry.manifest.unitsFile=`server/contentFactory/data/${key}.json`;
      entry.manifest.auditFile=`docs/fixture/${key}.json`;
      writeFileSync(join(root,`server/contentFactory/batch-manifests/${key}.json`),JSON.stringify(entry.manifest));
      writeFileSync(join(root,entry.manifest.unitsFile),JSON.stringify(entry.seeds));
      writeFileSync(join(root,entry.manifest.auditFile),JSON.stringify(entry.audit));
    }
    execFileSync(process.execPath,[resolve("node_modules/tsx/dist/cli.mjs"),resolve("scripts/build-batch-catalog.ts")],{cwd:root});
    const generated=readFileSync(join(root,"server/contentFactory/batchCatalog.generated.ts"),"utf8");
    assert.ok(generated.includes("batch-manifests/future-aa.json"));
    assert.ok(generated.includes("batch-manifests/future-z.json"));
  }finally{
    assert.ok(resolve(root).startsWith(prefix));
    rmSync(root,{recursive:true,force:true});
  }
});

test("future Physics batch uses the same readiness and approval engine", () => {
  const skill = INTERNAL_SKILLS.find(s=>s.subjectId==="physics" && s.mappingReview==="reviewed")!;
  const spec = activeSpecification(skill.subjectId, at.slice(0,10))!;
  const topic = spec.sections.flatMap(s=>s.topics).find(t=>skill.officialTopicIds.includes(t.id))!;
  const section = spec.sections.find(s=>s.topics.some(t=>t.id===topic.id))!;
  const step = LEARNING_RECIPES.find(r=>r.id===skill.learningRecipeId)!.steps.find(s=>s.proofTypes.includes("understand"))!;
  const request: FactoryRequest = {subjectId:skill.subjectId,specId:skill.specId,officialSectionId:section.id,
    officialTopicId:topic.id,skillId:skill.skillId,learningAction:"learn",recipeAction:step.action,proofType:"understand",
    language:"kk",difficulty:"medium",questionFormat:"single_choice",contentType:"explanation"};
  const unit = draftUnit(request,{payload:{title:"Күш және қозғалыс",body:"Денеге әсер ететін күш қозғалысын өзгерте алады."}},"cf_future_physics",at,"test","fixture");
  const entry = fixtureBatch([unit]), report = batchReport(entry,[unit],at);
  assert.deepEqual(report.blockers,[]);
  assert.equal(report.subjectName.kk,"Физика");
  assert.equal(report.auditDate,"2026-10-10");
  const changed = approveBatchChunk(entry,[unit],{reviewToken:report.reviewToken,note:"Founder reviewed the full audit",acknowledgedWarnings:report.warnings},"founder-test",at);
  assert.equal(changed[0].status,"approved");
  assert.equal(changed[0].reviewMetadata.at(-1)?.actorId,"founder-test");
});

test("missing audits/units/coverage, changed digests, duplicate identities and unresolved blockers fail closed", () => {
  const entry = fixtureBatch(structuredClone(BATCH_CATALOG[0].seeds.slice(0,2)));
  const units = entry.seeds;
  const mutations: ((entry:BatchCatalogEntry)=>void)[] = [
    e=>{e.audit=null;}, e=>{(e.audit as any).units.pop();}, e=>{(e.audit as any).blockers=["unfinished review"];},
    e=>{delete (e.audit as any).blockers;}, e=>{(e.audit as any).units.push((e.audit as any).units[0]);},
    e=>{(e.audit as any).units[0].contentDigest="invalid";},
  ];
  for (const mutate of mutations) {
    const bad = structuredClone(entry); mutate(bad);
    const report = batchReport(bad,units,at);
    assert.equal(report.approvalReady,false);
    assert.throws(()=>approveBatchChunk(bad,units,{reviewToken:report.reviewToken,note:"A full audit was reviewed",acknowledgedWarnings:report.warnings},"founder",at));
  }
  assert.equal(batchReport(entry,units.slice(1),at).approvalReady,false);
  const changed = structuredClone(units); changed[0].payload.body+=" Changed.";
  assert.equal(batchReport(entry,changed,at).changedSinceAudit,1);
  assert.equal(batchReport(entry,[...units,units[0]],at).approvalReady,false);
  const report = batchReport(entry,units,at);
  assert.ok(report.warnings.length > 0);
  assert.throws(()=>approveBatchChunk(entry,units,{reviewToken:report.reviewToken,note:"A full audit was reviewed",acknowledgedWarnings:[]},"founder",at),/warnings/);
  const revision = structuredClone(units); revision[0].revision++;
  assert.throws(()=>approveBatchChunk(entry,revision,{reviewToken:report.reviewToken,note:"A full audit was reviewed",acknowledgedWarnings:report.warnings},"founder",at),/changed/);
  const forged = structuredClone(units); forged[0].status="approved";
  assert.equal(batchReport(entry,forged,at).approvalReady,false);
});

test("approval chunks preserve every other subject, current warning gates and actual founder receipts; never publish", () => {
  const entry = BATCH_CATALOG.find(b=>b.seeds.length>80)!;
  let units = structuredClone(all), total = 0;
  const other = units.filter(u=>!entry.manifest.requiredUnitIds.includes(u.id));
  while (true) {
    const report = batchReport(entry,units,at);
    if (!report.needsReview) break;
    const changed = approveBatchChunk(entry,units,{reviewToken:report.reviewToken,note:"Founder reviewed every audited unit and warning",acknowledgedWarnings:report.warnings},"verified-founder",at);
    assert.ok(changed.length<=80 && changed.length>0);
    assert.ok(changed.every(u=>u.status==="approved" && u.reviewMetadata.at(-1)?.operation==="approve"));
    total+=changed.length; units=mergeUnits(units,changed);
  }
  assert.equal(total,entry.seeds.length);
  assert.deepEqual(units.filter(u=>!entry.manifest.requiredUnitIds.includes(u.id)),other);
  const report = batchReport(entry,units,at);
  assert.equal(report.approved,total); assert.equal(report.published,0);
  assert.equal(report.digestMatches,total); assert.equal(report.changedSinceAudit,0);
  assert.equal(report.approvalReady,false);
});

test("a concurrent edit after a committed chunk stops the remaining batch without hiding partial progress", () => {
  const entry=BATCH_CATALOG.find(b=>b.seeds.length>80)!;
  const initial=structuredClone(all), first=batchReport(entry,initial,at);
  const changed=approveBatchChunk(entry,initial,{reviewToken:first.reviewToken,note:"Founder reviewed the complete audit",acknowledgedWarnings:first.warnings},"founder-test",at);
  const units=mergeUnits(initial,changed), next=batchReport(entry,units,at);
  const pending=units.find(u=>entry.manifest.requiredUnitIds.includes(u.id)&&u.status==="needs_review")!;
  pending.payload.body+=" Concurrent content change."; pending.revision++;
  const command={reviewToken:next.reviewToken,note:"Founder reviewed the complete audit",acknowledgedWarnings:next.warnings};
  assert.throws(()=>approveBatchChunk(entry,units,command,"founder-test",at),/changed/);
  const drift=batchReport(entry,units,at);
  assert.equal(drift.approved,changed.length);
  assert.equal(drift.changedSinceAudit,1);
  assert.equal(drift.approvalReady,false);
  assert.throws(()=>approveBatchChunk(entry,units,{...command,reviewToken:drift.reviewToken},"founder-test",at),/not approval-ready/);
});

test("real founder API guards batch reports and transactional approval; stale request cannot write", async () => {
  let units = structuredClone(all.slice(0,2)), writes = 0;
  const entry = fixtureBatch(units,"future-api-z");
  const store: FactoryStore = {read:async()=>structuredClone(units),mutate:async fn=>{
    const updates=fn(structuredClone(units)); units=mergeUnits(units,updates); writes++; return updates;
  }};
  const app=express();
  app.use("/api",createRequireFirebaseAuth(async token=>({uid:token,email:token==="founder"?FOUNDER_EMAIL:"student@test.invalid",email_verified:token!=="spoof"} as any)));
  app.use(express.json());app.use(blockPrivateArtifacts);
  registerContentFactory(app,{store,batches:[entry],now:()=>at});
  const server=app.listen(0,"127.0.0.1");await new Promise<void>(r=>server.once("listening",r));
  const origin=`http://127.0.0.1:${(server.address() as any).port}`;
  const url=origin+"/api/content-factory/batches/future-api-z";
  try {
    for(const token of ["student","spoof"]){
      assert.equal((await fetch(url+"/report",{headers:{Authorization:"Bearer "+token}})).status,403);
      assert.equal((await fetch(url+"/approve",{method:"POST",headers:{Authorization:"Bearer "+token,"Content-Type":"application/json"},body:"{}"})).status,403);
      assert.equal((await fetch(url+"/publish",{method:"POST",headers:{Authorization:"Bearer "+token,"Content-Type":"application/json"},body:"{}"})).status,403);
    }
    const response=await fetch(url+"/report",{headers:{Authorization:"Bearer founder"}});
    assert.equal(response.headers.get("cache-control"),"no-store");
    const {report}=await response.json();
    const approve=(body:unknown)=>fetch(url+"/approve",{method:"POST",headers:{Authorization:"Bearer founder","Content-Type":"application/json"},body:JSON.stringify(body)});
    const command={reviewToken:report.reviewToken,note:"Founder inspected the original audit",acknowledgedWarnings:report.warnings};
    assert.equal((await approve({...command,operation:"publish"})).status,400);assert.equal(writes,0);
    assert.equal((await approve({...command,reviewToken:"stale"})).status,400);assert.equal(writes,0);
    const result=await approve(command);assert.equal(result.status,200);
    const saved=await result.json();assert.equal(saved.publishedThisRequest,0);assert.equal(saved.report.approved,2);
    assert.equal((await approve(command)).status,400);assert.equal(writes,1);
    const student=await fetch(origin+`/api/learning-content?subjectId=${entry.manifest.subjectId}&language=kk`,{headers:{Authorization:"Bearer student"}});
    assert.deepEqual((await student.json()).units,[]);
    const publish=(body:unknown)=>fetch(url+"/publish",{method:"POST",headers:{Authorization:"Bearer founder","Content-Type":"application/json"},body:JSON.stringify(body)});
    const publication={...command,reviewToken:saved.report.reviewToken,note:"Founder explicitly authorizes reviewed publication"};
    assert.equal((await publish({...publication,payload:{}})).status,400);
    assert.equal((await publish({...publication,note:""})).status,400);
    assert.equal((await publish({...publication,acknowledgedWarnings:[]})).status,400);
    assert.equal((await publish({...publication,reviewToken:"stale"})).status,400);
    assert.equal(writes,1);
    const released=await publish(publication);assert.equal(released.status,200);
    const release=await released.json();assert.equal(release.publishedThisRequest,2);assert.equal(release.report.published,2);
    const retry=await publish({...publication,reviewToken:release.report.reviewToken});assert.equal(retry.status,200);
    assert.equal((await retry.json()).publishedThisRequest,0);
    const visible=await fetch(origin+`/api/learning-content?subjectId=${entry.manifest.subjectId}&language=kk`,{headers:{Authorization:"Bearer student"}});
    assert.equal((await visible.json()).units.length,2);
    for(const path of ["/server/contentFactory/batch-manifests/history-a.json","/docs/math-course/batch-a-review/editorial-audit.json"])
      assert.equal((await fetch(origin+path)).status,404);
  }finally{await new Promise<void>(r=>server.close(()=>r()));}
});

function approvedFixture(entry: BatchCatalogEntry) {
  let units = structuredClone([...entry.seeds]);
  while (batchReport(entry, units, at).needsReview) {
    const report=batchReport(entry,units,at);
    units=mergeUnits(units,approveBatchChunk(entry,units,{reviewToken:report.reviewToken,
      note:"Founder reviewed the complete audited educational material",acknowledgedWarnings:report.warnings},"founder-test",at));
  }
  return units;
}
const publishCommand = (report:ReturnType<typeof batchReport>) => ({reviewToken:report.reviewToken,
  note:"Founder explicitly confirms publication after reviewing audit and warnings",acknowledgedWarnings:report.warnings});

test("batch publication rejects unaudited/lifecycle drift, stale approval receipts, validation and warning/note failures", () => {
  const entry=fixtureBatch(structuredClone(all.slice(0,2))), approved=approvedFixture(entry);
  const report=batchReport(entry,approved,at), command=publishCommand(report);
  assert.equal(report.publicationReady,true);
  for(const status of ["draft","needs_review","rejected","archived"] as const){
    const bad=structuredClone(approved);bad[0].status=status;
    const current=batchReport(entry,bad,at);
    assert.equal(current.publicationReady,false);
    assert.throws(()=>publishBatchChunk(entry,bad,publishCommand(current),"founder-test",at));
  }
  for(const mutate of [
    (u:FactoryUnit)=>{u.payload.body+=" Changed since audit.";},
    (u:FactoryUnit)=>{u.reviewMetadata.at(-1)!.contentDigest="stale";},
    (u:FactoryUnit)=>{u.reviewMetadata.at(-1)!.actorKind="agent_editor";},
    (u:FactoryUnit)=>{u.reviewMetadata.push({...u.reviewMetadata.at(-1)!,contentDigest:"stale"});},
  ]){
    const bad=structuredClone(approved);mutate(bad[0]);const current=batchReport(entry,bad,at);
    assert.equal(current.publicationReady,false);
    assert.throws(()=>publishBatchChunk(entry,bad,publishCommand(current),"founder-test",at));
  }
  assert.throws(()=>publishBatchChunk(entry,approved,{...command,note:"short"},"founder-test",at),/note/);
  assert.ok(report.warnings.length);
  assert.throws(()=>publishBatchChunk(entry,approved,{...command,acknowledgedWarnings:[]},"founder-test",at),/warnings/);
  assert.throws(()=>publishBatchChunk(entry,approved,command,"",at));
  const invalid=structuredClone(approved);
  invalid[0].payload={...invalid[0].payload,unexpectedPublicationField:true} as any;
  invalid[0].reviewMetadata.at(-1)!.contentDigest=contentDigest(invalid[0]);
  const invalidEntry=fixtureBatch(invalid), invalidReport=batchReport(invalidEntry,invalid,at);
  assert.equal(invalidReport.digestMatches,invalid.length,"validation is rerun even when audit/approval digests match");
  assert.ok(invalidReport.blockers.some(b=>b.includes("Unexpected payload fields")));
  assert.throws(()=>publishBatchChunk(invalidEntry,invalid,publishCommand(invalidReport),"founder-test",at));
  const duplicate=structuredClone(approved[0]);duplicate.id="cf_duplicate_release_v1";duplicate.logicalId="cf_duplicate_release";
  const duplicated=[...approved,duplicate], blocked=batchReport(entry,duplicated,at);
  assert.equal(blocked.publicationReady,false);
  assert.throws(()=>publishBatchChunk(entry,duplicated,publishCommand(blocked),"founder-test",at));
});

test("274+ batch publication uses bounded chunks, preserves payloads/other subjects and is idempotent", () => {
  const entry=BATCH_CATALOG.find(b=>b.seeds.length>=274)!, approved=approvedFixture(entry);
  const other=structuredClone(all.filter(u=>!entry.manifest.requiredUnitIds.includes(u.id)));
  let units=[...approved,...other], chunks=0, released=0;
  assert.deepEqual(publishedUnits(units,entry.manifest.subjectId,entry.manifest.language,at),[]);
  while(true){
    const report=batchReport(entry,units,at);
    if(!report.approved)break;
    const updates=publishBatchChunk(entry,units,publishCommand(report),"founder-test",at);
    assert.ok(updates.length<=80 && updates.length>0);chunks++;released+=updates.length;
    for(const unit of updates){
      const before=approved.find(u=>u.id===unit.id)!;
      assert.deepEqual(unit.payload,before.payload);assert.deepEqual(unit.answerModel,before.answerModel);
      assert.equal(contentDigest(unit),contentDigest(before));
      assert.equal(unit.reviewMetadata.at(-1)?.operation,"publish");
      assert.equal(unit.reviewMetadata.at(-1)?.actorId,"founder-test");
    }
    units=mergeUnits(units,updates);
    assert.equal(batchReport(entry,units,at).published,released);
  }
  assert.ok(chunks>=4);assert.equal(released,entry.seeds.length);
  assert.deepEqual(units.filter(u=>!entry.manifest.requiredUnitIds.includes(u.id)),other);
  assert.equal(publishedUnits(units,entry.manifest.subjectId,entry.manifest.language,at).length,released);
  const done=batchReport(entry,units,at);
  assert.deepEqual(publishBatchChunk(entry,units,publishCommand(done),"founder-test",at),[]);
  assert.equal(done.approved,0);assert.equal(done.publicationReady,false);
});

test("concurrent edits stop later publication chunks and retain accurate partial release counts", () => {
  const entry=BATCH_CATALOG.find(b=>b.seeds.length>=274)!;
  const initial=approvedFixture(entry), first=batchReport(entry,initial,at);
  const updates=publishBatchChunk(entry,initial,publishCommand(first),"founder-test",at);
  const current=mergeUnits(initial,updates), report=batchReport(entry,current,at);
  const pending=current.find(u=>u.status==="approved")!;pending.revision++;
  assert.throws(()=>publishBatchChunk(entry,current,publishCommand(report),"founder-test",at),/changed/);
  pending.payload.body+=" Concurrent modification.";
  const changed=batchReport(entry,current,at);
  assert.throws(()=>publishBatchChunk(entry,current,publishCommand(changed),"founder-test",at),/not publication-ready/);
  assert.equal(changed.published,80);assert.equal(changed.changedSinceAudit,1);
  assert.equal(current.filter(u=>u.status==="published").length,80);
});

test("publication write bound includes atomic archives of replaced versions", () => {
  const originalEntry=fixtureBatch(structuredClone(BATCH_CATALOG[0].seeds.slice(0,41)));
  let units=approvedFixture(originalEntry);
  let report=batchReport(originalEntry,units,at);
  units=mergeUnits(units,publishBatchChunk(originalEntry,units,publishCommand(report),"founder-test",at));
  const originals=structuredClone(units);
  for(const old of originals){
    units=mergeUnits(units,transition(units,old.id,{operation:"edit",expectedRevision:old.revision,
      note:"Reviewed replacement with additional explanation",acknowledgedWarnings:[],
      payload:{...old.payload,body:old.payload.body+" Қосымша түсіндірме."},
      ...(old.answerModel?{answerModel:old.answerModel}:{})},{id:"founder-test",kind:"founder"},at));
  }
  const replacementEntry=fixtureBatch(units.filter(u=>u.status==="needs_review"),"replacement-fixture");
  report=batchReport(replacementEntry,units,at);
  units=mergeUnits(units,approveBatchChunk(replacementEntry,units,publishCommand(report),"founder-test",at));
  report=batchReport(replacementEntry,units,at);
  const first=publishBatchChunk(replacementEntry,units,publishCommand(report),"founder-test",at);
  assert.equal(first.length,80);assert.equal(first.filter(u=>u.status==="published").length,40);
  assert.equal(first.filter(u=>u.status==="archived").length,40);
  units=mergeUnits(units,first);report=batchReport(replacementEntry,units,at);
  assert.equal(report.approved,1);assert.equal(report.publicationReady,true);
  const final=publishBatchChunk(replacementEntry,units,publishCommand(report),"founder-test",at);
  assert.equal(final.length,2);
  units=mergeUnits(units,final);
  assert.equal(units.filter(u=>u.status==="published").length,41);
  for(const old of originals)assert.equal(contentDigest(units.find(u=>u.id===old.id)!),contentDigest(old));
});
