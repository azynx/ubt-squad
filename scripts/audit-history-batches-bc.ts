import { readFileSync, writeFileSync } from "node:fs";
import { HISTORY_BATCH_B_DEFINITIONS, HISTORY_BATCH_C_DEFINITIONS, historyBCSkillId } from "../src/curriculum/historyBatchBC";
import { historyPackSlots } from "../src/curriculum/historyCourse";
import { contentDigest, validateUnit, buildDuplicateIndex } from "../server/contentFactory/validation";
import type { FactoryUnit } from "../server/contentFactory/types";
import {historyBCVisualCoverage} from "../src/features/historySources/batchBCVisualCoverage";

/** Record actual findings, not a fabricated successful editorial audit. No Firestore imports. */
const findings=JSON.parse(readFileSync("server/contentFactory/data/history-bc-editorial-findings.json","utf8"));
const factualReviews=JSON.parse(readFileSync("server/contentFactory/data/history-bc-factual-review.json","utf8")).records;
const at="2026-10-11T12:00:00Z";
const all=["a","b","c"].flatMap(batch=>JSON.parse(readFileSync(`server/contentFactory/data/history-batch-${batch}.json`,"utf8")) as FactoryUnit[]);
const math=["a","b","c"].flatMap(batch=>JSON.parse(readFileSync(`server/contentFactory/data/math-batch-${batch}-drafts.json`,"utf8")) as FactoryUnit[]);
const index=buildDuplicateIndex([...all,...math]);
for(const [batch,defs] of [["B",HISTORY_BATCH_B_DEFINITIONS],["C",HISTORY_BATCH_C_DEFINITIONS]] as const){
 const lower=batch.toLowerCase(), path=`server/contentFactory/data/history-batch-${lower}.json`;
 const units=JSON.parse(readFileSync(path,"utf8")) as FactoryUnit[];
 const errors:string[]=[];
 for(const d of defs){
   const pack=units.filter(u=>u.skillId===historyBCSkillId(d.id));
   const slots=historyPackSlots(d);
   if(pack.length!==slots.length)errors.push(`Incomplete profile ${d.id}`);
   pack.forEach((u,i)=>{if(u.payload.historyStage!==slots[i].stage||u.learningAction!==slots[i].action||u.proofType!==slots[i].proofType||u.recipeAction!==slots[i].recipeAction||Boolean(u.payload.ancientVisual)!==slots[i].requiresVisual)errors.push(`Slot mismatch ${u.id}`);});
 }
 for(const u of units){u.validationResults=validateUnit(u,[...all,...math],at,index);errors.push(...u.validationResults.errors.map(e=>`${u.id}: ${e}`));if(u.status!=="needs_review"||u.reviewMetadata.length)errors.push(`Private gate drift ${u.id}`);if(u.validationResults.duplicateIds.length||u.validationResults.nearDuplicateIds.length)errors.push(`Fingerprint duplicate ${u.id}`);}
 if(errors.length)throw Error(errors.join("\n"));
 writeFileSync(path,JSON.stringify(units,null,2)+"\n");
 const visualCoverage=defs.map(d=>({skillId:historyBCSkillId(d.id),requirements:d.visualRequirements,...historyBCVisualCoverage(d.id,d.visualRequirements)}));
 const visualGaps=visualCoverage.filter(c=>c.missing.length).map(c=>({skillId:c.skillId,requirements:c.missing}));
 const completed=units.filter(u=>factualReviews.some((r:any)=>r.id===u.id&&r.contentDigest===contentDigest(u)));
 const blockers=findings.findings.filter((f:any)=>!f.affectedSlugs||defs.some(d=>f.affectedSlugs.includes(d.id))).map((f:any)=>({id:f.id,description:f.description,resolutionRequired:f.resolutionRequired,...(f.id==="visual-coverage"?{gaps:visualGaps}:{}),...(f.affectedSlugs?{skills:f.affectedSlugs.filter((id:string)=>defs.some(d=>d.id===id))}:{})}));
 const audit={batch,subjectId:"history",language:"kk",reviewedAt:findings.reviewedAt,reviewer:findings.reviewer,auditState:"blocked_editorial_review_incomplete",approvalGranted:false,publicationGranted:false,unresolvedBlockers:blockers,checks:{structural:"pass",exactProfileCoverage:"pass",keysAndGrading:"tested separately",fingerprintDuplicates:"pass",factualAccuracy:"partial_source_review_not_complete",chronology:"conservative_draft_pending_editorial_review",distractorQuality:"pending",conceptualNearDuplicates:"pending",visualRequirements:"incomplete",kazakhLanguage:"pending_editorial_review",provenance:"textbook_hash_and_page_ranges_pinned"},units:units.map(u=>({id:u.id,contentDigest:contentDigest(u),stage:u.payload.historyStage,sourceReferences:u.provenance.sourceReferences,editorialState:"structurally_checked_pending_editorial",unresolvedBlockerIds:blockers.map((b:any)=>b.id)}))};
 for(const row of audit.units){const review=factualReviews.find((r:any)=>r.id===row.id&&r.contentDigest===row.contentDigest);Object.assign(row,{factualState:review?"completed_for_recorded_revision":"pending_claim_review",factualReview:review??null});if(review)row.unresolvedBlockerIds=row.unresolvedBlockerIds.filter((id:string)=>id!=="factual-review-completion");}
 const authored=units.filter(u=>["TRANSFER","CHALLENGE"].includes(u.payload.historyStage??""));
 const substantive=units.filter(u=>u.payload.ancientVisual&&historyBCVisualCoverage(u.payload.ancientVisual.diagramId,[]).available.some(v=>!["timeline","comparison","cause_effect"].includes(v)));
 const count=(category:string)=>units.filter(u=>u.payload.ancientVisual&&historyBCVisualCoverage(u.payload.ancientVisual.diagramId,[]).available.includes(category)).length;
 audit.checks.factualAccuracy=`${completed.length}/${units.length} explicit digest-bound unit reviews; remaining claims pending`;
 writeFileSync(`server/contentFactory/data/history-batch-${lower}-audit.json`,JSON.stringify(audit,null,2)+"\n");
 writeFileSync(`docs/content-factory/history-batch-${lower}/visual-coverage.json`,JSON.stringify(visualCoverage,null,2)+"\n");
 writeFileSync(`docs/content-factory/history-batch-${lower}/production-audit.json`,JSON.stringify({skills:defs.length,units:units.length,visualBearingUnits:units.filter(u=>u.payload.ancientVisual).length,realVisualUnits:substantive.length,maps:count("modern_map"),figures:count("figure"),documents:count("document"),artifactPhotos:count("artifact_photo"),museumArtifacts:count("museum_artifact"),inscriptionReplicaPhotos:count("inscription_replica"),sitePhotos:count("modern_site_photo"),dynastyTrees:count("dynasty_tree"),culturePanels:count("culture_panel"),transferReviewed:completed.filter(u=>u.payload.historyStage==="TRANSFER").length,challengeReviewed:completed.filter(u=>u.payload.historyStage==="CHALLENGE").length,otherDiagramUnits:units.filter(u=>u.payload.ancientVisual).length-substantive.length,individuallyAuthoredTransfer:authored.filter(u=>u.payload.historyStage==="TRANSFER").length,individuallyAuthoredChallenge:authored.filter(u=>u.payload.historyStage==="CHALLENGE").length,completedFactualAudits:completed.length,pendingFactualAudits:units.length-completed.length,completedSourceSpecificStageReviews:completed.filter(u=>["TRANSFER","CHALLENGE"].includes(u.payload.historyStage??"")).length,digestsRecorded:units.length,approved:0,published:0,approvalReady:false,unresolvedBlockers:blockers},null,2)+"\n");
 console.log(`${batch}: structure PASS, ${units.length} digests recorded; editorial audit BLOCKED (${blockers.length} categories, ${visualGaps.length} skills missing visual requirements).`);
}
