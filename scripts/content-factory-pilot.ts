import { mkdirSync, writeFileSync } from "node:fs";
import {
  pilotDrafts,
  PILOT_REVISED_AT,
} from "../server/contentFactory/pilotDrafts";
import { PILOT_CONTENT } from "../server/contentFactory/pilotContent";
import { validateUnit } from "../server/contentFactory/validation";
import { coverageReport } from "../server/contentFactory/report";
const at = PILOT_REVISED_AT,
  units = pilotDrafts();
for (const unit of units)
  unit.validationResults = validateUnit(unit, units, at);
if (units.some((u) => u.status !== "needs_review" || u.reviewMetadata.length))
  throw new Error("Pilot generation may not approve or publish");
if (units.some((u) => u.validationResults.errors.length))
  throw new Error(
    "Pilot validation failed; review artifacts were not overwritten",
  );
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
  revision: 2,
  changedUnitIds: units.map((u) => u.id),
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
    "Revision: " +
      u.revision +
      "; status: " +
      u.status +
      "; mechanic: " +
      PILOT_CONTENT[Math.floor(units.indexOf(u) / 10)][units.indexOf(u) % 10]
        .mechanic,
    "Revision note: " +
      PILOT_CONTENT[Math.floor(units.indexOf(u) / 10)][units.indexOf(u) % 10]
        .revisionNote,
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
writeFileSync(
  "docs/content-factory/pilot-review-packet.md",
  preview.trimEnd() + "\n",
);
writeFileSync(
  "docs/content-factory/pilot-editorial-revision.md",
  [
    "# Pilot revision 2 — founder review required",
    "",
    "All 60 draft IDs are retained at revision 2. All remain needs_review; no approve/publish receipts exist. This is an AI-assisted content revision, not editorial approval. Creation timestamps are preserved; updatedAt identifies this revision.",
    "",
    "Math: all 20 units checked for the exact operation, root/power notation, contextual quantities and plausible distractors. The different-base product (2_6) uses equal exponents; the quotient (2_7) subtracts exponents. Challenges require geometry/group overhead reasoning.",
    "",
    "Reading: all 20 units audited for purpose/method/result/analysis distinctions and evidence scope. The 6_3 and 6_9 keys now identify instrument + recording action, not measured values. Interpretation tasks deliberately have no automatic quote model: quote presence cannot establish semantic correctness. Challenges combine multiple limitations and choose a justified method.",
    "",
    "Informatics: all 20 units vary trace, bug diagnosis, code selection, conditions, intermediate state, range, output order, index/mutation/slice/swap and combined operations. Closed trace/index checks remain for matching fixtures; other code/interpretation answers carry manual-verification warnings. Challenge difficulty is provisional until founder review.",
    "",
    "LEARN explains/works a contrast; APPLY checks a direct operation; TRANSFER applies a method in a context; RECALL retrieves a different rule without a worked answer; CHALLENGE combines evidence or operations. Difficulty labels and language still require human review. No learning session or delayed-recall proof is fabricated by a category label.",
    "",
    "## Every changed unit",
    "",
    ...units.flatMap((u, i) => [
      "- " +
        u.id +
        " — " +
        PILOT_CONTENT[Math.floor(i / 10)][i % 10].revisionNote,
    ]),
    "",
  ].join("\n"),
);
console.log(
  JSON.stringify({
    generated: report.generated,
    validationPass: report.validationPass,
    validationFail: report.validationFail,
    needsReview: 60,
    published: 0,
  }),
);
