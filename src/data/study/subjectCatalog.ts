export type StudyLanguage = "kk" | "ru";
export interface StudySubject {
  id: string;
  name: Record<StudyLanguage, string>;
  role: "mandatory" | "profile";
  questionBank: boolean;
  aliases?: string[];
}
const subject = (
  id: string,
  kk: string,
  ru: string,
  role: StudySubject["role"] = "profile",
  questionBank = false,
  aliases: string[] = [],
): StudySubject => ({ id, name: { kk, ru }, role, questionBank, aliases });
/** Configurable educational catalog. Bank availability is distinct from subject eligibility. */
export const SUBJECT_CATALOG: StudySubject[] = [
  subject(
    "history",
    "Қазақстан тарихы",
    "История Казахстана",
    "mandatory",
    true,
  ),
  subject(
    "math_literacy",
    "Математикалық сауаттылық",
    "Математическая грамотность",
    "mandatory",
    true,
    ["Матсауат"],
  ),
  subject(
    "reading_literacy",
    "Оқу сауаттылығы",
    "Грамотность чтения",
    "mandatory",
  ),
  subject("math", "Математика", "Математика"),
  subject("physics", "Физика", "Физика"),
  subject("cs", "Информатика", "Информатика", "profile", false, [
    "informatics",
  ]),
  subject("chemistry", "Химия", "Химия"),
  subject("biology", "Биология", "Биология"),
  subject("geography", "География", "География"),
  subject(
    "world_history",
    "Дүниежүзі тарихы",
    "Всемирная история",
    "profile",
    false,
    ["djt"],
  ),
  subject("law", "Құқық негіздері", "Основы права", "profile", false, [
    "Адам. Қоғам. Құқық",
  ]),
  subject("english", "Ағылшын тілі", "Английский язык"),
  subject("german", "Неміс тілі", "Немецкий язык"),
  subject("french", "Француз тілі", "Французский язык"),
  subject("kazakh_lang", "Қазақ тілі", "Казахский язык", "profile", false, [
    "Қазақ тілі мен әдебиеті",
  ]),
  subject("kazakh_literature", "Қазақ әдебиеті", "Казахская литература"),
  subject("russian_lang", "Орыс тілі", "Русский язык"),
  subject("russian_literature", "Орыс әдебиеті", "Русская литература"),
  subject("creative_exam_1", "Шығармашылық емтихан 1", "Творческий экзамен 1"),
  subject("creative_exam_2", "Шығармашылық емтихан 2", "Творческий экзамен 2"),
  subject(
    "general_professional",
    "Жалпы кәсіптік пән",
    "Общепрофессиональная дисциплина",
  ),
  subject("special_discipline", "Арнайы пән", "Специальная дисциплина"),
];
export interface StudyConfiguration {
  id: string;
  name: Record<StudyLanguage, string>;
  mandatorySubjectIds: string[];
  profilePairs: string[][];
  maxScore: number;
}
const foreignPairs = ["english", "german", "french"].flatMap((id) => [
  [id, "world_history"],
  ["geography", id],
]);
export const STUDY_CONFIGURATIONS: StudyConfiguration[] = [
  {
    id: "standard",
    name: { kk: "Стандартты ҰБТ", ru: "Стандартное ЕНТ" },
    mandatorySubjectIds: ["history", "math_literacy", "reading_literacy"],
    maxScore: 140,
    profilePairs: [
      ["math", "physics"],
      ["math", "cs"],
      ["math", "geography"],
      ["biology", "chemistry"],
      ["biology", "geography"],
      ...foreignPairs,
      ["world_history", "law"],
      ["world_history", "geography"],
      ["kazakh_lang", "kazakh_literature"],
      ["russian_lang", "russian_literature"],
      ["chemistry", "physics"],
    ],
  },
  {
    id: "creative",
    name: { kk: "Шығармашылық бағыт", ru: "Творческое направление" },
    mandatorySubjectIds: ["history", "reading_literacy"],
    profilePairs: [["creative_exam_1", "creative_exam_2"]],
    maxScore: 130,
  },
  {
    id: "shortened",
    name: { kk: "Қысқартылған оқу мерзімі", ru: "Сокращённый срок обучения" },
    mandatorySubjectIds: [],
    profilePairs: [["general_professional", "special_discipline"]],
    maxScore: 70,
  },
  {
    id: "shortened_creative",
    name: {
      kk: "Қысқартылған шығармашылық бағыт",
      ru: "Сокращённое творческое направление",
    },
    mandatorySubjectIds: [],
    profilePairs: [["special_discipline", "creative_exam_1"]],
    maxScore: 70,
  },
];
export function canonicalStudySubject(
  id: string,
  source?: string,
  catalog = SUBJECT_CATALOG,
): string | undefined {
  // Legacy practice used "math" for literacy. Mock UNT uses it for profile mathematics.
  if (id === "math" && source === "math_literacy") return "math_literacy";
  return catalog.find(
    (s) =>
      s.id === id ||
      s.name.kk === id ||
      s.name.ru === id ||
      s.aliases?.includes(id),
  )?.id;
}
export function studySubject(id: string, catalog = SUBJECT_CATALOG) {
  return catalog.find((s) => s.id === id);
}
export function configuration(id: string, configs = STUDY_CONFIGURATIONS) {
  return configs.find((c) => c.id === id);
}
