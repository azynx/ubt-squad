import { SUBJECT_REGISTRY, PROFILE_COMBINATIONS, FULL_UNT_MANDATORY_IDS } from '../../curriculum/registry';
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
  ...SUBJECT_REGISTRY.map(s => ({id:s.id, name:s.name, role:s.type, questionBank:s.questionBankAvailable, aliases:s.aliases})),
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
export const STUDY_CONFIGURATIONS: StudyConfiguration[] = [
  {
    id: "standard",
    name: { kk: "Стандартты ҰБТ", ru: "Стандартное ЕНТ" },
    mandatorySubjectIds: [...FULL_UNT_MANDATORY_IDS],
    maxScore: 140,
    profilePairs: PROFILE_COMBINATIONS.filter(p=>p.active).map(p=>[...p.subjects]),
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
