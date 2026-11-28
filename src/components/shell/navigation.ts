import {
  BarChart3,
  BookOpen,
  BookX,
  Brain,
  Calculator,
  CalendarDays,
  Crown,
  CreditCard,
  Dumbbell,
  FileText,
  Globe2,
  GraduationCap,
  Home,
  Radio,
  School,
  Languages,
  Layers,
  Library,
  LayoutGrid,
  MessageSquare,
  Send,
  NotebookPen,
  Settings2,
  Shield,
  Sparkles,
  Swords,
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

// Every existing destination stays reachable; only grouping and labels changed.
export const NAV_GROUPS: NavGroup[] = [
  {
    id: 'home',
    kk: '',
    ru: '',
    items: [{ id: 'dashboard', kk: 'Басты бет', ru: 'Главная', icon: Home }],
  },
  {
    id: 'learn',
    kk: 'Оқу',
    ru: 'Учёба',
    items: [
      { id: 'omni', kk: 'SQUAD OMNI ✦', ru: 'SQUAD OMNI ✦', icon: Sparkles, aliases: ['squad_omni', 'astra'] },
      { id: 'squad_radio', kk: 'AI Радио · 3D VIP', ru: 'AI Радио · 3D VIP', icon: Radio, aliases: ['radio', 'podcast'] },
      { id: 'legends_gacha', kk: 'Аңыздар · Пактар 🃏', ru: 'Легенды · Паки 🃏', icon: Sparkles, aliases: ['gacha', 'cards', 'legends'] },
      { id: 'library', kk: 'Кітапхана', ru: 'Библиотека', icon: Library },
      { id: 'courses', kk: 'Курстар', ru: 'Курсы', icon: GraduationCap, aliases: ['squad_story', 'story'] },
      { id: 'subjects', kk: 'Оқу орталығы', ru: 'Учебный центр', icon: LayoutGrid },
      { id: 'trainer', kk: 'Тренажер', ru: 'Тренажёр', icon: Dumbbell },
      { id: 'history', kk: 'Қазақстан тарихы', ru: 'История Казахстана', icon: BookOpen },
      { id: 'math', kk: 'Матсауаттылық', ru: 'Матграмотность', icon: Calculator },
      { id: 'unt_class', kk: 'ҰБТ', ru: 'ЕНТ', icon: School, aliases: ['mock_unt'] },
      { id: 'microlessons', kk: 'Микро-сабақтар', ru: 'Микроуроки', icon: Layers },
      { id: 'feynman', kk: 'Фейнман әдісі', ru: 'Метод Фейнмана', icon: Brain },
      { id: 'idioms', kk: 'Идиомалар', ru: 'Идиомы', icon: Sparkles },
      { id: 'content', kk: 'Материалдар', ru: 'Материалы', icon: FileText },
    ],
  },
  {
    id: 'prep',
    kk: 'Дайындық',
    ru: 'Подготовка',
    items: [
      { id: 'subscription', kk: 'Жазылым', ru: 'Подписка', icon: CreditCard },
      { id: 'mistakes', kk: 'Қателер банкі', ru: 'Банк ошибок', icon: BookX, counter: 'mistakes' },
      { id: 'progress', kk: 'Прогресс', ru: 'Прогресс', icon: BarChart3, aliases: ['knowledge_map'] },
      { id: 'squad_planner', kk: 'Жоспар', ru: 'План', icon: CalendarDays },
    ],
  },
  {
    id: 'authors',
    kk: 'Авторлық курстар',
    ru: 'Авторские курсы',
    items: [
      { id: 'ali_course', kk: 'Әли курсы · тарих', ru: 'Курс Али · история', icon: Crown },
      { id: 'djt_course', kk: 'Алинұр · ДЖТ', ru: 'Алинур · ВИ', icon: Globe2, aliases: ['alinur_djt'] },
      { id: 'ielts_course', kk: 'IELTS · A1 → C2', ru: 'IELTS · A1 → C2', icon: Languages },
      { id: 'python_course', kk: 'Python · 0 → ИИ & Ойын', ru: 'Python · 0 → Игры и ИИ', icon: Terminal, aliases: ['python'] },
    ],
  },
  {
    id: 'world',
    kk: 'Халықаралық емтихандар',
    ru: 'Международные экзамены',
    items: [{ id: 'sat_prep', kk: 'SAT · дайындық', ru: 'SAT · подготовка', icon: NotebookPen }],
  },
  {
    id: 'squad',
    kk: 'SQUAD',
    ru: 'SQUAD',
    items: [
      { id: 'school', kk: 'SQUAD мектебі · 2D', ru: 'Школа SQUAD · 2D', icon: School },
      { id: 'team', kk: 'Біздің сквад', ru: 'Наш сквад', icon: Users },
      { id: 'clans', kk: 'Кландар мен лига', ru: 'Кланы и лига', icon: Shield },
      { id: 'study', kk: 'Бірге оқу', ru: 'Учиться вместе', icon: Video },
      { id: 'chat', kk: 'Сквад чаты', ru: 'Чат сквада', icon: MessageSquare },
      { id: 'battle', kk: 'Достар шайқасы', ru: 'Битва друзей', icon: Swords },
      { id: 'challenges', kk: 'Досқа тапсырма', ru: 'Задание другу', icon: Send, counter: 'challenges' },
      { id: 'championship', kk: 'Апталық чемпион', ru: 'Чемпион недели', icon: Trophy },
      { id: 'flow', kk: 'SQUAD FLOW', ru: 'SQUAD FLOW', icon: Zap, aliases: ['squad_flow'] },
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
  { id: 'courses', kk: 'Оқу', ru: 'Учёба', icon: GraduationCap, aliases: [...NAV_GROUPS[1].items.flatMap(item => [item.id, ...(item.aliases || [])]), 'sat_prep'] },
  { id: 'study', kk: 'Бірге', ru: 'Вместе', icon: Video },
  { id: 'team', kk: 'Сквад', ru: 'Сквад', icon: Users, aliases: ['chat', 'battle', 'challenges', 'championship', 'clans'] },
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
// source of truth: main (squad-omni-1.0)
