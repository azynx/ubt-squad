import {readFileSync,writeFileSync} from "node:fs";
import {contentDigest} from "../server/contentFactory/validation";
import type {FactoryUnit} from "../server/contentFactory/types";
if(!process.argv.includes("--record-reviewed-revisions"))throw Error("An explicit revision sign-off is required; builds never sign factual reviews automatically");
const notes=JSON.parse(readFileSync("server/contentFactory/data/history-bc-factual-review-notes.json","utf8"));
const units:FactoryUnit[]=["b","c"].flatMap(b=>JSON.parse(readFileSync(`server/contentFactory/data/history-batch-${b}.json`,"utf8")));
const records=notes.records.map(([id,note]:[string,string])=>{
 const u=units.find(u=>u.id===id);if(!u)throw Error(`Missing explicitly reviewed unit ${id}`);
 return {id,contentDigest:contentDigest(u),reviewedAt:notes.reviewedAt,reviewer:notes.reviewer,reviewNote:note,sourceReferences:u.provenance.sourceReferences,factualState:"completed_for_recorded_revision",editorialApproval:false};
});
if(new Set(records.map((r:any)=>r.id)).size!==35)throw Error("Expected exactly the 35 named reviews, not all units");
writeFileSync("server/contentFactory/data/history-bc-factual-review.json",JSON.stringify({scope:notes.scope,records},null,2)+"\n");
console.log("Recorded 35 explicit factual reviews; remaining units and editorial/visual gates are not approved");
