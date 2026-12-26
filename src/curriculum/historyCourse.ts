import definitions from "./historySkillDefinitions.json";
import { specification } from "./catalog";
import { learningRecipe } from "./recipes";
import type { InternalSkill, ProofType } from "./types";

export const HISTORY_VISUAL_REQUIREMENTS = ["historical_map", "modern_map", "timeline", "figure", "historical_photo", "modern_site_photo", "museum_artifact", "archaeology", "document", "inscription", "reconstruction", "comparison", "cause_effect", "dynasty_tree", "territory_change", "culture_panel"] as const;
export type HistoryVisualRequirement = typeof HISTORY_VISUAL_REQUIREMENTS[number];
export const HISTORY_SCOPE_REVIEWS = ["topic_alignment_proposed", "textbook_alignment_required", "chronology_review_required", "current_period_review_required", "context_method_review_required"] as const;
export interface HistorySkillDefinition {
  id: string;
  topic: string;
  name: { kk: string; ru: string };
  prerequisites: string[];
  prerequisiteNote: string;
  visualRequirements: HistoryVisualRequirement[];
  skillType: string;
  batch: string;
  packProfile: keyof typeof HISTORY_PACK_PROFILES;
  scopeAnchor: string;
  scopeReview: typeof HISTORY_SCOPE_REVIEWS[number];
  scopeNote: string;
  chronology: { kk: string; ru: string };
  chronologyBasis: string;
  conceptKey: string;
  relatedConcepts: string[];
  differentiation: string;
}
export interface HistoryPackSlot {
  stage: "LEARN" | "APPLY" | "MAP/VISUAL" | "CAUSE-EFFECT" | "TRANSFER" | "RECALL" | "CHALLENGE";
  action: "learn" | "apply" | "transfer" | "recall" | "challenge";
  recipeAction: string;
  proofType: ProofType;
  difficulty: "easy" | "medium" | "hard";
  requiresVisual: boolean;
  purpose: string;
}
const base: readonly HistoryPackSlot[] = [
  { stage: "LEARN", action: "learn", recipeAction: "timeline", proofType: "understand", difficulty: "easy", requiresVisual: false, purpose: "Focused concept, time/place and one misconception" },
  { stage: "LEARN", action: "learn", recipeAction: "event_context", proofType: "understand", difficulty: "medium", requiresVisual: true, purpose: "Explain one source, object or visual, including its limits" },
  { stage: "APPLY", action: "apply", recipeAction: "compare", proofType: "apply", difficulty: "easy", requiresVisual: false, purpose: "Recognize a fact in its context, with an explained response" },
  { stage: "APPLY", action: "apply", recipeAction: "chronology", proofType: "chronology", difficulty: "medium", requiresVisual: false, purpose: "Match/order people, evidence and events within the focus" },
  { stage: "MAP/VISUAL", action: "apply", recipeAction: "compare", proofType: "apply", difficulty: "medium", requiresVisual: true, purpose: "Interpret a map, timeline, figure or object; viewing alone is not proof" },
  { stage: "TRANSFER", action: "transfer", recipeAction: "source_context", proofType: "transfer", difficulty: "medium", requiresVisual: true, purpose: "Reason from an unfamiliar source/representation in a new context" },
  { stage: "RECALL", action: "recall", recipeAction: "recall", proofType: "recall", difficulty: "easy", requiresVisual: false, purpose: "Unaided reconstruction; delayed evidence is decided by Twin, not this plan" },
  { stage: "CHALLENGE", action: "challenge", recipeAction: "unt_mix", proofType: "challenge", difficulty: "hard", requiresVisual: false, purpose: "Mixed UNT-style discrimination within this skill, with rationale" },
];
const causal: HistoryPackSlot = { stage: "CAUSE-EFFECT", action: "apply", recipeAction: "cause_effect", proofType: "cause_effect", difficulty: "medium", requiresVisual: true, purpose: "Distinguish cause, event, consequence and significance with evidence" };
const causeEvent = [...base.slice(0, 5), causal, ...base.slice(5)];
/** Editorial KK budgets, not LearningUnits, publication records or evidence receipts. */
export const HISTORY_PACK_PROFILES = {
  cause_event: { rationale: "Political, economic and event mechanisms need a dedicated causal chain", slots: causeEvent },
  source_object: { rationale: "Objects/cultural sources need attribution and interpretation; a causal event chain is not forced", slots: base },
  source_method: { rationale: "Context topics practise a reasoning method, using era cases without reteaching them", slots: base },
  comparative: { rationale: "Comparative/legal reasoning adds a second transfer using conflicting or changed evidence", slots: [...causeEvent.slice(0, 7), { ...base[5], difficulty: "hard" as const, purpose: "Resolve a competing interpretation or changed source and explain its limits" }, ...causeEvent.slice(7)] },
} as const;
export const HISTORY_SKILL_DEFINITIONS = definitions as HistorySkillDefinition[];
export const historySkillId = (slug: string) => `history@2026/skill/${slug}`;
export const historyTopicId = (code: string) => `history@2026/topic/${code}`;

