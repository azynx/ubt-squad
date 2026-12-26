import { writeFileSync } from "node:fs";
import input from "../server/contentFactory/data/history-batch-a-input.json";
import { HISTORY_BATCH_A_DEFINITIONS, batchASkillId } from "../src/curriculum/historyBatchA";
import { historyPackSlots } from "../src/curriculum/historyCourse";
import { specification } from "../src/curriculum/catalog";
import { draftUnit } from "../server/contentFactory/workflow";
import { validateUnit, buildDuplicateIndex } from "../server/contentFactory/validation";
import { batchASources } from "../src/features/historySources/batchA";
import type { UnitContent } from "../src/features/subjectHub/types";
const at = "2026-10-10T10:00:00.000Z";
const spec = specification("history@2026")!;
const units = HISTORY_BATCH_A_DEFINITIONS.flatMap((d, packIndex) => {
  const p = input.find(p => p.slug === d.id);
  if (!p) throw new Error("Missing authored pack " + d.id);
  const rows = p.records.filter(r => r[0] !== "V");
  const slots = historyPackSlots(d);
  if (rows.length !== slots.length) throw new Error("Slot count " + d.id);
  const topic = spec.sections.flatMap(s => s.topics).find(t => t.officialCode === d.topic)!;
  return slots.map((slot, i) => {
    const r = rows[i];
    const expectedTag = ["L", "L", "A", "A", "M", ...(d.packProfile === "cause_event" ? ["E"] : []), "X", "R", "C"][i];
    if (r[0] !== expectedTag) throw new Error("Slot order " + d.id);
    const payload: UnitContent = { title: d.name.kk + " · " + slot.stage + " · " + (i + 1), body: r[1], historyStage: slot.stage, sourceReferences: p.sources };
    if (r[0] === "R") Object.assign(payload, { prompt: r[1], acceptedAnswers: r[2].split(";"), feedback: r[3] });
    else if (r[0] !== "L") {
      const choices = r.slice(2,5).map((text,j) => ({id:"choice_"+j,text}));
      const rotation = (i + packIndex) % 3;
      const options=[...choices.slice(rotation),...choices.slice(0,rotation)].map((o,j)=>({...o,id:"choice_"+j}));
      Object.assign(payload, { prompt: r[1], options, correctAnswerIds:["choice_"+((3-rotation)%3)], feedback:r[5] });
    }
    if (slot.requiresVisual) payload.ancientVisual = { kind:"squad_educational", diagramId:d.id };
    // Only generic object photographs with verified attribution; never assign a display object to a specific grave.
    if (i === 1 && payload.ancientVisual) {
      const assetId = ({besshatyr_mounds:"batch_a_besshatyr",nomadic_material_culture:"batch_a_pot",animal_style:"batch_a_gold"} as Record<string,string>)[d.id];
      if (assetId) payload.ancientVisual.assetId = assetId;
    }
    const u = draftUnit({subjectId:"history",specId:spec.id,officialSectionId:topic.sectionId,officialTopicId:topic.id,skillId:batchASkillId(d.id),learningAction:slot.action,recipeAction:slot.recipeAction,proofType:slot.proofType,difficulty:slot.difficulty,questionFormat:"single_choice",language:"kk",contentType:r[0]==="L"?(i===0?"explanation":"example"):r[0]==="R"?"short_answer":"single_select"}, {payload}, `cf_history_a_${d.id}_${i+1}`, at, `history_a_${d.id}_${i+1}`, "controlled-original-editorial-history-a-v1");
    u.sourceType = "authored";
    u.provenance = {origin:"Original Kazakh educational writing, materialized from reviewed source input; no external model call",sourceReferences:p.sources.map(s=>batchASources[s].url),copyright:"Original SQUAD text and educational diagrams. Source publications are reference-only; no source images copied."};
    return u;
  });
});
const index = buildDuplicateIndex(units);
for (const u of units) {
  u.validationResults = validateUnit(u, units, at, index);
  if (u.validationResults.errors.length) throw new Error(u.id + ": " + u.validationResults.errors.join(", "));
}
if (units.length !== 274) throw new Error("Expected 274");
writeFileSync("server/contentFactory/data/history-batch-a.json",JSON.stringify(units,null,2)+"\n");
console.log(`Materialized and structurally validated ${units.length} private needs_review units.`);
