/**
 * «Не жаңа» — the site's update log.
 *
 * To add an update: put a new object at the TOP of CHANGELOG.
 * - id: unique, never change it later (the «жаңа» dot remembers it)
 * - date: YYYY-MM-DD, the day it reached the live site (merged into main)
 * - section: picks the icon, see SECTION_ICONS in WhatsNewPanel.tsx
 * - tab: optional, the «Ашу» button opens this section of the site
 * Only real, merged updates go here.
 */

export type ChangelogSection =
  | 'subjects' | 'ielts' | 'unt' | 'progress' | 'library' | 'trainer'
  | 'ai' | 'security' | 'speed' | 'pro' | 'flow' | 'account' | 'feedback' | 'squad' | 'appearance';

export interface ChangelogEntry {
  id: string;
  date: string;
  section: ChangelogSection;
  tab?: string;
  kk: { title: string; text: string };
  ru: { title: string; text: string };
}

export const CHANGELOG: ChangelogEntry[] = [
  {
    id: '2026-11-17-study-modes',
    date: '2026-11-17',
    section: 'subjects',
    tab: 'subjects',
    kk: { title: 'Пәндерді өзіңше оқы: конспект, Duolingo немесе екеуі', text: 'Пәнді ашқанда оқу тәсілін таңда. «Конспект + Duolingo» — ұсынылатын жол: алдымен толық конспект, сосын сабақ пен тест.' },
    ru: { title: 'Учись по-своему: конспект, Duolingo или оба', text: 'Открыв предмет, выбери способ учёбы. «Конспект + Duolingo» — рекомендуемый путь: сначала полный конспект, потом уроки и тест.' },
  },
  {
    id: '2026-11-17-streak-xp',
    date: '2026-11-17',
    section: 'progress',
    kk: { title: 'Отты серия мен XP енді дұрыс санайды', text: 'Күн сайын оқысаң, серия өседі. Пәндердегі әр сабақ пен тест те XP береді.' },
    ru: { title: 'Серия дней и XP теперь считаются верно', text: 'Занимаешься каждый день — серия растёт. Каждый урок и тест в предметах тоже даёт XP.' },
  },
  {
    id: '2026-11-17-russian',
    date: '2026-11-17',
    section: 'account',
    kk: { title: 'Орыс тілі бүкіл платформада', text: 'Тілді орысшаға ауыстырсаң, сабақтар да, барлық бөлім де орысша көрінеді.' },
    ru: { title: 'Русский язык на всей платформе', text: 'Переключи язык на русский — и уроки, и все разделы будут на русском.' },
  },
  {
    id: '2026-11-17-sign-in',
    date: '2026-11-17',
    section: 'account',
    kk: { title: 'Google арқылы бір батырмамен кіру', text: 'Тіркелу мен кіру — бір батырма. Кейіпкер таңдау енді қайта сұралмайды.' },
    ru: { title: 'Вход через Google одной кнопкой', text: 'Регистрация и вход — одна кнопка. Выбор героя больше не появляется повторно.' },
  },
  {
    id: '2026-11-17-dark',
    date: '2026-11-17',
    section: 'appearance',
    kk: { title: 'Қараңғы дизайн әдепкі бойынша', text: 'Жаңа келгендерге сайт бірден қараңғы түсте ашылады. Басқа түсті «Безендіру» бөлімінен таңдауға болады.' },
    ru: { title: 'Тёмный дизайн по умолчанию', text: 'Для новых пользователей сайт сразу открывается в тёмной теме. Другую можно выбрать в «Оформлении».' },
  },
  {
    id: '2026-11-15-clans',
    date: '2026-11-15',
    section: 'squad',
    tab: 'clans',
    kk: { title: 'Кландар, апталық лигалар және Алтын', text: 'Клан құр немесе кланға кір, логотип жүкте. Апта сайын лигада жарыс: Қоладан Батырға дейін. Алтын тек оқу арқылы беріледі.' },
    ru: { title: 'Кланы, недельные лиги и Алтын', text: 'Создай клан или вступи в него, загрузи логотип. Каждую неделю — лига: от Бронзы до Батыра. Алтын даётся только за учёбу.' },
  },
  {
    id: '2026-11-15-squad-chat',
    date: '2026-11-15',
    section: 'squad',
    tab: 'chat',
    kk: { title: 'Сквад чаты жөнделді', text: 'Хабарламалар қайтадан жіберіледі және бірден көрінеді.' },
    ru: { title: 'Чат сквада исправлен', text: 'Сообщения снова отправляются и сразу появляются.' },
  },
  {
    id: '2026-11-14-pulse',
    date: '2026-11-14',
    section: 'unt',
    tab: 'unt_class',
    kk: { title: 'Пульс: телефон камерасымен стресс-тест', text: 'Саусағыңды камераға қой — пульсің өлшенеді. Сынақ ҰБТ кезінде пульс жоғары болса, бір минуттық үзіліс беріледі.' },
    ru: { title: 'Пульс: стресс-тест камерой телефона', text: 'Приложи палец к камере — пульс измерится. Если на пробном ЕНТ пульс высокий, даётся минутный перерыв.' },
  },
  {
    id: '2026-11-14-mobile',
    date: '2026-11-14',
    section: 'speed',
    kk: { title: 'Телефон мен планшетте ыңғайлырақ', text: 'Ешнәрсе экраннан шығып кетпейді, барлық бет кез келген экранға сыяды.' },
    ru: { title: 'Удобнее на телефоне и планшете', text: 'Ничего не вылезает за экран, все страницы помещаются на любом устройстве.' },
  },
  {
    id: '2026-11-13-themes',
    date: '2026-11-13',
    section: 'appearance',
    kk: { title: 'Жаңа тақырыптар мен түстер', text: 'Ақ, фокус және галактика тақырыптары, акцент түстері, ақ тақырыпқа бес анимациялы фон. Тақырып лезде ауысады.' },
    ru: { title: 'Новые темы и цвета', text: 'Светлая, «Фокус» и «Галактика», акцентные цвета и пять анимированных фонов для светлой темы. Тема переключается мгновенно.' },
  },
  {
    id: '2026-11-13-feedback',
    date: '2026-11-13',
    section: 'feedback',
    kk: { title: 'Қате туралы хабарлау және «Не жаңа»', text: 'Сұрақ не сабақ қате болса, 🚩 басып админдерге жаз. Сайттағы барлық жаңалық осы тізімде.' },
    ru: { title: 'Сообщить об ошибке и «Что нового»', text: 'Нашёл ошибку в вопросе или уроке — нажми 🚩 и напиши админам. Все обновления сайта теперь в этом списке.' },
  },
  {
    id: '2026-11-13-math-lessons',
    date: '2026-11-13',
    section: 'subjects',
    tab: 'subjects',
    kk: { title: 'Математика мен матсауаттылық: толық сабақтар', text: 'Екі пән бойынша Duolingo сияқты курстар: қысқа сабақтар, тапсырмалар және тақырып тесттері.' },
    ru: { title: 'Математика и матграмотность: полные уроки', text: 'Курсы в стиле Duolingo по двум предметам: короткие уроки, задания и тесты по темам.' },
  },
  {
    id: '2026-11-13-lesson-visuals',
    date: '2026-11-13',
    section: 'subjects',
    tab: 'subjects',
    kk: { title: 'Сабақтарда интерактивті суреттер', text: '3D денелер мен молекулалар, графиктер, диаграммалар және қадамдық шешімдер сабақтың ішінде.' },
    ru: { title: 'Интерактивные картинки в уроках', text: '3D-фигуры и молекулы, графики, диаграммы и пошаговые решения прямо внутри урока.' },
  },
  {
    id: '2026-11-13-knowledge-map',
    date: '2026-11-13',
    section: 'progress',
    tab: 'knowledge_map',
    kk: { title: 'Жаңа «Білім картасы»', text: 'Карта енді 16 пәннің бәрі бойынша сенің нақты прогресіңнен құрылады.' },
    ru: { title: 'Новая «Карта знаний»', text: 'Карта теперь строится по твоему реальному прогрессу во всех 16 предметах.' },
  },
  {
    id: '2026-11-12-squad-songs',
    date: '2026-11-12',
    section: 'ielts',
    tab: 'ielts_course',
    kk: { title: 'SQUAD Songs', text: 'IELTS курсында грамматиканы әндермен үйрен: нағыз әндер, сөздері караоке сияқты жанады.' },
    ru: { title: 'SQUAD Songs', text: 'В курсе IELTS грамматика через песни: настоящие песни, слова подсвечиваются как в караоке.' },
  },
  {
    id: '2026-11-12-security',
    date: '2026-11-12',
    section: 'security',
    kk: { title: 'Сайт қорғанысы күшейді', text: 'Деректер ережелері мен сервер тексерістері қатайды. Ақылы IELTS сабақтары енді серверден ғана ашылады.' },
    ru: { title: 'Сайт стал защищённее', text: 'Ужесточили правила доступа к данным и проверки на сервере. Платные уроки IELTS теперь открываются только с сервера.' },
  },
  {
    id: '2026-11-12-fast-entry',
    date: '2026-11-12',
    section: 'speed',
    kk: { title: 'Кабинет тезірек ашылады', text: 'Бұрын кірген оқушыға кабинет бірден ашылады, басты бетті күтудің қажеті жоқ.' },
    ru: { title: 'Кабинет открывается быстрее', text: 'Если ты уже входил на этом устройстве, кабинет открывается сразу, без лишнего ожидания.' },
  },
  {
    id: '2026-11-11-ielts-books',
    date: '2026-11-11',
    section: 'ielts',
    tab: 'ielts_course',
    kk: { title: 'IELTS: A1, A2, B1 оқулықтары', text: 'Әр деңгейге толық оқулық және соңғы тест. Сөздік деңгей мен тақырып бойынша бөлінді.' },
    ru: { title: 'IELTS: учебники A1, A2, B1', text: 'Полный учебник и итоговый тест на каждый уровень. Словарь разбит по уровням и темам.' },
  },
  {
    id: '2026-11-11-squad-radio',
    date: '2026-11-11',
    section: 'ielts',
    tab: 'ielts_course',
    kk: { title: 'SQUAD Radio', text: 'Ағылшынша подкасттар субтитрмен: тыңда және мәтінмен бірге оқы.' },
    ru: { title: 'SQUAD Radio', text: 'Подкасты на английском с субтитрами: слушай и читай текст вместе с ними.' },
  },
  {
    id: '2026-11-11-ielts-mock',
    date: '2026-11-11',
    section: 'ielts',
    tab: 'ielts_course',
    kk: { title: 'IELTS сынақ тесті', text: 'Толық Mock Test 1: Listening 40 және Reading 40 сұрақ, таймер мен band бағасы. Speaking емтихан алушысы дауыспен сөйлейді.' },
    ru: { title: 'Пробный тест IELTS', text: 'Полный Mock Test 1: Listening 40 и Reading 40 вопросов, таймер и оценка band. Экзаменатор Speaking говорит голосом.' },
  },
  {
    id: '2026-11-10-ielts-course',
    date: '2026-11-10',
    section: 'ielts',
    tab: 'ielts_course',
    kk: { title: 'IELTS курсы A1 → C2', text: 'Жаңа авторлық курс: деңгейлер, тренажерлар және AI емтихан алушы.' },
    ru: { title: 'Курс IELTS A1 → C2', text: 'Новый авторский курс: уровни, тренажёры и AI-экзаменатор.' },
  },
  {
    id: '2026-11-10-learn-map',
    date: '2026-11-10',
    section: 'subjects',
    tab: 'subjects',
    kk: { title: 'Пәндер ойын картасы ретінде', text: 'Сабақтар картада, ҰБТ калькуляторы мен периодтық кесте қосылды. AI чат жылдамдады.' },
    ru: { title: 'Предметы в виде игровой карты', text: 'Уроки на карте, добавлены калькулятор ЕНТ и таблица Менделеева. AI-чат стал быстрее.' },
  },
  {
    id: '2026-11-09-unt-hub',
    date: '2026-11-09',
    section: 'unt',
    tab: 'unt_class',
    kk: { title: 'ҰБТ бөлімі және жауап парағы', text: 'Сынақ ҰБТ нағыз жауап парағы сияқты, апталық сынақтар және оқуға түсу мүмкіндігі.' },
    ru: { title: 'Раздел ЕНТ и бланк ответов', text: 'Пробное ЕНТ как на настоящем бланке ответов, еженедельные тесты и шанс поступления.' },
  },
  {
    id: '2026-11-09-pro',
    date: '2026-11-09',
    section: 'pro',
    tab: 'subscription',
    kk: { title: 'Pro жазылым және Kaspi төлемі', text: 'Тегін және Pro жоспарлар пайда болды. Pro-ны Kaspi арқылы төлеуге болады.' },
    ru: { title: 'Подписка Pro и оплата Kaspi', text: 'Появились бесплатный и Pro тарифы. Pro можно оплатить через Kaspi.' },
  },
  {
    id: '2026-11-08-subjects',
    date: '2026-11-08',
    section: 'subjects',
    tab: 'subjects',
    kk: { title: '«Оқу орталығы»: 16 пән', text: 'Әр пәнге қысқа сабақтар, тексерілген видеосабақтар және тақырып тесттері.' },
    ru: { title: '«Учебный центр»: 16 предметов', text: 'По каждому предмету короткие уроки, проверенные видеоуроки и тесты по темам.' },
  },
  {
    id: '2026-11-05-trainer',
    date: '2026-11-05',
    section: 'trainer',
    tab: 'trainer',
    kk: { title: 'Жаңа «Тренажер» бөлімі', text: 'Жеке тренажер бөлімі және Қазақстан тарихы бойынша 958 жаңа сұрақ.' },
    ru: { title: 'Новый раздел «Тренажёр»', text: 'Отдельный раздел тренажёров и 958 новых вопросов по истории Казахстана.' },
  },
  {
    id: '2026-11-05-unt-class',
    date: '2026-11-05',
    section: 'unt',
    tab: 'unt_class',
    kk: { title: 'ҰБТ сыныбы', text: 'Бордағы сабақтар, сабақ кестесі және сыныптастармен жекпе-жек.' },
    ru: { title: 'Класс ЕНТ', text: 'Уроки на доске, расписание и дуэли с одноклассниками.' },
  },
  {
    id: '2026-11-01-ali-ai',
    date: '2026-11-01',
    section: 'ai',
    kk: { title: 'Али AI тьюторы', text: 'Әр жауап берілген сұрақтың астында Али AI: суретпен түсіндіреді және дауыстап оқиды.' },
    ru: { title: 'AI-тьютор Али', text: 'Под каждым отвеченным вопросом Али AI: объясняет с картинками и читает вслух.' },
  },
  {
    id: '2026-11-01-history-book',
    date: '2026-11-01',
    section: 'library',
    tab: 'library',
    kk: { title: 'Қазақстан тарихы кітабы толық', text: 'Кітапханада IV–VIII бөлімдер аяқталды, әр бөлімге қорытынды комикс қосылды.' },
    ru: { title: 'Книга по истории Казахстана готова', text: 'В библиотеке дописаны части IV–VIII, к каждой части добавлен комикс-повторение.' },
  },
  {
    id: '2026-11-01-flow',
    date: '2026-11-01',
    section: 'flow',
    tab: 'flow',
    kk: { title: 'SQUAD FLOW жаңарды', text: 'Flow қайта жасалды: бес түрлі жазба, лента қайтадан нағыз жүйемен жұмыс істейді.' },
    ru: { title: 'SQUAD FLOW обновлён', text: 'Flow переделан: пять видов постов, лента снова работает на настоящем движке.' },
  },
  {
    id: '2026-11-01-sign-in',
    date: '2026-11-01',
    section: 'account',
    kk: { title: 'Телефоннан кіру оңайлады', text: 'Жаңа кіру беті, алты кейіпкер және тіркелгеннен кейін кейіпкер таңдау.' },
    ru: { title: 'Вход с телефона стал проще', text: 'Новый экран входа, шесть героев и выбор героя после регистрации.' },
  },
];

const SEEN_KEY = 'sq_whats_new_seen_v1';
const SEEN_EVENT = 'sq:whats-new-seen';

/** Id of the newest entry the student has already seen on this device, or null. */
export function readSeenId(): string | null {
  try {
    return localStorage.getItem(SEEN_KEY);
  } catch {
    return null;
  }
}

export function markAllSeen() {
  try {
    if (CHANGELOG[0]) localStorage.setItem(SEEN_KEY, CHANGELOG[0].id);
  } catch {}
  window.dispatchEvent(new Event(SEEN_EVENT));
}

/** Entries newer than the last one seen. A first visit counts as «all new». */
export function unseenCount(seenId: string | null = readSeenId()): number {
  if (!seenId) return CHANGELOG.length;
  const at = CHANGELOG.findIndex((entry) => entry.id === seenId);
  return at < 0 ? CHANGELOG.length : at;
}

export function onSeenChange(fn: () => void) {
  window.addEventListener(SEEN_EVENT, fn);
  window.addEventListener('storage', fn);
  return () => {
    window.removeEventListener(SEEN_EVENT, fn);
    window.removeEventListener('storage', fn);
  };
}
