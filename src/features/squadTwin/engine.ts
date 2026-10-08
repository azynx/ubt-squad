import { normalizeQuestionText } from '../../data/questionBank/types';
import { canonicalStudySubject } from '../../data/study/subjectCatalog';
import { evidenceStrength } from '../../services/studyPlanEngine';
import { isoTimestamp } from '../../services/studyEvidenceAdapter';
import type { LearningEvent } from '../../types/learningEvent';
import type { KnowledgeState, ProofKind, TwinInput, TwinMetrics, TwinProof, TwinQuestion, TwinSubjectState, TwinTopicState } from './types';

const DAY = 86_400_000;
export const TWIN_POLICY = Object.freeze({
  minimumAttempts: 5, // existing preliminary-evidence boundary
  minimumUniqueQuestions: 5,
  recallGapMs: DAY,
  reviewAfterMs: 7 * DAY,
});
const proofKinds: ProofKind[] = ['understand', 'transfer', 'recall', 'challenge'];
const key = (subject: string, topic: string) => JSON.stringify([subject, topic]);
const compare = (a: string, b: string) => a < b ? -1 : a > b ? 1 : 0;
function timestamp(value: unknown): string {
  // Reject local-clock strings: accepting them would make results timezone dependent.
  if (typeof value === 'string' && !/(Z|[+-]\d{2}:\d{2})$/i.test(value)) return '';
  try { return isoTimestamp(value); } catch { return ''; }
}
interface Answer {
  event: LearningEvent;
  question: TwinQuestion;
  identity: string;
  at: number;
  timestamp: string;
}
interface Exposure { id: string; at: number }
const answerOrder = (a: Answer, b: Answer) => a.at - b.at ||
  Number(!a.event.correct || a.event.hintUsed === true) - Number(!b.event.correct || b.event.hintUsed === true) || compare(a.event.id, b.event.id);
