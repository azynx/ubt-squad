import type { OmniActionTarget, OmniCopilotTrail, OmniLang, OmniReplyPayload } from './types';

export const OMNI_DESTINATIONS: Record<string, OmniActionTarget> = {
  dashboard: {
    tab: 'dashboard',
    labelKk: 'Басты бет',
    labelRu: 'Главная панель',
    hintKk: 'Күн миссиясы мен барлық пәндер осында.',
    hintRu: 'Миссия дня, слабые темы и твой общий прогресс.',
  },
  courses: {
    tab: 'courses',
    labelKk: 'Курстар мен тренажерлар',
    labelRu: 'Каталог курсов',
    hintKk: 'Барлық тегін және авторлық курстар каталогы.',
    hintRu: 'Единый каталог всех бесплатных и авторских курсов.',
  },
  python_course: {
    tab: 'python_course',
    labelKk: 'Python VIP Академиясы',
    labelRu: 'Python VIP Академия (IDE + Игры + ИИ)',
    hintKk: '8 әлем, 20 сабақ және тірі код редакторы.',
    hintRu: '8 миров, 20 уроков, живой редактор кода, игры и ИИ.',
  },
  ielts_course: {
    tab: 'ielts_course',
    labelKk: 'IELTS · A1 → C2 & AI Қоңырау',
    labelRu: 'IELTS · A1 → C2 и ИИ-звонки',
    hintKk: 'Рекс, Мия және Грантпен сөйлесу және A1→C2 курсы.',
    hintRu: 'Голосовой ИИ-спарринг с Рексом, Мией, Грантом и кембриджские моки.',
  },
  sat_prep: {
    tab: 'sat_prep',
    labelKk: 'SAT Дайындық',
    labelRu: 'SAT · Подготовка',
    hintKk: 'Ағылшынша SAT математика, графиктер және пробник.',
    hintRu: 'Интерактивные графики, 3D-фигуры, модули и адаптивный пробник SAT.',
  },
  idioms: {
    tab: 'idioms',
    labelKk: 'Идиомалар зертханасы',
    labelRu: 'Идиомы (120+ выражений)',
    hintKk: 'IELTS және ағылшын тіліндегі 120+ пайдалы идиома.',
    hintRu: 'Фразовые выражения и идиомы для IELTS и свободного общения.',
  },
  mock_unt: {
    tab: 'mock_unt',
    labelKk: 'Пробный ҰБТ',
    labelRu: 'Пробный ЕНТ (140 баллов)',
    hintKk: '120 сұрақ, 2 балдық профильдік сұрақтар және толық талдау.',
    hintRu: 'Боевые пробники по всем 16 предметам, включая сложные 2-балльные вопросы.',
  },
  unt_class: {
    tab: 'unt_class',
    labelKk: 'ҰБТ Сыныбы',
    labelRu: 'Класс ЕНТ и Дуэли',
    hintKk: 'Мұғаліммен сабақ, кесте және онлайн жекпе-жек.',
    hintRu: 'Уроки с куратором, расписание и тематические дуэли.',
  },
  trainer: {
    tab: 'trainer',
    labelKk: 'Тренажер & Блиц',
    labelRu: 'Тренажёр и Блиц 60 сек',
    hintKk: 'Хронология, дата ↔ оқиға, 60 секундтық блиц.',
    hintRu: 'Быстрые забеги на даты, термины, личности и 60-секундный блиц.',
  },
  subjects: {
    tab: 'subjects',
    labelKk: 'Оқу орталығы · Пәндер',
    labelRu: 'Учебный центр · Предметы',
    hintKk: 'Барлық 16 мектеп пәні бойынша тақырыптар мен конспект.',
    hintRu: 'Полные конспекты и уроки по всем школьным предметам ЕНТ.',
  },
  history: {
    tab: 'history',
    labelKk: 'Қазақстан тарихы',
    labelRu: 'История Казахстана',
    hintKk: 'Дәуірлер бойынша тесттер мен маңызды даталар.',
    hintRu: 'Тематические тесты и даты от саков до Независимости.',
  },
  math: {
    tab: 'math',
    labelKk: 'Математикалық сауаттылық',
    labelRu: 'Математическая грамотность',
    hintKk: 'Логика, мәтіндік есептер және графиктер.',
    hintRu: 'Логика, проценты, вероятности и быстрые приёмы решения.',
  },
  mistakes: {
    tab: 'mistakes',
    labelKk: 'Қателер банкі',
    labelRu: 'Банк ошибок',
    hintKk: 'Бұрын қателескен сұрақтарды қайталап, +бал жина.',
    hintRu: 'Все твои прошлые промахи в тестах — разбери и закрой пробелы.',
  },
  feynman: {
    tab: 'feynman',
    labelKk: 'Фейнман әдісі',
    labelRu: 'Метод Фейнмана',
    hintKk: 'Тақырыпты өз сөзіңмен түсіндіріп, ИИ бағалауын ал.',
    hintRu: 'Объясни тему простыми словами и получи разбор от ИИ.',
  },
  library: {
    tab: 'library',
    labelKk: 'Кітапхана & Комикстер',
    labelRu: 'Библиотека SQUAD',
    hintKk: 'Авторлық кітаптар, PDF-тер және комикстер.',
    hintRu: 'Книги от авторов SQUAD, разборы и комиксы.',
  },
  squad_planner: {
    tab: 'squad_planner',
    labelKk: 'Оқу жоспары',
    labelRu: 'Умный План подготовки',
    hintKk: 'Емтиханға дейінгі апталық жоспар мен мақсаттар.',
    hintRu: 'Пошаговый график тем и задач до дня экзамена.',
  },
  progress: {
    tab: 'progress',
    labelKk: 'Прогресс & Статистика',
    labelRu: 'Прогресс и Статистика',
    hintKk: 'Дәлдік графигі, XP және деңгейлер картасы.',
    hintRu: 'Графики точности, рейтинг и динамика твоих баллов.',
  },
  school: {
    tab: 'school',
    labelKk: 'SQUAD Мектебі · 2D & Саябақ',
    labelRu: 'Школа SQUAD 2D и Парк игр',
    hintKk: 'Онлайн мектеп, дискотека, зертхана, SQUAD Run және сынып ойындары.',
    hintRu: '2D-кампус с друзьями, дискотека, лаборатория, раннер и мини-игры.',
  },
  clans: {
    tab: 'clans',
    labelKk: 'Кландар мен Лига',
    labelRu: 'Кланы и Лига',
    hintKk: 'Өз кланыңмен лига рейтингінде көтеріл.',
    hintRu: 'Вступай в клан и соревнуйся в еженедельной лиге.',
  },
  battle: {
    tab: 'battle',
    labelKk: 'Достар шайқасы',
    labelRu: 'Битва друзей',
    hintKk: 'Досыңмен білім дуэліне шық.',
    hintRu: 'Вызови друга на интеллектуальную дуэль.',
  },
  study: {
    tab: 'study',
    labelKk: 'Бірге оқу (Помодоро + Қоңырау)',
    labelRu: 'Учиться вместе (Таймер и Видео)',
    hintKk: '25/5 фокус-таймер және сквадпен бірге оқу бөлмесі.',
    hintRu: 'Комната фокуса 25/5 и совместная учёба со сквадом.',
  },
  flow: {
    tab: 'flow',
    labelKk: 'SQUAD FLOW',
    labelRu: 'SQUAD FLOW (Лента)',
    hintKk: 'Қысқа видеолар, лайфхактар және сұрақтар лентасы.',
    hintRu: 'Живая лента коротких постов, видео и фишек для подготовки.',
  },
  subscription: {
    tab: 'subscription',
    labelKk: 'PRO Жазылым',
    labelRu: 'Подписка Pro',
    hintKk: 'Pro тарифтері және Kaspi арқылы белсендіру.',
    hintRu: 'Тарифы Pro и подключение полного доступа через Kaspi.',
  },
  squad_radio: {
    tab: 'squad_radio',
    labelKk: 'AI Радио · 3D Подкаст',
    labelRu: 'AI-Радио 3D и Фонк-мнемоника',
    hintKk: 'Дамир мен Айлин 3D-студияда тақырыпты талдайды, тікелей эфирге кіру бар.',
    hintRu: '3D подкаст с Дамиром и Айлин, кнопка «Ворваться в эфир» и фонк-биты.',
  },
  legends_gacha: {
    tab: 'legends_gacha',
    labelKk: 'Аңыздар Пагы (Gacha)',
    labelRu: 'Паки Легенд и 3v3 Битва',
    hintKk: 'Бустер-пактарды ашып, тарихи және ғылым аңыздарын жина.',
    hintRu: 'Открывай 3D бустер-паки с ханами и учёными и собирай 3v3 отряд.',
  },
};

