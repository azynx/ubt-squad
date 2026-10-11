import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { HISTORY_BATCH_B_DEFINITIONS, HISTORY_BATCH_C_DEFINITIONS, HISTORY_BC_COMPATIBILITY, historyBCSkillId } from "../src/curriculum/historyBatchBC";
import { historyPackSlots } from "../src/curriculum/historyCourse";
import { INTERNAL_SKILLS, internalSkill, LEGACY_TOPIC_CROSSWALK } from "../src/curriculum/skills";
import { BATCH_CATALOG } from "../server/contentFactory/batchCatalog.generated";
import { contentDigest, hubUnit, validateUnit, buildDuplicateIndex } from "../server/contentFactory/validation";
import { batchReport, approveBatchChunk, publishBatchChunk } from "../server/contentFactory/batches";
import { publishedUnits } from "../server/contentFactory/provider";
import { gradeSubmission, isAssessment } from "../src/features/subjectHub/contentValidation";
import { sessionEvidence } from "../src/features/subjectHub/sessionEvidence";
import { AncientHistoryVisual } from "../src/features/historySources/AncientHistoryVisual";
import { ancientContentErrors } from "../src/features/historySources/batchA";
import { batchBCSources } from "../src/features/historySources/batchBC";
import resourcePin from "../src/features/historySources/batchBCResourcePin.json";
import assets from "../src/features/historySources/batchBCAssets.json";
import {canRenderHistoryAsset} from "../src/features/historySources/policy";
import {historyAsset} from "../src/features/historySources/registry";
import {historyBCVisualCoverage} from "../src/features/historySources/batchBCVisualCoverage";
const at="2026-10-11T12:00:00Z",all=BATCH_CATALOG.flatMap(e=>e.seeds),index=buildDuplicateIndex(all);
const entries=BATCH_CATALOG.filter(e=>['history-b','history-c'].includes(e.manifest.key));
for(const [batch,defs,count,visual] of [["B",HISTORY_BATCH_B_DEFINITIONS,355,155],["C",HISTORY_BATCH_C_DEFINITIONS,318,138]] as const){
 const entry=entries.find(e=>e.manifest.batchId===batch)!;
 test(`History ${batch}: frozen roster matches every current profile slot; all keys grade correctly`,()=>{
  assert.equal(entry.seeds.length,count);assert.equal(entry.manifest.requiredSkillIds.length,defs.length);
  assert.deepEqual(new Set(entry.manifest.requiredUnitIds),new Set(entry.seeds.map(u=>u.id)));
  assert.equal(entry.seeds.filter(u=>u.payload.ancientVisual).length,visual);
  for(const d of defs){
   const pack=entry.seeds.filter(u=>u.skillId===historyBCSkillId(d.id)),slots=historyPackSlots(d);
   assert.equal(pack.length,slots.length,d.id);
   for(const [i,u] of pack.entries()){
    assert.equal(u.payload.historyStage,slots[i].stage);assert.equal(u.learningAction,slots[i].action);assert.equal(u.proofType,slots[i].proofType);assert.equal(u.recipeAction,slots[i].recipeAction);assert.equal(!!u.payload.ancientVisual,slots[i].requiresVisual);
    assert.deepEqual(validateUnit(u,all,at,index).errors,[],u.id);
    assert.equal(u.status,"needs_review");assert.deepEqual(u.reviewMetadata,[]);
    assert.equal(u.payload.sourceReferences?.length,1);assert.equal(batchBCSources[u.payload.sourceReferences![0]].scope,d.id);
    if(isAssessment(hubUnit(u))){
     assert.equal(u.payload.body,u.payload.prompt,"Pre-answer solution leakage");
     const selected=u.payload.acceptedAnswers?[u.payload.acceptedAnswers[0]]:u.payload.correctAnswerIds!;
     assert.equal(gradeSubmission(hubUnit(u),{unitId:u.id,selected,responseTimeMs:1234}),true,u.id);
     if(u.payload.options){for(const option of u.payload.options.filter(o=>!selected.includes(o.id)))assert.equal(gradeSubmission(hubUnit(u),{unitId:u.id,selected:[option.id],responseTimeMs:1234}),false,u.id);}
    }
   }
  }
 });
 test(`History ${batch}: audit digests are exact but editorial blockers prevent approval and publication`,()=>{
  const audit=JSON.parse(readFileSync(entry.manifest.auditFile,"utf8"));
  assert.equal(audit.units.length,count);assert.ok(audit.unresolvedBlockers.length);assert.equal(audit.approvalGranted,false);assert.equal(audit.publicationGranted,false);
  for(const u of entry.seeds)assert.equal(audit.units.find((a:any)=>a.id===u.id)?.contentDigest,contentDigest(u));
  const report=batchReport(entry,all,at,index);
  assert.equal(report.auditedUnits,count);assert.equal(report.digestMatches,count);assert.equal(report.changedSinceAudit,0);assert.equal(report.needsReview,count);assert.equal(report.approvalReady,false);assert.equal(report.publicationReady,false);
  const command={reviewToken:report.reviewToken,note:"This command must fail with unresolved editorial blockers",acknowledgedWarnings:report.warnings};
  assert.throws(()=>approveBatchChunk(entry,all,command,"founder-fixture",at),/ready|block/i);
  assert.throws(()=>publishBatchChunk(entry,all,command,"founder-fixture",at),/ready|block/i);
 });
 test(`History ${batch}: drafts never leak into student feed or learningEvents`,()=>{
  assert.deepEqual(publishedUnits(entry.seeds,"history","kk",at),[]);
  const u=entry.seeds.find(u=>u.learningAction==="apply")!;
  assert.throws(()=>sessionEvidence("student",{sessionId:"fixture-session-123",unitIds:[u.id],submissions:[{unitId:u.id,selected:u.payload.correctAnswerIds!,responseTimeMs:1200}]},[hubUnit(u)],at));
 });
 test(`History ${batch}: every original diagram renders meaningful authored panels and authenticity/source disclosure`,()=>{
  for(const d of defs){const u=entry.seeds.find(u=>u.skillId===historyBCSkillId(d.id)&&u.payload.ancientVisual)!;
   const html=renderToStaticMarkup(createElement(AncientHistoryVisual,{content:u.payload,language:"kk"}));
   assert.ok(html.includes('data-history-evidence="'+d.id+'"'),d.id);assert.ok(html.includes("ⓘ"));assert.ok(html.includes("Түпнұсқа")||html.includes("түпнұсқа"));assert.ok(html.includes("#page="));
   const pictured=["otrar_defence","medieval_city_culture","late_medieval_trade","medieval_market_trade","silk_road_significance","culture_13_15_comparison","ancient_turkic_writing","turkic_spiritual_culture","islam_spread","medieval_traveller_accounts","kazakh_sources_18"].includes(d.id);
   assert.equal(html.includes('<img'),pictured,"Licensed photographs only in explicitly supported skills");
  }
 });
}
test("B/C scope versions preserve legacy identities, mappings and unrelated subject content",()=>{
 assert.equal(INTERNAL_SKILLS.length,new Set(INTERNAL_SKILLS.map(s=>s.skillId)).size);
 const collisions=HISTORY_BC_COMPATIBILITY.filter(c=>c.decision==='new_scope_version_preserve_legacy');
 assert.deepEqual(collisions.map(c=>c.plannedSkillId.split('/').at(-1)).sort(),['kazakh_ethnogenesis','khanate_foundation','kipchak_khanate']);
 for(const c of collisions){assert.ok(internalSkill(c.plannedSkillId)?.legacyTopicId);assert.ok(internalSkill(c.activeSkillId));assert.notEqual(c.plannedSkillId,c.activeSkillId);assert.equal(c.oldUnitReparenting,false);assert.equal(c.legacyEvidenceTransfer,false);assert.equal(c.questionRemapping,false);}
 assert.deepEqual(LEGACY_TOPIC_CROSSWALK.kipchak_khanate,['07']);assert.deepEqual(LEGACY_TOPIC_CROSSWALK.khanate_foundation,['11']);assert.deepEqual(LEGACY_TOPIC_CROSSWALK.kazakh_ethnogenesis,['10']);
 const required=entries.flatMap(e=>e.manifest.requiredUnitIds);assert.equal(new Set(required).size,673);
 assert.ok(required.every(id=>!BATCH_CATALOG.filter(e=>!entries.includes(e)).some(e=>e.manifest.requiredUnitIds.includes(id))));
});
test("source pin and authoring hash remain reproducible; cross-skill source substitution is rejected",()=>{
 const ledger=JSON.parse(readFileSync('server/contentFactory/data/history-bc-source-ledger.json','utf8'));
 assert.match(ledger.textbook.sha256,/^[a-f0-9]{64}$/);assert.equal(ledger.authoringSha256,createHash('sha256').update(readFileSync('server/contentFactory/data/history-bc-authoring.txt')).digest('hex'));
 const u=structuredClone(hubUnit(entries[0].seeds[0]));u.content.sourceReferences=['bc_khanate_foundation'];assert.ok(ancientContentErrors(u).includes('Unknown/missing ancient sources'));
});
test("B/C media are local, digest-bound and correctly qualified; source/resource drift fails closed",()=>{
 assert.equal(assets.length,7);
 for(const a of assets){
  assert.ok(canRenderHistoryAsset(historyAsset(a.id)),a.id);
  assert.equal(a.sha256,createHash('sha256').update(readFileSync('public'+a.localFilename)).digest('hex'),a.id);
  assert.ok(a.sourcePage.startsWith('https://commons.wikimedia.org/wiki/File:'));
 }
 for(const f of resourcePin.files){const bytes=/\.(ts|tsx|json|css)$/.test(f.path)?readFileSync(f.path,'utf8').replace(/\r\n/g,'\n'):readFileSync(f.path);assert.equal(f.sha256,createHash('sha256').update(bytes).digest('hex'),f.path);}
 const u=structuredClone(hubUnit(entries[0].seeds.find(u=>u.payload.ancientVisual)!));
 u.content.ancientVisual!.resourceDigest='0'.repeat(64);
 assert.ok(ancientContentErrors(u).includes('History B/C visual resources changed since unit revision'));
 assert.deepEqual(historyBCVisualCoverage('late_medieval_trade',['museum_artifact']).missing,['museum_artifact']);
 assert.deepEqual(historyBCVisualCoverage('ancient_turkic_writing',['inscription','document']).missing,['inscription','document']);
 assert.deepEqual(historyBCVisualCoverage('desht_qipchaq_geography',['modern_map','territory_change']).missing,['territory_change']);
});
test("explicit factual reviews cover only named unchanged revisions; authored tasks are not blanket approval",()=>{
 const ledger=JSON.parse(readFileSync('server/contentFactory/data/history-bc-factual-review.json','utf8'));
 assert.equal(ledger.records.length,35);
 for(const r of ledger.records){const u=entries.flatMap(e=>e.seeds).find(u=>u.id===r.id)!;assert.equal(r.contentDigest,contentDigest(u));assert.equal(r.editorialApproval,false);assert.ok(r.reviewNote.length>50);}
 assert.equal(entries.flatMap(e=>e.seeds).filter(u=>!ledger.records.some((r:any)=>r.id===u.id)).length,638);
 const tasks=entries.flatMap(e=>e.seeds).filter(u=>['TRANSFER','CHALLENGE'].includes(u.payload.historyStage??''));
 assert.equal(tasks.length,154);assert.equal(new Set(tasks.map(u=>u.payload.prompt)).size,154);
});
