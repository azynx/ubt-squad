/**
 * Platform release notes («Жаңартулар» / «Что нового»).
 *
 * HOW TO ANNOUNCE A NEW UPDATE TO EVERY USER:
 * 1. Add a new object at the TOP (index 0) of `PLATFORM_UPDATES` with a unique `id`.
 * 2. Every signed-in user whose browser has not seen `PLATFORM_UPDATES[0].id`
 *    will automatically see the unread badge in the top bar and a one-time spotlight modal.
 */

export interface BilingualText {
  kk: string;
  ru: string;
}

export interface UpdateHighlight {
  emoji: string;
  title: BilingualText;
  text: BilingualText;
}

export interface PlatformUpdate {
  /** Unique stable id (e.g. "2026-11-22-subjects-academy"). Changing index-0 id notifies everyone once. */
  id: string;
  version: string;
  date: BilingualText;
  badge: BilingualText;
  title: BilingualText;
  summary: BilingualText;
  accent: string;
  stats?: { value: string; label: BilingualText }[];
  highlights: UpdateHighlight[];
  /** Optional app tab id to jump directly into the new feature. */
  ctaTab?: string;
  ctaLabel?: BilingualText;
}

export const PLATFORM_UPDATES: PlatformUpdate[] = [
  {
    id: '2026-11-22-subjects-academy',
    version: 'v2.6',
    date: { kk: '22 қараша 2026', ru: '22 ноября 2026' },
    badge: { kk: 'Үлкен жаңарту', ru: 'Большое обновление' },
    title: {
      kk: 'Пәндер академиясы 2026: барлық 16 пәнге толық конспект!',
      ru: 'Академия предметов 2026: полные конспекты по всем 16 предметам!',
    },
    summary: {
      kk: '«Пәндер» бөлімі толық жаңарды: енді ҰБТ-ның барлық 16 пәнінде ресми оқулықтар бойынша сапалы конспектілер, жаңа оқу студиясы және өзіңді тексеру режимі бар.',
      ru: 'Раздел «Предметы» полностью обновлён: теперь по всем 16 предметам ЕНТ доступны качественные конспекты по официальным учебникам, новая студия урока и режим самопроверки.',
    },
    accent: '#7ac70c',
    stats: [
      { value: '16', label: { kk: 'ҰБТ пәні', ru: 'предметов ЕНТ' } },
      { value: '349', label: { kk: 'толық конспект', ru: 'конспектов' } },
      { value: '73 232', label: { kk: 'тест сұрағы', ru: 'вопросов' } },
    ],
    highlights: [
      {
        emoji: '📚',
        title: { kk: 'Барлық 349 тақырыпқа ресми конспект', ru: 'Конспекты по всем 349 темам 2026' },
        text: {
          kk: 'Әр тақырыпта «ҰБТ-да жиі сұралады», формулалар, хронологиялық даталар, терминдер, талданған мысалдар мен «Есте сақта» блоктары бар.',
          ru: 'В каждой теме: ловушки ЕНТ, формулы, хронология, термины, разобранные примеры задач и блок «Запомни» по школьным учебникам.',
        },
      },
      {
        emoji: '✨',
        title: { kk: '4 жаңа пән нөлден толық қосылды', ru: '4 новых предмета с нуля до 100%' },
        text: {
          kk: 'Оқу сауаттылығы, Ағылшын тілі, Қазақ тілі және Қазақ әдебиеті — толық конспект, интерактивті мини-сабақтар және тест банкі.',
          ru: 'Грамотность чтения, Английский язык, Казахский язык и Казахская литература — конспекты, интерактивные мини-уроки и тесты.',
        },
      },
      {
        emoji: '🧠',
        title: { kk: 'Жаңа «Академия» студиясы және Active Recall', ru: 'Новая студия «Академия» и Active Recall' },
        text: {
          kk: 'Бөлімдер бойынша ыңғайлы мазмұн, іздеу, таңдаулыға сақтау, «Өзіңді тексер» (термин мен датаны жасырып тексеру) және Duolingo картасына 1 басумен ауысу.',
          ru: 'Структурированная программа по разделам, поиск, закладки, режим «Проверь себя» (скрытие терминов и дат) и переключение на карту Duolingo в 1 клик.',
        },
      },
      {
        emoji: '⚡',
        title: { kk: 'Мини-сабақта конспект көмегі және көпжауапты тест', ru: 'Шпаргалка в мини-уроках и мультивыбор ЕНТ' },
        text: {
          kk: 'Сабақ үстінде қиналсаң, жоғарыдан «Конспект» батырмасын ашып қарай аласың; комбо-серия мен бірнеше дұрыс жауапты ҰБТ сұрақтары қосылды.',
          ru: 'Прямо внутри мини-урока можно открыть шпаргалку-конспект без потери прогресса; добавлены комбо-серии и вопросы с несколькими ответами.',
        },
      },
    ],
    ctaTab: 'subjects',
    ctaLabel: { kk: 'Пәндерді ашу', ru: 'Открыть предметы' },
  },
  {
    id: '2026-11-18-ielts-mocks-memes',
    version: 'v2.5',
    date: { kk: '18 қараша 2026', ru: '18 ноября 2026' },
    badge: { kk: 'IELTS + Мемдер', ru: 'IELTS + Мемы' },
    title: {
      kk: 'IELTS 10 толық пробный тест және квиз-мемдер',
      ru: 'IELTS: 10 полных пробных тестов и квиз-мемы',
    },
    summary: {
      kk: 'IELTS бөлімінде 10 толық Mock Test жинағы, қатал Rex-бағалаушы және тест кезіндегі көңіл көтеретін дыбыстық мемдер іске қосылды.',
      ru: 'В разделе IELTS доступны все 10 полноценных Mock-тестов, строгий экзаменатор Rex и весёлые звуковые реакции-мемы во время тестов.',
    },
    accent: '#8e6cf0',
    highlights: [
      {
        emoji: '🎓',
        title: { kk: 'Барлық 10 IELTS Mock тесті дайын', ru: 'Все 10 IELTS Mock-тестов готовы' },
        text: {
          kk: 'Listening, Reading, Writing және Speaking бөлімдерімен толық емтихан симуляциясы.',
          ru: 'Полная симуляция экзамена с разделами Listening, Reading, Writing и Speaking.',
        },
      },
      {
        emoji: '😂',
        title: { kk: 'Жауаптан кейінгі мем-реакциялар', ru: 'Мем-реакции после ответов' },
        text: {
          kk: 'Қаласаң аккаунт мәзірінен кез келген уақытта қосып-өшіре аласың.',
          ru: 'Можно включать и выключать в любой момент в меню аккаунта.',
        },
      },
    ],
    ctaTab: 'ielts',
    ctaLabel: { kk: 'IELTS-қа өту', ru: 'Перейти в IELTS' },
  },
  {
    id: '2026-11-12-ielts-live-voice',
    version: 'v2.4',
    date: { kk: '12 қараша 2026', ru: '12 ноября 2026' },
    badge: { kk: 'AI Voice', ru: 'AI Voice' },
    title: {
      kk: 'IELTS Speaking бөлімінде табиғи Gemini дауысы',
      ru: 'Естественный голос Gemini в IELTS Speaking',
    },
    summary: {
      kk: 'Енді IELTS курсының барлық аудио және Speaking жаттығулары шынайы экзаменатор дауысымен сөйлейді.',
      ru: 'Все аудио и Speaking-тренажёры курса IELTS теперь звучат естественным голосом экзаменатора.',
    },
    accent: '#1cb0f6',
    highlights: [
      {
        emoji: '🎙️',
        title: { kk: 'Тірі диалог тәжірибесі', ru: 'Живая практика диалога' },
        text: {
          kk: 'Нағыз IELTS Speaking атмосферасына жақын дауыстық сұхбат.',
          ru: 'Голосовое интервью, максимально приближенное к реальному экзамену.',
        },
      },
    ],
    ctaTab: 'ielts',
    ctaLabel: { kk: 'Сынап көру', ru: 'Попробовать' },
  },
];

export const LATEST_UPDATE_ID = PLATFORM_UPDATES[0].id;
const SEEN_KEY = 'ubt-whats-new-seen-v1';

export function hasUnreadUpdate(): boolean {
  try {
    return localStorage.getItem(SEEN_KEY) !== LATEST_UPDATE_ID;
  } catch {
    return false;
  }
}

export function markLatestUpdateSeen(): void {
  try {
    localStorage.setItem(SEEN_KEY, LATEST_UPDATE_ID);
  } catch {
    /* ignore storage limits */
  }
}
