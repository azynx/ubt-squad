import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import type { FactoryUnit } from "../server/contentFactory/types";

/** Patch existing IDs only. Never invoke pack generation, alter manifests or grant review. */
const rows=readFileSync("server/contentFactory/data/history-bc-assessment-revisions.txt","utf8").split(/\r?\n/).filter(l=>l.trim()&&!l.startsWith("#")).map(l=>l.split("|"));
const bySlug=new Map(rows.map(r=>[r[0],r]));
const hard:Record<string,{prompt:string;choices:string[]}>=JSON.parse(readFileSync("server/contentFactory/data/history-bc-hard-transfers.json","utf8"));
if(bySlug.size!==rows.length||rows.some(r=>r.length!==9||r.some(v=>!v.trim())))throw Error("Invalid authored revision rows");
const used=new Set<string>();
for(const batch of ["b","c"]){
 const path=`server/contentFactory/data/history-batch-${batch}.json`;
 const units:FactoryUnit[]=JSON.parse(readFileSync(path,"utf8"));
 const roster=units.map(u=>u.id);
 for(const u of units){
  const slug=u.payload.ancientVisual?.diagramId??u.skillId.split("/").at(-1)!.replace(/_(b1|c1)$/,"");
  const r=bySlug.get(slug);
  if(!r||!["TRANSFER","CHALLENGE"].includes(u.payload.historyStage??""))continue;
  // Comparative profiles' second TRANSFER needs its own authored row; never copy the first.
  const extra=u.payload.historyStage==="TRANSFER"&&u.difficulty==="hard"?hard[slug]:undefined;
  if(u.payload.historyStage==="TRANSFER"&&u.difficulty==="hard"&&!extra)throw Error(`Missing hard transfer ${u.id}`);
  const offset=u.payload.historyStage==="TRANSFER"?1:5;
  const prompt=extra?.prompt??r[offset],choices=extra?.choices??r.slice(offset+1,offset+4);
  if(new Set(choices).size!==3)throw Error(`Duplicate alternatives ${u.id}`);
  const rotation=parseInt(createHash("sha256").update(u.id).digest("hex").slice(0,2),16)%3;
  const texts=[...choices.slice(rotation),...choices.slice(0,rotation)];
  const patch={prompt,body:prompt,options:texts.map((text,i)=>({id:`choice_${i}`,text})),correctAnswerIds:[`choice_${(3-rotation)%3}`],feedback:`Негіздеме: ${choices[0]}`};
  if(JSON.stringify(Object.fromEntries(Object.keys(patch).map(k=>[k,(u.payload as any)[k]])))!==JSON.stringify(patch)){
   Object.assign(u.payload,patch);u.revision+=1;u.updatedAt=new Date().toISOString();
  }
  if(u.status!=="needs_review"||u.reviewMetadata.length)throw Error(`Private gate changed ${u.id}`);
  used.add(slug);
 }
 if(JSON.stringify(roster)!==JSON.stringify(units.map(u=>u.id)))throw Error("Roster changed");
 writeFileSync(path,JSON.stringify(units,null,2)+"\n");
}
for(const slug of bySlug.keys())if(!used.has(slug))throw Error(`Unknown slug ${slug}`);
console.log(`Patched ${used.size} existing skills; stable inventories, manifests and private gates preserved. No audit granted.`);
