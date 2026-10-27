import type { LandingLanguage } from "./landingCopy";

export type ChapterArt = "history" | "math" | "physics" | "squad";

export interface Chapter {
  art: ChapterArt;
  title: [string, string];
  body: string;
  hud: [string, string];
  cta: string;
  caption?: string;
}

/*
 * Copy for the v2 landing: scroll chapters, steps, sticker index, margin notes.
 * Every line describes a feature that exists in the product today.
 */
export const landingStory: Record<
  LandingLanguage,
  {
    notes: { free: string; demo: string; start: string; together: string; mark: string; noScore: string };
    marquee: string[];
    marquee2: string[];
    chaptersKicker: string;
    chaptersTitle: string;
    chapters: Chapter[];
    stepsKicker: string;
    stepsTitle: string;
    steps: { tag: string; title: string; body: string }[];
    stepUi: {
      subjects: string[];
      question: string;
      mistakeTitle: string;
      mistakeBody: string;
      sample: string;
    };
    squadWord: string;
    squadAvatarsNote: string;
    scroll: string;
  }
> = {
  kk: {
    notes: {
      free: "тегін!",
      demo: "демо · ешнәрсе сақталмайды",
      start: "осыдан баста",
      together: "бірге оңайырақ",
      mark: "бір белгі — бір қадам",
      noScore: "балл уәде етпейміз — жол көрсетеміз",
    },
    marquee: ["ТҮСІН", "БЕЛГІЛЕ", "БІРГЕ", "ҰБТ 2026", "SQUAD", "ҚАТЕМЕН ЖҰМЫС", "MOCK ҰБТ"],
    marquee2: ["ТАРИХ", "МАТСАУАТ", "ФИЗИКА", "ENGLISH", "ОҚУ САУАТТЫЛЫҒЫ", "БІРГЕ ОҚУ БӨЛМЕСІ"],
    chaptersKicker: "Төрт әлем · бір бланк",
    chaptersTitle: "Айналдыр. Әр пән — өз әлемі.",
    chapters: [
      {
        art: "history",
        title: ["Қазақстан", "тарихы"],
        body: "Ұлы даладан Тәуелсіздікке дейін: дәуірлер, тұлғалар, деректер. Тақырып бойынша тест жаттығулары және Әлидің авторлық курсы.",
        hud: ["ПӘН // 01", "ДӘУІР // 4"],
        cta: "Тарихты ашу",
        caption: "Керей хан · көркем реконструкция",
      },
      {
        art: "math",
        title: ["Матсауат", "логикасы"],
        body: "Пайыз, диаграмма, тізбек, ықтималдық. Әр есептің қадамдық түсіндірмесі бар — жаттап емес, түсініп шеш.",
        hud: ["ПӘН // 02", "15% × 240 = 36"],
        cta: "Есеп шығару",
      },
      {
        art: "physics",
        title: ["Физика", "оқиғада"],
        body: "PROJECT ZERO: NEXUS қаласын механика заңдарымен құтқар. Әр тарауда түсіндірме мен тексеру бар.",
        hud: ["STORY // MECHANICS", "p = m · v"],
        cta: "Story-ге кіру",
        caption: "PROJECT ZERO · NEXUS",
      },
      {
        art: "squad",
        title: ["Бірге", "дайындал"],
        body: "Сквад аш, кодпен достарыңды шақыр. Бейне бөлмеде бірге отыр, чатта талда, досыңа сұрақ жібер.",
        hud: ["SQUAD // ROOM", "LIVE · TIMER"],
        cta: "Сквад құру",
      },
    ],
    stepsKicker: "Қалай жұмыс істейді",
    stepsTitle: "Үш қадам. Күн сайын.",
    steps: [
      { tag: "1-қадам", title: "Пәніңді таңда", body: "Міндетті және бейіндік пәндер, 2026 спецификациясы бойынша тақырыптар." },
      { tag: "2-қадам", title: "Сұрақпен жаттық", body: "Белгіле, тексер, түсіндірмесін оқы. Жауаптар аккаунтыңа сақталады." },
      { tag: "3-қадам", title: "Қатеңді талда", body: "Қате жауаптар қателер банкіне түседі — кейін қайта шешесің." },
    ],
    stepUi: {
      subjects: ["Қазақстан тарихы", "Матсауат", "Оқу сауаттылығы"],
      question: "240 санының 15%-ы?",
      mistakeTitle: "Қате: 1456 → дұрысы 1465",
      mistakeBody: "Қазақ хандығы · қайта шешу",
      sample: "интерфейс мысалы",
    },
    squadWord: "SQUAD",
    squadAvatarsNote: "тіркелгенде аватар таңдайсың",
    scroll: "айналдыр",
  },
  ru: {
    notes: {
      free: "бесплатно!",
      demo: "демо · ничего не сохраняется",
      start: "начни отсюда",
      together: "вместе легче",
      mark: "одна отметка — один шаг",
      noScore: "не обещаем баллы — показываем путь",
    },
    marquee: ["ПОЙМИ", "ОТМЕТЬ", "ВМЕСТЕ", "ЕНТ 2026", "SQUAD", "РАБОТА НАД ОШИБКАМИ", "MOCK ЕНТ"],
    marquee2: ["ИСТОРИЯ", "МАТГРАМОТНОСТЬ", "ФИЗИКА", "ENGLISH", "ГРАМОТНОСТЬ ЧТЕНИЯ", "КОМНАТА ДЛЯ УЧЁБЫ"],
    chaptersKicker: "Четыре мира · один бланк",
    chaptersTitle: "Листай. Каждый предмет — свой мир.",
    chapters: [
      {
        art: "history",
        title: ["История", "Казахстана"],
        body: "От Великой степи до Независимости: эпохи, личности, источники. Тесты по темам и авторский курс Али.",
        hud: ["ПРЕДМЕТ // 01", "ЭПОХИ // 4"],
        cta: "Открыть историю",
        caption: "Керей хан · художественная реконструкция",
      },
      {
        art: "math",
        title: ["Логика", "матграмотности"],
        body: "Проценты, диаграммы, последовательности, вероятность. У каждой задачи пошаговое объяснение — не зубри, а понимай.",
        hud: ["ПРЕДМЕТ // 02", "15% × 240 = 36"],
        cta: "Решать задачи",
      },
      {
        art: "physics",
        title: ["Физика", "в истории"],
        body: "PROJECT ZERO: спаси город NEXUS законами механики. В каждой главе есть объяснение и проверка.",
        hud: ["STORY // MECHANICS", "p = m · v"],
        cta: "Открыть Story",
        caption: "PROJECT ZERO · NEXUS",
      },
      {
        art: "squad",
        title: ["Готовься", "вместе"],
        body: "Создай сквад, пригласи друзей по коду. Сидите вместе в видеокомнате, разбирайте в чате, отправляйте друг другу вопросы.",
        hud: ["SQUAD // ROOM", "LIVE · TIMER"],
        cta: "Создать сквад",
      },
    ],
    stepsKicker: "Как это работает",
    stepsTitle: "Три шага. Каждый день.",
    steps: [
      { tag: "Шаг 1", title: "Выбери предмет", body: "Обязательные и профильные предметы, темы по спецификации 2026 года." },
      { tag: "Шаг 2", title: "Тренируйся на вопросах", body: "Отметь, проверь, прочитай объяснение. Ответы сохраняются в аккаунте." },
      { tag: "Шаг 3", title: "Разбери ошибки", body: "Неверные ответы попадают в банк ошибок — потом решишь заново." },
    ],
    stepUi: {
      subjects: ["История Казахстана", "Матграмотность", "Грамотность чтения"],
      question: "15% от 240?",
      mistakeTitle: "Ошибка: 1456 → верно 1465",
      mistakeBody: "Казахское ханство · решить снова",
      sample: "пример интерфейса",
    },
    squadWord: "SQUAD",
    squadAvatarsNote: "при регистрации выбираешь аватар",
    scroll: "листай",
  },
};

/** The avatar choices offered at registration (AuthModal). */
export const SQUAD_AVATARS = ["🐺", "🦅", "🦁", "🐆", "🐎", "⚡", "🚀", "🎯", "👑", "🎓"];