function metrics(answers: Answer[]): TwinMetrics {
  const wrong = new Map<string, number>();
  for (const a of answers) if (!a.event.correct) wrong.set(a.identity, (wrong.get(a.identity) || 0) + 1);
  const correctCount = answers.filter(a => a.event.correct).length;
  const uniqueQuestions = new Set(answers.map(a => a.identity)).size;
  return {
    attempts: answers.length, uniqueQuestions, correctCount,
    accuracy: answers.length ? Math.round(100 * correctCount / answers.length) : null,
    recurringMistakes: [...wrong.values()].reduce((n, count) => n + Math.max(0, count - 1), 0),
    lastAttemptAt: answers.at(-1)?.timestamp || null,
    // Repetition may increase attempts/accuracy, but never evidence strength.
    evidenceStrength: evidenceStrength(Math.min(answers.length, uniqueQuestions)),
  };
}
function proof(answers: Answer[], required: number, capable: boolean, reason: string): TwinProof {
  const chosen = answers.slice(-required);
  const supported = capable && chosen.length >= required;
  return {
    state: !capable ? 'unsupported' : supported ? 'supported' : 'insufficient',
    questionIds: supported ? chosen.map(a => a.question.id) : [],
    eventIds: supported ? chosen.map(a => a.event.id) : [],
    supportedSince: supported ? chosen[0].timestamp : null,
    reason,
  };
}
function topicState(subjectId: string, topicId: string, questions: TwinQuestion[], answers: Answer[], exposures: Exposure[], asOf: number, partial: boolean): TwinTopicState {
  const observed = metrics(answers);
  const identities = new Set(questions.map(q => normalizeQuestionText(q.questionText)));
  const capable = identities.size >= TWIN_POLICY.minimumUniqueQuestions;
  const latest = new Map<string, Answer>();
  for (const a of answers) latest.set(a.identity, a);
  // Wrong or hinted latest answers revoke that question's supporting proof.
  const successes = [...latest.values()].filter(a => a.event.correct && a.event.hintUsed !== true)
    .sort((a, b) => a.at - b.at || compare(a.event.id, b.event.id));
  const transfer = successes.filter(a => a.question.difficulty !== 'easy');
  const hard = successes.filter(a => a.question.difficulty === 'hard');
  const delayed: Answer[] = [];
  const previouslyCorrect = new Map<string, Answer>();
  for (let i = 0; i < answers.length; i++) {
    const a = answers[i];
    const previous = exposures.filter(e => e.at < a.at || (e.at === a.at && compare(e.id, a.event.id) < 0)).at(-1);
    if (previous && a.at - previous.at >= TWIN_POLICY.recallGapMs &&
        previouslyCorrect.size >= TWIN_POLICY.minimumUniqueQuestions &&
        a.event.correct && a.event.hintUsed !== true && latest.get(a.identity) === a) delayed.push(a);
    if (!a.event.correct || a.event.hintUsed === true) previouslyCorrect.delete(a.identity);
    else previouslyCorrect.set(a.identity, a);
  }
  // Distinct medium/hard questions are an operational transfer proxy, not a claim
  // about real-world transfer. Difficulty comes exclusively from canonical metadata.
  const proofs: TwinTopicState['proofs'] = {
    understand: proof(successes, 5, capable, 'Requires latest unhinted correct answers on five distinct canonical question texts.'),
    transfer: proof(transfer, 2, new Set(questions.filter(q => q.difficulty !== 'easy').map(q => normalizeQuestionText(q.questionText))).size >= 2,
      'Requires latest unhinted success on two distinct medium/hard questions; a question-bank transfer proxy.'),
    recall: proof(partial ? [] : delayed, 1, capable, partial ? 'Incomplete history cannot establish a quiet recall gap.' : 'Requires unhinted success after at least 24 hours without a recorded answer on this topic, following five distinct correct questions.'),
    challenge: proof(hard, 1, questions.some(q => q.difficulty === 'hard'), 'Requires latest unhinted success on a canonical hard question.'),
  };
  const enough = capable && observed.attempts >= TWIN_POLICY.minimumAttempts && observed.uniqueQuestions >= TWIN_POLICY.minimumUniqueQuestions;
  const recent = answers.slice(-5);
  const recentWrong = recent.filter(a => !a.event.correct);
  const unstable = enough && new Set(recent.map(a => a.identity)).size >= 3 &&
    (recentWrong.length >= 3 || (recentWrong.length >= 2 && observed.recurringMistakes >= 2));
  const allProofs = enough && proofKinds.every(kind => proofs[kind].state === 'supported');
  const reviewDueAt = allProofs ? new Date(Math.min(...proofKinds.map(kind => Date.parse(proofs[kind].supportedSince!))) + TWIN_POLICY.reviewAfterMs).toISOString() : null;
  let knowledgeState: KnowledgeState, reason: string;
  if (!capable) {
    knowledgeState = 'insufficient'; reason = 'Unsupported topic: fewer than five distinct published question texts with canonical subject, topic and difficulty metadata.';
  } else if (!answers.length) {
    knowledgeState = 'unseen'; reason = 'No valid answer evidence for this topic at the evaluation time.';
  } else if (!enough) {
    knowledgeState = 'insufficient'; reason = `Requires at least 5 recorded answers and 5 distinct questions; observed ${observed.attempts} answers on ${observed.uniqueQuestions} questions.`;
  } else if (unstable) {
    knowledgeState = 'unstable'; reason = 'The latest five answers span at least three questions and contain multiple errors or recurring mistakes.';
  } else if (allProofs) {
    knowledgeState = asOf >= Date.parse(reviewDueAt!) ? 'review_due' : 'proven';
    reason = knowledgeState === 'review_due' ? 'All four proofs exist, but required supporting evidence is at least 7 days old; a fresh easy repeat alone cannot renew it.' : 'Enough diverse answer evidence supports all four operational proofs; this is not an inferred mastery score.';
  } else {
    knowledgeState = 'learning'; reason = `Enough diverse answers to observe learning; missing proofs: ${proofKinds.filter(kind => proofs[kind].state !== 'supported').join(', ')}.`;
  }
  return { subjectId, topicId, ...observed, support: capable ? 'supported' : 'unsupported', proofs, knowledgeState, reason, reviewDueAt };
}

