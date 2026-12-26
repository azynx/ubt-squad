import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
import unitsJson from "../server/contentFactory/data/history-batch-a.json";
import assets from "../src/features/historySources/batchAAssets.json";
import { HISTORY_BATCH_A_COMPATIBILITY, HISTORY_BATCH_A_DEFINITIONS, batchASkillId } from "../src/curriculum/historyBatchA";
import { historyPackSlots } from "../src/curriculum/historyCourse";
import { validateUnit, contentDigest, buildDuplicateIndex } from "../server/contentFactory/validation";
import { publishedUnits } from "../server/contentFactory/provider";
import { batchASources } from "../src/features/historySources/batchA";
import type { FactoryUnit } from "../server/contentFactory/types";
const units=unitsJson as unknown as FactoryUnit[], at="2026-10-10T10:00:00Z", errors:string[]=[];
const path="server/contentFactory/data/history-batch-a-audit.json";
const index=buildDuplicateIndex(units);
for(const u of units){errors.push(...validateUnit(u,units,at,index).errors.map(e=>u.id+": "+e));if(u.status!=="needs_review"||u.reviewMetadata.length)errors.push("Publication/review receipt drift: "+u.id);}
for(const d of HISTORY_BATCH_A_DEFINITIONS){const actual=units.filter(u=>u.skillId===batchASkillId(d.id));if(actual.length!==historyPackSlots(d).length)errors.push("Pack drift "+d.id);}
if(units.length!==274||new Set(units.map(u=>u.id)).size!==274)errors.push("Unit inventory drift");
if(publishedUnits(units,"history","kk",at).length)errors.push("Draft publication leak");
for(const a of assets){const file=readFileSync("public"+a.localFilename);if(createHash("sha256").update(file).digest("hex")!==a.sha256)errors.push("Media drift: "+a.id);}
const issues=[
 {category:"chronology_contract",count:11,resolution:"Rewrote second APPLY rows as actual period/order tasks; keys and feedback rechecked."},
 {category:"irrelevant_distractors",count:8,resolution:"Replaced modern decoration/industry distractions with context, period and attribution misconceptions."},
 {category:"visual_content_agreement",count:8,resolution:"Replaced universal pot motifs with relevant tool, microlith, hearth, mound, garment, animal and weapon diagrams."},
 {category:"recall_source_leakage",count:1,resolution:"Sources hidden until answer; recall has no diagram."},
 {category:"option_id_key_leakage",count:1,resolution:"IDs assigned after option rotation; correct IDs vary with visible positions."},
 {category:"implementation_text_in_lesson",count:1,resolution:"Removed discussion of inherited statistics from Bronze learning text."},
 {category:"feedback_after_distractor_edit",count:3,resolution:"Feedback updated to match new distractors instead of obsolete modern decoration examples."},
 {category:"kazakh_copy",count:1,resolution:"Replaced English period-photography term in Kazakh feedback."},
 {category:"factory_apply_proof_validation",count:1,resolution:"Allow only History APPLY chronology/cause_effect; recipe proof validation retained."},
 {category:"preview_date_format",count:1,resolution:"Client uses required YYYY-MM-DD curriculum evaluation date."},
 {category:"selected_skill_restore",count:1,resolution:"Preserve selected History skill after session return."},
 {category:"css_import_precedence",count:1,resolution:"Ancient stylesheet import moved before rules."},
 {category:"review_receipt_copy",count:1,resolution:"Private session copy distinguishes editorial receipts from learningEvents, XP and founder approval."},
 {category:"source_panel_contrast",count:1,resolution:"Source panels use a dark surface for readable cyan links and white text in the cream lesson shell."},
 {category:"first_humans_visual_caption",count:1,resolution:"Prompt names the actual tool/layer/region panels rather than an unpictured bone panel."},
];
const checks=["facts and source scope","period/chronology (no invented precise dates)","names and terminology","geography (regional markers only)","question/key/feedback correspondence","plausible distractors","source interpretation and uncertainty","duplicate and template resemblance","visual/content correspondence","authenticity and local media provenance","pre-answer leakage"];
if(process.argv.includes("--record-editorial-audit")){
  // Used only after the separate agent editorial reading pass. Structural checks
  // alone never generate founder approval or a human-historian review claim.
  if(errors.length)throw new Error(errors.join("\n"));
  writeFileSync(path,JSON.stringify({batch:"A",baseMain:"9a88296",reviewer:"Codex separate agent editorial pass; not an independent human historian",reviewedAt:"2026-10-10",approvalGranted:false,publicationGranted:false,checks,issues,issuesFound:issues.reduce((n,x)=>n+x.count,0),issuesFixed:issues.reduce((n,x)=>n+x.count,0),unresolvedBlockers:[],units:units.map(u=>({id:u.id,contentDigest:contentDigest(u),sourceReferences:u.provenance.sourceReferences,stage:u.payload.historyStage,editorialState:"agent_audited_needs_founder_review"}))},null,2)+"\n");
}
if(!existsSync(path))errors.push("Missing separate editorial audit");
else{
 const audit=JSON.parse(readFileSync(path,"utf8"));
 if(audit.units.length!==274||audit.approvalGranted||audit.publicationGranted)errors.push("Invalid audit scope/gate");
 for(const u of units)if(!audit.units.some((a:any)=>a.id===u.id&&a.contentDigest===contentDigest(u)))errors.push("Editorial audit stale: "+u.id);
}
if(errors.length){console.error(errors.join("\n"));process.exitCode=1;}
else{
 const audit=JSON.parse(readFileSync(path,"utf8"));
 const counts={skills:33,plannedUnits:274,generated:units.length,validated:units.length,agentEditoriallyAudited:audit.units.length,visualBearing:units.filter(u=>u.payload.ancientVisual).length,licensedReusableAssets:assets.length,originalDiagramModels:33,draftOnlyAssets:0,issuesFound:audit.issuesFound,issuesFixed:audit.issuesFixed,unresolvedBlockers:0,approved:0,published:0,status:"needs_review"};
 mkdirSync("docs/content-factory/history-batch-a",{recursive:true});
 writeFileSync("docs/content-factory/history-batch-a/production-audit.json",JSON.stringify({counts,compatibility:HISTORY_BATCH_A_COMPATIBILITY,sources:batchASources,reviewLimitations:"Agent source/editorial audit; founder review pending. Browser auth and Firestore transport isolated. No production Firestore writes or deployment."},null,2)+"\n");
 console.log("PASS History Batch A: "+JSON.stringify(counts));
}
