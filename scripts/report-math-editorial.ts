import { readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { contentDigest } from "../server/contentFactory/validation";
import type { FactoryUnit } from "../server/contentFactory/types";

const root = "docs/math-course/batch-a-review";
const baselineCommit = "14e72b9a93cc88d4d217a81aec287b431aaad635";
const before: FactoryUnit[] = JSON.parse(
  execFileSync(
    "git",
    [
      "show",
      `${baselineCommit}:server/contentFactory/data/math-batch-a-drafts.json`,
    ],
    { encoding: "utf8" },
  ),
);
const after: FactoryUnit[] = JSON.parse(
  readFileSync("server/contentFactory/data/math-batch-a-drafts.json", "utf8"),
);
const original = new Map(before.map((u) => [u.id, u]));
const examples = [
  [
    "principal_square_root_04",
    "Контроль: отрицательное основание и модуль; ответ 12 сохранён.",
  ],
  [
    "root_properties_10",
    "Challenge усилен: отношение площадей → отношение сторон → периметр → стоимость.",
  ],
  [
    "rationalizing_denominator_01",
    "Уточнены области определения и отдельный случай a = b > 0.",
  ],
  [
    "fraction_expressions_09",
    "Машинный хвост 0.333… заменён точным 1/3; единственный ключ 0.75.",
  ],
  [
    "negative_exponent_05",
    "Отвлекающий ответ 1/9 записан точно; обратное число не меняет знак произвольно.",
  ],
  [
    "exponent_laws_01",
    "Указаны целые показатели и ограничение ненулевого основания.",
  ],
  [
    "trig_ratios_09",
    "Описание диаграммы теперь относится к C; ответ cos C = 3/5.",
  ],
  [
    "radians_unit_circle_06",
    "Заголовок больше не называет поворот 135° половиной оборота.",
  ],
  [
    "unit_circle_values_08",
    "270° лежит на оси, а не в IV четверти; ответ −1 сохранён.",
  ],
  [
    "unit_circle_values_06",
    "Заданы начало координат и положительная ось x для вертикальной проекции.",
  ],
  [
    "trig_identities_10",
    "Точный ответ 16/3 вместо длинной десятичной записи; знаки III четверти сохранены.",
  ],
  [
    "trig_reduction_07",
    "Заданы старт (6;0) и вращение против часовой стрелки; y = 3.",
  ],
  [
    "trig_sum_double_angle_07",
    "Transfer: реальный поворот 45° + 30° и длина 8 м вместо голого воспроизведения sin 75°.",
  ],
  [
    "polynomial_operations_10",
    "Контроль: разность площадей 81 − 49 = 32; не квадрат разности сторон.",
  ],
  [
    "common_factor_10",
    "Challenge: выделить множитель, сохранить потерянный при делении корень, сложить корни.",
  ],
  [
    "factorization_grouping_07",
    "Готовая факторизация убрана из условия; ученик сам выбирает группировку.",
  ],
  [
    "factorization_identities_02",
    "Исправлена математика: √(9x²) = 3|x|, а (3x)² — алгебраическая запись квадрата.",
  ],
  [
    "factorization_identities_10",
    "Challenge: внешний множитель и полный квадрат; различные корни и кратность различаются.",
  ],
  [
    "algebraic_fractions_06",
    "Transfer отличается от APPLY: второй прибор работает только полчаса; итог 1/3.",
  ],
  [
    "fraction_power_07",
    "Transfer: коэффициент объёма 27 переводится в коэффициент площади 27^(2/3).",
  ],
] as const;
const entries = after.map((u) => {
  const old = original.get(u.id)!;
  if (!old) throw Error("Unexpected identity in editorial revision");
  const fields = [
    ...new Set([...Object.keys(old.payload), ...Object.keys(u.payload)]),
  ].filter(
    (key) =>
      JSON.stringify((old.payload as any)[key]) !==
      JSON.stringify((u.payload as any)[key]),
  );
  if (JSON.stringify(old.answerModel) !== JSON.stringify(u.answerModel))
    fields.push("answerModel");
  return {
    id: u.id,
    skillId: u.skillId,
    action: u.learningAction,
    version: u.version,
    revision: u.revision,
    beforeDigest: contentDigest(old),
    contentDigest: contentDigest(u),
    changed: fields.length > 0,
    changedFields: fields,
    checks: [
      "prompt/key/model agreement",
      "feedback operation and domain",
      "notation",
      "KK wording",
      "pack variation and difficulty",
      u.payload.visual
        ? "visual geometry/givens/answer leakage"
        : "visual necessity; no diagram forced",
    ],
    outcome: "audited; no unresolved editorial blocker identified",
    status: u.status,
  };
});
if (entries.length !== 270 || new Set(entries.map((u) => u.id)).size !== 270)
  throw Error("Editorial audit must cover all 270 identities");
const report = {
  schemaVersion: 1,
  baselineCommit,
  scope:
    "Assistant editorial audit of all 270 units; not a fabricated founder review receipt",
  audited: entries.length,
  changed: entries.filter((u) => u.changed).length,
  unchanged: entries.filter((u) => !u.changed).length,
  remainingBlockers: [],
  publicationAuthorization:
    "User explicitly approved Batch A for publication in this task; trusted server founder operations remain required",
  storedApprovals: 0,
  storedPublications: 0,
  liveExecution:
    "Preview founder session verified, but its queue has only the previous 60-unit pilot and no Batch A; requires a server containing the exact audited revision; no automatic deployment",
  examples: examples.map(([shortId, finding]) => {
    const u = after.find((x) => x.id === `cf_math_a_${shortId}_v1`)!;
    return {
      id: u.id,
      finding,
      title: u.payload.title,
      body: u.payload.body,
      options: u.payload.options ?? [],
      key:
        u.payload.options?.find((o) =>
          u.payload.correctAnswerIds?.includes(o.id),
        )?.text ?? null,
      feedback: u.payload.feedback ?? null,
      visual: u.payload.visual ?? null,
      revision: u.revision,
      contentDigest: contentDigest(u),
    };
  }),
  units: entries,
};
writeFileSync(
  `${root}/editorial-audit.json`,
  JSON.stringify(report, null, 2) + "\n",
);
const short = (text: string) => text.replace(/\s+/g, " ").replace(/\|/g, "\\|");
const lines = [
  "# Batch A — компактный editorial audit",
  "",
  `Проверены **270/270** материалов, исправлены **${report.changed}**, сохранены **${report.unchanged}**. 27 навыков, 216 заданий с ответом и 54 LEARN. Новые материалы не генерировались. IDs/version сохранены; изменения проведены через agent edit с увеличением revision.`,
  "",
  "Обнаруженные проблемы: неверное обобщение √(9x²), недостаточно явные условия степеней и рационализации; машинные десятичные хвосты; неоднозначные оси/начальное положение; неверные заголовки; визуальное описание B в вопросе про C; слабые Challenge и Transfer, повторявший APPLY. Все перечисленные проблемы исправлены.",
  "",
  "Проверялись смысл вопроса и ключа, конкретная операция в feedback, область определения, обозначения, KK язык, различие пяти действий и необходимость/корректность визуала. Автоматические расчёты не подменяют смысловую проверку. 270 строк с текущими revision/digest и полным списком изменённых ID сохранены в [audit JSON](editorial-audit.json).",
  "",
  "## 20 репрезентативных примеров",
  "",
  "В таблице сокращены ID: ко всем добавляются `cf_math_a_` и `_v1`. Полные условия, варианты, feedback и digest этих двадцати примеров находятся в `examples` audit JSON.",
  "",
  "| ID | Вопрос / фрагмент | Ключ | Что проверено или исправлено |",
  "| --- | --- | --- | --- |",
  ...report.examples.map(
    (e) =>
      `| ${e.id.slice(10, -3)} | ${short(e.key === null ? e.body.split("\n")[0] : e.body)} | ${e.key ?? "LEARN"} | ${short(e.finding)} |`,
  ),
  "",
  "## Финальная проверка",
  "",
  "TypeScript и production build прошли. 71 тест прошёл, 1 тест Firestore Emulator пропущен: эмулятор не запущен. Независимый Python audit проверил 216 ключей; ошибок нет. Browser smoke прошёл все 27 пакетов: 270 материалов, 216 ответов, 15 визуалов, завершение с 270 acknowledged learningEvents. Browser использовал изолированные fixtures; это не live-публикация и не начисление mastery.",
  "",
  "## Публикация",
  "",
  "Разрешение пользователя на публикацию получено. Founder-сессия в Preview проверена через Content Factory UI: очередь содержит прежние 60 pilot units, актуальных 270 Batch A нет. Серверные approve/publish поэтому ещё не выполнены; все 270 остаются needs_review. Для публикации нужен сервер с точной проверенной редакцией. Deploy и merge не выполнялись.",
  "",
  "Для founder workflow пакет содержит точные текущие digest/revision; публикация должна пройти существующие отдельные approve → publish операции с verified Firebase UID. Вопросов на каждый материал не требуется.",
  "",
];
writeFileSync(`${root}/editorial-audit.md`, lines.join("\n"));
console.log(
  JSON.stringify({
    audited: report.audited,
    changed: report.changed,
    representativeExamples: report.examples.length,
    storedPublications: report.storedPublications,
  }),
);
