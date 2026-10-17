export type KnowledgeState =
  | 'unseen'
  | 'insufficient'
  | 'learning'
  | 'unstable'
  | 'proven'
  | 'review_due';

export interface TwinProofState {
  state: string;
  [key: string]: any;
}

export interface TwinTopicState {
  topicId: string;
  topicName?: string;
  state: KnowledgeState;
  proofs: Record<'understand' | 'transfer' | 'recall' | 'challenge', TwinProofState>;
  accuracy?: number;
  attempts?: number;
  reason?: string;
  strength?: string;
  [key: string]: any;
}

export interface TwinSubjectState {
  subjectId: string;
  topics: TwinTopicState[];
  [key: string]: any;
}

export function deriveSquadTwin(args?: any): TwinSubjectState[] {
  return [];
}
