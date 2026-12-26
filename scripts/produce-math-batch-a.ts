import {
  mkdirSync,
  readFileSync,
  writeFileSync,
  existsSync,
  renameSync,
} from "node:fs";
import { draftUnit, transition } from "../server/contentFactory/workflow";
import {
  validateUnit,
  buildDuplicateIndex,
  contentDigest,
} from "../server/contentFactory/validation";
import { MATH_BATCH_A_CONTENT } from "../server/contentFactory/mathBatchAContent";
import {
  MATH_SKILL_DEFINITIONS,
  MATH_PACK_SLOTS,
  mathSkillId,
} from "../src/curriculum/mathCourse";
import { activeSpecification } from "../src/curriculum/catalog";
import type {
  FactoryRequest,
  FactoryUnit,
} from "../server/contentFactory/types";
import pilot from "../server/contentFactory/data/pilot-drafts.json";

const at = "2026-10-09T19:21:38.000Z";
const output = "server/contentFactory/data/math-batch-a-drafts.json";
const reviewDir = "docs/math-course/batch-a-review";
const scope = MATH_SKILL_DEFINITIONS.filter((d) =>
  ["01", "02", "03", "04"].includes(d.topic),
);
if (
  scope.length !== 27 ||
  MATH_BATCH_A_CONTENT.length !== 27 ||
  new Set(MATH_BATCH_A_CONTENT.map((p) => p.slug)).size !== 27 ||
  scope.some((d) => !MATH_BATCH_A_CONTENT.some((p) => p.slug === d.id))
)
  throw Error("Batch A scope mismatch");
const spec = activeSpecification("math", "2026-10-09")!;
let saved: FactoryUnit[] = existsSync(output)
  ? JSON.parse(readFileSync(output, "utf8"))
  : [];
