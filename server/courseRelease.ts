import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import type { LearningUnit } from "../src/features/subjectHub/types";
import { unitErrors } from "../src/features/subjectHub/contentValidation";
export interface CourseRelease {
  schemaVersion: 1;
  releaseId: string;
  units: LearningUnit[];
  index: { id: string; subjectId: string; language: string; topicId: string; skillId: string; route: string }[];
}
/** Static content only. Never imports the Firebase SDK or falls back to a database. */
export function readCourseRelease(root = process.cwd()): CourseRelease {
  const path = resolve(root, "public/course-content/release.json");
  let raw: string;
  try { raw = readFileSync(path, "utf8"); }
  catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT")
      return { schemaVersion: 1, releaseId: "empty", units: [], index: [] };
    throw error;
  }
  const release = JSON.parse(raw) as CourseRelease;
  if (release.schemaVersion !== 1 || !Array.isArray(release.units) || !Array.isArray(release.index) ||
      new Set(release.units.map(u => u.id)).size !== release.units.length ||
      release.units.some(u => u.status !== "published" || unitErrors(u, new Date().toISOString().slice(0, 10)).length))
    throw Error("Invalid static course release");
  return release;
}
export function releasedUnits(subjectId: string, language: string, root = process.cwd()) {
  return readCourseRelease(root).units.filter(u => u.subjectId === subjectId && u.language === language);
}
