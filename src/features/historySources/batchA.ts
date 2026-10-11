import diagrams from "./batchADiagrams.json";
import sources from "./batchASources.json";
import { historyBatchADefinition } from "../../curriculum/historyBatchA";
import { historyBCDefinition } from "../../curriculum/historyBatchBC";
import { batchBCDiagrams, batchBCSources } from "./batchBC";
import resourcePin from "./batchBCResourcePin.json";
import { historyPackSlots } from "../../curriculum/historyCourse";
import type { LearningUnit } from "../subjectHub/types";

export const batchADiagrams = diagrams as Record<string, { kind: string; panels: { label: string; detail: string }[] }>;
export const batchASources = sources as Record<string, { title: string; url: string; retrievedAt: string; mediaReuse: string }>;
export const batchAAssetIds = ["batch_a_besshatyr", "batch_a_gold", "batch_a_pot"];
export const historyDiagrams = { ...batchADiagrams, ...batchBCDiagrams };
export const historySources = { ...batchASources, ...batchBCSources };
export function ancientContentErrors(unit: LearningUnit): string[] {
  const c = unit.content;
  if (!c.ancientVisual && !c.historyStage && !c.sourceReferences) return [];
  const d = historyBatchADefinition(unit.skillId) ?? historyBCDefinition(unit.skillId);
  const errors: string[] = [];
  if (unit.subjectId !== "history" || !d || unit.officialTopicId !== "history@2026/topic/" + d.topic)
    errors.push("Ancient content outside reviewed scope");
  if (!c.sourceReferences?.length || c.sourceReferences.length > 8 ||
      c.sourceReferences.some(s => typeof s !== "string" || !historySources[s] ||
        (s.startsWith("bc_") && batchBCSources[s]?.scope !== d?.id)))
    errors.push("Unknown/missing ancient sources");
  if (!c.historyStage || !["LEARN", "APPLY", "MAP/VISUAL", "CAUSE-EFFECT", "TRANSFER", "RECALL", "CHALLENGE"].includes(c.historyStage))
    errors.push("Invalid History stage");
  const v = c.ancientVisual;
  if (d && !historyPackSlots(d).some(s=>s.stage===c.historyStage && s.action===unit.action && s.proofType===unit.proofType && s.recipeAction===unit.recipeAction && s.requiresVisual===!!v))
    errors.push("History stage/action/proof/visual mismatch");
  if (v && (v.diagramId !== d?.id || !historyDiagrams[v.diagramId] || v.kind !== "squad_educational" ||
      Object.keys(v).some(k => !["kind", "diagramId", "assetId", ...(historyBCDefinition(unit.skillId)?["resourceDigest"]:[])].includes(k)) ||
      (v.assetId !== undefined && (!historyBatchADefinition(unit.skillId) || !batchAAssetIds.includes(v.assetId) || unit.action !== "learn"))))
    errors.push("Invalid ancient visual");
  if(v&&historyBCDefinition(unit.skillId)&&v.resourceDigest!==resourcePin.sha256)errors.push("History B/C visual resources changed since unit revision");
  if (c.historyStage === "RECALL" && v) errors.push("Recall must not show the answer diagram");
  return errors;
}
