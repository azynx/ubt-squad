import type { SubjectQuestion } from '../types';
import type { QuestionBankItem } from '../../questionBank/types';

/**
 * Explicit mapping of the 31 internal history topics (src/data/questionBank/topicStructure.ts,
 * used by the starter bank and the drill bank) to the 55 official topics of
 * src/curriculum/specifications/2026/history.json.
 *
 * Every internal topic has a default official topic. Where one internal topic spans several
 * official topics, keyword rules (checked in order against the question, its key and its
 * explanation) move the question to the narrower official topic. First matching rule wins.
 */
export const T = (code: string) => `history@2026/topic/${code}`;

type Rule = [pattern: RegExp, officialCode: string];
interface MapEntry { default: string; rules?: Rule[] }

export const INTERNAL_TO_OFFICIAL: Record<string, MapEntry> = {
  // Section 01 — Ежелгі кезең
  stone_age: { default: '01', rules: [[/Кенесары|1837/i, '27'], [/Шілікті|Зайсан/i, '48'], [/1867|1868/i, '29'], [/патша|Ресей|генерал-губернатор|отар/i, '22']] },
  eneolithic_botai: { default: '01' },
  bronze_age: { default: '01' },
  saka_tribes: { default: '02', rules: [[/Алтын адам|Есік|аңдық стиль|Бесшатыр|Шілікті|Берел|Тасмола/i, '48']] },
  sarmatians: { default: '02', rules: [[/аңдық стиль|Филиппов/i, '48']] },
  wusun_kangly: { default: '02' },
  xiongnu_huns: { default: '02' },
  // Section 02 — Орта ғасыр
  turkic_khaganate: { default: '03', rules: [[/Күлтегін|Тоныкөк|Білге қаған ескерткіш|руна|Орхон|Енисей жазба|бітіктас/i, '49'], [/Түргеш/i, '04'], [/Қарлұқ|Атлах/i, '04']] },
  turgesh_karluk: { default: '04' },
  oguz_kimak_karakhan: { default: '05', rules: [[/Қарахан|Сатұқ|Баласағұн|Қашқари|Жүсіп|Құтадғу|Түбі түрік сөздер|Арыстан хан/i, '06']] },
  naiman_kereit_jalayir: { default: '07' },
  kipchak_khanate: { default: '07' },
  mongol_golden_horde: { default: '08', rules: [[/Ақсақ Темір|Әмір Темір|Тоқтамыс|Едіге/i, '09']] },
  ak_orda_mogholstan: { default: '08', rules: [[/Ноғай|Әбілқайыр|Шайбани|Темір|Ибн Рузбихан|Клавихо|саяхатшы/i, '09']] },
  kazakh_ethnogenesis: { default: '10' },
  khanate_foundation: { default: '11', rules: [
    [/Қасым/i, '12'], [/Хақназар/i, '13'], [/Тәуекел/i, '14'], [/Есім/i, '15'], [/Жәңгір|Орбұлақ/i, '16'], [/Тәуке|Жеті жарғы/i, '17'],
    [/ақсүйек|қарасүйек|төлеңгіт|құл|кедей|әлеуметтік топ|ұлыс сұлтаны|ру басы/i, '18'],
  ] },
  kasym_haqnazar_khan: { default: '12', rules: [[/Хақназар|Шығай/i, '13'], [/Тәуекел|Құл Мұхаммед|Третьяк|1586|1598/i, '14']] },
  esim_zhangir_khan: { default: '15', rules: [[/Жәңгір|Орбұлақ|Жалаңтөс|1643|1652|Батыр қоңтайшы/i, '16']] },
  tauke_zheti_zhargy: { default: '17', rules: [[/төлеңгіт|ақсүйек|қарасүйек|құл\b|жатақ|кедей|әлеуметтік|мал шаруашылығ|егіншілік|көшпелі шаруашылық|қыстау|жайлау/i, '18']] },
  // Section 03 — Жаңа заман
  jungar_wars: { default: '19', rules: [[/Абылай/i, '21'], [/Әбілқайыр.*(Ресей|бодан)|бодандық/i, '20']] },
  abylai_kenesary: { default: '21', rules: [[/Кенесары|Наурызбай|Ағыбай|Иманов/i, '27']] },
  russian_colonial_reforms: { default: '22', rules: [
    [/1822|1824|Сібір қырғыздары|Орынбор қырғыздары|Сперанский|аға сұлтан|округ/i, '24'],
    [/1867|1868|1886|1891|уақытша ереже|қоныстандыру|Столыпин|переселен|облыс(тар)?ын басқару/i, '29'],
    [/Бөкей|1801|1845/i, '26'],
    [/Верный|1854|Ақмешіт|Ташкент|Әулиеата|Шымкент|1864/i, '28'],
    [/уезд|болыс/i, '29'],
    [/Әбілқайыр|1731|1740|бодан|Тевкелев|Кириллов|бекініс|Бухгольц|Орынбор экспедиция|Петр I|Тобыл/i, '20'],
    [/жәрмеңке|капитал|сауда/i, '31'],
  ] },
  regional_uprisings: { default: '23', rules: [
    [/Исатай|Махамбет|Бөкей|Жәңгір хан|1836|1838/i, '26'],
    [/Жанқожа|Есет|Сыр бой|Ақмешіт|1856|1857|1858/i, '28'],
    [/Жоламан|Саржан|Кенесары/i, '25'],
    [/1869|Маңғыстау|Адай|1870/i, '30'],
  ] },
  uprising_1916: { default: '34', rules: [[/1917.*ақпан|ақпан революция|Уақытша үкімет/i, '34']] },
  alash_movement: { default: '35', rules: [[/Қоқан автономия|Түркістан автономия|Мұстафа Шоқай.*Қоқан/i, '37']] },
  soviet_period_ww2: { default: '42', rules: [
    [/1920 ж.*автоном|Қырғыз АКСР|Қазақ АКСР|автономия(сы)? (құр|астана)|межеле|Орынбор|1925|Қызылорда|1924/i, '38'],
    [/1936|одақтық республика|одақтас республика|Конституция/i, '38'],
    [/корей|жер аудар|депортац|1937|1938|репресси/i, '41'],
    [/Түрксіб|индустрия|Қарағанды көмір|Балқаш мыс|ұжымдастыр|Кіші Қазан|тәркіле/i, '40'],
    [/әскери коммунизм|азық-түлік салғырт|жаңа экономикалық|ЖЭС|НЭП|1921/i, '39'],
    [/Азамат соғысы|Колчак|Дутов|Анненков|Ақтөбе майданы|Үш жүз|Кеңес (өкіметі|билігі)(нің)? орна/i, '36'],
  ] },
  famine_repressions_1920s_1930s: { default: '40', rules: [
    [/АКСР|автономия|Қызылорда|одақтас республика|одақтық республика/i, '38'],
    [/тәркіле/i, '40'],
    [/репресси|Карлаг|Степлаг|АЛЖИР|Алжир|лагер|ату жаза|1937|1938|халық жауы|депортация|жер аудар/i, '41'],
    [/1921|1922|жұт|азық-түлік салғырт|ЖЭС|жаңа экономикалық/i, '39'],
  ] },
  postwar_kazakhstan: { default: '43', rules: [
    [/тың|Хрущ|жылымық|Байқоңыр|Гагарин|1954|1956|1957|1961/i, '44'],
    [/тоқырау|1965|Қонаев|Целиноград|1979|Брежнев|урбаниз/i, '45'],
    [/Бекмаханов|1949|полигон|1946|1953|Шаяхметов/i, '43'],
  ] },
  zheltoksan_independence: { default: '46', rules: [
    [/Желтоқсан оқиға|1986/i, '46'],
    [/Тәуелсіздік туралы|16 желтоқсан 1991|1991 жылғы 16|тәуелсіздік|полигон|Невада|1995|ТМД|Алматы декларация|Конституция|тілдер туралы|1989/i, '47'],
  ] },
  independent_kazakhstan: { default: '47' },
  // Section 06 — Мәдениет
  culture_education_science: { default: '52', rules: [
    [/Алтын адам|Есік|аңдық стиль|Берел|Бесшатыр|Шілікті|Тасмола/i, '48'],
    [/Фараби|Қашқари|Баласағұн|Яссауи|Ясауи|Иассауи|Құтадғу|руна|Орхон|Күлтегін|Тоныкөк|Жібек жолы|Отырар|Түркістан|Сауран|Тараз/i, '49'],
    [/жырау|Асан қайғы|Қазтуған|Доспамбет|Шалкиіз|Ақтамберді|Бұқар|Үмбетей|Тәтіқара|Құрманғазы|Дәулеткерей|Тәттімбет|Ақан сері|Біржан|Мұхит|Жаяу Мұса|Үкілі Ыбырай/i, '50'],
    [/Абай|Алтынсарин|Ыбырай|Уәлиханов|Шоқан|Шәкәрім|Мәшһүр|Халид|жәдид|медресе|Жәңгір/i, '51'],
  ] },
};

/** Official topic code for one bank item. */
export function officialCodeFor(item: QuestionBankItem): string {
  const entry = INTERNAL_TO_OFFICIAL[item.topicId];
  if (!entry) throw new Error(`history mapping: no official topic for internal topic ${item.topicId}`);
  const key = item.options.find((o) => o.id === item.correctAnswer)?.text ?? '';
  const haystack = `${item.questionText} ${key} ${item.explanation}`;
  for (const [re, code] of entry.rules ?? []) if (re.test(haystack)) return code;
  return entry.default;
}

const LETTER = { A: 0, B: 1, C: 2, D: 3 } as const;

/** Converts a starter or drill bank item into the «Пәндер» question format. */
/** The id keeps the bank id, so progress stays attached when the bank grows. */
export function toSubjectQuestion(item: QuestionBankItem): SubjectQuestion {
  return {
    id: `history_${item.id}`,
    topicId: T(officialCodeFor(item)),
    text: item.questionText,
    options: item.options.map((o) => o.text),
    answer: LETTER[item.correctAnswer],
    explanation: item.explanation,
    difficulty: item.difficulty,
  };
}