interface NavRule {
  tab: string;
  patterns: string[];
}

const NAV_RULES: NavRule[] = [
  { tab: 'squad_radio', patterns: ['радио', 'подкаст', 'эфир', 'фонк', 'лоуфай', 'radio', 'podcast', 'phonk'] },
  { tab: 'legends_gacha', patterns: ['пак', 'гача', 'gacha', 'карточк', 'легенд', 'аңыздар', 'кейс', 'бустер'] },
  { tab: 'python_course', patterns: ['python', 'пайтон', 'питон', 'программир', 'бағдарламалау', 'кодинг'] },
  { tab: 'ielts_course', patterns: ['ielts', 'айлтс', 'звонок', 'рекс', 'мия', 'грант звон', 'speaking'] },
  { tab: 'sat_prep', patterns: ['sat', 'сат'] },
  { tab: 'idioms', patterns: ['идиом', 'idiom', 'фразов'] },
  { tab: 'mock_unt', patterns: ['пробн', 'пробник', 'сынақ', 'мокунт', 'mock', 'сдать ент', 'сдать ұбт', 'ент вариант'] },
  { tab: 'mistakes', patterns: ['ошиб', 'қателер', 'қатем', 'банк ошибок', 'банкі'] },
  { tab: 'school', patterns: ['школа', 'школу', '2д', '2d', 'мектеп', 'парк', 'саябақ', 'дискотек', 'раннер'] },
  { tab: 'feynman', patterns: ['фейнман', 'feynman'] },
  { tab: 'subscription', patterns: ['подпис', 'pro', 'про', 'тариф', 'жазылым', 'каспи', 'kaspi', 'купить'] },
  { tab: 'library', patterns: ['библиотек', 'кітапхан', 'книг', 'комикс', 'кітап'] },
  { tab: 'trainer', patterns: ['тренажер', 'тренажёр', 'блиц'] },
  { tab: 'history', patterns: ['история казахст', 'қазақстан тарих'] },
  { tab: 'math', patterns: ['матграм', 'матсауат', 'математическая грамот'] },
  { tab: 'subjects', patterns: ['предмет', 'пәндер', 'учебный центр', 'оқу орталығ'] },
  { tab: 'squad_planner', patterns: ['планер', 'план подгот', 'жоспар', 'расписан'] },
  { tab: 'progress', patterns: ['прогресс', 'статистик', 'мои баллы', 'рейтинг'] },
  { tab: 'clans', patterns: ['клан', 'лига', 'кландар'] },
  { tab: 'battle', patterns: ['битва', 'дуэл', 'шайқас'] },
  { tab: 'study', patterns: ['вместе', 'помодоро', 'таймер', 'бірге оқу'] },
  { tab: 'flow', patterns: ['flow', 'флоу', 'лента'] },
  { tab: 'courses', patterns: ['все курсы', 'каталог курс', 'курстар', 'курсы'] },
  { tab: 'dashboard', patterns: ['главн', 'басты бет', 'домой', 'дашборд'] },
];

