import {
  BarChart3,
  BookOpen,
  BookX,
  Brain,
  Calculator,
  CalendarDays,
  Compass,
  Crown,
  CreditCard,
  Dumbbell,
  Flame,
  GraduationCap,
  Home,
  Radio,
  School,
  Languages,
  Library,
  LayoutGrid,
  NotebookPen,
  Settings2,
  Shield,
  Sparkles,
  Terminal,
  Trophy,
  Users,
  Video,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { readUiLocale, setUiLocale } from '../../features/i18n/locale';

/** The content language. English is a layer over Kazakh, see features/i18n/locale.ts. */
export type ShellLanguage = 'kk' | 'ru';

export interface NavItem {
  id: string;
  kk: string;
  ru: string;
  icon: LucideIcon;
  /** Other activeTab values that should highlight this item. */
  aliases?: string[];
  counter?: 'mistakes' | 'challenges';
}

export interface NavGroup {
  id: string;
  kk: string;
  ru: string;
  items: NavItem[];
}

// Clear, scannable navigation architecture: every existing destination stays reachable with zero confusion.
export const NAV_GROUPS: NavGroup[] = [
  {
    id: 'home',
    kk: 'Бастау & ЖИ',
    ru: 'Старт и ИИ',
    items: [
      { id: 'dashboard', kk: 'Басты бет', ru: 'Главная', icon: Home },
      { id: 'ai_teacher', kk: 'ЖИ-Мұғалім · AI Teacher', ru: 'ИИ-Учитель · AI Teacher', icon: Brain, aliases: ['ai-teacher'] },
      { id: 'platform_guide', kk: '🧭 Гид · Қайда басу (PDF)', ru: '🧭 Гид · Куда нажать (PDF)', icon: Compass, aliases: ['guide'] },
      { id: 'omni', kk: 'SQUAD OMNI · ЖИ-Іздеу ✦', ru: 'SQUAD OMNI · ИИ-Поиск ✦', icon: Sparkles, aliases: ['squad_omni', 'astra'] },
    ],
  },
  {
    id: 'subjects_core',
    kk: 'Пәндер және СТ',
    ru: 'Предметы и СТ',
    items: [
      { id: 'courses', kk: 'Емтихандар мен курстар', ru: 'Экзамены и курсы', icon: GraduationCap, aliases: ['squad_story', 'story'] },
      { id: 'subjects', kk: 'Пәндер · Оқулық 5–11', ru: 'Пәндер · Учебники 5–11', icon: LayoutGrid },
      { id: 'st_curator', kk: '🔥 Сабақ тапсыру · РЕКС', ru: '🔥 Сдача темы · РЕКС', icon: Flame, aliases: ['st'] },
      { id: 'library', kk: 'Кітапхана', ru: 'Библиотека книг', icon: Library },
    ],
  },
  {
    id: 'exam_trainers',
    kk: 'Емтихандар мен жаттығулар',
    ru: 'Экзамены и тренажёры',
    items: [
      { id: 'unt_class', kk: 'Пробный ҰБТ (140 б.)', ru: 'Пробный ЕНТ (140 б.)', icon: School, aliases: ['mock_unt'] },
      { id: 'ielts_course', kk: 'IELTS · дайындық', ru: 'IELTS · подготовка', icon: Languages, aliases: ['idioms'] },
      { id: 'sat_prep', kk: 'SAT · Digital Prep', ru: 'SAT · подготовка', icon: NotebookPen },
      { id: 'trainer', kk: 'Блиц-тренажер', ru: 'Блиц-тренажёр', icon: Dumbbell },
      { id: 'history', kk: 'Қазақстан тарихы', ru: 'История Казахстана', icon: BookOpen },
      { id: 'math', kk: 'Матсауаттылық', ru: 'Матграмотность', icon: Calculator },
      { id: 'mistakes', kk: 'Қателер банкі', ru: 'Банк ошибок', icon: BookX, counter: 'mistakes' },
    ],
  },
  {
    id: 'authors',
    kk: 'IT және авторлық курстар',
    ru: 'IT и авторские курсы',
    items: [
      { id: 'python_course', kk: 'Python · 0 → ИИ & Ойын', ru: 'Python · 0 → Игры и ИИ', icon: Terminal, aliases: ['python'] },
      { id: 'ali_course', kk: 'Әли курсы · тарих', ru: 'Курс Али · история', icon: Crown },
    ],
  },
  {
    id: 'vip_media',
    kk: 'VIP · Медиа және Прогресс',
    ru: 'VIP · Медиа и Прогресс',
    items: [
      { id: 'squad_radio', kk: 'AI Радио · 3D VIP', ru: 'AI Радио · 3D VIP', icon: Radio, aliases: ['radio', 'podcast'] },
      { id: 'legends_gacha', kk: 'Аңыздар · Пактар 🃏', ru: 'Легенды · Паки 🃏', icon: Sparkles, aliases: ['gacha', 'cards', 'legends'] },
      { id: 'subscription', kk: 'VIP Жазылым 👑', ru: 'VIP Подписка 👑', icon: CreditCard },
      { id: 'progress', kk: 'Прогресс', ru: 'Прогресс', icon: BarChart3, aliases: ['knowledge_map'] },
      { id: 'squad_planner', kk: 'Оқу жоспары', ru: 'План учёбы', icon: CalendarDays },
    ],
  },
  {
    id: 'squad',
    kk: 'SQUAD Қауымдастығы',
    ru: 'Сквад и Друзья',
    items: [
      { id: 'team', kk: 'Менің сквадым', ru: 'Мой сквад', icon: Users, counter: 'challenges', aliases: ['chat', 'battle', 'challenges'] },
      { id: 'school', kk: 'SQUAD мектебі · 2D', ru: 'Школа SQUAD · 2D', icon: School },
      { id: 'clans', kk: 'Кландар мен лига', ru: 'Кланы и лига', icon: Shield },
      { id: 'study', kk: 'Бірге оқу (Қоңырау)', ru: 'Учиться вместе', icon: Video },
      { id: 'flow', kk: 'SQUAD FLOW', ru: 'SQUAD FLOW', icon: Zap, aliases: ['squad_flow'] },
      { id: 'championship', kk: 'Апталық чемпион', ru: 'Чемпион недели', icon: Trophy },
    ],
  },
  {
    id: 'manage',
    kk: 'Басқару',
    ru: 'Управление',
    items: [{ id: 'admin', kk: 'Сквадты басқару', ru: 'Управление сквадом', icon: Settings2 }],
  },
];

/** Mobile tab bar: four destinations plus the full menu. */
export const TAB_BAR: NavItem[] = [
  NAV_GROUPS[0].items[0],
  {
    id: 'courses',
    kk: 'Курстар',
    ru: 'Курсы',
    icon: GraduationCap,
    aliases: [
      ...NAV_GROUPS[1].items.flatMap((item) => [item.id, ...(item.aliases || [])]),
      ...NAV_GROUPS[2].items.flatMap((item) => [item.id, ...(item.aliases || [])]),
    ],
  },
  { id: 'st_curator', kk: 'СТ 🔥', ru: 'СТ 🔥', icon: Flame },
  { id: 'team', kk: 'Сквад', ru: 'Сквад', icon: Users, aliases: ['chat', 'battle', 'challenges', 'championship', 'clans', 'study'] },
];

export function isNavItemActive(item: NavItem, activeTab: string) {
  return activeTab === item.id || !!item.aliases?.includes(activeTab) || (item.id === 'courses' && activeTab.startsWith('learn:'));
}

const LANGUAGE_EVENT = 'ubt-language-change';

function readLanguage(): ShellLanguage {
  return readUiLocale() === 'ru' ? 'ru' : 'kk';
}

/** Interface language for the shell, shared with the public landing preference. */
export function useShellLanguage(): [ShellLanguage, (next: ShellLanguage) => void] {
  const [language, setLanguageState] = useState<ShellLanguage>(readLanguage);
  useEffect(() => {
    const sync = () => setLanguageState(readLanguage());
    window.addEventListener(LANGUAGE_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(LANGUAGE_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);
  const setLanguage = (next: ShellLanguage) => {
    setUiLocale(next);
  };
  return [language, setLanguage];
}
