import { activeSpecification } from "../../src/curriculum/catalog";
import { internalSkill } from "../../src/curriculum/skills";
import { learningRecipe } from "../../src/curriculum/recipes";
import { draftUnit } from "./workflow";
import { numericAnswer } from "./validation";
import type { FactoryUnit, FactoryRequest, GeneratedDraft } from "./types";

export const PILOT_SKILLS = [
  "math@2026/skill/topic_01_reasoning",
  "math@2026/skill/topic_02_reasoning",
  "cs@2026/skill/loops",
  "cs@2026/skill/lists",
  "reading_literacy@2026/skill/topic_07_reasoning",
  "reading_literacy@2026/skill/topic_05_reasoning",
];
const actions = [
  "learn",
  "learn",
  "apply",
  "apply",
  "apply",
  "transfer",
  "transfer",
  "recall",
  "recall",
  "challenge",
] as const;
export const PILOT_GENERATED_AT = "2026-10-09T02:22:08.000Z";
const at = PILOT_GENERATED_AT;
const options = (answer: string, others: string[], index: number) => {
  const items = [
    { id: "correct", text: answer },
    ...others.map((text, i) => ({ id: `d${i}`, text })),
  ];
  const offset = index % items.length;
  return [...items.slice(offset), ...items.slice(0, offset)];
};
/** Controlled original fixture drafts, not an external LLM call and never a publication operation. */
export function pilotDrafts(): FactoryUnit[] {
  return PILOT_SKILLS.flatMap((skillId, skillIndex) => {
    const skill = internalSkill(skillId)!,
      spec = activeSpecification(skill.subjectId, "2026-10-09")!,
      section = spec.sections.find((s) =>
        s.topics.some((t) => skill.officialTopicIds.includes(t.id)),
      )!,
      topic = section.topics.find((t) =>
        skill.officialTopicIds.includes(t.id),
      )!,
      recipe = learningRecipe(skill.learningRecipeId)!;
    return actions.map((action, index) => {
      const proof = action === "learn" ? "understand" : action;
      const step = recipe.steps.find((s) => s.proofTypes.includes(proof))!;
      const r: FactoryRequest = {
        subjectId: skill.subjectId,
        specId: spec.id,
        officialSectionId: section.id,
        officialTopicId: topic.id,
        skillId,
        learningAction: action,
        recipeAction: step.action,
        proofType: proof,
        difficulty:
          action === "challenge"
            ? "hard"
            : action === "apply"
              ? "easy"
              : "medium",
        questionFormat: "single_choice",
        language: "kk",
        contentType:
          action === "learn"
            ? index === 0
              ? "explanation"
              : "example"
            : skill.subjectId === "cs"
              ? "code_trace"
              : "single_select",
      };
      let generated: GeneratedDraft;
      if (skill.subjectId === "math") {
        const roots = skillIndex === 0;
        const expressions = roots
          ? [
              "sqrt(36)",
              "sqrt(25)+sqrt(9)",
              "sqrt(49)",
              "sqrt(81)-sqrt(16)",
              "sqrt(100)/sqrt(4)",
              "sqrt(64)+sqrt(36)",
              "sqrt(121)-sqrt(9)",
              "sqrt(144)",
              "sqrt(196)+sqrt(4)",
              "(sqrt(225)-sqrt(81))^2",
            ]
          : [
              "2^3",
              "3^2*3^3",
              "2^5",
              "5^3/5^2",
              "(2^3)^2",
              "4^2*2^2",
              "3^4/3^2",
              "7^2",
              "(5^2)^2",
              "(2^4*2^3)/2^2",
            ];
        const expression = expressions[index],
          answer = String(numericAnswer(expression));
        const contexts = roots
          ? [
              "Қырының ұзындығын табу үшін квадраттың ауданынан түбір ал.",
              "Екі квадраттың аудандары 64 және 36 см². Екі қабырғаның ұзындықтарының қосындысын тап.",
              "Квадраттардың аудандары 121 және 9 см². Қабырғаларының айырмасын тап.",
            ]
          : [
              "Бірдей негіздерді көбейткенде дәреже көрсеткіштері қосылады.",
              "4 қатарда 4 қораптан, әр қорапта 2 қатарда 2 бөлшектен бар. Барлық бөлшек саны қанша?",
              "81 затты әрқайсысына 9 заттан орналастыр. Топтар санын тап.",
            ];
        const body = roots
          ? "Квадрат түбірдің мәні теріс емес. √a — квадраты a болатын теріс емес сан. Қосу мен азайтуды түбірлерді бөлек есептегеннен кейін орында."
          : "aⁿ — a санын n рет көбейту. Бірдей негіздер үшін aᵐ · aⁿ = aᵐ⁺ⁿ; a ≠ 0 болғанда aᵐ / aⁿ = aᵐ⁻ⁿ. (aᵐ)ⁿ = aᵐⁿ.";
        const prompt =
          action === "transfer"
            ? contexts[index === 5 ? 1 : 2]
            : `Өрнектің мәнін тап: ${expression.replaceAll("sqrt", "√").replaceAll("*", "·")}.`;
        const payload = {
          title: roots ? "Квадрат түбірмен есептеу" : "Дәрежелердің қасиеттері",
          body:
            action === "learn"
              ? `${body}\nМысал: ${expression} = ${answer}.`
              : body,
          ...(action === "learn"
            ? {}
            : {
                prompt,
                options: options(
                  answer,
                  [String(Number(answer) + 1), String(Number(answer) - 1)],
                  index,
                ),
                correctAnswerIds: ["correct"],
                feedback: `${expression} = ${answer}. ${action === "transfer" ? contexts[0] : body}`,
                evidenceReference: expression,
              }),
        };
        generated = {
          payload,
          ...(action === "learn"
            ? {}
            : { answerModel: { kind: "numeric" as const, expression } }),
        };
        if (index === 1) r.recipeAction = "worked_example";
        if (index === 3) r.recipeAction = "variation";
      } else if (skill.subjectId === "cs") {
        const lists = skillIndex === 3,
          values = [
            [1, 2, 3],
            [2, 3, 4],
            [4, 7, 2],
            [3, 5, 8],
            [6, 1, 4],
            [2, 8, 5],
            [9, 3, 7],
            [5, 2, 6],
            [7, 4, 1],
            [3, 8, 2],
          ][index];
        const indices = index === 9 ? [2, 0, 1] : index % 2 ? [0, 2] : [1];
        const factor = index === 9 ? 2 : 1;
        const code = lists
          ? `values = [${values.join(", ")}]\nprint(${indices.map((i) => `values[${i}]`).join(" + ")})`
          : `total = 0\nfor n in [${values.join(", ")}]:\n    total += n * ${factor}\nprint(total)`;
        const answer = String(
          lists
            ? indices.reduce((sum, i) => sum + values[i], 0)
            : values.reduce((sum, n) => sum + n * factor, 0),
        );
        const body = lists
          ? "Python тізімінің бірінші элементінің индексі 0. values[1] — екінші элемент. Индекс пен элементтің мәнін шатастырма."
          : "Цикл тізімдегі әр мәнді ретімен алады. total += n * k алдыңғы қосындыға n · k мәнін қосады. print цикл аяқталғаннан кейін орындалады.";
        generated = {
          payload: {
            title: lists ? "Тізімдегі индекстер" : "Циклдегі жинақтау",
            body:
              action === "learn"
                ? `${body}\nБерілген мысалдың нәтижесі: ${answer}.`
                : body,
            code,
            ...(action === "learn"
              ? {}
              : {
                  prompt:
                    action === "transfer"
                      ? "Бағдарлама өлшеу деректерін өңдейді. Экранға қандай мән шығарылады?"
                      : "Экранға қандай мән шығарылады?",
                  options: options(
                    answer,
                    [
                      String(Number(answer) + 1),
                      String(Number(answer) + values[0]),
                    ],
                    index,
                  ),
                  correctAnswerIds: ["correct"],
                  feedback: lists
                    ? `Индекстер: ${indices.join(", ")}; мәндер: ${indices.map((i) => values[i]).join(" + ")} = ${answer}.`
                    : `Аралық қосынды: ${values.map((_, i) => values.slice(0, i + 1).reduce((s, n) => s + n * factor, 0)).join(" → ")}. Нәтиже: ${answer}.`,
                }),
          },
          ...(action === "learn"
            ? {}
            : {
                answerModel: lists
                  ? { kind: "index" as const, values, indices }
                  : {
                      kind: "trace" as const,
                      initial: 0,
                      values,
                      operation: "add" as const,
                      factor,
                    },
              }),
        };
        if (action === "apply") r.recipeAction = "trace";
        if (index === 1) {
          r.recipeAction = "trace";
          r.proofType = "trace";
        }
      } else {
        const science = skillIndex === 4;
        const texts = science
          ? [
              [
                "Оқушылар тәжірибенің нәтижесін түсіндіруді үйренді.",
                "Тәжірибеде жарықтағы өсімдікті бақылау тәсілі көрсетілді.",
                "Қорытынды жазғанда бақылау дерегіне сүйену керек.",
              ],
              [
                "Зерттеу сұрағы тәжірибенің бағытын анықтайды.",
                "Топ су шығынын азайту жолын тексерді.",
                "Олар екі күндегі өлшеулерді салыстырды.",
              ],
              [
                "Сынып кітап оқу уақытын зерттеді.",
                "Он оқушы күн сайын оқуға кеткен уақытты жазды.",
                "Топ күнделік деректерін салыстырды.",
              ],
              [
                "Оқушылар тұқым өсуін бақылау үшін тәжірибе жасады.",
                "Екі ыдысқа бірдей тұқым салынды.",
                "Бір ыдыс жарыққа, екіншісі көлеңкеге қойылды.",
              ],
              [
                "Топ суды үнемдеу жобасын тексерді.",
                "Алғашқы күні 12 литр, келесі күні 8 литр жұмсалды.",
                "Есепте су шығыны 4 литрге азайғаны жазылды.",
              ],
              [
                "Мектеп дыбыстың таралуын салыстырды.",
                "Бірдей дыбыс екі бөлмеде өлшенді.",
                "Өлшеулердегі айырма кестеге түсірілді.",
              ],
              [
                "Оқушылар қағазды қайта пайдаланудың әсерін зерттеді.",
                "Бір аптада 30 парақ, келесі аптада 18 парақ пайдаланылды.",
                "Жоба есебінде 12 парақ үнемделгені көрсетілді.",
              ],
              [
                "Зерттеушілер сұраққа жауап беру үшін дерек жинайды.",
                "Дерек бақылау немесе өлшеу арқылы алынады.",
                "Қорытынды сол дерекке сүйенеді.",
              ],
              [
                "Оқушылар өсімдіктің бойын салыстырды.",
                "Әр күні бойы сантиметрмен өлшенді.",
                "Өлшеу нәтижелері журналға жазылды.",
              ],
              [
                "Топ оқу әдісін салыстыру үшін екі жаттығуды қолданды.",
                "Әр жаттығудан кейін орындалған тапсырмалар саны жазылды.",
                "Есепте тек бір топтың нәтижесі бар, сондықтан барлық оқушыға ортақ қорытынды жасауға болмайды.",
              ],
            ]
          : [
              [
                "Мәтін ауа райын бақылаудың маңызын түсіндіреді.",
                "Температура белгілі уақытта өлшенеді.",
                "Бір күннің дерегі бүкіл климатты сипаттамайды.",
              ],
              [
                "Ауа райы қысқа уақыттағы жағдайды сипаттайды.",
                "Климатты сипаттау үшін ұзақ уақыт деректері қажет.",
                "Сондықтан бір күндік жаңбырдан климат туралы қорытынды шықпайды.",
              ],
              [
                "Оқушылар таңертеңгі температураны жазды.",
                "Дүйсенбіде 6°C, сейсенбіде 8°C болды.",
                "Бұл тек екі күндегі бақылау нәтижесі.",
              ],
              [
                "Топ желдің бағытын бақылау үшін күнделік ашты.",
                "Бағыт күн сайын бір уақытта белгіленді.",
                "Жазбалар апта соңында салыстырылды.",
              ],
              [
                "Үш күнде жауын мөлшері өлшенді.",
                "Нәтижелер 2 мм, 0 мм және 5 мм болды.",
                "Журналда үш күннің деректері ғана бар.",
              ],
              [
                "Мектеп ауласындағы және көлеңкедегі температура салыстырылды.",
                "Екі құрал бір уақытта оқылды.",
                "Айырма өлшеу кестесіне енгізілді.",
              ],
              [
                "Топ бұлттылықты бақылау әдісін таңдады.",
                "Күн сайын аспан бірдей уақытта суретке түсірілді.",
                "Суреттер күндер бойынша реттелді.",
              ],
              [
                "Ауа райын сипаттағанда уақыт пен орынды көрсету керек.",
                "Бақылау нәтижесі нақты жағдайға қатысты.",
                "Мәтін бір өлшеуді жалпы ереже деп қабылдамауды ескертеді.",
              ],
              [
                "Оқушылар желдің жылдамдығын өлшеді.",
                "Таңертең 3 м/с, түсте 5 м/с тіркелді.",
                "Кестеде өлшеу уақыты көрсетілді.",
              ],
              [
                "Бір аптадағы температура журналға жазылды.",
                "Кейбір күндердің жазбасы жоқ.",
                "Толық емес журналдан айдың барлық күні туралы нақты қорытынды жасауға болмайды.",
              ],
            ];
        const sentences = texts[index],
          correctIndex = index === 3 ? 0 : index === 4 || index === 9 ? 2 : 1;
        const prompts =
          index === 3
            ? "Бақылаудың мақсатын көрсететін сөйлемді таңда."
            : index === 4
              ? "Өлшеулерге сүйенген қорытындыны таңда."
              : index === 9
                ? "Қорытындының шектеуін көрсететін сөйлемді таңда."
                : index === 7 && !science
                  ? "Бақылау нәтижесінің қай жағдайға қатысты екенін көрсететін сөйлемді таңда."
                  : "Дерек жинау немесе бақылау тәсілін көрсететін сөйлемді таңда.";
        generated = {
          payload: {
            title: science
              ? "Ғылыми мәтіндегі дәлел"
              : "Ауа райы туралы мәтінді талдау",
            body: sentences.join("\n"),
            ...(action === "learn"
              ? { evidenceReference: sentences[1] }
              : {
                  prompt: prompts,
                  options: sentences.map((text, i) => ({ id: `s${i}`, text })),
                  correctAnswerIds: [`s${correctIndex}`],
                  feedback: `Мәтіндік дәлел: «${sentences[correctIndex]}». Тек осы мәтіндегі дерекке сүйен.`,
                  evidenceReference: sentences[correctIndex],
                }),
          },
          ...(action === "learn"
            ? {}
            : {
                answerModel: {
                  kind: "quote" as const,
                  quotation: sentences[correctIndex],
                },
              }),
        };
        if (index === 0) r.contentType = "reading_text";
        if (index === 1) r.recipeAction = "main_idea";
        if (index === 4) r.recipeAction = "author_logic";
      }
      return draftUnit(
        r,
        generated,
        `cf_pilot_${skillIndex + 1}_${index + 1}`,
        at,
        `pilot_request_${skillIndex + 1}_${index + 1}`,
        "controlled-original-fixtures-v1",
      );
    });
  });
}
