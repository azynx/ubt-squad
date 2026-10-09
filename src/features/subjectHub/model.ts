import { SUBJECT_REGISTRY } from "../../curriculum/registry";
import { activeSpecification } from "../../curriculum/catalog";
import { INTERNAL_SKILLS } from "../../curriculum/skills";
import { learningRecipe } from "../../curriculum/recipes";
import { skillProofPassport } from "../../curriculum/proof";
import { mapQuestions as curriculumQuestionMappings } from "../../curriculum/questionMappings";
import { deriveSquadTwin } from "../squadTwin";
import { canPractice, mapEvents } from "../knowledgeMap/data";
import type { CanonicalQuestion } from "../../types/canonicalQuestion";
import type { LearningEvent } from "../../types/learningEvent";
import type { CurriculumSubject } from "../../curriculum/types";
import { unitErrors } from "./contentValidation";
import { SEED_LEARNING_UNITS } from "./seedContent";
import type { ContentAvailability, HubLanguage, LearningUnit } from "./types";

export function contentAvailability(
  units: readonly LearningUnit[],
): ContentAvailability {
  const published = units.filter((u) => u.status === "published");
  if (!published.length)
    return units.some(
      (u) => u.status === "needs_review" || u.status === "draft",
    )
      ? "needs_review"
      : "unavailable";
  return new Set(published.map((u) => u.action)).size === 5
    ? "available"
    : "partial";
}
/** Render existing bank questions only from the access-filtered authoritative feed.
 * Question IDs, language and legacy topic evidence keys are not rewritten. */
