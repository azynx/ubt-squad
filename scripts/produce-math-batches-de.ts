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
import { MATH_BATCH_D_CONTENT } from "../server/contentFactory/mathBatchDContent";
import { MATH_BATCH_E_CONTENT } from "../server/contentFactory/mathBatchEContent";
import { BATCH_CATALOG } from "../server/contentFactory/batchCatalog.generated";
const batch =
  process.argv.find((a) => a.startsWith("--batch="))?.split("=")[1] ?? "D";
if (batch !== "D" && batch !== "E") throw Error("Expected Batch D or E");
const contentPacks =
  batch === "D" ? MATH_BATCH_D_CONTENT : MATH_BATCH_E_CONTENT;
const expectedSkills = batch === "D" ? 30 : 28;
const topicCodes =
  batch === "D" ? ["14", "15"] : ["16", "17", "18"];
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

const at = "2026-10-11T00:00:00.000Z";
const output = `server/contentFactory/data/math-batch-${batch.toLowerCase()}-drafts.json`;
const otherFile = `server/contentFactory/data/math-batch-${batch === "D" ? "e" : "d"}-drafts.json`;
const other: FactoryUnit[] = existsSync(otherFile)
  ? JSON.parse(readFileSync(otherFile, "utf8"))
  : [];
const reviewDir = `docs/math-course/batch-${batch.toLowerCase()}-review`;
const scope = MATH_SKILL_DEFINITIONS.filter((d) =>
  topicCodes.includes(d.topic),
);
if (
  scope.length !== expectedSkills ||
  contentPacks.length !== expectedSkills ||
  new Set(contentPacks.map((p) => p.slug)).size !== expectedSkills ||
  scope.some((d) => !contentPacks.some((p) => p.slug === d.id))
)
  throw Error(`Batch ${batch} scope mismatch`);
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
    const content = contentPacks.find((p) => p.slug === d.id)!;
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
        `cf_math_${batch.toLowerCase()}_${d.id}_${String(i + 1).padStart(2, "0")}`,
        at,
        `math_${batch.toLowerCase()}_run_${run}_${d.id}_${i + 1}`,
        "codex-controlled-math-production-v1",
      );
    });
  });
  if (skills.length > 2 || drafts.length > 20)
    throw Error("Production run exceeds cap");
  const incomingIds = new Set(drafts.map((u) => u.id));
  const catalog = [
    ...(pilot as unknown as FactoryUnit[]),
    ...BATCH_CATALOG.filter(b=>b.manifest.key !== `math-${batch.toLowerCase()}` && b.manifest.key !== `math-${batch === "D" ? "e" : "d"}`).flatMap(b=>b.seeds),
    ...other,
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
      if (
        !process.argv.includes("--editorial-audit") ||
        old.status !== "needs_review"
      )
        throw Error(
          "Existing draft differs; explicit editorial edit required: " +
            unit.id,
        );
      const edited = transition(
        catalog.map((u) => (u.id === old.id ? old : u)),
        old.id,
        {
          operation: "edit",
          expectedRevision: old.revision,
          note: `Batch ${batch} editorial audit: correct domain/language/notation, strengthen evidence variation, and align visual reference; see digest-pinned editorial report.`,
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
            r.note.startsWith(`Batch ${batch} editorial audit`),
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
    correctedErrors: [],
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
      `# Batch ${batch} / run ` + run,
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
if (saved.length === expectedSkills * 10) {
  const status = {
    batch,
    skills: expectedSkills,
    generated: saved.length,
    validated: saved.length,
    editoriallyAudited: 0,
    approved: 0,
    published: 0,
    status: "needs_review",
    visualUnits: saved.filter((u) => u.payload.visual).length,
  };
  writeFileSync(
    `${reviewDir}/summary.json`,
    JSON.stringify(status, null, 2) + "\n",
  );
}
