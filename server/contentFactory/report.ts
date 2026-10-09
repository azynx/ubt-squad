import { SUBJECT_REGISTRY } from "../../src/curriculum/registry";
import { activeSpecification } from "../../src/curriculum/catalog";
import { INTERNAL_SKILLS } from "../../src/curriculum/skills";
import type { FactoryUnit, SkillContentPack } from "./types";

export const PACK_TARGETS = {
  learn: [2, 4],
  apply: [3, 5],
  transfer: [2, 4],
  recall: [2, 3],
  challenge: [1, 3],
} as const;
export function skillPack(
  units: readonly FactoryUnit[],
  skillId: string,
  language: "kk" | "ru",
): SkillContentPack {
  const published = units.filter(
    (u) =>
      u.skillId === skillId &&
      u.language === language &&
      u.status === "published",
  );
  const counts = { learn: 0, apply: 0, transfer: 0, recall: 0, challenge: 0 };
  for (const u of published) counts[u.learningAction]++;
  return {
    skillId,
    language,
    units: published,
    counts,
    state:
      published.length === 0
        ? "empty"
        : Object.entries(PACK_TARGETS).every(
              ([action, [min]]) => counts[action as keyof typeof counts] >= min,
            )
          ? "full"
          : "partial",
  };
}
export function coverageReport(units: readonly FactoryUnit[], at: string) {
  return SUBJECT_REGISTRY.map((subject) => {
    const spec = activeSpecification(subject.id, at.slice(0, 10));
    const skills = INTERNAL_SKILLS.filter((s) => s.specId === spec?.id);
    const own = units.filter(
      (u) => u.subjectId === subject.id && u.specId === spec?.id,
    );
    return {
      subjectId: subject.id,
      officialTopics: spec?.sections.flatMap((s) => s.topics).length ?? 0,
      internalSkills: skills.length,
      publishedUnits: own.filter((u) => u.status === "published").length,
      needsReviewUnits: own.filter((u) =>
        ["draft", "needs_review"].includes(u.status),
      ).length,
      rejectedUnits: own.filter((u) => u.status === "rejected").length,
      languages: (["kk", "ru"] as const).map((language) => {
        const packs = skills.map((s) => skillPack(own, s.skillId, language));
        return {
          language,
          fullPacks: packs.filter((p) => p.state === "full").length,
          partialPacks: packs.filter((p) => p.state === "partial").length,
          uncoveredSkills: packs.filter((p) => p.state === "empty").length,
        };
      }),
    };
  });
}