/** Review catalog only. Do not insert into INTERNAL_SKILLS until overlap and evidence compatibility are reviewed.
 * The live legacy crosswalk, question mappings, Hub and Factory remain unchanged. */
export const HISTORY_COURSE_SKILLS: readonly InternalSkill[] = HISTORY_SKILL_DEFINITIONS.map(d => ({
  kind: "internal_skill", skillId: historySkillId(d.id), subjectId: "history", specId: "history@2026",
  officialTopicIds: [historyTopicId(d.topic)], name: d.name, description: d.scopeNote,
  prerequisiteSkillIds: d.prerequisites.map(historySkillId), prerequisiteOrigin: "squad_pedagogy",
  learningRecipeId: "history", supportedProofTypes: ["understand", "apply", "chronology", "cause_effect", "transfer", "recall", "challenge"],
  estimatedLearningMinutes: null, mappingReview: "needs_review",
}));
const codes = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => String(i + from).padStart(2, "0"));
export const HISTORY_BATCHES = [
  { id: "A", name: "Ancient Kazakhstan", topicCodes: ["01", "02", "48"], boundary: "Ancient political/social history plus ancient cultural evidence" },
  { id: "B", name: "Early and developed Middle Ages", topicCodes: [...codes(3, 9), "49"], boundary: "Medieval polities plus medieval culture; no culture forced into modern era" },
  { id: "C", name: "Kazakh Khanate and XVI–XVIII culture", topicCodes: [...codes(10, 18), "50"], boundary: "Formation/governance and related culture, including XVIII oral traditions in topic 50" },
  { id: "D", name: "XVIII–XIX centuries and cultural bridge", topicCodes: [...codes(19, 32), "51"], boundary: "Imperial-era events; topic 51 also reaches early XX culture" },
  { id: "E", name: "Early XX century and national autonomies", topicCodes: ["33", "34", "35", "37"], boundary: "Political awakening through national-autonomy relations; 37 bridges into Soviet state formation" },
  { id: "F", name: "Soviet Kazakhstan", topicCodes: ["36", ...codes(38, 46), "52"], boundary: "Soviet politics/economy and Soviet portions of cultural topic 52" },
  { id: "G", name: "Independent Kazakhstan", topicCodes: ["47", "52"], boundary: "Independence plus two contemporary cultural scopes in topic 52; date cutoff pending" },
  { id: "H", name: "Contextual historical reasoning", topicCodes: ["53", "54", "55"], boundary: "Cross-era source, person and map methods; reinforce within each era" },
];
export const HISTORY_PRODUCTION_ORDER = ["H", "A", "B", "C", "D", "E", "F", "G"] as const;
/** Heavy = needs a sourced object/image/map or substantive spatial/cultural diagram,
 * beyond only a simple timeline, comparison table or cause-effect chain. */
export const isHistoryVisualHeavy = (d: HistorySkillDefinition) => d.visualRequirements.some(v => !["timeline", "comparison", "cause_effect"].includes(v));
export const historyPackSlots = (d: HistorySkillDefinition): readonly HistoryPackSlot[] => HISTORY_PACK_PROFILES[d.packProfile]?.slots ?? [];

