import type { Difficulty, ProofType } from "../../curriculum/types";
import type { GeometryDiagram } from "./geometry/model";

export type HubLanguage = "kk" | "ru";
export type LearningAction =
  "learn" | "apply" | "transfer" | "recall" | "challenge";
export type ContentAvailability =
  "available" | "partial" | "needs_review" | "unavailable";
export type UnitStatus = "draft" | "needs_review" | "published" | "archived";
export type ContentType =
  | "explanation"
  | "example"
  | "single_select"
  | "multi_select"
  | "code_trace"
  | "code_debug"
  | "reading_text"
  | "short_answer"
  | "interactive";
export interface UnitContent {
  title: string;
  body: string;
  prompt?: string;
  code?: string;
  options?: { id: string; text: string }[];
  correctAnswerIds?: string[];
  acceptedAnswers?: string[];
  feedback?: string;
  /** Reference is the actual text/code/worked model, not an invented diagnosis. */
  evidenceReference?: string;
  historyVisual?: import("../historySources/types").HistoryVisualConfig;
  historyStage?: import("../../curriculum/historyCourse").HistoryPackSlot["stage"];
  sourceReferences?: string[];
  ancientVisual?: { diagramId: string; kind: "squad_educational"; assetId?: string; resourceDigest?: string };
  visual?:
    | { kind: "geometry"; diagram: GeometryDiagram }
    | { kind: "root_tiles"; area: number }
    | { kind: "loop_trace"; values: number[] }
    | { kind: "text_evidence"; sentences: string[] };
}
export interface LearningUnit {
  id: string;
  version?: number;
  logicalId?: string;
  subjectId: string;
  specId: string;
  officialTopicId: string;
  skillId: string;
  action: LearningAction;
  recipeAction: string;
  proofType: ProofType;
  language: HubLanguage;
  contentType: ContentType;
  content: UnitContent;
  difficulty: Difficulty;
  sourceType: "ai_generated" | "authored" | "canonical_question";
  status: UnitStatus;
  createdAt: string;
  /** Explicit publication gate, not a claim of human editorial review. */
  validation?: { pipeline: string; checks: string[] };
  canonicalQuestionId?: string;
  /** Legacy bank topics remain legacy evidence keys; official mapping is separate. */
  evidenceTopicId?: string;
  evidenceSectionId?: string;
}
export interface UnitSubmission {
  unitId: string;
  selected: string[];
  responseTimeMs: number;
}
export interface LearningSessionResult {
  sessionId: string;
  unitIds: string[];
  submissions: UnitSubmission[];
}
