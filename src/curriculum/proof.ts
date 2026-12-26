import type { TwinTopicState, TwinProof, ProofKind } from '../features/squadTwin/types';
import { BASE_PROOF_TYPES, type InternalSkill, type ProofType } from './types';

export interface SkillProofPassport {
  skillId: string;
  proofs: Record<string, TwinProof>;
  origin: 'legacy_twin' | 'no_skill_evidence';
}
const unsupported = (reason: string): TwinProof => ({state:'unsupported',questionIds:[],eventIds:[],supportedSince:null,reason});
/** Only a one-to-one legacy skill may inherit an existing Twin receipt. Broad topics
 * and newly split skills need their own evidence; opening lessons is not an input. */
export function skillProofPassport(skill: InternalSkill, topic?: TwinTopicState): SkillProofPassport {
  const exact = skill.mappingReview==='reviewed' && skill.officialTopicIds.length===1 &&
    !!skill.legacyTopicId && topic?.subjectId===skill.subjectId && topic.topicId===skill.legacyTopicId;
  const proofs: Record<string,TwinProof> = {};
  for (const kind of new Set<ProofType>([...BASE_PROOF_TYPES,...skill.supportedProofTypes])) {
    const legacyKind = ['understand','transfer','recall','challenge'].includes(kind);
    proofs[kind] = exact && legacyKind && skill.supportedProofTypes.includes(kind) ?
      {...topic!.proofs[kind as ProofKind],questionIds:[...topic!.proofs[kind as ProofKind].questionIds],eventIds:[...topic!.proofs[kind as ProofKind].eventIds]} :
      unsupported(kind==='apply' ? 'Existing Twin has no apply proof; separate real evidence is required.' : 'No compatible skill-level evidence.');
  }
  return {skillId:skill.skillId,proofs,origin:exact ? 'legacy_twin' : 'no_skill_evidence'};
}