/** Pure v1 derivation. The scope is only the caller's canonical topic catalog. */
export function deriveSquadTwin(input: TwinInput): TwinSubjectState[] {
  const asOf = Date.parse(timestamp(input.asOf));
  if (!input.userId?.trim() || !Number.isFinite(asOf)) throw new Error('SQUAD TWIN requires userId and a valid explicit asOf timestamp');
  const metadata = new Map<string, TwinQuestion[]>();
  for (const q of input.questions) {
    if (!q.id || !q.subjectId || !q.topicId || !normalizeQuestionText(q.questionText) || q.status !== 'published' || !['easy', 'medium', 'hard'].includes(q.difficulty)) continue;
    metadata.set(q.id, [...(metadata.get(q.id) || []), q]);
  }
  // Ambiguous IDs are rejected rather than allowing input order to choose metadata.
  const questions = [...metadata.values()].filter(qs => qs.every(q => JSON.stringify([q.subjectId, q.topicId, q.difficulty, normalizeQuestionText(q.questionText)]) === JSON.stringify([qs[0].subjectId, qs[0].topicId, qs[0].difficulty, normalizeQuestionText(qs[0].questionText)]))).map(qs => qs[0]);
  const byId = new Map(questions.map(q => [q.id, q]));
  const topics = new Map<string, {subjectId: string; topicId: string}>();
  for (const t of [...(input.topics || []), ...questions]) if (t.subjectId && t.topicId) topics.set(key(t.subjectId, t.topicId), {subjectId: t.subjectId, topicId: t.topicId});
  const candidates = new Map<string, Answer[]>();
  const exposures = new Map<string, Exposure[]>();
  for (const event of input.events) {
    if (event.userId !== input.userId || event.eventType !== 'question_answer' || typeof event.correct !== 'boolean' || !event.id) continue;
    const createdAt = timestamp(event.createdAt), at = Date.parse(createdAt);
    if (!Number.isFinite(at) || at > asOf) continue;
    const question = event.questionId ? byId.get(event.questionId) : undefined;
    // Unknown event topics remain explicit unsupported states; never infer metadata.
    const subjectId = canonicalStudySubject(event.subjectId, event.source) || event.subjectId;
    if (subjectId && event.topicId) topics.set(key(subjectId, event.topicId), {subjectId, topicId: event.topicId});
    const exposureTopic = event.topicId || (question?.subjectId === subjectId ? question.topicId : undefined);
    if (subjectId && exposureTopic) {
      const topicKey = key(subjectId, exposureTopic);
      exposures.set(topicKey, [...(exposures.get(topicKey) || []), {id:event.id, at}]);
    }
    if (!question || question.subjectId !== subjectId || (event.topicId && event.topicId !== question.topicId)) continue;
    const answer = {event, question, timestamp: createdAt, at, identity: key(question.subjectId, normalizeQuestionText(question.questionText))};
    candidates.set(event.id, [...(candidates.get(event.id) || []), answer]);
  }
  // Exact duplicate events count once. Conflicting records for one ID count zero.
  const signature = (a: Answer) => JSON.stringify([a.question.id, a.timestamp, a.event.correct, a.event.hintUsed === true, a.event.metadata?.examAttemptId || null]);
  const sorted = [...candidates.values()].filter(as => as.every(a => signature(a) === signature(as[0]))).map(as => as[0])
    .sort(answerOrder);
  const exams = new Map<string, Answer[]>();
  const answers = sorted.filter(a => {
    const examId = a.event.metadata?.examAttemptId;
    if (!examId) return true;
    const id = JSON.stringify([examId, a.question.id]);
    exams.set(id, [...(exams.get(id) || []), a]);
    return false;
  });
  // A conflicting exam answer is ambiguous; picking one could manufacture proof.
  for (const entries of exams.values()) if (entries.every(a => a.event.correct === entries[0].event.correct && (a.event.hintUsed === true) === (entries[0].event.hintUsed === true))) answers.push(entries[0]);
  answers.sort(answerOrder);
  for (const list of exposures.values()) list.sort((a,b) => a.at - b.at || compare(a.id,b.id));
  const result: TwinSubjectState[] = [];
  const subjectIds = [...new Set([...topics.values()].map(t => t.subjectId))].sort(compare);
  for (const subjectId of subjectIds) {
    const states = [...topics.values()].filter(t => t.subjectId === subjectId).sort((a, b) => compare(a.topicId, b.topicId))
      .map(t => topicState(subjectId, t.topicId, questions.filter(q => q.subjectId === subjectId && q.topicId === t.topicId), answers.filter(a => a.question.subjectId === subjectId && a.question.topicId === t.topicId), exposures.get(key(subjectId,t.topicId)) || [], asOf, input.partial === true));
    const all = (state: KnowledgeState) => states.every(t => t.knowledgeState === state);
    const knowledgeState: KnowledgeState = all('unseen') ? 'unseen' : all('proven') ? 'proven' :
      states.every(t => ['proven', 'review_due'].includes(t.knowledgeState)) ? 'review_due' :
      states.some(t => t.knowledgeState === 'unstable') ? 'unstable' :
      states.some(t => ['learning', 'proven', 'review_due'].includes(t.knowledgeState)) ? 'learning' : 'insufficient';
    result.push({subjectId, ...metrics(answers.filter(a => a.question.subjectId === subjectId)), knowledgeState,
      reason: 'Conservative rollup over supplied canonical topics only: a subject is proven only when every included topic is proven; unsupported or unseen topics prevent that claim.', topics: states});
  }
  return result;
}
