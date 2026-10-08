import assert from "node:assert/strict";
import { test } from "node:test";
import { SUBJECT_REGISTRY } from "../src/curriculum/registry";
import { activeSpecification } from "../src/curriculum/catalog";
import { SEED_LEARNING_UNITS } from "../src/features/subjectHub/seedContent";
import {
  contentAvailability,
  subjectHubModel,
  bankLearningUnits,
  type HubEvidence,
} from "../src/features/subjectHub/model";
import {
  gradeSubmission,
  unitErrors,
} from "../src/features/subjectHub/contentValidation";
import { sessionEvidence } from "../src/features/subjectHub/sessionEvidence";
import { learnSubjectFromPath } from "../src/features/subjectHub/routing";
import type { LearningUnit } from "../src/features/subjectHub/types";
import { ALL_COMBINED_STARTER_QUESTIONS } from "../src/data/questionBank";

const asOf = "2026-10-08T08:00:00Z";
const evidence: HubEvidence = {
  status: "ready",
  userId: "student",
  events: [],
  questions: [],
  partial: false,
};
const units = (id: string) =>
  SEED_LEARNING_UNITS.filter((u) => u.subjectId === id && u.language === "kk");
const response = (unit: LearningUnit) => ({
  unitId: unit.id,
  selected: [unit.content.correctAnswerIds![0]],
  responseTimeMs: 850,
});

