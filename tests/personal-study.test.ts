import { test } from "node:test";
import assert from "node:assert/strict";
import {
  buildStudyWeek,
  computeStudyAnalytics,
  evidenceStrength,
  relevantMockScores,
  selectedStudySubjects,
  studyDate,
  validateStudyProfile,
} from "../src/services/studyPlanEngine";
import { adaptStudyEvidence } from "../src/services/studyEvidenceAdapter";
import { STUDY_CONFIGURATIONS } from "../src/data/study/subjectCatalog";
import type { AttemptEvidence, StudyProfile } from "../src/types/study";

const now = new Date("2026-10-12T08:00:00Z");
export const profile: StudyProfile = {
  version: 1,
  userId: "student",
  language: "kk",
  configurationId: "standard",
  targetScore: 120,
  examDate: "2027-06-01",
  studyDaysPerWeek: 7,
  availableMinutesPerDay: 60,
  profileSubjectIds: ["biology", "chemistry"],
  selfAssessedLevels: {},
  updatedAt: "",
};
const attempts = (
  n: number,
  correct = false,
  subjectId = "history",
): AttemptEvidence[] =>
  Array.from({ length: n }, (_, i) => ({
    id: "answer" + i,
    userId: "student",
    subjectId,
    questionId: "q" + (i % 4),
    topicId: "percent",
    topicName: "Пайыздар",
    correct,
    createdAt: "2026-10-12T08:00:00Z",
    responseTimeMs: 12000,
  }));

test("only selected and mandatory subjects appear, even with unrelated evidence", () => {
  const week = buildStudyWeek(profile, attempts(20, false, "physics"), [], now);
  assert.deepEqual(
    week[0].tasks.map((t) => t.subjectId),
    ["history", "math_literacy", "reading_literacy", "biology", "chemistry"],
  );
  assert.equal(week[0].kind, "initial");
});
test("no data means null accuracy/time/trend and no fabricated mastery or weakness", () => {
  const result = computeStudyAnalytics(
    "student",
    selectedStudySubjects(profile),
    [],
  );
  for (const s of result) {
    assert.equal(s.attempts, 0);
    assert.equal(s.accuracy, null);
    assert.equal(s.averageResponseTimeMs, null);
    assert.equal(s.recentTrend, null);
    assert.equal(s.needsPractice, false);
    assert.deepEqual(s.topics, []);
  }
  assert.equal(
    result.find((s) => s.subjectId === "biology")!.questionBankAvailable,
    false,
  );
});
test("one wrong answer never produces a strong weakness claim; evidence thresholds are explicit", () => {
  assert.deepEqual([0, 1, 4, 5, 14, 15].map(evidenceStrength), [
    "no_data",
    "insufficient",
    "insufficient",
    "preliminary",
    "preliminary",
    "stronger",
  ]);
  const topic = computeStudyAnalytics("student", ["history"], attempts(1))[0]
    .topics[0];
  assert.equal(topic.evidence, "insufficient");
  assert.equal(topic.needsPractice, false);
  assert.equal(
    buildStudyWeek(profile, attempts(1), [], now)[0].kind,
    "initial",
  );
  const events = attempts(20, true);
  events[0].correct = false;
  assert.equal(
    computeStudyAnalytics("student", ["history"], events)[0].topics[0]
      .needsPractice,
    false,
  );
  const repeatOne = attempts(20).map((e) => ({ ...e, questionId: "same" }));
  assert.equal(
    computeStudyAnalytics("student", ["history"], repeatOne)[0].topics[0]
      .needsPractice,
    false,
  );
});
test("initial and adapted plans never exceed declared availability, including five-minute budgets", () => {
  for (const budget of [5, 6, 17, 30, 60, 240])
    for (const evidence of [[], attempts(20)]) {
      const week = buildStudyWeek(
        {
          ...profile,
          availableMinutesPerDay: budget,
          selfAssessedLevels: { biology: "beginner" },
        },
        evidence,
        [],
        now,
      );
      for (const day of week) {
        assert.ok(day.totalMinutes <= budget);
        assert.equal(
          day.totalMinutes,
          day.tasks.reduce((n, t) => n + t.studyMinutesTarget, 0),
        );
        assert.ok(day.tasks.every((t) => t.studyMinutesTarget > 0));
      }
    }
});
test("sufficient repeated mistakes adapt the plan with evidence and real additional minutes", () => {
  const initial = buildStudyWeek(profile, [], [], now)[0],
    adapted = buildStudyWeek(profile, attempts(15), [], now)[0];
  const before = initial.tasks.find((t) => t.subjectId === "history")!,
    after = adapted.tasks.find((t) => t.subjectId === "history")!;
  assert.equal(adapted.kind, "adapted");
  assert.equal(after.source, "evidence");
  assert.equal(after.evidenceAttempts, 15);
  assert.equal(after.additionalMinutes, 10);
  assert.equal(after.studyMinutesTarget, before.studyMinutesTarget + 10);
  assert.match(after.reason.kk, /15/);
  assert.equal(adapted.totalMinutes, initial.totalMinutes);
});
test("accounts, duplicate event IDs and math-literacy/profile-math sources remain distinct", () => {
  const events = [
    ...attempts(5),
    ...attempts(5),
    ...attempts(20).map((e) => ({ ...e, userId: "other", id: "other" + e.id })),
    {
      ...attempts(1)[0],
      id: "literacy",
      subjectId: "math",
      source: "math_literacy",
    },
  ];
  const result = computeStudyAnalytics(
    "student",
    ["history", "math", "math_literacy"],
    events,
  );
  assert.equal(result[0].attempts, 5);
  assert.equal(result[1].attempts, 0);
  assert.equal(result[2].attempts, 1);
});
test("learning-event and completed-exam duplicates count once; unanswered items are not attempts", () => {
  const event = {
    id: "e",
    userId: "student",
    eventType: "question_answer",
    subjectId: "math",
    source: "mock_unt",
    questionId: "q",
    correct: true,
    metadata: { examAttemptId: "exam" },
    createdAt: now.toISOString(),
  };
  const exam = {
    id: "exam",
    userId: "student",
    isCompleted: true,
    completedAt: now.toISOString(),
    questions: [
      { id: "q", subjectId: "math", correctAnswer: "A" },
      { id: "empty", subjectId: "history", correctAnswer: "A" },
    ],
    answers: { q: { selectedOption: "A" } },
    score: { totalScore: 1, maxScore: 2 },
  };
  const result = adaptStudyEvidence("student", [event], [exam]);
  assert.equal(result.events.length, 1);
  assert.equal(result.events[0].subjectId, "math");
  assert.equal(adaptStudyEvidence("other", [event], [exam]).events.length, 0);
  assert.equal(
    relevantMockScores(result.mockScores, [
      "history",
      "math_literacy",
      "reading_literacy",
      "biology",
      "chemistry",
    ]).length,
    0,
  );
  assert.equal(
    relevantMockScores(result.mockScores, ["history", "math"]).length,
    1,
  );
});