const COMMAND_VERBS = [
  'открой',
  'открывай',
  'включи',
  'перейди',
  'переключи',
  'перекинь',
  'покажи',
  'где найти',
  'запусти',
  'где',
  'куда нажать',
  'как зайти',
  'как открыть',
  'хочу в',
  'хочу открыть',
  'аш',
  'ашшы',
  'қосып',
  'қос',
  'қайда',
  'көрсет',
  'қалай кір',
  'қайда басу',
  'өту',
  'қайдан таб',
  'open',
  'go to',
  'show me',
];

export function detectNavigationIntent(
  rawText: string,
): { target: OmniActionTarget; directCommand: boolean } | null {
  const norm = rawText.toLowerCase().replace(/[?!.,;:()«»"']/g, ' ').replace(/\s+/g, ' ').trim();
  if (!norm) return null;

  // Avoid stealing pure academic questions like "реши задачу из пробника" or "помоги с математикой"
  const isAcademicSolveRequest =
    /\b(реши|вычисли|упрости|найди x|найди корень|почему|объясни|түсіндір|есепте|шығар|кто такой|какая формула|в каком году)\b/.test(
      norm,
    );

  const hasNavVerb = COMMAND_VERBS.some((v) => norm.includes(v));
  const wordCount = norm.split(' ').length;

  for (const rule of NAV_RULES) {
    const matched = rule.patterns.some((p) => norm.includes(p));
    if (!matched) continue;

    // Pure question asking for content vs navigation
    if (isAcademicSolveRequest && !hasNavVerb) continue;

    // Trigger cleanly if the user used a navigation verb OR sent a short command phrase (1–3 words)
    if (hasNavVerb || wordCount <= 3) {
      const target = OMNI_DESTINATIONS[rule.tab];
      if (target) return { target, directCommand: true };
    }
  }

  return null;
}

export function buildInstantNavReply(target: OmniActionTarget, lang: OmniLang, userName?: string): OmniReplyPayload {
  const namePart = userName ? (lang === 'ru' ? `${userName}, ` : `${userName}, `) : '';
  if (lang === 'kk') {
    return {
      reply: `${namePart}қазір бәрін өзім реттеймін! Экранда «${target.labelKk}» бөлімін ашып жатырмын — ${target.hintKk}`,
      spokenShort: `Қазір «${target.labelKk}» бөлімін ашамын.`,
      navigateTo: target.tab,
      visual: null,
    };
  }
  return {
    reply: `${namePart}секунду, беру управление экраном на себя — открываю для тебя «${target.labelRu}». ${target.hintRu}`,
    spokenShort: `Открываю раздел «${target.labelRu}».`,
    navigateTo: target.tab,
    visual: null,
  };
}

/* ────────────────────── Session Trail for OmniCopilotPill ────────────────────── */

const TRAIL_KEY = 'sq_omni_trail_v1';
const TRAIL_EVENT = 'sq:omni-trail';

export function setCopilotTrail(target: OmniActionTarget): void {
  if (typeof window === 'undefined') return;
  const payload: OmniCopilotTrail = {
    tab: target.tab,
    labelKk: target.labelKk,
    labelRu: target.labelRu,
    ts: Date.now(),
  };
  try {
    sessionStorage.setItem(TRAIL_KEY, JSON.stringify(payload));
  } catch {
    // ignore
  }
  window.dispatchEvent(new CustomEvent(TRAIL_EVENT, { detail: payload }));
}

export function readCopilotTrail(): OmniCopilotTrail | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = sessionStorage.getItem(TRAIL_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as OmniCopilotTrail;
    // Expire automatically after 3 minutes so old pills don't stick forever
    if (!parsed?.tab || Date.now() - Number(parsed.ts) > 180_000) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function clearCopilotTrail(): void {
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.removeItem(TRAIL_KEY);
  } catch {
    // ignore
  }
  window.dispatchEvent(new CustomEvent(TRAIL_EVENT, { detail: null }));
}

export function onCopilotTrailChange(fn: (trail: OmniCopilotTrail | null) => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = (e: Event) => fn((e as CustomEvent<OmniCopilotTrail | null>).detail ?? readCopilotTrail());
  window.addEventListener(TRAIL_EVENT, handler);
  return () => window.removeEventListener(TRAIL_EVENT, handler);
}
// source of truth: main (squad-omni-1.0)
