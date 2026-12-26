export type ProofKind = 'understand' | 'transfer' | 'recall' | 'challenge' | 'apply';

export interface TwinProof {
  state: 'supported' | 'unsupported' | 'pending';
  questionIds: string[];
  eventIds: string[];
  supportedSince: string | null;
  reason?: string;
}

export interface TwinTopicState {
  subjectId: string;
  topicId: string;
  proofs: Record<ProofKind, TwinProof>;
}
