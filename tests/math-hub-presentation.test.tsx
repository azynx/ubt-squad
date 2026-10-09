import test from "node:test";
import assert from "node:assert/strict";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { subjectHubModel } from "../src/features/subjectHub/model";
import {
  MathCourseBuildStatus,
  MathTopicCard,
  MathSkillRow,
  mathTopicSkills,
  mathCompatibilitySkills,
  mathSkillCoverage,
} from "../src/features/subjectHub/MathCoursePresentation";
import { MATH_PACK_SLOTS } from "../src/curriculum/mathCourse";
import { SEED_LEARNING_UNITS } from "../src/features/subjectHub/seedContent";

const at = "2026-10-09T12:00:00Z";
const model = subjectHubModel("math", at, "kk", {
  status: "ready",
  userId: "student",
  events: [],
  questions: [],
  partial: false,
})!;
const topic = model.topics[0],
  skill = mathTopicSkills(topic)[0];

test("18 official groupings render 145 unique granular lessons in both languages, even with no published Factory units", () => {
  for (const language of ["kk", "ru"] as const) {
    const markup = model.topics
      .map((t) =>
        renderToStaticMarkup(
          <MathTopicCard
            topic={t}
            language={language}
            expanded
            onToggle={() => {}}
            onOpen={() => {}}
            contentStatus="ready"
          />,
        ),
      )
      .join("");
    assert.equal((markup.match(/data-topic=/g) ?? []).length, 18);
    assert.equal((markup.match(/data-math-skill=/g) ?? []).length, 145);
    assert.equal(
      new Set(
        [...markup.matchAll(/data-math-skill="([^"]+)"/g)].map((m) => m[1]),
      ).size,
      145,
    );
    assert.ok(markup.includes(skill.skill.name[language]));
    assert.ok(markup.includes("0/10"));
    assert.ok(
      markup.includes(
        language === "kk" ? "Контент дайындалуда" : "Контент готовится",
      ),
    );
  }
});

test("build status distinguishes reviewed pilot inventory and planned budget from published complete packs", () => {
  const markup = renderToStaticMarkup(
    <MathCourseBuildStatus model={model} language="ru" />,
  );
  for (const value of [18, 145, 20, 0, 1450])
    assert.ok(markup.includes(`<dd>${value}</dd>`));
  assert.ok(markup.includes("планируемых материалов KK"));
  assert.ok(markup.includes("не означает число опубликованных"));
  assert.equal(mathSkillCoverage(skill).ready, 0);
  assert.ok(mathCompatibilitySkills(topic).some((s) => s.units.length > 0));
});

test("backend and evidence failure retain the full map without presenting failure as empty content", () => {
  const failed = subjectHubModel(
    "math",
    at,
    "kk",
    {
      status: "error",
      bankStatus: "error",
      events: [],
      questions: [],
      partial: false,
    },
    [],
  )!;
  assert.equal(failed.topics.flatMap(mathTopicSkills).length, 145);
  const row = renderToStaticMarkup(
    <MathSkillRow
      skill={mathTopicSkills(failed.topics[0])[0]}
      index={0}
      language="kk"
      contentStatus="error"
      onOpen={() => {}}
    />,
  );
  assert.ok(row.includes("Жүктеу аяқталмады"));
  assert.ok(!row.includes("Контент дайындалуда"));
  assert.equal(failed.summary, null);
});

test("only exact owned skill events appear; coarse, foreign and future history cannot become granular progress", () => {
  const event = {
    id: "exact",
    userId: "student",
    subjectId: "math",
    topicId: topic.topic.id,
    skillIds: [skill.skill.skillId],
    eventType: "explanation" as const,
    source: "course" as const,
    createdAt: "2026-10-08T00:00:00Z",
    metadata: { officialTopicId: topic.topic.id },
  };
  const withEvents = subjectHubModel("math", at, "kk", {
    status: "ready",
    userId: "student",
    questions: [],
    partial: false,
    events: [
      event,
      { ...event, id: "foreign", userId: "other" },
      {
        ...event,
        id: "broad",
        skillIds: [mathCompatibilitySkills(topic)[0].skill.skillId],
      },
      { ...event, id: "future", createdAt: "2027-01-01T00:00:00Z" },
    ],
  })!;
  const exact = mathTopicSkills(withEvents.topics[0])[0];
  assert.deepEqual(
    exact.events.map((e) => e.id),
    ["exact"],
  );
  assert.equal(exact.passport.origin, "no_skill_evidence");
  const row = renderToStaticMarkup(
    <MathSkillRow skill={exact} index={0} language="ru" onOpen={() => {}} />,
  );
  assert.ok(row.includes("1 реальных учебных действий"));
  assert.ok(row.includes("не освоение"));
});

test("ready counts exclude private units and dedupe versions; complete packs require every planned slot", () => {
  const template = SEED_LEARNING_UNITS.find(
    (u) => u.subjectId === "math" && u.status === "published",
  )!;
  const units = MATH_PACK_SLOTS.map((slot, i) => ({
    ...template,
    ...slot,
    id: "fixture-" + i,
    logicalId: "logical-" + i,
    skillId: skill.skill.skillId,
  }));
  assert.equal(mathSkillCoverage({ ...skill, units }).complete, true);
  assert.equal(
    mathSkillCoverage({ ...skill, units: units.slice(0, 9) }).complete,
    false,
  );
  const partial = mathSkillCoverage({
    ...skill,
    units: [
      units[0],
      { ...units[0], id: "another-version" },
      { ...units[1], status: "needs_review" },
    ],
  });
  assert.equal(partial.ready, 1);
  assert.deepEqual(partial.actions, ["learn"]);
  const row = renderToStaticMarkup(
    <MathSkillRow
      skill={{ ...skill, units: units.slice(0, 2) }}
      index={0}
      language="kk"
      onOpen={() => {}}
    />,
  );
  assert.ok(row.includes("2/10"));
  assert.ok(row.includes("LEARN"));
  assert.ok(!row.includes("APPLY"));
});
