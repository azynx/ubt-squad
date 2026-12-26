import type { CurriculumSubject, ProfileCombination } from './types';

export const FULL_UNT_FORMAT_SOURCE = 'https://testcenter.kz/?page_id=23360';
export const NTC_SPECIFICATIONS_SOURCE = 'https://testcenter.kz/?page_id=23376';
export const SOURCE_CHECKED_ON = '2026-10-08';
const subject = (id: string, kk: string, ru: string, recipe: string,
  type: CurriculumSubject['type'] = 'profile', aliases: string[] = []): CurriculumSubject => ({
  id, name: {kk, ru}, type, aliases, learningRecipeId: recipe,
  specificationAvailable: true, questionBankAvailable: ['history','math_literacy'].includes(id),
  knowledgeTwinSupported: ['history','math_literacy'].includes(id), activeSpecId: `${id}@2026`,
});
export const SUBJECT_REGISTRY: readonly CurriculumSubject[] = [
  subject('history','Қазақстан тарихы','История Казахстана','history','mandatory'),
  subject('math_literacy','Математикалық сауаттылық','Математическая грамотность','mathematics','mandatory',['Матсауат']),
  subject('reading_literacy','Оқу сауаттылығы','Грамотность чтения','reading','mandatory'),
  subject('math','Математика','Математика','mathematics'),
  subject('physics','Физика','Физика','physics'),
  subject('cs','Информатика','Информатика','informatics','profile',['informatics']),
  subject('chemistry','Химия','Химия','chemistry'),
  subject('biology','Биология','Биология','biology'),
  subject('geography','География','География','geography'),
  subject('world_history','Дүниежүзі тарихы','Всемирная история','history','profile',['djt']),
  subject('law','Құқық негіздері','Основы права','law','profile',['Адам. Қоғам. Құқық']),
  subject('english','Ағылшын тілі','Английский язык','foreign_language'),
  subject('kazakh_lang','Қазақ тілі','Казахский язык','language','profile',['Қазақ тілі мен әдебиеті']),
  subject('kazakh_literature','Қазақ әдебиеті','Казахская литература','literature'),
  subject('russian_lang','Орыс тілі','Русский язык','language'),
  subject('russian_literature','Орыс әдебиеті','Русская литература','literature'),
  subject('german','Неміс тілі','Немецкий язык','foreign_language'),
  subject('french','Француз тілі','Французский язык','foreign_language'),
];
export const curriculumSubject = (id: string) => SUBJECT_REGISTRY.find(s => s.id === id);

const pair = (a: string, b: string, officialRow: number): ProfileCombination => ({
  id: `${a}_${b}`, subjects: [a,b], active: true, effectiveFrom: '2026',
  name: {kk: `${curriculumSubject(a)!.name.kk} + ${curriculumSubject(b)!.name.kk}`,
    ru: `${curriculumSubject(a)!.name.ru} + ${curriculumSubject(b)!.name.ru}`},
  sourceUrl: FULL_UNT_FORMAT_SOURCE, checkedOn: SOURCE_CHECKED_ON, officialRow,
});
/** Eleven official rows expand to sixteen concrete pairs: three foreign languages
 * and separate Kazakh/Russian language-literature pairs. Original pair order stays stable. */
export const PROFILE_COMBINATIONS: readonly ProfileCombination[] = [
  pair('math','physics',1), pair('math','cs',2), pair('math','geography',3),
  pair('biology','chemistry',4), pair('biology','geography',5),
  pair('english','world_history',6), pair('geography','english',7),
  pair('world_history','law',8), pair('world_history','geography',9),
  pair('kazakh_lang','kazakh_literature',10), pair('russian_lang','russian_literature',10),
  pair('chemistry','physics',11), pair('german','world_history',6),
  pair('geography','german',7), pair('french','world_history',6), pair('geography','french',7),
];
export const FULL_UNT_MANDATORY_IDS = SUBJECT_REGISTRY.filter(s=>s.type==='mandatory').map(s=>s.id);

export function activeProfileCombinations(asOf: string) {
  const year = asOf.slice(0,4);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(asOf) || !Number.isFinite(Date.parse(asOf)) || new Date(asOf).toISOString().slice(0,10)!==asOf) throw new Error('Invalid curriculum evaluation date');
  return PROFILE_COMBINATIONS.filter(p=>p.active && p.effectiveFrom<=year && (!p.activeUntil || p.activeUntil>=asOf));
}
