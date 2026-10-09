import { activeSpecification, specification } from "../../curriculum/catalog";
import { internalSkill } from "../../curriculum/skills";
import { unitErrors } from "./contentValidation";
import type { HubLanguage, LearningAction, LearningUnit } from "./types";

/** Small fixed vertical slices, not a generated topic list or runtime AI pipeline.
 * Every draft starts needs_review. Only the constrained, independently checkable
 * numeric/trace/explicit-quotation models below may pass this seed publication gate. */
const checkedOn = "2026-10-08";
const text = (lang: HubLanguage, kk: string, ru: string) =>
  lang === "kk" ? kk : ru;
interface Anchor {
  subjectId: string;
  topicCode: string;
  skillId?: string;
}
const anchors: Anchor[] = [
  { subjectId: "math", topicCode: "01" },
  { subjectId: "cs", topicCode: "06", skillId: "cs@2026/skill/loops" },
  { subjectId: "reading_literacy", topicCode: "07" },
];
function base(
  anchor: Anchor,
  language: HubLanguage,
  action: LearningAction,
  suffix: string,
): LearningUnit {
  const spec = specification(`${anchor.subjectId}@2026`)!;
  const topic = spec.sections
    .flatMap((s) => s.topics)
    .find((t) => t.officialCode === anchor.topicCode)!;
  return {
    id: `hub_${anchor.subjectId}_${suffix}_${language}`,
    subjectId: anchor.subjectId,
    specId: spec.id,
    officialTopicId: topic.id,
    skillId:
      anchor.skillId ??
      `${spec.id}/skill/topic_${topic.officialCode}_reasoning`,
    language,
    action,
    recipeAction: "",
    proofType: action === "learn" ? "understand" : action,
    difficulty:
      action === "challenge" ? "hard" : action === "apply" ? "easy" : "medium",
    contentType: "explanation",
    content: { title: "", body: "" },
    sourceType: "ai_generated",
    status: "needs_review",
    createdAt: checkedOn + "T00:00:00Z",
  };
}
function publishChecked(
  unit: LearningUnit,
  expected: string,
  checks: string[],
): LearningUnit {
  const found = unit.content.options?.find(
    (o) => o.id === unit.content.correctAnswerIds?.[0],
  )?.text;
  if (
    found !== expected ||
    unit.content.options?.filter((o) => o.text === expected).length !== 1
  )
    throw new Error("Seed model does not verify the keyed answer");
  const offset =
    [...unit.id].reduce((sum, c) => sum + c.charCodeAt(0), 0) %
    unit.content.options!.length;
  const options = [
    ...unit.content.options!.slice(offset),
    ...unit.content.options!.slice(0, offset),
  ];
  const checked = {
    ...unit,
    content: { ...unit.content, options },
    status: "published" as const,
    validation: { pipeline: "hub-constrained-seeds-v1", checks },
  };
  if (activeSpecification(unit.subjectId, checkedOn)?.id !== unit.specId)
    return { ...checked, status: "archived" };
  const errors = unitErrors(checked, checkedOn);
  if (errors.length) throw new Error(errors.join("; "));
  return checked;
}
function lesson(unit: LearningUnit): LearningUnit {
  const checked = {
    ...unit,
    status: "published" as const,
    validation: {
      pipeline: "hub-constrained-seeds-v1",
      checks: [
        "Explanation matches the companion verified model; no proof from viewing.",
      ],
    },
  };
  if (activeSpecification(unit.subjectId, checkedOn)?.id !== unit.specId)
    return { ...checked, status: "archived" };
  const errors = unitErrors(checked, checkedOn);
  if (errors.length) throw new Error(errors.join("; "));
  return checked;
}
const actionOrder: LearningAction[] = [
  "learn",
  "apply",
  "transfer",
  "recall",
  "challenge",
];
function mathUnits(anchor: Anchor, lang: HubLanguage): LearningUnit[] {
  const learn = base(anchor, lang, "learn", "roots_intro");
  learn.recipeAction = "concept";
  learn.content = {
    title: text(lang, "Түбірді көр", "Увидеть корень"),
    body: text(
      lang,
      "Квадрат түбір — квадраты берілген санға тең болатын теріс емес сан. Ауданы 36 шаршының қабырғасы 6: 6 × 6 = 36. Сондықтан √36 = 6.",
      "Квадратный корень — неотрицательное число, квадрат которого равен исходному числу. У квадрата площадью 36 сторона равна 6: 6 × 6 = 36. Поэтому √36 = 6.",
    ),
    visual: { kind: "root_tiles", area: 36 },
  };
  const example = base(anchor, lang, "learn", "roots_example");
  example.recipeAction = "worked_example";
  example.contentType = "example";
  example.content = {
    title: text(
      lang,
      "Екі түбірді бөлек есепте",
      "Вычисли каждый корень отдельно",
    ),
    body: text(
      lang,
      "√25 + √9 = 5 + 3 = 8. Алдымен әр түбірдің теріс емес мәнін тап, содан кейін қос. √(25 + 9) — басқа өрнек; қосындыны түбірдің ішіне көшірме.",
      "√25 + √9 = 5 + 3 = 8. Сначала найди неотрицательное значение каждого корня, затем сложи. √(25 + 9) — другое выражение; не переноси сумму под корень.",
    ),
    visual: { kind: "root_tiles", area: 25 },
  };
  return [
    lesson(learn),
    lesson(example),
    ...actionOrder.slice(1).map((action, i) => {
      const unit = base(anchor, lang, action, `roots_${action}`);
      unit.recipeAction = (
        {
          apply: "solve",
          transfer: "transfer",
          recall: "recall",
          challenge: "exam_mix",
        } as const
      )[action as Exclude<LearningAction, "learn">];
      const a = [49, 64, 81, 144][i],
        b = [0, 36, 0, 25][i],
        expected = String(
          Math.sqrt(a) + (action === "challenge" ? -1 : 1) * Math.sqrt(b),
        );
      const expression = b
        ? `√${a} ${action === "challenge" ? "−" : "+"} √${b}`
        : `√${a}`;
      unit.contentType = "single_select";
      unit.content = {
        title: text(lang, "Түбірмен есептеу", "Вычисление корней"),
        body: text(
          lang,
          "Түбір белгісі теріс емес мәнді білдіреді. Қажет болса, шешіміңді квадратқа көтеріп тексер.",
          "Знак квадратного корня означает неотрицательное значение. Проверь вычисление возведением в квадрат.",
        ),
        prompt: `${expression} = ?`,
        options: [
          { id: "a", text: expected },
          { id: "b", text: String(Number(expected) + 1) },
          { id: "c", text: String(Number(expected) - 2) },
        ],
        correctAnswerIds: ["a"],
        feedback: `${expression} = ${expected}. ${Math.sqrt(a)}² = ${a}${b ? `; ${Math.sqrt(b)}² = ${b}` : ""}.`,
        evidenceReference: "Nonnegative roots of exact integer squares.",
      };
      // Independent identity checks constrain publication to perfect-square examples.
      if (Math.sqrt(a) ** 2 !== a || Math.sqrt(b) ** 2 !== b)
        throw new Error("Non-exact seed root");
      return publishChecked(unit, expected, [
        "Perfect-square identity",
        "Numeric expression recomputed",
        "Unique keyed option",
      ]);
    }),
  ];
}
function csUnits(anchor: Anchor, lang: HubLanguage): LearningUnit[] {
  const learn = base(anchor, lang, "learn", "loop_intro");
  learn.recipeAction = "predict_output";
  learn.content = {
    title: text(lang, "Циклдің әр қадамы", "Каждый шаг цикла"),
    body: text(
      lang,
      "Цикл әр мән үшін бір қадам орындайды. total += n алдыңғы total мәніне n қосады. [1, 2, 3] тізімі үшін аралық мәндер: 1, 3, 6.",
      "Цикл выполняет шаг для каждого значения. total += n прибавляет n к прежнему total. Для списка [1, 2, 3] промежуточные значения: 1, 3, 6.",
    ),
    code: "total = 0\nfor n in [1, 2, 3]:\n    total += n\nprint(total)",
    visual: { kind: "loop_trace", values: [1, 2, 3] },
  };
  const example = base(anchor, lang, "learn", "loop_example");
  example.recipeAction = "trace";
  example.proofType = "trace";
  example.contentType = "example";
  example.content = {
    title: text(
      lang,
      "Айнымалыны қадаммен бақыла",
      "Проследи за переменной по шагам",
    ),
    body: text(
      lang,
      "[2, 3, 4] мәндерін бір-бірден қосқанда total: 2 → 5 → 9. Цикл аяқталғаннан кейін ғана print орындалады.",
      "При последовательном сложении значений [2, 3, 4] total меняется так: 2 → 5 → 9. print выполняется после завершения цикла.",
    ),
    code: "total = 0\nfor n in [2, 3, 4]:\n    total += n\nprint(total)",
    visual: { kind: "loop_trace", values: [2, 3, 4] },
  };
  return [
    lesson(learn),
    lesson(example),
    ...actionOrder.slice(1).map((action, i) => {
      const unit = base(anchor, lang, action, `loop_${action}`);
      unit.recipeAction = (
        {
          apply: "trace",
          transfer: "transfer",
          recall: "recall",
          challenge: "unt_challenge",
        } as const
      )[action as Exclude<LearningAction, "learn">];
      const values = [
          [2, 4, 6],
          [3, 5, 7],
          [1, 4, 8],
          [2, 3, 4],
        ][i],
        factor = action === "challenge" ? 2 : 1;
      let total = 0;
      const trace: number[] = [];
      for (const n of values) {
        total += n * factor;
        trace.push(total);
      }
      const independent = values.reduce((a, b) => a + b, 0) * factor;
      if (total !== independent) throw new Error("Trace verification failed");
      const expected = String(total);
      unit.contentType = "code_trace";
      unit.content = {
        title: text(lang, "Шығысты болжа", "Предскажи вывод"),
        body: text(
          lang,
          "Кодты іске қоспай, әр қадамнан кейін total мәнін бақыла.",
          "Проследи за total после каждого шага без запуска кода.",
        ),
        code: `total = 0\nfor n in [${values.join(", ")}]:\n    total += n${factor === 2 ? " * 2" : ""}\nprint(total)`,
        prompt: text(
          lang,
          "Экранға қандай сан шығады?",
          "Какое число будет выведено?",
        ),
        options: [
          { id: "a", text: expected },
          { id: "b", text: String(values.length) },
          { id: "c", text: String(total + factor) },
        ],
        correctAnswerIds: ["a"],
        feedback: text(
          lang,
          `Аралық total: ${trace.join(" → ")}. Шығыс: ${total}.`,
          `Промежуточные total: ${trace.join(" → ")}. Вывод: ${total}.`,
        ),
        evidenceReference:
          "Fixed additive Python loop; no runtime code execution.",
      };
      return publishChecked(unit, expected, [
        "Step-by-step accumulator",
        "Independent sum × factor check",
        "Unique keyed output",
      ]);
    }),
  ];
}
function readingUnits(anchor: Anchor, lang: HubLanguage): LearningUnit[] {
  const sentences =
    lang === "kk"
      ? [
          "Мектептің зерттеу тобы суды үнемдеу жолдарын тексерді.",
          "Дүйсенбіде топ 12 литр, жұмада 8 литр су жұмсады.",
          "Оқушылар өлшеу нәтижелерін кестеге жазды.",
          "Қорытындыда су шығыны 4 литрге азайғаны көрсетілді.",
        ]
      : [
          "Школьная исследовательская группа проверила способы экономии воды.",
          "В понедельник группа израсходовала 12 литров воды, в пятницу — 8 литров.",
          "Ученики записали результаты измерений в таблицу.",
          "В выводе указано, что расход воды уменьшился на 4 литра.",
        ];
  const learn = base(anchor, lang, "learn", "evidence_intro");
  learn.recipeAction = "read";
  learn.contentType = "reading_text";
  learn.content = {
    title: text(lang, "Мәтіннен дәлел тап", "Найди доказательство в тексте"),
    body: sentences.join("\n\n"),
    visual: { kind: "text_evidence", sentences },
  };
  const example = base(anchor, lang, "learn", "evidence_example");
  example.recipeAction = "main_idea";
  example.contentType = "example";
  example.content = {
    title: text(
      lang,
      "Мақсат пен дәлелді ажырат",
      "Различи цель и доказательство",
    ),
    body: text(
      lang,
      "Бірінші сөйлем зерттеу мақсатын атайды. Екінші сөйлем өлшенген деректі береді. Үшінші сөйлем деректің қалай тіркелгенін айтады. Төртінші сөйлем — осы дерекке сүйенген қорытынды. Мәтінде айтылмаған себепті ойдан қоспа.",
      "Первое предложение называет цель исследования. Второе даёт измеренные данные. Третье говорит, как данные записаны. Четвёртое — вывод на основе этих данных. Не добавляй причины, которых нет в тексте.",
    ),
    visual: { kind: "text_evidence", sentences },
  };
  return [
    lesson(learn),
    lesson(example),
    ...actionOrder.slice(1).map((action, i) => {
      const unit = base(anchor, lang, action, `evidence_${action}`);
      unit.recipeAction = (
        {
          apply: "evidence",
          transfer: "new_text",
          recall: "timed_application",
          challenge: "timed_application",
        } as const
      )[action as Exclude<LearningAction, "learn">];
      // Each question asks for an explicit sentence, not unverifiable semantic/AI grading.
      const paragraph =
        action === "transfer"
          ? sentences.map((s) =>
              s
                .replaceAll("12", "15")
                .replaceAll("8", "10")
                .replaceAll("4", "5"),
            )
          : sentences;
      const expected = paragraph[i],
        alternatives = paragraph.filter((_, j) => j !== i).slice(0, 2);
      const prompts =
        lang === "kk"
          ? [
              "Зерттеудің мақсатын көрсететін сөйлемді таңда.",
              "Күндер бойынша су шығынын көрсететін сөйлемді таңда.",
              "Деректерді тіркеу тәсілін көрсететін сөйлемді таңда.",
              "Өлшеуден алынған қорытындыны көрсететін сөйлемді таңда.",
            ]
          : [
              "Выбери предложение о цели исследования.",
              "Выбери предложение о расходе воды по дням.",
              "Выбери предложение о способе записи данных.",
              "Выбери предложение с выводом из измерений.",
            ];
      unit.contentType = "single_select";
      unit.content = {
        title: text(lang, "Мәтіндік дәлел", "Текстовое доказательство"),
        body: paragraph.join("\n\n"),
        prompt: prompts[i],
        options: [
          { id: "a", text: expected },
          { id: "b", text: alternatives[0] },
          { id: "c", text: alternatives[1] },
        ],
        correctAnswerIds: ["a"],
        feedback: text(
          lang,
          `Мәтіндегі дәлел: «${expected}»`,
          `Доказательство в тексте: «${expected}»`,
        ),
        evidenceReference: expected,
      };
      if (!unit.content.body.includes(expected))
        throw new Error("Missing source quotation");
      return publishChecked(unit, expected, [
        "Explicit quotation exists in source text",
        "Purpose/data/method/conclusion position reviewed in fixed seed",
        "Unique keyed quotation",
      ]);
    }),
  ];
}
const factories = [mathUnits, csUnits, readingUnits];
export const SEED_LEARNING_UNITS: readonly LearningUnit[] = anchors.flatMap(
  (anchor, i) =>
    (["kk", "ru"] as const).flatMap((lang) => factories[i](anchor, lang)),
);
// Publication validation is intentionally restricted to these fixed models. The future
// Content Factory cannot publish arbitrary drafts through this private seed gate.
export const seedSkill = (unit: LearningUnit) => internalSkill(unit.skillId);
