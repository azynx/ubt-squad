import type {
  LearningUnit,
  LearningAction,
  UnitContent,
  ContentType,
} from "../../src/features/subjectHub/types";
import type { ContentGenerationRequest } from "../../src/curriculum/types";

export type FactoryStatus =
  | "draft"
  | "needs_review"
  | "approved"
  | "rejected"
  | "published"
  | "archived";
export interface FactoryRequest
  extends Omit<ContentGenerationRequest, "learningAction"> {
  learningAction: LearningAction;
  recipeAction: string;
  contentType: ContentType;
}
/** Closed deterministic fixtures, never arbitrary code/eval. Missing models require editorial verification. */
export type AnswerModel =
  | { kind: "numeric"; expression: string }
  | {
      kind: "trace";
      initial: number;
      values: number[];
      operation: "add" | "multiply";
      factor: number;
    }
  | { kind: "index"; values: number[]; indices: number[] }
  | { kind: "quote"; quotation: string };
export interface ValidationResults {
  checkedAt: string;
  errors: string[];
  warnings: string[];
  checks: string[];
  fingerprint: string;
  duplicateIds: string[];
  nearDuplicateIds: string[];
}
export interface ReviewEntry {
  operation: "approve" | "edit" | "reject" | "publish" | "archive";
  actorId: string;
  actorKind: "founder" | "agent_editor";
  at: string;
  note: string;
  contentDigest: string;
  acknowledgedWarnings: string[];
}
export interface FactoryUnit extends FactoryRequest {
  id: string;
  logicalId: string;
  version: number;
  revision: number;
  payload: UnitContent;
  sourceType: "ai_generated" | "authored" | "canonical";
  status: FactoryStatus;
  createdAt: string;
  updatedAt: string;
  generationMetadata: {
    generator: string;
    requestId: string;
    generatedAt: string;
    model?: string;
  };
  validationResults: ValidationResults;
  reviewMetadata: ReviewEntry[];
  provenance: { origin: string; sourceReferences: string[]; copyright: string };
  answerModel?: AnswerModel;
  canonicalQuestionId?: string;
}
export interface GeneratedDraft {
  payload: UnitContent;
  answerModel?: AnswerModel;
}
export interface SkillContentPack {
  skillId: string;
  language: "kk" | "ru";
  units: FactoryUnit[];
  counts: Record<LearningAction, number>;
  state: "full" | "partial" | "empty";
}
export type StudentLearningUnit = LearningUnit;
