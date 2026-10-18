import {readFileSync,writeFileSync,statSync,existsSync} from "node:fs";
import {createHash} from "node:crypto";
import type {FactoryUnit} from "../server/contentFactory/types";
const base="src/features/historySources/";
const path=base+"batchBCResourcePin.json";

// Quick-skip if resource pin exists and none of the source files changed
if (!process.argv.includes("--refresh-unit-pins") && !process.argv.includes("--force") && existsSync(path)) {
  try {
    const pinStat = statSync(path);
    const assets = JSON.parse(readFileSync(base+"batchBCAssets.json","utf8"));
    const names = ["batchBCDiagrams.json","batchBCGeography.ts","batchBCMapBase.json","batchBCAssets.json","batchBCMediaCoverage.ts","batchBCSources.json","HistoryLocatorMap.tsx","HistoryDynastyTree.tsx","HistoryCulturePanel.tsx","HistoryEvidenceVisual.tsx","AncientHistoryVisual.tsx","ancientHistory.css"].map(n=>base+n).concat(assets.map((a:any)=>"public"+a.localFilename));
    const isStale = names.some(f => !existsSync(f) || statSync(f).mtimeMs > pinStat.mtimeMs);
    if (!isStale) {
      process.exit(0);
    }
  } catch {}
}

const assets=JSON.parse(readFileSync(base+"batchBCAssets.json","utf8"));
const names=["batchBCDiagrams.json","batchBCGeography.ts","batchBCMapBase.json","batchBCAssets.json","batchBCMediaCoverage.ts","batchBCSources.json","HistoryLocatorMap.tsx","HistoryDynastyTree.tsx","HistoryCulturePanel.tsx","HistoryEvidenceVisual.tsx","AncientHistoryVisual.tsx","ancientHistory.css"].map(n=>base+n).concat(assets.map((a:any)=>"public"+a.localFilename)).sort();
// Git may check source out as CRLF on Windows and LF in CI. Binary media remains exact.
const files=names.map(path=>({path,sha256:createHash("sha256").update(/\.(ts|tsx|json|css)$/.test(path)?readFileSync(path,"utf8").replace(/\r\n/g,"\n"):readFileSync(path)).digest("hex")}));
const result={sha256:createHash("sha256").update(JSON.stringify(files)).digest("hex"),files};
const text=JSON.stringify(result,null,2)+"\n";
try{if(readFileSync(path,"utf8")!==text)writeFileSync(path,text);}catch{writeFileSync(path,text);}
// Only an explicit editorial revision command changes unit payloads. Normal builds detect stale pins.
if(process.argv.includes("--refresh-unit-pins"))for(const batch of ["b","c"]){
 const unitsFile=`server/contentFactory/data/history-batch-${batch}.json`;
 const units:FactoryUnit[]=JSON.parse(readFileSync(unitsFile,"utf8"));
 for(const u of units)if(u.payload.ancientVisual&&u.payload.ancientVisual.resourceDigest!==result.sha256){
  u.payload.ancientVisual.resourceDigest=result.sha256;u.revision+=1;u.updatedAt=new Date().toISOString();
 }
 writeFileSync(unitsFile,JSON.stringify(units,null,2)+"\n");
}
