import { readFileSync } from "node:fs";
import { BATCH_CATALOG } from "../server/contentFactory/batchCatalog.generated";
import { batchReport } from "../server/contentFactory/batches";
import { buildDuplicateIndex } from "../server/contentFactory/validation";
const units=BATCH_CATALOG.flatMap(e=>e.seeds),index=buildDuplicateIndex(units);
for(const key of ["history-b","history-c"]){
 const entry=BATCH_CATALOG.find(e=>e.manifest.key===key);
 if(!entry)throw Error(`Missing ${key}`);
 const report=batchReport(entry,units,"2026-10-11T12:00:00Z",index);
 const audit=JSON.parse(readFileSync(entry.manifest.auditFile,"utf8"));
 const semanticBlockers=audit.unresolvedBlockers;
 if(report.existingUnits!==report.totalUnits||report.auditedUnits!==report.totalUnits||report.digestMatches!==report.totalUnits||report.changedSinceAudit||report.approved||report.published||report.needsReview!==report.totalUnits)throw Error(`Inventory/digest/private gate failed: ${key}`);
 if(report.blockers.some(b=>b!=="Audit has unresolved blockers or no explicit blocker outcome"))throw Error(report.blockers.join("\n"));
 if(report.approvalReady!==!semanticBlockers.length)throw Error(`Incorrect readiness: ${key}`);
 console.log(JSON.stringify({key,skills:report.skills,units:report.totalUnits,visualUnits:report.visualUnits,digestMatches:report.digestMatches,changedSinceAudit:report.changedSinceAudit,approvalReady:report.approvalReady,editorialBlockers:semanticBlockers.map((b:any)=>b.id)}));
 if(process.argv.includes("--require-ready")&&!report.approvalReady)process.exitCode=1;
}