export function validateHistoryCourse(input: readonly HistorySkillDefinition[] = HISTORY_SKILL_DEFINITIONS): string[] {
  const errors: string[] = [];
  const topics = specification("history@2026")!.sections.flatMap(s => s.topics);
  if (topics.length !== 55) errors.push("Official specification is not the audited 55-topic version");
  const byTopic = new Map(topics.map(t => [t.officialCode, t]));
  const byId = new Map(input.map(d => [d.id, d]));
  if (byId.size !== input.length) errors.push("Duplicate skill IDs");
  const names = { kk: new Set<string>(), ru: new Set<string>() };
  const recipe = learningRecipe("history")!;
  const types = ["culture", "archaeology", "social_structure", "economy", "cause_result", "state_formation", "migration", "chronology", "battle", "geography", "ruler_policy", "historical_source", "identity", "historical_figure", "diplomacy", "law", "institution", "uprising", "reform", "comparison"];
  for (const d of input) {
    if (!/^[a-z][a-z0-9_]+$/.test(d.id)) errors.push("Invalid skill identity: " + d.id);
    for (const lang of ["kk", "ru"] as const) {
      const name = d.name?.[lang]?.trim();
      if (!name || !/[А-Яа-яӘәҒғҚқҢңӨөҰұҮүҺһІі]/u.test(name)) errors.push("Missing bilingual name: " + d.id + "/" + lang);
      const normalized = name?.normalize("NFKC").toLocaleLowerCase().replace(/\s+/g, " ");
      if (normalized && names[lang].has(normalized)) errors.push("Duplicate name: " + d.id + "/" + lang);
      if (normalized) names[lang].add(normalized);
      if (!d.chronology?.[lang]?.trim()) errors.push("Missing chronology: " + d.id);
    }
    const topic = byTopic.get(d.topic);
    if (!topic) errors.push("Orphan official topic: " + d.id);
    if (!d.scopeAnchor?.trim() || !topic?.officialName.includes(d.scopeAnchor)) errors.push("Untraceable official scope: " + d.id);
    const batch = HISTORY_BATCHES.find(b => b.id === d.batch);
    if (!batch?.topicCodes.includes(d.topic)) errors.push("Invalid era/topic alignment: " + d.id);
    if (d.topic === "52" && (d.id.startsWith("contemporary_") ? d.batch !== "G" : d.batch !== "F")) errors.push("Invalid culture era: " + d.id);
    if (!types.includes(d.skillType)) errors.push("Unknown skill type: " + d.id);
    if (!HISTORY_SCOPE_REVIEWS.includes(d.scopeReview) || !d.scopeNote?.trim() || !d.chronologyBasis?.trim() || !d.prerequisiteNote?.trim()) errors.push("Missing scope rationale: " + d.id);
    if (!d.visualRequirements.length || new Set(d.visualRequirements).size !== d.visualRequirements.length || d.visualRequirements.some(v => !HISTORY_VISUAL_REQUIREMENTS.includes(v))) errors.push("Invalid visual requirements: " + d.id);
    if (d.prerequisites.length > 4 || d.prerequisites.some(p => !byId.has(p)) || new Set(d.prerequisites).size !== d.prerequisites.length) errors.push("Invalid prerequisite: " + d.id);
    if (!d.conceptKey?.trim()) errors.push("Missing concept key: " + d.id);
    const peers = input.filter(p => p.id !== d.id && p.conceptKey === d.conceptKey);
    if (peers.length && (!d.differentiation?.trim() || peers.some(p => !d.relatedConcepts.includes(p.id)))) errors.push("Unexplained duplicate concept: " + d.id);
    if (new Set(d.relatedConcepts).size !== d.relatedConcepts.length || d.relatedConcepts.some(p => p === d.id || !byId.has(p) || byId.get(p)?.conceptKey !== d.conceptKey)) errors.push("Invalid concept relation: " + d.id);
    const slots = historyPackSlots(d);
    if (slots.length < 8 || slots.length > 10) errors.push("Invalid KK unit budget: " + d.id);
    for (const stage of ["LEARN", "APPLY", "MAP/VISUAL", "TRANSFER", "RECALL", "CHALLENGE"]) {
      if (slots.filter(s => s.stage === stage).length < (["LEARN", "APPLY"].includes(stage) ? 2 : 1)) errors.push("Incomplete pack: " + d.id);
    }
    for (const slot of slots) if (!recipe.steps.find(s => s.action === slot.recipeAction)?.proofTypes.includes(slot.proofType)) errors.push("Recipe/proof mismatch: " + d.id);
  }
  for (const topic of topics) if (!input.some(d => d.topic === topic.officialCode)) errors.push("Uncovered official topic: " + topic.officialCode);
  const visited = new Set<string>(), visiting = new Set<string>();
  const visit = (id: string) => {
    if (visiting.has(id)) { errors.push("Prerequisite cycle: " + id); return; }
    if (visited.has(id)) return;
    visiting.add(id);
    for (const p of byId.get(id)?.prerequisites ?? []) if (byId.has(p)) visit(p);
    visiting.delete(id); visited.add(id);
  };
  for (const id of byId.keys()) visit(id);
  return errors;
}
