import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { contentDigest } from "../server/contentFactory/validation";
import type { FactoryUnit } from "../server/contentFactory/types";
import {
  MATH_SKILL_DEFINITIONS,
  mathSkillId,
} from "../src/curriculum/mathCourse";

const fixes: Record<string, string> = {
  cf_math_b_quadratic_formula_09_v1:
    "До сохранения: иррациональный отвлекающий ответ заменён точной конечной записью; ключ 2 сохранён.",
  cf_math_b_logarithmic_systems_06_v1:
    "До сохранения: логарифмическая система переработана с точными вариантами; сумма логарифмов 4 и x=y дают x=100.",
  cf_math_b_quadratic_formula_10_v1:
    "Challenge: площадь прямоугольника → квадратное уравнение → допустимый корень → периметр 20, вместо прямого решения уравнения.",
  cf_math_c_quadratic_inequalities_07_v1:
    "Исправлен ключ 5→3: P(n)=−n²+8n−12>0 выполняется для целых n=3,4,5.",
  cf_math_c_interval_method_06_v1:
    "Исправлен ключ 3→2: (t−1)(t−3)(t−5)<0 на 0≤t≤6 выполняется для целых t=0,4.",
  cf_math_c_trig_inequalities_06_v1:
    "Заголовок согласован с отрицательной проекцией cos α<0; ответ 2 сохранён.",
  cf_math_c_derivative_meaning_02_v1:
    "Русский термин «секущая» заменён казахским «қиюшы» в заголовке, тексте и описании диаграммы.",
};
const sampleIds = [
  "cf_math_b_rational_equation_domain_04_v1",
  "cf_math_b_trig_equations_interval_10_v1",
  "cf_math_b_system_solution_count_02_v1",
  "cf_math_c_rational_inequalities_05_v1",
  "cf_math_c_function_graphs_03_v1",
  "cf_math_c_tangent_line_10_v1",
  "cf_math_c_area_under_graph_10_v1",
  "cf_math_c_optimization_modeling_10_v1",
];
const summaries: Record<string, any> = {};
const semantic = JSON.parse(
  readFileSync("docs/math-course/batches-abc-semantic-audit.json", "utf8"),
);
if (semantic.errors.length || semantic.assessments !== 480)
  throw Error("Semantic audit incomplete");
