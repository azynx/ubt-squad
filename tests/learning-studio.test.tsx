import test from "node:test";
import assert from "node:assert/strict";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { deriveSquadTwin, type TwinQuestion } from "../src/features/squadTwin";
import type { LearningEvent } from "../src/types/learningEvent";
import { skillProofPassport } from "../src/curriculum/proof";
import { subjectHubModel } from "../src/features/subjectHub/model";
import {
  ProofPassport,
  TopicRow,
  FeedbackPanel,
  SquadThinks,
} from "../src/features/subjectHub/StudioPresentation";
import { ContentRenderer } from "../src/features/subjectHub/ContentRenderer";
import { SEED_LEARNING_UNITS } from "../src/features/subjectHub/seedContent";
import { knowledgeLabels } from "../src/features/subjectHub/copy";

const model = subjectHubModel("math_literacy", "2026-10-09T00:00:00Z", "kk", {
  status: "ready",
  userId: "student",
  events: [],
  questions: [],
  partial: false,
})!;
const topic = model.topics.find((t) =>
  t.skills.some((s) => s.skill.legacyTopicId === "numeric_expressions"),
)!;
const original = topic.skills.find(
  (s) => s.skill.legacyTopicId === "numeric_expressions",
)!;
const clock = (days: number, seconds = 0) =>
  new Date(
    Date.parse("2026-10-01T00:00:00Z") + days * 86400000 + seconds * 1000,
  ).toISOString();
const questions: TwinQuestion[] = [
  "easy",
  "easy",
  "medium",
  "medium",
  "hard",
].map((difficulty, i) => ({
  id: "q" + i,
  subjectId: "math_literacy",
  topicId: "numeric_expressions",
  difficulty: difficulty as TwinQuestion["difficulty"],
  status: "published",
  questionText: "Distinct fixture " + i,
}));
const answer = (
  i: number,
  correct = true,
  days = 0,
  seconds = i,
): LearningEvent => ({
  id: `e${i}-${days}-${seconds}`,
  userId: "student",
  questionId: "q" + i,
  subjectId: "math_literacy",
  topicId: "numeric_expressions",
  eventType: "question_answer",
  source: "course",
  correct,
  createdAt: clock(days, seconds),
});
const base = questions.map((_, i) => answer(i));
const proven = [...base, answer(0, true, 2)];

test("Studio renders all six real engine states and receipts without altering them or granting Apply proof", () => {
  const cases = [
    ["unseen", [], 2],
    ["insufficient", [answer(0, false)], 2],
    ["learning", base, 2],
    [
      "unstable",
      [
        ...base,
        answer(0, false, 1, 0),
        answer(0, false, 1, 1),
        answer(1, false, 1, 2),
        answer(2, false, 1, 3),
        answer(0, false, 1, 4),
      ],
      2,
    ],
    ["proven", proven, 2],
    ["review_due", proven, 9],
  ] as const;
  for (const [expected, events, days] of cases) {
    const state = deriveSquadTwin({
      userId: "student",
      asOf: clock(days),
      questions,
      events,
    })[0].topics[0];
    assert.equal(state.knowledgeState, expected);
    const skill = {
        ...original,
        twin: state,
        passport: skillProofPassport(original.skill, state),
      },
      before = JSON.stringify(skill);
    const passport = renderToStaticMarkup(
      <ProofPassport skill={skill} language="kk" />,
    );
    assert.match(passport, new RegExp(`data-state="${expected}"`));
    assert.ok(passport.includes(knowledgeLabels[expected].kk));
    assert.match(passport, /data-proof="apply" data-proof-state="unsupported"/);
    const count = Object.values(state.proofs).filter(
      (p) => p.state === "supported",
    ).length;
    assert.ok(passport.includes("Proof " + count + "/4"));
    const row = renderToStaticMarkup(
      <TopicRow
        topic={{ ...topic, skills: [skill] }}
        language="kk"
        bankPending={false}
        onSelect={() => {}}
      />,
    );
    assert.match(row, new RegExp(`data-skill-state="${expected}"`));
    assert.ok(row.includes(knowledgeLabels[expected].kk));
    assert.equal(JSON.stringify(skill), before);
  }
});
test("SQUAD THINKS without history asks for a topic, not a fabricated diagnosis or estimated duration", () => {
  const html = renderToStaticMarkup(
    <SquadThinks resume={undefined} language="ru" onContinue={() => {}} />,
  );
  assert.match(html, /Выбери тему/);
  assert.doesNotMatch(html, /TRANSFER|мин|слаб|master/);
});
test("feedback retains authored reasoning and exact reference; reading highlights only after submission", () => {
  const unit = SEED_LEARNING_UNITS.find(
    (u) =>
      u.subjectId === "reading_literacy" &&
      u.language === "kk" &&
      u.action === "apply",
  )!;
  const html = renderToStaticMarkup(
    <FeedbackPanel
      correct={false}
      feedback={unit.content.feedback}
      language="kk"
    />,
  );
  assert.match(html, /Қай жерде шатастың/);
  assert.ok(html.includes(unit.content.feedback!));
  assert.doesNotMatch(
    renderToStaticMarkup(<ContentRenderer unit={unit} language="kk" />),
    /<mark>/,
  );
  assert.match(
    renderToStaticMarkup(
      <ContentRenderer unit={unit} language="kk" showEvidence />,
    ),
    /<mark>/,
  );
});
test("code typography escapes content and never executes embedded markup", () => {
  const unit = SEED_LEARNING_UNITS.find(
    (u) => u.subjectId === "cs" && u.action === "apply",
  )!;
  const html = renderToStaticMarkup(
    <ContentRenderer
      unit={{
        ...unit,
        content: {
          ...unit.content,
          code: 'print("<script>alert(1)</script>")',
        },
      }}
      language="kk"
    />,
  );
  assert.doesNotMatch(html, /<script>/);
  assert.match(html, /&lt;script&gt;/);
  assert.match(html, /sh-code-number/);
  assert.match(html, /sh-code-keyword/);
});
test("non-assessment lesson body is retained even if unused prompt duplicates it", () => {
  const unit = SEED_LEARNING_UNITS.find(
    (u) => u.action === "learn" && u.contentType === "explanation",
  )!;
  const html = renderToStaticMarkup(
    <ContentRenderer
      unit={{
        ...unit,
        content: {
          ...unit.content,
          body: "Fixture concept",
          prompt: "Fixture concept",
        },
      }}
      language="kk"
    />,
  );
  assert.match(html, /Fixture concept/);
});
