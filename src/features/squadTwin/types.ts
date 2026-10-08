import type { EvidenceStrength } from '../../types/study';
import type { LearningEvent } from '../../types/learningEvent';

export type KnowledgeState = 'unseen' | 'insufficient' | 'learning' | 'unstable' | 'proven' | 'review_due';
export type ProofKind = 'understand' | 'transfer' | 'recall' | 'challenge';
export interface TwinQuestion {
  id: string;
  subjectId: string;
  topicId: string;
  questionText: string;
  difficulty: 'easy' | 'medium' | 'hard';
  status: 'published' | 'draft' | 'needs_review' | 'archived';
}
export interface TwinTopic { subjectId: string; topicId: string }
export interface TwinProof {
  state: 'supported' | 'insufficient' | 'unsupported';
  questionIds: string[];
  eventIds: string[];
  /** Oldest required supporting answer; a lone fresh answer cannot renew a proof. */
  supportedSince: string | null;
  reason: string;
}
export interface TwinMetrics {
  attempts: number;
  uniqueQuestions: number;
  correctCount: number;
  /** Observed answer accuracy, not a mastery percentage. */
  accuracy: number | null;
  recurringMistakes: number;
  lastAttemptAt: string | null;
  evidenceStrength: EvidenceStrength;
}
export interface TwinTopicState extends TwinTopic, TwinMetrics {
  support: 'supported' | 'unsupported';
  proofs: Record<ProofKind, TwinProof>;
  knowledgeState: KnowledgeState;
  reason: string;
  reviewDueAt: string | null;
}
export interface TwinSubjectState extends TwinMetrics {
  subjectId: string;
  knowledgeState: KnowledgeState;
  reason: string;
  topics: TwinTopicState[];
}
export interface TwinInput {
  userId: string;
  /** Explicit evaluation clock: no Date.now(), network, auth or mutable state. */
  asOf: string;
  events: readonly LearningEvent[];
  /** Authoritative, access-filtered canonical metadata supplied by the caller. */
  questions: readonly TwinQuestion[];
  /** Include syllabus topics with no attempts or no usable question metadata. */
  topics?: readonly TwinTopic[];
  /** Set for truncated/offline/incomplete evidence; recall cannot prove a quiet gap. */
  partial?: boolean;
}