mkdirSync(reviewDir, { recursive: true });
const runs = Array.from(
  { length: Math.ceil(scope.length / 2) },
  (_, i) => i + 1,
);
const requested = process.argv.find((a) => a.startsWith("--run="));
const selection = requested ? [Number(requested.split("=")[1])] : runs;
if (selection.some((r) => !runs.includes(r))) throw Error("Invalid run number");
for (const run of selection) {
  const skills = scope.slice((run - 1) * 2, run * 2);
  const drafts = skills.flatMap((d) => {
    const content = MATH_BATCH_A_CONTENT.find((p) => p.slug === d.id)!;
    if (content.items.length !== 10)
      throw Error("Incomplete authored pack: " + d.id);
    const topic = spec.sections
      .flatMap((s) => s.topics)
      .find((t) => t.officialCode === d.topic)!;
    return content.items.map((item, i) => {
      const slot = MATH_PACK_SLOTS[i];
      const request: FactoryRequest = {
        subjectId: "math",
        specId: spec.id,
        officialTopicId: topic.id,
        officialSectionId: topic.sectionId,
        skillId: mathSkillId(d.id),
        learningAction: slot.action,
        recipeAction: slot.recipeAction,
        proofType: slot.proofType,
        difficulty: slot.difficulty,
        language: "kk",
        questionFormat: "single_choice",
        contentType:
          i === 0 ? "explanation" : i === 1 ? "example" : "single_select",
      };
      const generated = structuredClone({
        payload: item.payload,
        ...(item.answerModel ? { answerModel: item.answerModel } : {}),
      });
      // Deterministic rotation prevents every correct answer occupying the first position.
      if (generated.payload.options) {
        const offset = (i + scope.indexOf(d)) % 4;
        const original = generated.payload.options;
        generated.payload.options = original
          .slice(offset)
          .concat(original.slice(0, offset));
      }
      return draftUnit(
        request,
        generated,
        `cf_math_a_${d.id}_${String(i + 1).padStart(2, "0")}`,
        at,
        `math_a_run_${run}_${d.id}_${i + 1}`,
        "codex-controlled-math-production-v1",
      );
    });
  });
  if (skills.length > 2 || drafts.length > 20)
    throw Error("Production run exceeds cap");
  const incomingIds = new Set(drafts.map((u) => u.id));
  const catalog = [
    ...(pilot as unknown as FactoryUnit[]),
    ...saved.filter((u) => !incomingIds.has(u.id)),
    ...drafts,
  ];
  const index = buildDuplicateIndex(catalog);
  for (const unit of drafts) {
    unit.validationResults = validateUnit(unit, catalog, at, index);
    if (
      unit.validationResults.errors.length ||
      unit.validationResults.duplicateIds.length ||
      unit.validationResults.nearDuplicateIds.length
    )
      throw Error(unit.id + ": " + JSON.stringify(unit.validationResults));
    const old = saved.find((u) => u.id === unit.id);
    if (old && contentDigest(old) !== contentDigest(unit)) {
      const permitted = ["02", "04", "09"].map(
        (slot) => `cf_math_a_principal_square_root_${slot}_v1`,
      );
      const auditEdit = process.argv.includes("--editorial-audit");
      if (
        (!auditEdit &&
          (!process.argv.includes("--clarify-root-notation") ||
            !permitted.includes(old.id))) ||
        old.status !== "needs_review"
      )
        throw Error(
          "Existing draft content differs; use explicit editorial revision: " +
            unit.id,
        );
      const edited = transition(
        catalog.map((u) => (u.id === old.id ? old : u)),
        old.id,
        {
          operation: "edit",
          expectedRevision: old.revision,
          note: auditEdit
            ? "Batch A editorial audit: correct domain/language/notation, strengthen evidence variation, and align visual reference; see digest-pinned editorial report."
            : "Clarify radical scope with explicit parentheses; mathematical answer remains unchanged.",
          acknowledgedWarnings: old.validationResults.warnings,
          payload: unit.payload,
          answerModel: unit.answerModel,
        },
        { id: "codex-math-production", kind: "agent_editor" },
        at,
      )[0];
      Object.assign(unit, edited);
    } else if (old) {
      // Preserve revision and audit history on idempotent production reruns.
      Object.assign(unit, old);
    }
  }
  saved = [...saved.filter((u) => !incomingIds.has(u.id)), ...drafts];
  writeFileSync(output + ".tmp", JSON.stringify(saved, null, 2) + "\n");
  renameSync(output + ".tmp", output);
  const summary = {
    run,
    skills: skills.map((d) => ({
      skillId: mathSkillId(d.id),
      name: d.name.kk,
    })),
    units: drafts.length,
    generated: drafts.length,
    validated: drafts.length,
    reviewed: 0,
    approved: 0,
    published: 0,
    status: "needs_review",
    editorialChanges: drafts
      .filter((u) =>
        u.reviewMetadata.some(
          (r) =>
            r.operation === "edit" &&
            r.note.startsWith("Batch A editorial audit"),
        ),
      )
      .map((u) => ({
        id: u.id,
        revision: u.revision,
        contentDigest: contentDigest(u),
      })),
    errors: [],
    duplicateIds: [],
    nearDuplicateIds: [],
    visualUnits: drafts
      .filter((u) => u.payload.visual)
      .map((u) => ({
        id: u.id,
        type:
          u.payload.visual?.kind === "geometry"
            ? u.payload.visual.diagram.type
            : u.payload.visual?.kind,
      })),
    warnings: [...new Set(drafts.flatMap((u) => u.validationResults.warnings))],
    correctedErrors:
      run === 1
        ? [
            "Clarified radical scope in three units through explicit agent edit, revision 2; no approval.",
          ]
        : run === 11
          ? [
              "Replaced accidentally Russian polynomial teaching text with KK before draft persistence.",
            ]
          : run === 13
            ? [
                "Closed a missing parenthesis in the independent checking expression before draft persistence.",
              ]
            : [],
    digests: drafts.map((u) => ({
      id: u.id,
      version: u.version,
      revision: u.revision,
      contentDigest: contentDigest(u),
    })),
  };
  writeFileSync(
    `${reviewDir}/run-${String(run).padStart(2, "0")}.json`,
    JSON.stringify(summary, null, 2) + "\n",
  );
  writeFileSync(
    `${reviewDir}/run-${String(run).padStart(2, "0")}.md`,
    [
      "# Batch A / run " + run,
      "",
      ...summary.skills.map((s) => "- " + s.name + " (`" + s.skillId + "`)"),
      "",
      `${drafts.length} units; all needs_review. Automatic checks are not founder approval.`,
      "",
      ...drafts.flatMap((u) => [
        "## " + u.id,
        "",
        `${u.learningAction} / ${u.recipeAction} / ${u.difficulty} · version ${u.version} / revision ${u.revision}`,
        "",
        u.payload.title,
        "",
        u.payload.body,
        ...(u.payload.options
          ? [
              "",
              ...u.payload.options.map((o) => `${o.id}. ${o.text}`),
              "",
              "Answer: " + u.payload.correctAnswerIds?.join(","),
              "",
              u.payload.feedback ?? "",
            ]
          : []),
        "",
        "Visual: " + JSON.stringify(u.payload.visual ?? null),
        "",
        "Digest: " + contentDigest(u),
        "",
        "Warnings: " + u.validationResults.warnings.join("; "),
        "",
      ]),
    ].join("\n"),
  );
  console.log(
    JSON.stringify({
      run,
      skills: skills.map((d) => d.id),
      units: drafts.length,
      validated: drafts.length,
      visuals: summary.visualUnits.length,
      status: "needs_review",
    }),
  );
}
if (saved.length === 270) {
  const status = {
    schemaVersion: 1,
    batch: "A",
    asOf: at,
    generated: 270,
    validated: 270,
    reviewed: 0,
    approved: 0,
    published: 0,
    skills: 27,
    remainingSkills: 118,
    planned: 1450,
    publicationState: "needs_review",
    independentArithmeticAudit: "pending",
  };
  writeFileSync(
    "src/curriculum/mathProductionStatus.json",
    JSON.stringify(status, null, 2) + "\n",
  );
  writeFileSync(
    `${reviewDir}/summary.json`,
    JSON.stringify(status, null, 2) + "\n",
  );
}