export function bankLearningUnits(
  questions: readonly CanonicalQuestion[],
): LearningUnit[] {
  const mappings = curriculumQuestionMappings(questions).mappings,
    byId = new Map(questions.map((q) => [q.id, q]));
  return mappings.flatMap((m) => {
    const q = byId.get(m.questionId);
    if (!q || !canPractice(q)) return [];
    const skill = INTERNAL_SKILLS.find(
      (s) => s.skillId === m.internalSkillIds[0],
    );
    if (!skill) return [];
    const hard = q.difficulty === "hard";
    return [
      {
        id: `bank_${q.id}`,
        canonicalQuestionId: q.id,
        evidenceTopicId: q.topicId,
        evidenceSectionId: q.sectionId,
        subjectId: q.subjectId,
        specId: m.specId,
        officialTopicId: m.officialTopicId,
        skillId: skill.skillId,
        action: hard ? "challenge" : "apply",
        recipeAction: hard
          ? learningRecipe(skill.learningRecipeId)!.steps.find((s) =>
              s.proofTypes.includes("challenge"),
            )!.action
          : learningRecipe(skill.learningRecipeId)!.steps.find((s) =>
              s.proofTypes.includes("apply"),
            )!.action,
        proofType: hard ? "challenge" : "apply",
        language: "kk",
        contentType: "single_select",
        content: {
          title: q.topicName,
          body: q.questionText,
          prompt: q.questionText,
          options: q.options,
          correctAnswerIds: [q.correctAnswer],
          feedback: q.explanation || "—",
        },
        difficulty: q.difficulty,
        sourceType: "canonical_question",
        status: "published",
        createdAt: q.createdAt,
      } satisfies LearningUnit,
    ];
  });
}
export interface HubEvidence {
  status: "signed_out" | "loading" | "ready" | "error";
  userId?: string;
  events: LearningEvent[];
  questions: CanonicalQuestion[];
  partial: boolean;
  bankStatus?: "loading" | "ready" | "error";
}
export function subjectHubModel(
  subjectId: string,
  asOf: string,
  language: HubLanguage,
  evidence: HubEvidence,
  units: readonly LearningUnit[] = SEED_LEARNING_UNITS,
  subjects: readonly CurriculumSubject[] = SUBJECT_REGISTRY,
) {
  const subject = subjects.find((s) => s.id === subjectId),
    spec = subject && activeSpecification(subject.id, asOf.slice(0, 10));
  if (!subject || !spec) return null;
  const bankReady = evidence.bankStatus
    ? evidence.bankStatus === "ready"
    : evidence.status === "ready";
  const usableUnits = [
    ...units,
    ...(bankReady ? bankLearningUnits(evidence.questions) : []),
  ].filter(
    (u) =>
      u.subjectId === subjectId &&
      u.language === language &&
      unitErrors(u, asOf.slice(0, 10)).length === 0,
  );
  // Curriculum can render before profile/evidence. Errors never fabricate an empty Twin.
  const twin =
    subject.knowledgeTwinSupported &&
    bankReady &&
    evidence.status === "ready" &&
    evidence.userId
      ? deriveSquadTwin({
          userId: evidence.userId,
          asOf,
          events: mapEvents(evidence.events, evidence.questions),
          questions: evidence.questions,
          topics: INTERNAL_SKILLS.filter(
            (s) => s.subjectId === subjectId && !!s.legacyTopicId,
          ).map((s) => ({ subjectId, topicId: s.legacyTopicId! })),
          partial: evidence.partial,
        }).find((s) => s.subjectId === subjectId)
      : null;
  const ownEvents =
    evidence.status === "ready"
      ? evidence.events.filter(
          (e) =>
            e.userId === evidence.userId &&
            e.subjectId === subjectId &&
            timestamp(e.createdAt) > 0 &&
            timestamp(e.createdAt) <= Date.parse(asOf),
        )
      : [];
  const sections = spec.sections.map((section) => ({
    section,
    topics: section.topics.map((topic) => {
      const skills = INTERNAL_SKILLS.filter(
        (s) => s.specId === spec.id && s.officialTopicIds.includes(topic.id),
      ).map((skill) => ({
        skill,
        units: usableUnits.filter(
          (u) => u.skillId === skill.skillId && u.officialTopicId === topic.id,
        ),
        // Exact skill ownership only; broad topic history cannot become split-skill progress.
        events: ownEvents.filter(
          (e) =>
            e.skillIds?.includes(skill.skillId) &&
            e.metadata?.officialTopicId === topic.id,
        ),
        twin:
          skill.mappingReview === "reviewed" &&
          skill.officialTopicIds.length === 1
            ? twin?.topics.find((t) => t.topicId === skill.legacyTopicId)
            : undefined,
        passport: skillProofPassport(
          skill,
          twin?.topics.find((t) => t.topicId === skill.legacyTopicId),
        ),
      }));
      const topicUnits = usableUnits.filter(
        (u) => u.officialTopicId === topic.id,
      );
      const events = ownEvents.filter(
        (e) =>
          e.metadata?.officialTopicId === topic.id ||
          skills.some((s) => s.twin && e.topicId === s.skill.legacyTopicId),
      );
      return {
        topic,
        skills,
        units: topicUnits,
        availability: contentAvailability(topicUnits),
        events,
        // Counts describe known legacy skill scope, never proof of a broader official topic.
        provenSkills: skills.filter((s) => s.twin?.knowledgeState === "proven")
          .length,
      };
    }),
  }));
  const topics = sections.flatMap((s) => s.topics);
  const compatibleStates = topics
    .flatMap((t) => t.skills)
    .filter((s) => s.twin)
    .map((s) => s.twin!);
  const recent = ownEvents
    .filter(
      (e) =>
        e.metadata?.hubSessionFinished === true &&
        typeof e.metadata?.officialTopicId === "string",
    )
    .sort((a, b) => timestamp(b.createdAt) - timestamp(a.createdAt))[0];
  const resume = recent
    ? topics.find(
        (t) =>
          t.topic.id === recent.metadata?.officialTopicId &&
          t.units.some((u) => u.status === "published"),
      )
    : undefined;
  return {
    subject,
    spec,
    recipe: learningRecipe(subject.learningRecipeId)!,
    sections,
    topics,
    topicsWithContent: topics.filter((t) =>
      t.units.some((u) => u.status === "published"),
    ).length,
    summary: twin
      ? {
          proven: compatibleStates.filter((t) => t.knowledgeState === "proven")
            .length,
          learning: compatibleStates.filter(
            (t) => t.knowledgeState === "learning",
          ).length,
          reviewDue: compatibleStates.filter(
            (t) => t.knowledgeState === "review_due",
          ).length,
        }
      : null,
    resumeTopicId: resume?.topic.id ?? null,
    evidence,
    bankPending: subject.questionBankAvailable && !bankReady,
  };
}
export type SubjectHubModel = NonNullable<ReturnType<typeof subjectHubModel>>;
export type HubTopic = SubjectHubModel["topics"][number];
export function timestamp(value: unknown): number {
  if (
    value &&
    typeof value === "object" &&
    "toDate" in value &&
    typeof value.toDate === "function"
  )
    return value.toDate().getTime();
  if (value instanceof Date) return value.getTime();
  return typeof value === "string" ? Date.parse(value) || 0 : 0;
}
