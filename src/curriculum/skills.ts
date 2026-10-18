import { ALL_QUESTION_BANK_TOPICS } from '../data/questionBank/topicStructure';
import { officialTopics } from './catalog';
import { curriculumSubject } from './registry';
import { learningRecipe } from './recipes';
import type { InternalSkill } from './types';
import { MATH_COURSE_SKILLS } from './mathCourse';
import { HISTORY_BATCH_A_SKILLS } from './historyBatchA';
import { HISTORY_BATCH_B_SKILLS, HISTORY_BATCH_C_SKILLS } from './historyBatchBC';

/** Explicit editorial crosswalk. Multiple candidates never become question-level mappings. */
export const LEGACY_TOPIC_CROSSWALK: Record<string, string[]> = {
  numeric_expressions: ['01'], word_problems_equations: ['02'], percentages_diagrams: ['03'],
  financial_literacy: ['02','03'], mean_range_median_mode: ['04'], statistics_probability: ['05'],
  venn_sets: ['05'], dependencies: ['06'], sequences_tables: ['07'], coordinate_graph_reasoning: ['06'],
  geometry_logic: ['08'], perimeter_area: ['09'], surface_area: ['10'], volume_capacity: ['08'],
  stone_age: ['01'], bronze_age: ['01'], eneolithic_botai: ['01'], saka_tribes: ['02','48'],
  wusun_kangly: ['02','48'], xiongnu_huns: ['02','48'], sarmatians: ['02','48'], turkic_khaganate: ['03','49'],
  turgesh_karluk: ['04'], oguz_kimak_karakhan: ['05','06'], kipchak_khanate: ['07'],
  naiman_kereit_jalayir: ['07'], mongol_golden_horde: ['08'], ak_orda_mogholstan: ['08','09'],
  kazakh_ethnogenesis: ['10'], khanate_foundation: ['11'], kasym_haqnazar_khan: ['12','13'],
  esim_zhangir_khan: ['15','16'], tauke_zheti_zhargy: ['17'], abylai_kenesary: ['21','27'],
  alash_movement: ['35','37'], soviet_period_ww2: ['36','38','40','42'],
  zheltoksan_independence: ['46','47'], jungar_wars: ['19'],
  russian_colonial_reforms: ['20','22','24','29','31'], regional_uprisings: ['23','26','28'],
  uprising_1916: ['34'], famine_repressions_1920s_1930s: ['39','40','41'],
  postwar_kazakhstan: ['43','44','45'], culture_education_science: ['49','50','51','52'], independent_kazakhstan: ['47'],
};
const topicId = (subject: string, code: string) => `${subject}@2026/topic/${code}`;
const proofs = (recipeId: string) => [...new Set(learningRecipe(recipeId)!.steps.flatMap(s => s.proofTypes))];
/** Coarse, explicitly internal foundation units. These are not granular lesson coverage.
 * More fine-grained units can be added without changing official codes or historic IDs. */
const foundationSkills: InternalSkill[] = officialTopics().map(t => {
  const recipeId = curriculumSubject(t.subjectId)!.learningRecipeId;
  return {
    kind: 'internal_skill', skillId: `${t.specId}/skill/topic_${t.officialCode}_reasoning`,
    subjectId: t.subjectId, specId: t.specId, officialTopicIds: [t.id],
    name: {kk: `SQUAD: ${t.officialName} — талдау`, ru: `SQUAD: анализ — ${t.officialName}`},
    description: 'SQUAD foundation reasoning unit for the referenced topic; not an official teaching-unit name or a completed lesson.',
    prerequisiteSkillIds: [], prerequisiteOrigin: 'squad_pedagogy', learningRecipeId: recipeId,
    supportedProofTypes: proofs(recipeId), estimatedLearningMinutes: null,
    mappingReview: t.sourceReview === 'verified' ? 'reviewed' : 'needs_review',
  };
});
const legacySkills: InternalSkill[] = ALL_QUESTION_BANK_TOPICS.map(t => ({
  kind: 'internal_skill', skillId: `${t.subjectId}@2026/skill/${t.id}`, subjectId: t.subjectId,
  specId: `${t.subjectId}@2026`, officialTopicIds: (LEGACY_TOPIC_CROSSWALK[t.id] ?? []).map(c => topicId(t.subjectId,c)),
  name: {kk: t.name, ru: `SQUAD: ${t.name}`}, description: t.description ?? 'Preserved internal question-bank teaching unit.',
  prerequisiteSkillIds: [], prerequisiteOrigin: 'squad_pedagogy',
  learningRecipeId: curriculumSubject(t.subjectId)!.learningRecipeId,
  supportedProofTypes: proofs(curriculumSubject(t.subjectId)!.learningRecipeId), estimatedLearningMinutes: null,
  legacyTopicId: t.id,
  // Volume isn't explicitly specified; surface_area includes legacy volume content.
  mappingReview: ['volume_capacity','surface_area'].includes(t.id) || (LEGACY_TOPIC_CROSSWALK[t.id]?.length ?? 0) !== 1 ? 'needs_review' : 'reviewed',
}));
const cs = (id: string, kk: string, ru: string, code: string, prereqs: string[]): InternalSkill => ({
  kind: 'internal_skill', skillId: `cs@2026/skill/${id}`, subjectId: 'cs', specId: 'cs@2026',
  officialTopicIds: [topicId('cs',code)], name: {kk,ru}, description: `Internal Python teaching unit: ${id}.`,
  prerequisiteSkillIds: prereqs.map(p=>`cs@2026/skill/${p}`), prerequisiteOrigin: 'squad_pedagogy',
  learningRecipeId: 'informatics', supportedProofTypes: proofs('informatics'), estimatedLearningMinutes: null, mappingReview: 'reviewed',
});
export const INTERNAL_SKILLS: readonly InternalSkill[] = [...foundationSkills, ...legacySkills,
  ...MATH_COURSE_SKILLS,
  ...HISTORY_BATCH_A_SKILLS,
  ...HISTORY_BATCH_B_SKILLS, ...HISTORY_BATCH_C_SKILLS,
  cs('variables','Айнымалылар','Переменные','06',[]),
  cs('conditions','Шарттар','Условия','06',['variables']),
  cs('loops','Циклдер','Циклы','06',['variables','conditions']),
  cs('lists','Тізімдер','Списки','07',['variables','loops']),
  cs('functions','Функциялар','Функции','07',['variables']),
  cs('algorithm_tracing','Алгоритмді қадаммен орындау','Трассировка алгоритма','06',['conditions','loops']),
];
export const internalSkill = (id: string) => INTERNAL_SKILLS.find(s=>s.skillId===id);
