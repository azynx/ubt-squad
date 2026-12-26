import { planBatch } from "../server/contentFactory/generation";
import pilot from "../server/contentFactory/data/pilot-drafts.json";
import type { FactoryUnit } from "../server/contentFactory/types";
const values = Object.fromEntries(
  process.argv.slice(2).map((arg) => {
    const [key, ...value] = arg.replace(/^--/, "").split("=");
    return [key, value.join("=")];
  }),
);
const requests = planBatch(
  {
    subjectId: values.subject ?? "cs",
    ...(values.section ? { officialSectionId: values.section } : {}),
    language: values.language === "ru" ? "ru" : "kk",
    maxSkills: Number(values.maxSkills ?? 2),
    maxUnits: Number(values.maxUnits ?? 10),
    learningActions: (
      values.actions ?? "learn,apply,transfer,recall,challenge"
    ).split(",") as any,
  },
  pilot as unknown as FactoryUnit[],
  new Date().toISOString(),
);
console.log(
  JSON.stringify(
    { mode: "plan-only; no model calls or publication", requests },
    null,
    2,
  ),
);
