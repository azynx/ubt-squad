import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {BATCH_CATALOG} from '../server/contentFactory/batchCatalog.generated';
import {batchReport} from '../server/contentFactory/batches';
import {contentDigest,validateUnit,buildDuplicateIndex,hubUnit} from '../server/contentFactory/validation';
import {publishedUnits} from '../server/contentFactory/provider';
import {MATH_PACK_SLOTS,MATH_SKILL_DEFINITIONS} from '../src/curriculum/mathCourse';
import {MATH_GEOMETRY_SCOPE,reviewedGeometryScope} from '../src/curriculum/mathGeometryScope';
import {geometryErrors,assessmentGeometryErrors} from '../src/features/subjectHub/geometry/model';
import {registerHooks} from 'node:module';
registerHooks({load(url,context,next){if(url.endsWith('.css'))return {format:'module',shortCircuit:true,source:''};return next(url,context);}});
import {gradeSubmission} from '../src/features/subjectHub/contentValidation';
const entries=BATCH_CATALOG.filter(b=>['math-d','math-e'].includes(b.manifest.key));
const all=BATCH_CATALOG.flatMap(b=>b.seeds),units=entries.flatMap(b=>b.seeds),index=buildDuplicateIndex(all),at='2026-10-11T12:00:00Z';
const read=(file:string)=>JSON.parse(readFileSync(file,'utf8'));
test('D/E contain 58 complete distinct ten-slot KK packs, with no release receipts or cross-catalog duplicates',()=>{
 assert.equal(units.length,580);assert.equal(new Set(units.map(u=>u.skillId)).size,58);
 assert.deepEqual(publishedUnits(units,'math','kk',at),[]);
 for(const entry of entries){
  assert.equal(entry.seeds.length,entry.manifest.batchId==='D'?300:280);
  assert.deepEqual(new Set(entry.seeds.map(u=>u.id)),new Set(entry.manifest.requiredUnitIds));
  for(const id of entry.manifest.requiredSkillIds){
   const own=entry.seeds.filter(u=>u.skillId===id);
   assert.equal(new Set(own.map(u=>u.payload.body)).size,10);
   assert.deepEqual(own.map(u=>[u.learningAction,u.recipeAction,u.proofType,u.difficulty]),MATH_PACK_SLOTS.map(s=>[s.action,s.recipeAction,s.proofType,s.difficulty]));
  }
 }
 for(const u of units){
  const validation=validateUnit(u,all,at,index);
  assert.deepEqual([validation.errors,validation.duplicateIds,validation.nearDuplicateIds],[[],[],[]],u.id);
  assert.equal(u.status,'needs_review');assert.equal(u.language,'kk');assert.equal(u.version,1);
  assert.ok(u.reviewMetadata.every(r=>r.operation==='edit'&&r.actorKind==='agent_editor'));
  if(u.learningAction!=='learn')for(const o of u.payload.options!)assert.equal(gradeSubmission(hubUnit(u),{unitId:u.id,selected:[o.id],responseTimeMs:1000}),u.payload.correctAnswerIds!.includes(o.id),u.id);
 }
});
test('all current content, prompt references and digests bind independent audits; generic approvalReady reports exact required counts',()=>{
 const semantic=read('docs/math-course/batches-de-semantic-audit.json'),geometry=read('docs/math-course/batches-de-geometry-audit.json');
 assert.equal(semantic.assessments,464);assert.equal(geometry.checked,137);
 assert.deepEqual([semantic.errors,geometry.errors],[[],[]]);
 for(const e of entries){
  const report=batchReport(e,all,at,index);
  assert.deepEqual(report.blockers,[]);assert.equal(report.approvalReady,true);
  assert.equal(report.publicationReady,false);
  for(const field of ['auditedUnits','digestMatches','needsReview','totalUnits'] as const)assert.equal(report[field],e.seeds.length);
  assert.equal(report.changedSinceAudit,0);
  const b=e.manifest.batchId.toLowerCase(),hash=createHash('sha256').update(readFileSync(e.manifest.unitsFile,'utf8').replace(/\r\n/g,'\n')).digest('hex');
  assert.equal(semantic.factoryFileSha256[b],hash);assert.equal(geometry.factoryFileSha256[b],hash);
  const audit=read(e.manifest.auditFile);assert.equal(audit.factoryFileSha256,hash);
  for(const u of e.seeds){
   const row=audit.units.find((r:any)=>r.id===u.id);assert.equal(row.contentDigest,contentDigest(u));assert.equal(row.revision,u.revision);
   if(u.learningAction!=='learn')assert.equal(row.problemFactReference.promptSha256,createHash('sha256').update(u.payload.body).digest('hex'));
  }
  const altered=structuredClone(all);altered.find(u=>u.id===e.seeds[0].id)!.payload.body+=' changed';
  const stale=batchReport(e,altered,at);assert.equal(stale.approvalReady,false);assert.equal(stale.changedSinceAudit,1);
  const missing=batchReport(e,all.filter(u=>u.id!==e.seeds[0].id),at);assert.equal(missing.approvalReady,false);
 }
});
test('58 geometry mappings have explicit bounded scope; the two textbook requirements have specific resolutions',()=>{
 const defs=MATH_SKILL_DEFINITIONS.filter(d=>Number(d.topic)>=14);
 assert.equal(defs.length,58);assert.equal(Object.keys(MATH_GEOMETRY_SCOPE).length,58);
 for(const d of defs){assert.ok(reviewedGeometryScope(d.id,d.topic));assert.equal(reviewedGeometryScope(d.id,'01'),false);}
 assert.equal(reviewedGeometryScope('invented','14'),false);
 for(const id of ['polyhedron_sections','section_metric_relations'])assert.match(MATH_GEOMETRY_SCOPE[id].textbookResolution!,/p16/);
 const ledger=read('docs/math-course/batches-de-scope-review.json');assert.equal(ledger.resolvedTextbookItems.length,2);assert.equal(ledger.officialTaxonomyChanged,false);
});
test('137 visual units validate and pre-answer visuals never run result calculators',()=>{
 const visual=units.filter(u=>u.payload.visual);assert.equal(visual.length,137);
 for(const u of visual){
  const v=u.payload.visual!;assert.equal(v.kind,'geometry');if(v.kind!=='geometry')continue;
  assert.deepEqual(geometryErrors(v.diagram),[],u.id);
  if(u.learningAction!=='learn')assert.deepEqual(assessmentGeometryErrors(v.diagram),[],u.id);
 }
});
test('3D paired vectors preserve all coordinates with independent labels, and corrupt/zero second vectors fail closed',async()=>{
 const {GeometryEngineAdapter}=await import('../src/features/subjectHub/geometry/GeometryEngineAdapter');
 const u=units.find(u=>u.id==='cf_math_e_vector_3d_angle_07_v1')!;
 const v=u.payload.visual!;assert.equal(v.kind,'geometry');if(v.kind!=='geometry'||v.diagram.type!=='vector3d')throw Error('missing spatial diagram');
 const d=v.diagram;assert.deepEqual(d.to,[1,2,2]);assert.deepEqual(d.secondTo,[2,1,2]);
 // Keep the common projection even when one direction collapses in the default view.
 const collapsed={...d,to:[1,.7,2] as const};assert.deepEqual(geometryErrors(collapsed),[]);
 (globalThis as any).React=React;
 const html=renderToStaticMarkup(React.createElement(GeometryEngineAdapter,{diagram:collapsed}));
 assert.ok(html.includes('second-vector'));assert.ok(html.includes('a=(1;2;2)'));assert.ok(html.includes('b=(2;1;2)'));
 assert.ok(!html.includes('cosφ =')&&!html.includes('NaN'));
 assert.ok(html.includes('Проекция: бұрышты сызбадан өлшеме.'));
 const formerlyCollinear={...d,to:[1,0,1] as const,secondTo:[0,1,1] as const};
 const rendered=renderToStaticMarkup(React.createElement(GeometryEngineAdapter,{diagram:formerlyCollinear}));
 const segments=[...rendered.matchAll(/class="mv-edge mv-draw[^"]*" d="M([^,]+),([^ ]+) L([^,]+),([^"]+)"/g)].map(m=>[Number(m[3])-Number(m[1]),Number(m[4])-Number(m[2])]);
 assert.equal(segments.length,2);
 assert.ok(Math.abs(segments[0][0]*segments[1][1]-segments[0][1]*segments[1][0])>1);
 const tiny={...d,to:[1e-10,0,0] as const,secondTo:[0,1e-10,0] as const};
 assert.deepEqual(geometryErrors(tiny),[]);
 assert.doesNotThrow(()=>renderToStaticMarkup(React.createElement(GeometryEngineAdapter,{diagram:tiny})));
 for(const bad of [{...d,secondTo:[1,2]},{...d,secondTo:[0,0,0]},{...d,secondTo:[1,Infinity,2]},{...d,secondLabel:undefined},{...d,secondTo:undefined},{...d,onclick:'attack'}])assert.ok(geometryErrors(bad).length);
});
