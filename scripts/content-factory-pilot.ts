import { mkdirSync, writeFileSync } from "node:fs";
import { pilotDrafts, PILOT_GENERATED_AT } from "../server/contentFactory/pilotDrafts";
import { validateUnit } from "../server/contentFactory/validation";
import { coverageReport } from "../server/contentFactory/report";
const at = PILOT_GENERATED_AT,
  units = pilotDrafts();
for (const unit of units)
  unit.validationResults = validateUnit(unit, units, at);
if (units.some((u) => u.status !== "needs_review" || u.reviewMetadata.length))
  throw new Error("Pilot generation may not approve or publish");
mkdirSync("server/contentFactory/data", { recursive: true });
mkdirSync("docs/content-factory", { recursive: true });
writeFileSync(
  "server/contentFactory/data/pilot-drafts.json",
  JSON.stringify(units, null, 2) + "\n",
);
const report = {
  at,
  generator: "controlled-original-fixtures-v1 (not an external LLM call)",
  generated: units.length,
  validationPass: units.filter((u) => !u.validationResults.errors.length)
    .length,
  validationFail: units.filter((u) => u.validationResults.errors.length).length,
  needsReview: units.length,
  approved: 0,
  published: 0,
  rejected: 0,
  subjects: coverageReport(units, at),
};
writeFileSync(
  "docs/content-factory/pilot-report.json",
  JSON.stringify(report, null, 2) + "\n",
);
const fence = String.fromCharCode(96).repeat(3);
const preview = [
  "# Content Factory pilot review packet",
  "",
  "All 60 units are private needs_review drafts. No editorial approval or publication is implied. Automated answer checks do not establish language/pedagogical quality.",
  "",
  ...units.flatMap((u) => [
    "## " + u.id,
    "",
    "Skill: " +
      u.skillId +
      "; action: " +
      u.learningAction +
      " / " +
      u.recipeAction +
      "; language: " +
      u.language +
      "; difficulty: " +
      u.difficulty,
    "",
    fence + "json",
    JSON.stringify({ payload: u.payload, answerModel: u.answerModel }, null, 2),
    fence,
    "",
    "Validation errors: " + (u.validationResults.errors.join("; ") || "none"),
    "Warnings: " + u.validationResults.warnings.join("; "),
    "",
  ]),
].join("\n");
writeFileSync("docs/content-factory/pilot-review-packet.md", preview.trimEnd() + "\n");
console.log(
  JSON.stringify({
    generated: report.generated,
    validationPass: report.validationPass,
    validationFail: report.validationFail,
    needsReview: 60,
    published: 0,
  }),
);
