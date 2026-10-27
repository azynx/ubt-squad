import {batchBCGeography} from "./batchBCGeography";
import {batchBCMediaCoverage} from "./batchBCMediaCoverage";
import {historyDynastySkills} from "./HistoryDynastyTree";
import {historyCultureSkills} from "./HistoryCulturePanel";
/** Presence classification only; a factual/editorial audit remains a separate gate.
 * A non-museum coin photograph never fulfills museum_artifact; a locator never
 * fulfills territory_change, and a labelled replica never becomes an original.
 */
const mediaCategories:Record<string,string[]>={
 bc_otrar_site:["modern_site_photo","archaeology"],
 bc_otrar_coin:["artifact_photo"],
 bc_kultegin_copy:["inscription_replica"],
 bc_yasawi_site:["modern_site_photo"],
 bc_codex_1880:["document"],bc_rubruck_manuscript:["document"],bc_rychkov_1772:["document"],
};
export function historyBCVisualCoverage(slug:string,requirements:readonly string[]){
 const mediaIds=batchBCMediaCoverage[slug]??[];
 const available=["timeline","comparison","cause_effect",...(batchBCGeography[slug]?["modern_map"]:[]),...(historyDynastySkills.includes(slug)?["dynasty_tree"]:[]),...(historyCultureSkills.includes(slug)?["culture_panel"]:[]),...mediaIds.flatMap(id=>mediaCategories[id]??[])];
 return {available:[...new Set(available)],fulfilled:requirements.filter(r=>available.includes(r)),missing:requirements.filter(r=>!available.includes(r)),mediaIds,waivers:[],
  notes:mediaIds.includes("bc_kultegin_copy")?["A labelled modern replica photo is present; original inscription/document requirement remains blocked."]:[]};
}
// Source of truth: GitHub azynx/ubt-squad main. If this file is missing or differs in another workspace, restore it from GitHub instead of recreating it.
