/** Official UNT facts and SQUAD pedagogy are separate, versioned taxonomies. */
export type LocalizedName = { kk: string; ru: string };
export const BASE_PROOF_TYPES = ['understand', 'apply', 'transfer', 'recall', 'challenge'] as const;
export type BaseProofType = typeof BASE_PROOF_TYPES[number];
export type ProofType = BaseProofType | 'trace' | 'debug' | 'chronology' | 'cause_effect' | 'inference';
export type QuestionFormat = 'single_choice' | 'context_single_choice' | 'matching' | 'multiple_choice';
export type Difficulty = 'easy' | 'medium' | 'hard';
export interface Provenance {
  sourceUrl: string;
  sourceSha256: string;
  page: number;
  checkedOn: string;
}
export interface OfficialTopic {
  kind: 'official_topic';
  id: string;
  subjectId: string;
  specId: string;
  sectionId: string;
  officialCode: string;
  officialName: string;
  sourceReview: 'verified' | 'unresolved';
  provenance: Provenance;
}
export interface OfficialSection {
  kind: 'official_section';
  id: string;
  officialCode: string;
  officialName: string;
  provenance: Provenance;
  topics: OfficialTopic[];
}
export interface OfficialSpecification {
  id: string;
  subjectId: string;
  program: 'full_unt';
  specVersion: string;
  /** Source specifies a year, not an exact commencement day. */
  effectiveFrom: string;
  effectiveDatePrecision: 'year';
  activeUntil?: string;
  status: 'active' | 'archived' | 'unresolved';
  sourceUrl: string;
  sourceSha256: string;
  sourceLanguage: 'kk' | 'ru';
  variant: 'standard' | 'native_language';
  checkedOn: string;
  sections: OfficialSection[];
  questionCount: number;
  questionFormats: { format: QuestionFormat; count: number; provenance: Provenance }[];
  difficultyDistribution: { easy: number; medium: number; hard: number; unit: 'percent'; provenance: Provenance };
  notes: string[];
}
export interface CurriculumSubject {
  id: string;
  name: LocalizedName;
  type: 'mandatory' | 'profile';
  aliases: string[];
  specificationAvailable: boolean;
  questionBankAvailable: boolean;
  /** Existing engine integration, not a claim that every official topic is provable. */
  knowledgeTwinSupported: boolean;
  learningRecipeId: string;
  activeSpecId: string;
}
export interface ProfileCombination {
  id: string;
  subjects: [string, string];
  name: LocalizedName;
  active: boolean;
  effectiveFrom: string;
  activeUntil?: string;
  sourceUrl: string;
  checkedOn: string;
  officialRow: number;
}
export interface LearningRecipe {
  id: string;
  family: string;
  origin: 'squad_pedagogy';
  steps: { action: string; name: LocalizedName; proofTypes: ProofType[] }[];
}
export interface InternalSkill {
  kind: 'internal_skill';
  skillId: string;
  subjectId: string;
  specId: string;
  officialTopicIds: string[];
  name: LocalizedName;
  description: string;
  prerequisiteSkillIds: string[];
  prerequisiteOrigin: 'squad_pedagogy';
  learningRecipeId: string;
  supportedProofTypes: ProofType[];
  /** SQUAD estimate; null until editorially budgeted. Never an exam weight. */
  estimatedLearningMinutes: number | null;
  legacyTopicId?: string;
  mappingReview: 'reviewed' | 'needs_review';
}
export interface QuestionMetadata {
  id: string; subjectId: string; topicId: string;
  status: 'published' | 'draft' | 'needs_review' | 'archived';
  difficulty: Difficulty;
}
export interface QuestionMapping {
  questionId: string;
  subjectId: string;
  specId: string;
  officialTopicId: string;
  internalSkillIds: string[];
  basis: 'reviewed_legacy_topic';
}
export interface MappingReview {
  questionId: string; subjectId: string; legacyTopicId: string;
  reason: string; candidateOfficialTopicIds: string[];
}
export interface CurriculumGraphNode {
  id: string;
  kind: 'subject' | 'official_section' | 'official_topic' | 'internal_skill';
  subjectId: string;
  specId: string;
  metadata: {
    officialTopicIds: string[]; skillId?: string;
    prerequisiteSkillIds: string[]; proofTypes: ProofType[];
    difficultyLevels: Difficulty[]; questionFormats: QuestionFormat[];
    estimatedLearningMinutes: number | null;
    questionBankCoverage: number;
  };
}
export interface CurriculumGraphEdge {
  from: string; to: string;
  relation: 'contains' | 'teaches' | 'prerequisite';
  origin: 'official_specification' | 'squad_pedagogy';
}
export interface CurriculumGraph { nodes: CurriculumGraphNode[]; edges: CurriculumGraphEdge[] }
export interface ContentGenerationRequest {
  subjectId: string; specId: string; officialSectionId: string;
  officialTopicId: string; skillId: string; learningAction: string;
  proofType: ProofType; difficulty: Difficulty;
  questionFormat: QuestionFormat; language: 'kk' | 'ru';
}
