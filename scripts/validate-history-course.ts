import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { validateHistoryCourse } from "../src/curriculum/historyCourse";
import { historyReportFiles } from "./report-history-course";

const errors = validateHistoryCourse();
const officialHash = createHash("sha256").update(readFileSync("src/curriculum/specifications/2026/history.json", "utf8").replace(/\r\n/g, "\n")).digest("hex");
if (officialHash !== "4182d826200035a8585569062382c29d588741cd7c70d5c1d8001ab0d90eda67") errors.push("Official History specification differs from audited current-main Git content");
for (const [file, expected] of Object.entries(historyReportFiles())) {
  if (readFileSync(file, "utf8").replace(/\r\n/g, "\n") !== expected) errors.push("Stale derived report: " + file);
}
if (errors.length) {
  console.error(errors.join("\n"));
  process.exitCode = 1;
} else console.log("PASS: 55-topic history map, scope traceability, concept distinctions, bilingual names, 8–10-slot budgets, prerequisite graph, pinned official source and deterministic reports");
