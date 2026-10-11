import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {buildDuplicateIndex,validateUnit,contentDigest} from '../server/contentFactory/validation';
import {MATH_SKILL_DEFINITIONS,mathSkillId,MATH_PACK_SLOTS} from '../src/curriculum/mathCourse';
import {MATH_GEOMETRY_SCOPE,MATH_GEOMETRY_SCOPE_SOURCE,reviewedGeometryScope} from '../src/curriculum/mathGeometryScope';
import {BATCH_CATALOG} from '../server/contentFactory/batchCatalog.generated';
import {geometryErrors,assessmentGeometryErrors} from '../src/features/subjectHub/geometry/model';
import type {FactoryUnit} from '../server/contentFactory/types';
import type {BatchManifest} from '../server/contentFactory/batchTypes';
const at='2026-10-11T12:00:00Z';
const read=(file:string)=>JSON.parse(readFileSync(file,'utf8'));
const write=(file:string,value:unknown)=>writeFileSync(file,JSON.stringify(value,null,2)+'\n');
const semantic=read('docs/math-course/batches-de-semantic-audit.json');
const geometry=read('docs/math-course/batches-de-geometry-audit.json');
if(semantic.assessments!==464 || semantic.errors.length || geometry.checked!==137 || geometry.errors.length) throw Error('Incomplete independent audits');
const existing=BATCH_CATALOG.filter(b=>!['math-d','math-e'].includes(b.manifest.key)).flatMap(b=>b.seeds);
const d:FactoryUnit[]=read('server/contentFactory/data/math-batch-d-drafts.json'),e:FactoryUnit[]=read('server/contentFactory/data/math-batch-e-drafts.json');
const all=[...existing,...d,...e],index=buildDuplicateIndex(all);
const summaries:Record<string,any>={};
for(const [batch,units,codes,count,visualCount] of [['d',d,['14','15'],30,68],['e',e,['16','17','18'],28,69]] as const) {
 const root=`docs/math-course/batch-${batch}-review`;
 const unitsFile=`server/contentFactory/data/math-batch-${batch}-drafts.json`;
 const fileSha=createHash('sha256').update(readFileSync(unitsFile,'utf8').replace(/\r\n/g,'\n')).digest('hex');
 const arithmetic=read(`${root}/independent-audit.json`);
 if([semantic.factoryFileSha256[batch],geometry.factoryFileSha256[batch],arithmetic.factoryFileSha256].some(h=>h!==fileSha) || arithmetic.errors.length) throw Error('Stale audit '+batch);
 const defs=MATH_SKILL_DEFINITIONS.filter(d=>(codes as readonly string[]).includes(d.topic));
 const requiredSkillIds=defs.map(d=>mathSkillId(d.id));
 const requiredUnitIds=defs.flatMap(d=>MATH_PACK_SLOTS.map((_,i)=>`cf_math_${batch}_${d.id}_${String(i+1).padStart(2,'0')}_v1`));
 if(defs.length!==count || units.length!==count*10 || new Set(units.map(u=>u.id)).size!==units.length || requiredUnitIds.some(id=>!units.some(u=>u.id===id))) throw Error('Missing frozen scope');
 for(const u of units) {
  const validation=validateUnit(u,all,at,index);
  if(validation.errors.length || validation.duplicateIds.length || validation.nearDuplicateIds.length) throw Error(u.id+JSON.stringify(validation));
  if(u.status!=='needs_review' || u.language!=='kk' || u.reviewMetadata.some(r=>r.operation!=='edit') || !requiredSkillIds.includes(u.skillId)) throw Error('Unexpected release/scope');
  const v=u.payload.visual;
  if(v?.kind==='geometry' && (geometryErrors(v.diagram).length || (u.learningAction!=='learn' && assessmentGeometryErrors(v.diagram).length))) throw Error('Unsafe diagram '+u.id);
 }
 const mapping=defs.map(d=>({skillId:mathSkillId(d.id),officialTopicId:`math@2026/topic/${d.topic}`,reviewed:reviewedGeometryScope(d.id,d.topic),...MATH_GEOMETRY_SCOPE[d.id]}));
 if(mapping.some(r=>!r.reviewed)) throw Error('Unresolved alignment');
 const summary={batch:batch.toUpperCase(),skills:count,generated:units.length,validated:units.length,editoriallyAudited:units.length,visualUnits:units.filter(u=>u.payload.visual).length,independentArithmeticAudit:arithmetic.assessmentsChecked,independentProblemFactAudit:units.length*8/10,unresolvedIssues:[],approved:0,published:0,status:'needs_review',readiness:'READY_FOR_FOUNDER_APPROVAL',factoryFileSha256:fileSha};
 if(summary.visualUnits!==visualCount) throw Error('Visual ledger mismatch');
 summaries[batch.toUpperCase()]=summary;
 const ledger=units.map(u=>({id:u.id,version:u.version,revision:u.revision,contentDigest:contentDigest(u),outcome:'assistant_editorially_audited',checks:['math_and_exact_key','KK_language_and_feedback','skill_topic_alignment','plausible_distractors','slot_variation_and_difficulty','geometry_or_no_diagram_needed','cross_batch_duplicates'],problemFactReference:u.learningAction==='learn'?null:semantic.checks.find((r:any)=>r.id===u.id),geometryReference:u.payload.visual?geometry.checks.find((r:any)=>r.id===u.id):null}));
 write(`${root}/summary.json`,summary);
 write(`${root}/editorial-audit.json`,{scope:'Assistant editorial review of every unit. Automated checks do not confer founder approval. No approve/publish operations or production Firestore writes.',...summary,mappingSource:MATH_GEOMETRY_SCOPE_SOURCE,mappingReview:mapping,units:ledger});
 const manifest:BatchManifest={schemaVersion:1,key:`math-${batch}`,subjectId:'math',batchId:batch.toUpperCase(),language:'kk',requiredSkillIds,requiredUnitIds,unitsFile,auditFile:`${root}/editorial-audit.json`,auditMapping:{unitsField:'units',blockersField:'unresolvedIssues',dateField:null}};
 write(`server/contentFactory/batch-manifests/math-${batch}.json`,manifest);
 writeFileSync(`${root}/review-packet.md`,['# Mathematics '+batch.toUpperCase()+' — founder review','',`${count} skills / ${units.length} KK units / ${summary.visualUnits} visuals. ALL needs_review. Approval and publication require separate explicit founder operations bound to these digests.`,'','Frozen manifest: `server/contentFactory/batch-manifests/math-'+batch+'.json`','',...units.flatMap(u=>['## '+u.id,`${u.learningAction}/${u.recipeAction}/${u.difficulty} — v${u.version} r${u.revision}`,u.payload.title,u.payload.body,...(u.payload.options?.map(o=>`${o.id}. ${o.text}`)??[]),'Answer: '+(u.payload.correctAnswerIds?.join(',')??'LEARN'),u.payload.feedback??'',u.payload.visual?'Visual: '+JSON.stringify(u.payload.visual):'No diagram required.',`Digest: ${contentDigest(u)}`,''])].join('\n'));
}
write('docs/math-course/batches-de-scope-review.json',{source:MATH_GEOMETRY_SCOPE_SOURCE,reviewedSkills:58,officialTopicIds:['14','15','16','17','18'].map(c=>`math@2026/topic/${c}`),officialTaxonomyChanged:false,resolvedTextbookItems:Object.entries(MATH_GEOMETRY_SCOPE).filter(([,v])=>v.textbookResolution).map(([slug,v])=>({skillId:mathSkillId(slug),...v})),scope:MATH_GEOMETRY_SCOPE});
write('docs/math-course/batches-de-summary.json',{...summaries,approved:0,published:0,productionFirestore:'not_accessed',founderActionRequired:true});
// Aggregate reports may change; historical A/B/C payloads, manifests and audits do not.
const prior=read('src/curriculum/mathProductionStatus.json');
write('src/curriculum/mathProductionStatus.json',{...prior,batch:"A-E",asOf:at,skills:145,independentArithmeticAudit:"passed; 1160 assessments",generated:1450,validated:1450,editoriallyAudited:1450,approved:0,published:0,remainingSkills:0,remainingUnits:0,batches:{...prior.batches,...summaries},stage:'all_batches_private_needs_review'});
console.log(JSON.stringify(summaries));