test("every current subject uses one curriculum-derived model; unknown/expired subject is safe", () => {
  for (const subject of SUBJECT_REGISTRY) {
    const model = subjectHubModel(subject.id, asOf, "kk", evidence)!;
    assert.equal(model.subject.id, subject.id);
    assert.deepEqual(
      model.sections.map((s) => s.section.id),
      activeSpecification(subject.id, asOf.slice(0, 10))!.sections.map(
        (s) => s.id,
      ),
    );
    assert.deepEqual(
      model.topics.map((t) => t.topic.id),
      model.spec.sections.flatMap((s) => s.topics.map((t) => t.id)),
    );
    assert.ok(
      model.topics.every((t) =>
        t.skills.every((s) => s.skill.officialTopicIds.includes(t.topic.id)),
      ),
    );
  }
  assert.equal(subjectHubModel("not_a_subject", asOf, "kk", evidence), null);
  assert.equal(
    subjectHubModel("math", "2025-01-01T00:00:00Z", "kk", evidence),
    null,
  );
  // Chemistry needs no subject component or UI branch, only the existing definition.
  assert.equal(
    subjectHubModel("chemistry", asOf, "kk", evidence)!.topics.length,
    19,
  );
  assert.equal(
    subjectHubModel("math", asOf, "kk", evidence)!.recipe.id,
    "mathematics",
  );
  assert.equal(
    subjectHubModel("cs", asOf, "kk", evidence)!.recipe.id,
    "informatics",
  );
  assert.equal(
    subjectHubModel("reading_literacy", asOf, "kk", evidence)!.recipe.id,
    "reading",
  );
});
test("content availability does not fabricate progress; drafts are distinct from published content", () => {
  const seed = units("math")[0];
  assert.equal(contentAvailability([]), "unavailable");
  assert.equal(
    contentAvailability([{ ...seed, status: "needs_review" }]),
    "needs_review",
  );
  assert.equal(contentAvailability([seed]), "partial");
  assert.equal(contentAvailability(units("math")), "available");
  assert.equal(
    contentAvailability([{ ...seed, status: "archived" }]),
    "unavailable",
  );
  for (const subject of ["math", "cs", "reading_literacy"]) {
    const model = subjectHubModel(subject, asOf, "kk", evidence)!;
    assert.equal(model.topicsWithContent, 1);
    assert.equal(model.summary, null);
    assert.ok(
      model.topics.every((t) => t.events.length === 0 && t.provenSkills === 0),
    );
    assert.ok(
      model.topics
        .flatMap((t) => t.skills)
        .every((s) =>
          Object.values(s.passport.proofs).every(
            (p) => p.state === "unsupported",
          ),
        ),
    );
  }
  assert.equal(
    subjectHubModel("physics", asOf, "kk", evidence)!.topicsWithContent,
    0,
  );
  const model = subjectHubModel("math", asOf, "kk", evidence, [
    { ...seed, status: "needs_review" },
  ])!;
  assert.equal(model.topics[0].availability, "needs_review");
  assert.equal(model.topicsWithContent, 0);
});
test("each bilingual vertical slice is pinned, validated, uses five real action types and no runtime generation", () => {
  assert.equal(SEED_LEARNING_UNITS.length, 36);
  for (const unit of SEED_LEARNING_UNITS) {
    assert.deepEqual(unitErrors(unit, "2026-10-08"), []);
    assert.equal(unit.sourceType, "ai_generated");
    assert.ok(unit.validation?.checks.length);
  }
  for (const subject of ["math", "cs", "reading_literacy"])
    assert.equal(new Set(units(subject).map((u) => u.action)).size, 5);
  const root = units("math").find((u) => u.action === "apply")!;
  assert.equal(
    root.content.options!.find(
      (o) => o.id === root.content.correctAnswerIds![0],
    )!.text,
    String(7),
  );
  for (const unit of units("cs").filter((u) => u.action !== "learn")) {
    const list = unit.content
      .code!.match(/\[([\d, ]+)\]/)![1]
      .split(",")
      .map(Number);
    // Alternative closed form check, separate from the publication gate's loop trace.
    const output = list[0] + list[1] + list[2];
    const factor = unit.action === "challenge" ? 2 : 1;
    assert.equal(
      unit.content.options!.find(
        (o) => o.id === unit.content.correctAnswerIds![0],
      )!.text,
      String(output * factor),
    );
  }
  for (const unit of units("reading_literacy").filter(
    (u) => u.action !== "learn",
  ))
    assert.ok(unit.content.body.includes(unit.content.evidenceReference!));
});
test("session derives actual correctness, timings and curriculum/evidence IDs; viewing is not an answer", () => {
  for (const subject of ["math", "cs", "reading_literacy"]) {
    const pack = units(subject),
      result = {
        sessionId: "session_test_123",
        unitIds: pack.map((u) => u.id),
        submissions: pack.filter((u) => u.action !== "learn").map(response),
      };
    const firstQuestion = pack.find((u) => u.action !== "learn")!;
    result.submissions[0].selected = [
      firstQuestion.content.options!.find(
        (o) => o.id !== firstQuestion.content.correctAnswerIds![0],
      )!.id,
    ];
    const events = sessionEvidence("student", result, pack, asOf);
    assert.equal(events[0].eventType, "explanation");
    assert.equal(events[0].correct, undefined);
    assert.equal(events[0].questionId, undefined);
    const answers = events.filter((e) => e.eventType === "question_answer");
    assert.equal(answers[0].correct, false);
    assert.equal(answers[1].correct, true);
    assert.equal(answers[0].responseTimeMs, 850);
    assert.ok(
      events.every(
        (e) =>
          e.userId === "student" &&
          e.subjectId === subject &&
          e.skillIds?.[0] === pack[0].skillId &&
          e.metadata?.officialTopicId === pack[0].officialTopicId &&
          e.source === "course",
      ),
    );
    assert.equal(events.at(-1)!.metadata?.hubSessionFinished, true);
    assert.equal(
      events.filter((e) => e.metadata?.hubSessionFinished).length,
      1,
    );
    assert.equal(
      answers[0].questionId,
      firstQuestion.id.replace(/_(kk|ru)$/, ""),
    );
    assert.ok(
      events.every(
        (e) => !("mastery" in e) && !("knowledgeState" in e.metadata!),
      ),
    );
  }
});
test("malformed/unsubmitted/draft/cross-scope submissions fail closed", () => {
  const pack = units("math"),
    unit = pack.find((u) => u.action === "apply")!,
    result = {
      sessionId: "session_test_123",
      unitIds: [unit.id],
      submissions: [response(unit)],
    };
  assert.throws(() => sessionEvidence("", result, pack, asOf));
  assert.throws(() =>
    sessionEvidence("student", { ...result, submissions: [] }, pack, asOf),
  );
  assert.throws(() =>
    sessionEvidence(
      "student",
      { ...result, unitIds: [unit.id, unit.id] },
      pack,
      asOf,
    ),
  );
  assert.throws(() =>
    sessionEvidence(
      "student",
      result,
      [{ ...unit, status: "needs_review" }],
      asOf,
    ),
  );
  assert.throws(() =>
    gradeSubmission(unit, { ...response(unit), selected: ["unknown"] }),
  );
  assert.throws(() =>
    gradeSubmission(unit, { ...response(unit), selected: [] }),
  );
  assert.throws(() =>
    sessionEvidence(
      "student",
      { ...result, submissions: [{ ...response(unit), responseTimeMs: NaN }] },
      pack,
      asOf,
    ),
  );
  assert.throws(() =>
    sessionEvidence(
      "student",
      { ...result, unitIds: [unit.id, units("cs")[1].id] },
      [...pack, ...units("cs")],
      asOf,
    ),
  );
});
test("private history and errors do not gate curriculum, fabricate Twin or invent next action", () => {
  const unit = units("math")[0],
    events = sessionEvidence(
      "student",
      { sessionId: "session_test_123", unitIds: [unit.id], submissions: [] },
      [unit],
      asOf,
    );
  const model = subjectHubModel("math", asOf, "kk", { ...evidence, events })!;
  assert.equal(model.resumeTopicId, unit.officialTopicId);
  const foreign = subjectHubModel("math", asOf, "kk", {
    ...evidence,
    userId: "other",
    events,
  })!;
  assert.equal(foreign.resumeTopicId, null);
  const failed = subjectHubModel("math", asOf, "kk", {
    ...evidence,
    status: "error",
    events,
  })!;
  assert.equal(failed.topics.length, 18);
  assert.equal(failed.summary, null);
  assert.equal(failed.resumeTopicId, null);
  assert.equal(
    subjectHubModel("physics", asOf, "kk", evidence)!.resumeTopicId,
    null,
  );
});
test("bank uses published mapped canonical IDs and respects legacy proof scope", () => {
  const bank = ALL_COMBINED_STARTER_QUESTIONS.filter(
    (q) => q.status === "published",
  );
  const content = bankLearningUnits(bank);
  assert.ok(content.length > 0);
  const unit = content.find((u) => u.subjectId === "math_literacy")!;
  const event = sessionEvidence(
    "student",
    {
      sessionId: "session_bank_123",
      unitIds: [unit.id],
      submissions: [response(unit)],
    },
    [unit],
    asOf,
  )[0];
  assert.equal(event.questionId, unit.canonicalQuestionId);
  assert.equal(event.topicId, unit.evidenceTopicId);
  assert.equal(event.sectionId, unit.evidenceSectionId);
  const model = subjectHubModel("math_literacy", asOf, "kk", {
    ...evidence,
    questions: bank,
    events: [event],
  })!;
  const skill = model.topics
    .flatMap((t) => t.skills)
    .find((s) => s.skill.skillId === unit.skillId)!;
  assert.equal(skill.twin!.attempts, 1);
  assert.equal(skill.twin!.knowledgeState, "insufficient");
  assert.equal(model.summary!.proven, 0);
  assert.equal(
    bankLearningUnits([{ ...bank[0], status: "archived" }]).length,
    0,
  );
  const privateFailure = subjectHubModel("math_literacy", asOf, "kk", {
    ...evidence,
    status: "error",
    bankStatus: "ready",
    questions: bank,
  })!;
  assert.ok(privateFailure.topicsWithContent > 0);
  assert.equal(privateFailure.summary, null);
  const bankFailure = subjectHubModel("math_literacy", asOf, "kk", {
    ...evidence,
    bankStatus: "error",
    questions: bank,
  })!;
  assert.equal(bankFailure.topicsWithContent, 0);
  assert.equal(bankFailure.summary, null);
  assert.equal(bankFailure.bankPending, true);
});
test("learn route parses encoded IDs and malformed paths safely", () => {
  assert.equal(learnSubjectFromPath("/learn/math"), "math");
  assert.equal(learnSubjectFromPath("/learn/cs/"), "cs");
  assert.equal(
    learnSubjectFromPath("/learn/reading_literacy"),
    "reading_literacy",
  );
  assert.equal(learnSubjectFromPath("/learn/%"), "__invalid_subject__");
  assert.equal(learnSubjectFromPath("/learn/math/extra"), null);
});
