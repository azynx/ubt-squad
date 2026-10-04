import type { StoryCourse, StoryChapter, StoryScene } from '../../../types/story';
import type { ChronicleFragment, ChronicleInteraction, ChronicleMapLayer } from '../../../types/chronicle';
import { SECTION_2_MEDIEVAL_QUESTIONS } from '../../questionBank/historyQuestions/section2Medieval';

export const CHRONICLE_ID = 'history_chronicle';
export const CHRONICLE_SEASON_ID = 'chronicle_turkic';
// These are the published starter records used by questionRepository. Never use comments,
// distractors or model memory as factual evidence. Missing/unpublished sources fail closed.
export const CHRONICLE_SOURCES = [1, 2, 3, 4, 5].map(n => {
  const source = SECTION_2_MEDIEVAL_QUESTIONS.find(q => q.id === `qb_hist_med_tk_0${n}`);
  if (!source || source.status !== 'published' || source.subjectId !== 'history') throw Error('Chronicle source needs content review');
  return source;
});
const evidence = (n: number, label: string): ChronicleFragment => ({ id: `fragment_${n}`, label, detail: CHRONICLE_SOURCES[n - 1].explanation, sourceId: CHRONICLE_SOURCES[n - 1].id });
const founding = evidence(1, 'Билеуші мен жеңіс');
const embassy = evidence(2, 'Батысқа жеткен елшілік');
const division = evidence(3, 'Екі орталық');
const city = evidence(4, 'Шу аңғарындағы орда');
const tribes = evidence(5, 'Он жебенің байланысы');
export const CHRONICLE_LAYERS: ChronicleMapLayer[] = [
  { id: 'before', label: '552 · Бастау', caption: 'Түрік қағанатының құрылуы. Бұл сызба аумақ шекарасын көрсетпейді.', regions: [] },
  { id: 'after', label: '603 · Бөліну', caption: 'Батыс орталығы — Жетісу. Шығыс орталығы — Моңғолия. Орналасуы шартты.', regions: [
    { id: 'zhetysu', label: 'Жетісу', path: 'M95 175 Q140 110 230 125 L285 192 L245 252 L120 245Z', x: 183, y: 200 },
    { id: 'mongolia', label: 'Моңғолия', path: 'M345 90 Q460 50 550 115 L530 193 L385 202 L323 145Z', x: 443, y: 142 },
  ] },
  { id: 'center', label: 'Батыс ордасы', caption: 'Суяб — Шу аңғарында. Нүкте шартты; дәл координат емес.', regions: [
    { id: 'shu', label: 'Шу аңғары', path: 'M80 170 Q205 95 320 180 L280 260 L100 245Z', x: 201, y: 204 },
    { id: 'mongolia', label: 'Моңғолия', path: 'M365 85 L550 105 L530 205 L380 190Z', x: 453, y: 151 },
  ], centers: [{ label: 'Суяб', x: 205, y: 164 }] },
];
const items = (...labels: string[]) => labels.map(label => ({ id: label, label }));
function task(id: string, missionId: string, title: string, interaction: ChronicleInteraction): StoryScene {
  return { id, missionId, type: 'evidence', title, characterId: 'ЗЕРДЕ', chronicle: interaction, isCheckpoint: true };
}
const first: StoryScene[] = [
  { id: 'chr_intro', type: 'cinematic', title: 'ХРОНОЛОГИЯ БҰЗЫЛДЫ', characterId: 'ЗЕРДЕ', narration: ['Мемлекет бар. Бірақ оның басталу нүктесі жоғалған.', 'Сен — Хроника сақшысысың. Тарихты өзгертпейсің: жоғалған байланыстарды дәлелмен қалпына келтіресің.'], speakerText: 'Мен — ЗЕРДЕ, ойдан шығарылған мұрағат көмекшісімін. Менің сөзім тарихи дәйексөз емес. Әр байланысты дерекпен тексерейік.' },
  task('chr_date', '1', 'Жоғалған жыл', {
    kind: 'date', prompt: '552, 568, 603… Қай жыл басталу ұяшығына тиесілі? Алдымен мұрағат үзіндісін аш.',
    evidence: [founding], items: items('603', '552', '568'), slots: ['Қағанаттың құрылуы'], answer: ['552'],
    hints: ['«Билеуші мен жеңіс» үзіндісін тексер.', 'Үзінді VI ғасырдағы оқиғаны сипаттайды.', 'Жеңіс пен мемлекеттің құрылуы бір жылмен байланысқан.', 'Үзіндідегі 552 жылын құрылу ұяшығына қой.'],
    inconsistency: 'Құрылу мен кейінгі оқиғалардың орны ауысты. Бумын туралы үзіндідегі жылды салыстыр.', conclusion: '552 жылы Бумын жужандарды жеңіп, Түрік қағанатын құрды.',
  }),
  task('chr_cause', '2', 'Бумынның ізі', {
    kind: 'links', prompt: 'Бұл — тарихи шешім қабылдау емес. Болған оқиғаның себеп-салдар байланысын жина.',
    evidence: [founding], items: items('Түрік қағанаты құрылды', 'Бумын', 'Жужандарды жеңді'), slots: ['Билеуші', 'Оқиға', 'Нәтиже'], answer: ['Бумын', 'Жужандарды жеңді', 'Түрік қағанаты құрылды'],
    hints: ['Үзіндідегі адам, әрекет және нәтижені ажырат.', 'Алдымен билеушіні тап.', 'Жеңіс — әрекет; мемлекеттің құрылуы — нәтиже.', 'Бумын → Жужандарды жеңді → Түрік қағанаты құрылды.'],
    inconsistency: 'Адам, әрекет және нәтиже араласып кетті. «Кім? Не істеді? Соңынан не болды?» деп тексер.', conclusion: 'Бумынның жеңісі мен қағанаттың құрылуын бір тарихи байланысқа біріктірдің.',
  }),
  task('chr_embassy', '3', 'Елшілік ізі', {
    kind: 'links', prompt: 'Жаңа үзіндідегі билеушіні, жылды және байланысты сәйкестендір.',
    evidence: [embassy, founding], items: items('568', 'Бумын', 'Византиямен одақ', 'Іштеми', '552'), slots: ['Билеуші', 'Жыл', 'Байланыс'], answer: ['Іштеми', '568', 'Византиямен одақ'],
    hints: ['«Батысқа жеткен елшілік» үзіндісін аш.', 'Бұл оқиға 552 жылғы құрылудан кейін болды.', 'Үзінді Іштемиді елшілікпен байланыстырады.', 'Іштеми → 568 → Византиямен одақ.'],
    inconsistency: 'Құрылу оқиғасы мен елшілік дерегі араласты. Екі үзіндідегі билеуші мен жылды салыстыр.', conclusion: '568 жылғы Византиямен одақ Іштеми билеушімен байланысты.',
  }),
  { id: 'chr_first_result', type: 'chapter_result', title: 'Басталу нүктесі табылды', speakerText: 'Билеуші, оқиға және уақыт қайта байланысқан. Енді екі орталықтың картасы ашылады.' },
];
const second: StoryScene[] = [
  task('chr_division', '4', 'Бөлінген мұрағат', {
    kind: 'map', prompt: '603 жылғы қабатты аш. Батыс Түрік қағанатының орталығын картадан тап.',
    evidence: [division], items: items('zhetysu', 'mongolia'), slots: ['Батыс орталығы'], answer: ['zhetysu'], layers: CHRONICLE_LAYERS.slice(0, 2),
    hints: ['«Екі орталық» үзіндісін аш.', '552 және 603 қабаттарын салыстыр.', 'Батыс пен Шығыс орталықтары бір орын емес.', '603 қабатынан Жетісуды таңда.'],
    inconsistency: 'Шығыс пен Батыс орталықтары ауысты. Үзінді Батыс орталығын Жетісумен байланыстырады.', conclusion: '603 жылы қағанат екіге бөлінді. Батыс орталығы — Жетісу, Шығыс орталығы — Моңғолия.',
  }),
  task('chr_division_cause', '4', 'Бөлінудің байланысы', {
    kind: 'links', prompt: 'Үзіндіде аталған себеп пен нәтижені қалпына келтір.', evidence: [division],
    items: items('Батыс және Шығыс қағанаттары', 'Ішкі қырқыстар', '603'), slots: ['Себеп', 'Жыл', 'Нәтиже'], answer: ['Ішкі қырқыстар', '603', 'Батыс және Шығыс қағанаттары'],
    hints: ['«Екі орталық» үзіндісіндегі «нәтижесінде» сөзін тап.', 'Бөліну 568 жылғы елшіліктен кейін болды.', 'Ішкі қырқыстар — себеп, екі қағанат — нәтиже.', 'Ішкі қырқыстар → 603 → Батыс және Шығыс қағанаттары.'],
    inconsistency: 'Себеп пен нәтиженің реті сәйкес емес. Алдымен қырқыстарды, соңынан бөлінуді орналастыр.', conclusion: 'Жоба дерегі 603 жылғы бөлінуді ішкі қырқыстармен байланыстырады.',
  }),
  task('chr_city', '5', 'Он оқтың сыры', {
    kind: 'map', prompt: 'Суяб ордасының белгісін тиісті аңғарға орналастыр.', evidence: [city], items: items('shu', 'mongolia'), slots: ['Суяб орналасқан аймақ'], answer: ['shu'], layers: [CHRONICLE_LAYERS[2]],
    hints: ['«Шу аңғарындағы орда» үзіндісін тексер.', 'Батыс Түрік қағанатының ордасын іздейміз.', 'Қала мен аңғарды байланыстыр.', 'Суяб белгісі үшін Шу аңғарын таңда.'],
    inconsistency: 'Суяб басқа аймаққа қойылды. Үзіндіде қала Шу аңғарымен байланысқан.', conclusion: 'Батыс Түрік қағанатының бас ордасы Суяб Шу аңғарында орналасқан.',
  }),
  task('chr_tribes', '5', 'Он жебені біріктір', {
    kind: 'links', prompt: 'Шу өзенінің екі жағына тайпалық бірлестіктерді орналастыр.', evidence: [tribes], items: items('5 нушиби', '5 дулу'), slots: ['Шудан шығысқа', 'Шудан батысқа'], answer: ['5 дулу', '5 нушиби'],
    hints: ['«Он жебенің байланысы» үзіндісін аш.', 'Барлығы он: екі топта бес-бестен.', 'Үзінді дулуды шығыс жақпен байланыстырады.', 'Шығыс — 5 дулу; батыс — 5 нушиби.'],
    inconsistency: 'Екі бірлестіктің жағы ауысты. Шу өзенін тірек ретінде пайдалан.', conclusion: '«Он оқ бұдун»: 5 дулу және 5 нушиби.',
  }),
  task('chr_timeline', '6', 'Хроника тексерісі', {
    kind: 'timeline', prompt: 'Үш оқиғаны ертеден кешке қарай жина. Сүйреуге немесе ұяшық пен үзіндіні кезек басуға болады.', evidence: [founding, embassy, division],
    items: items('603 · Бөліну', '552 · Бумын — құрылу', '568 · Іштеми — одақ'), slots: ['Бастау', 'Келесі оқиға', 'Кейінгі оқиға'], answer: ['552 · Бумын — құрылу', '568 · Іштеми — одақ', '603 · Бөліну'],
    hints: ['Әр оқиғаның дерегін қайта ашуға болады.', 'VI ғасырдағы екі оқиға VII ғасырдағы бөлінуден бұрын.', 'Құрылу → одақ → бөліну.', '552 → 568 → 603.'],
    inconsistency: 'Кейінгі оқиға алдыңғы орынға түсті. Құрылу, одақ және бөліну жылдарын салыстыр.', conclusion: '552 → 568 → 603: уақыт, тұлға және оқиға бірізді қалпына келді.',
  }),
  task('chr_anachronism', '6', 'Бөгде байланысты тап', {
    kind: 'anachronism', prompt: 'Мұрағатқа бір қате байланыс енген. Қай жазба дәлелмен сәйкес келмейді?', evidence: [founding, embassy, division],
    items: items('552 · Бумын · Құрылу', '568 · Іштеми · Одақ', '552 · Батыс пен Шығысқа бөліну'), slots: ['Түзетуді қажет ететін жазба'], answer: ['552 · Батыс пен Шығысқа бөліну'],
    hints: ['Құрылу мен бөліну үзінділерін салыстыр.', 'Бөліну — VII ғасырдағы оқиға.', '552 жыл құрылумен байланысқан.', '«552 · Батыс пен Шығысқа бөліну» жазбасын белгіле; дұрыс жыл — 603.'],
    inconsistency: 'Бұл жазба өз дерегімен сәйкес келеді. Бөліну қай жылға қате қойылғанын тексер.', conclusion: 'Қате байланыс түзетілді: бөліну — 603 жыл, құрылу — 552 жыл.',
  }),
  task('chr_map_check', '6', 'Соңғы мөр', {
    kind: 'map', prompt: 'Уақыт қалпына келді. Енді Шығыс Түрік қағанатының орталығын өз орнына қайтар.', evidence: [division], items: items('zhetysu', 'mongolia'), slots: ['Шығыс орталығы'], answer: ['mongolia'], layers: [CHRONICLE_LAYERS[1]],
    hints: ['«Екі орталық» үзіндісін тексер.', 'Бұл — бөлінуден кейінгі қабат.', 'Жетісу — Батыс орталығы.', 'Шығыс орталығы үшін Моңғолияны таңда.'],
    inconsistency: 'Бұл — Батыс орталығы. Соңғы тапсырма Шығыс орталығын сұрайды.', conclusion: 'Уақыт пен мекен қайта байланысқан. Сен тарихты өзгертпей, мұрағатты қалпына келтірдің.',
  }),
  { id: 'chr_final_result', type: 'chapter_result', title: 'Хроника қалпына келді', speakerText: 'Пилот аяқталды. Даталар, тұлғалар, орталықтар және себеп-салдар байланыстары қалпына келді. Басқа дәуірлер кейін қосылады.' },
];
function arc(id: string, chapterNumber: number, title: string, scenes: StoryScene[], titles: string[]): StoryChapter {
  const ids = [...new Set(scenes.map(s => s.missionId).filter(Boolean))] as string[];
  return { id, chapterNumber, code: `МҰРАҒАТ ${chapterNumber + 1}`, title, subtitle: 'Түркі әлемі', locationName: 'Ұлы дала мұрағаты', iconName: 'Compass', topicId: 'turkic_khaganate', learningTarget: 'Дерек арқылы тарихи байланысты қалпына келтіру', estimatedMinutes: chapterNumber ? 12 : 8, xpReward: 0, isPlayable: true, scenes,
    missions: ids.map((missionId, i) => ({ id: missionId, title: titles[i], skillIds: ['historical_evidence', ...(scenes.some(s => s.missionId === missionId && s.chronicle?.kind === 'map') ? ['historical_geography'] : ['historical_chronology'])], estimatedMinutes: 3, checkpoint: true, sceneIds: scenes.filter(s => s.missionId === missionId).map(s => s.id) })) };
}
export const CHRONICLE_COURSE: StoryCourse = {
  id: CHRONICLE_ID, title: 'ҰЛЫ ДАЛА ХРОНИКАСЫ', subtitle: 'ҚАЗАҚСТАН ТАРИХЫ', tagline: 'Тарихты өзгертпе. Байланысын қалпына келтір.', subjectId: 'history', badge: 'ТЕГІН', isFree: true,
  seasons: [{ id: CHRONICLE_SEASON_ID, seasonNumber: 1, title: 'Түркі әлемі', subtitle: 'Жоғалған байланыстар', subjectId: 'history', subjectName: 'Қазақстан тарихы', chapters: [
    arc('chr_01_origin', 0, 'Жоғалған байланыс', first, ['Жоғалған жыл', 'Бумынның ізі', 'Елшілік ізі']),
    arc('chr_02_map', 1, 'Дала картасы', second, ['Бөлінген мұрағат', 'Он оқтың сыры', 'Хроника тексерісі']),
  ] }],
};