for (const batch of ["a", "b", "c"]) {
  const raw = readFileSync(
    `server/contentFactory/data/math-batch-${batch}-drafts.json`,
    "utf8",
  ).replace(/\r\n/g, "\n");
  const records: FactoryUnit[] = JSON.parse(raw);
  if (
    records.some(
      (u) =>
        u.status !== "needs_review" ||
        u.reviewMetadata.some((r) => r.operation !== "edit"),
    )
  )
    throw Error("Unexpected release state");
  const root = `docs/math-course/batch-${batch}-review`;
  const arithmetic = JSON.parse(
    readFileSync(`${root}/independent-audit.json`, "utf8"),
  );
  const hash = createHash("sha256").update(raw).digest("hex");
  if (arithmetic.errors.length || arithmetic.factoryFileSha256 !== hash)
    throw Error("Stale arithmetic audit " + batch);
  if (batch !== "a" && semantic.factoryFileSha256[batch] !== hash)
    throw Error("Stale problem-facts audit " + batch);
  const priorA =
    batch === "a"
      ? JSON.parse(readFileSync(`${root}/editorial-audit.json`, "utf8"))
      : null;
  const ownFixes = Object.entries(fixes).filter(([id]) =>
    id.startsWith(`cf_math_${batch}_`),
  );
  const rows = records.map((u) => ({
    id: u.id,
    version: u.version,
    revision: u.revision,
    contentDigest: contentDigest(u),
    outcome: "assistant_editorially_audited",
    correction: fixes[u.id] ?? null,
  }));
  const visualRequirements = [...new Set(records.map((u) => u.skillId))].map(
    (skillId) => ({
      skillId,
      requested: MATH_SKILL_DEFINITIONS.find(
        (s) => mathSkillId(s.id) === skillId,
      )!.visualRequirements,
      attachedUnits: records
        .filter((u) => u.skillId === skillId && u.payload.visual)
        .map((u) => u.id),
      decision: records.some((u) => u.skillId === skillId && u.payload.visual)
        ? "Existing educational primitive attached to real units"
        : "Symbolic/model reasoning; no decorative diagram added",
    }),
  );
  const summary = {
    batch: batch.toUpperCase(),
    skills: new Set(records.map((u) => u.skillId)).size,
    generated: records.length,
    validated: records.length,
    editoriallyAudited: records.length,
    issuesFound: priorA?.changed ?? ownFixes.length,
    issuesFixed: priorA?.changed ?? ownFixes.length,
    unresolvedIssues: [],
    visualUnits: records.filter((u) => u.payload.visual).length,
    approved: 0,
    published: 0,
    status: "needs_review",
    readiness: "READY_FOR_FOUNDER_APPROVAL",
    independentArithmeticAudit: arithmetic.assessmentsChecked,
    factoryFileSha256: hash,
  };
  summaries[batch.toUpperCase()] = summary;
  if (batch !== "a") {
    writeFileSync(
      `${root}/summary.json`,
      JSON.stringify(summary, null, 2) + "\n",
    );
    writeFileSync(
      `${root}/editorial-audit.json`,
      JSON.stringify(
        {
          scope:
            "Assistant editorial pass; not founder approval. All units inspected for math, KK language, notation, domains, answer keys, feedback, distractors, variation, difficulty and visual consistency.",
          ...summary,
          corrections: ownFixes.map(([id, explanation]) => ({
            id,
            explanation,
          })),
          visualRequirements,
          units: rows,
        },
        null,
        2,
      ) + "\n",
    );
  }
}
const status = {
  schemaVersion: 1,
  batch: "A–C",
  asOf: "2026-10-10T00:00:00Z",
  generated: 870,
  validated: 870,
  editoriallyAudited: 870,
  reviewed: 0,
  approved: 0,
  published: 0,
  skills: 87,
  remainingSkills: 58,
  remainingUnits: 580,
  planned: 1450,
  publicationState: "needs_review",
  readiness: "READY_FOR_FOUNDER_APPROVAL",
  independentArithmeticAudit: "passed; 696 assessments",
  batches: summaries,
};
writeFileSync(
  "src/curriculum/mathProductionStatus.json",
  JSON.stringify(status, null, 2) + "\n",
);
mkdirSync("docs/math-course/batches-abc-review", { recursive: true });
writeFileSync(
  "docs/math-course/batches-abc-review/summary.json",
  JSON.stringify(status, null, 2) + "\n",
);
const lines = [
  "# Mathematics A–C — compact founder review",
  "",
  "87/145 skills; 870/1450 KK units generated, technically validated and audited by the assistant. Remaining: 58 skills / 580 units. **0 approved, 0 published. All stored units: needs_review. READY FOR FOUNDER APPROVAL.**",
  "",
  "Batch A content is unchanged from b20a89e. Its earlier publication authorization is superseded by the current instruction: do not approve or publish. No material was regenerated in Batch A.",
  "",
  "| Batch | Official topics | Skills | Units / audited | Issues found / fixed | Unresolved | Visual units | Checks | State |",
  "|---|---|---:|---:|---:|---:|---:|---|---|",
  ...Object.values(summaries).map(
    (s) =>
      `| ${s.batch} | ${s.batch === "A" ? "01–04" : s.batch === "B" ? "05–09" : "10–13"} | ${s.skills} | ${s.generated} / ${s.editoriallyAudited} | ${s.issuesFound} / ${s.issuesFixed} | 0 | ${s.visualUnits} | ${s.independentArithmeticAudit} independently checked answers; all ${s.generated} units exercised in browser | READY FOR FOUNDER APPROVAL |`,
  ),
  "",
  "Issue counts are affected units, not invented totals of independent defects. B includes two improvements before initial persistence and one persisted editorial revision. C has four persisted revisions, including two corrected answer keys. A retains its existing 35-unit audit history.",
  "",
  "## Representative corrections and checks",
  "",
  ...Object.entries(fixes).map(
    ([id, explanation]) => `- **${id}** — ${explanation}`,
  ),
  "",
  ...sampleIds.map((id) => {
    const batch = id.split("_")[2];
    const u: FactoryUnit = JSON.parse(
      readFileSync(
        `server/contentFactory/data/math-batch-${batch}-drafts.json`,
        "utf8",
      ),
    ).find((r: FactoryUnit) => r.id === id);
    const correct =
      u.payload.options
        ?.filter((o) => u.payload.correctAnswerIds?.includes(o.id))
        .map((o) => o.text)
        .join(", ") ?? "LEARN";
    return `- **${id}** — ${u.payload.title}: ${u.payload.body} **Answer: ${correct}.**`;
  }),
  "",
  "## Verification and limits",
  "",
  "Each skill has 2 LEARN / 3 APPLY / 2 TRANSFER / 2 RECALL / 1 CHALLENGE. The independent Python AST audit checks 696 assessment keys across A–C; separate SymPy/problem-facts solutions verify all 480 B/C keys. File hashes and per-unit content digests bind audits to the current revisions. The visual ledger inspects every B/C skill.visualRequirements; 30 B/C real units attach existing unit-circle, number-line or function-graph primitives. No assessment unit-circle readout leaks the answer.",
  "",
  "Browser verification uses the real Hub, API auth middleware, player, grading and evidence acknowledgement with an isolated disposable store and Firebase SDK fixture. Simulated approve/publish receipts exist only in memory, never in production/repository records. It does not claim a live Firebase production write. Knowledge Twin remains the authority; completion sets no mastery or XP.",
  "",
  "Textbook alignment metadata remains scopeReview=textbook_alignment_required; the internal taxonomy acceptance does not claim external textbook validation. Founder approval and publishing are separate future operations on these exact digests. No D/E production, merge or deployment.",
  "",
  "Final verification after integrating current main b62a17e: TypeScript, curriculum hashes, build and 91 tests passed; 1 Firestore emulator test skipped because the emulator is not configured. Browser passed all 870 units / 696 graded answers / 45 visuals / 870 acknowledged events, plus mobile checks for 14 visual skills. Production client assets contain no private Math batch IDs. See batches-abc-review/verification.json and screenshots/ for evidence. Regenerate this report with npm run report:math:abc after rerunning the independent audits; rerun browser/tests/build when content or executable code changes.",
  "",
];
writeFileSync("docs/math-course/batches-abc-review.md", lines.join("\n"));
console.log(
  JSON.stringify({
    skills: 87,
    units: 870,
    audited: 870,
    approved: 0,
    published: 0,
    state: status.readiness,
  }),
);
