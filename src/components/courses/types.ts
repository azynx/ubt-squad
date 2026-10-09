export type CourseTheme = 'teal' | 'amber' | 'crimson' | 'violet' | 'emerald' | 'purple' | 'sky';

export type CourseBadgeVariant = 'free' | 'type' | 'level' | 'neutral' | 'highlight';

export interface CourseBadgeData {
  label: string;
  variant?: CourseBadgeVariant;
}

export interface CourseProgressData {
  completed: number;
  total: number;
  percent: number;
  label?: string; // e.g. "3 / 10 аяқталды" or "35% аяқталды"
  hasStarted?: boolean;
}

export type CourseFilterCategory = 'all' | 'story' | 'trainer' | 'simulator';

export interface FreeCourse {
  id: string;
  title: string;
  subtitle?: string;
  theme: CourseTheme;
  coverImage: string;
  historyAssetId?: string;
  coverAlt: string;
  badges: CourseBadgeData[];
  description: string;
  progress?: CourseProgressData;
  lessonCount: string;      // e.g. "12 chapters" or "10 тарау"
  estimatedTime: string;    // e.g. "7–10 мин" or "90 мин"
  difficulty: string;       // e.g. "A1 · Бастапқы" or "ҰБТ · Орта"
  ctaText: string;          // e.g. "Оқиғаны бастау" or "Хрониканы бастау"
  ctaContinueText?: string; // e.g. "Жалғастыру"
  secondaryInfo?: string;   // e.g. "Интерактивті оқиға · Дыбыстық әсерлер"
  category: CourseFilterCategory;
  isFeatured?: boolean;
  onAction: () => void;
}
