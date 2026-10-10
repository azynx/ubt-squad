import assert from "node:assert/strict";
import test from "node:test";
import data from "../server/contentFactory/data/history-batch-a.json";
import { HISTORY_BATCH_A_DEFINITIONS, HISTORY_BATCH_A_SKILLS, batchASkillId, HISTORY_BATCH_A_VERSIONED_SLUGS } from "../src/curriculum/historyBatchA";
import { INTERNAL_SKILLS, internalSkill } from "../src/curriculum/skills";
import { historyPackSlots } from "../src/curriculum/historyCourse";
import { validateUnit, buildDuplicateIndex, hubUnit, contentDigest } from "../server/contentFactory/validation";
import { publishedUnits } from "../server/contentFactory/provider";
import { gradeSubmission, isAssessment } from "../src/features/subjectHub/contentValidation";
import { sessionEvidence } from "../src/features/subjectHub/sessionEvidence";
import { historyReviewReceipt } from "../server/contentFactory/historyReview";
import assets from "../src/features/historySources/batchAAssets.json";
import audit from "../server/contentFactory/data/history-batch-a-audit.json";
import { canRenderHistoryAsset } from "../src/features/historySources/policy";
import { historyAsset } from "../src/features/historySources/registry";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import type { FactoryUnit } from "../server/contentFactory/types";
const all=data as unknown as FactoryUnit[], at="2026-10-10T10:00:00Z";
test("all 33 existing packs materialize exact 274 slots with validated answers and source provenance",()=>{
  assert.equal(HISTORY_BATCH_A_SKILLS.length,33);assert.equal(all.length,274);
  assert.equal(new Set(all.map(u=>u.id)).size,274);
  const index=buildDuplicateIndex(all);
  for(const d of HISTORY_BATCH_A_DEFINITIONS){
    const units=all.filter(u=>u.skillId===batchASkillId(d.id)), slots=historyPackSlots(d);
    assert.equal(units.length,slots.length,d.id);
    for(const [i,u] of units.entries()){
      assert.equal(u.payload.historyStage,slots[i].stage);assert.equal(u.proofType,slots[i].proofType);
      assert.equal(Boolean(u.payload.ancientVisual),slots[i].requiresVisual);
      assert.deepEqual(validateUnit(u,all,at,index).errors,[],u.id);
      assert.ok(u.provenance.sourceReferences.length);assert.equal(u.language,"kk");assert.equal(u.status,"needs_review");
      assert.deepEqual(u.reviewMetadata,[]);
      const h=hubUnit(u);
      if(isAssessment(h)){
        assert.equal(u.payload.body,u.payload.prompt,"No pre-answer explanation leakage");
        const selected=h.contentType==="short_answer"?[h.content.acceptedAnswers![0]]:h.content.correctAnswerIds!;
        assert.equal(gradeSubmission(h,{unitId:h.id,selected,responseTimeMs:1234}),true);
        if(h.contentType!=="short_answer") assert.equal(gradeSubmission(h,{unitId:h.id,selected:[h.content.options!.find(o=>!selected.includes(o.id))!.id],responseTimeMs:2345}),false);
      }
    }
  }
  assert.equal(all.filter(u=>u.payload.ancientVisual).length,109);
});
test("four scope collisions version safely; no legacy evidence or canonical questions assigned",()=>{
  assert.equal(new Set(INTERNAL_SKILLS.map(s=>s.skillId)).size,INTERNAL_SKILLS.length);
  for(const slug of HISTORY_BATCH_A_VERSIONED_SLUGS){assert.ok(internalSkill('history@2026/skill/'+slug)?.legacyTopicId);assert.ok(internalSkill(batchASkillId(slug)));}
  assert.ok(HISTORY_BATCH_A_SKILLS.every(s=>!s.legacyTopicId));assert.ok(all.every(u=>!u.canonicalQuestionId));
});
test("drafts never appear in ordinary published feed or create student evidence",()=>{
  assert.deepEqual(publishedUnits(all,"history","kk",at),[]);
  const u=all[2],h=hubUnit(u),r={sessionId:"12345678-test-session",unitIds:[u.id],submissions:[{unitId:u.id,selected:u.payload.correctAnswerIds!,responseTimeMs:4567}]};
  assert.throws(()=>sessionEvidence("student",r,[h],at));
  const review=historyReviewReceipt({...r,digests:{[u.id]:contentDigest(u)}},all,"founder",at);
  assert.equal(review.learningEventsWritten,0);assert.equal(review.approvalGranted,false);assert.equal(review.answers[0].correct,true);
  assert.throws(()=>historyReviewReceipt({...r,digests:{[u.id]:"stale"}},all,"founder",at),/changed/);
});
test("three actual local optimized photographs retain checked provenance and ShareAlike",()=>{
  assert.equal(assets.length,3);
  for(const a of assets){assert.ok(canRenderHistoryAsset(historyAsset(a.id)));assert.equal(a.depictionKind,"modern_photo");assert.ok(a.license.startsWith("CC BY-SA"));assert.ok(a.sourcePage&&a.creator&&a.licenseUrl&&a.changes);const bytes=readFileSync('public'+a.localFilename);assert.equal(bytes.length,a.bytes);assert.equal(createHash('sha256').update(bytes).digest('hex'),a.sha256);assert.ok(bytes.length<250000);}
});
test("separate agent editorial audit covers every current digest without granting founder approval",()=>{
  assert.equal(audit.units.length,274);assert.equal(audit.approvalGranted,false);assert.equal(audit.publicationGranted,false);
  for(const u of all)assert.equal(audit.units.find(a=>a.id===u.id)?.contentDigest,contentDigest(u),u.id);
});