test("review clicks and engagement without an answer cannot increase accuracy", () => {
  const review = {
    id: "review",
    userId: "student",
    eventType: "mistake_review",
    subjectId: "history",
    correct: true,
    createdAt: now.toISOString(),
  };
  assert.equal(
    adaptStudyEvidence(
      "student",
      [review, { ...review, id: "read", eventType: "explanation" }],
      [],
    ).events.length,
    0,
  );
});
test("only measured response times count; sessions do not fabricate accuracy and are not doubled", () => {
  const event = { ...attempts(1)[0], responseTimeMs: 120000 };
  const task = buildStudyWeek(
    profile,
    [event],
    [
      {
        id: "s",
        userId: "student",
        subjectId: "history",
        durationMinutes: 2,
        timestamp: now.toISOString(),
      },
    ],
    now,
  )[0].tasks.find((t) => t.subjectId === "history")!;
  assert.equal(task.studyMinutesCompleted, 2);
  assert.equal(
    computeStudyAnalytics(
      "student",
      ["history"],
      [{ ...event, responseTimeMs: undefined }],
    )[0].averageResponseTimeMs,
    null,
  );
});
test("study days, exam deadline, goal and declared level affect planning without diagnostics", () => {
  const week = buildStudyWeek(
    { ...profile, studyDaysPerWeek: 3, examDate: "2026-10-15" },
    [],
    [],
    now,
  );
  assert.equal(week.filter((d) => d.totalMinutes > 0).length, 2);
  assert.ok(
    week
      .filter((d) => d.date >= "2026-10-15")
      .every((d) => d.totalMinutes === 0),
  );
  const basic = buildStudyWeek(profile, [], [], now)[0];
  const declared = buildStudyWeek(
    { ...profile, selfAssessedLevels: { biology: "beginner" } },
    [],
    [],
    now,
  )[0];
  assert.ok(
    declared.tasks.find((t) => t.subjectId === "biology")!.studyMinutesTarget >
      basic.tasks.find((t) => t.subjectId === "biology")!.studyMinutesTarget,
  );
  assert.equal(declared.kind, "initial");
  assert.equal(studyDate("2026-10-11T20:00:00Z"), "2026-10-12");
});
test("all configurations validate; impossible pairs, dates, goals and foreign-UID profiles fail", () => {
  for (const config of STUDY_CONFIGURATIONS)
    for (const pair of config.profilePairs) {
      const p = {
        ...profile,
        configurationId: config.id,
        profileSubjectIds: pair,
        targetScore: config.maxScore,
      };
      assert.deepEqual(
        validateStudyProfile(p, "student").profileSubjectIds,
        pair,
      );
    }
  for (const patch of [
    { userId: "victim" },
    { availableMinutesPerDay: 0 },
    { studyDaysPerWeek: 8 },
    { examDate: "2027-02-30" },
    { targetScore: 141 },
    { profileSubjectIds: ["physics", "law"] },
    { selfAssessedLevels: { physics: "beginner" } },
  ])
    assert.throws(() =>
      validateStudyProfile({ ...profile, ...patch }, "student"),
    );
});
test("recent trend needs two windows of five real answers and is suppressed for partial history", () => {
  const events = attempts(10).map((e, i) => ({
    ...e,
    correct: i >= 5,
    createdAt: new Date(now.getTime() + i * 1000).toISOString(),
  }));
  assert.equal(
    computeStudyAnalytics("student", ["history"], events)[0].recentTrend,
    100,
  );
  assert.equal(
    computeStudyAnalytics("student", ["history"], events, true)[0].recentTrend,
    null,
  );
  assert.equal(
    computeStudyAnalytics("student", ["history"], events.slice(1))[0]
      .recentTrend,
    null,
  );
});
