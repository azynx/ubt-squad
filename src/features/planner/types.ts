export const EVENT_CATEGORIES = [
  'school',
  'homework',
  'tutoring',
  'sport',
  'rest',
  'personal',
  'ubt',
  'unavailable'
] as const;

export type EventCategory = typeof EVENT_CATEGORIES[number];

export interface PlannerEvent {
  id: string;
  title: string;
  date: string;
  startMinute: number;
  duration: number;
  category: EventCategory;
  completedAt?: string;
  [key: string]: any;
}

export interface Goal {
  targetScore: number;
  examDate?: string;
  [key: string]: any;
}

export interface SelectedSubject {
  id: string;
  name: string;
}

export interface PlannerInputs {
  ownerId?: string;
  selectedSubjects?: SelectedSubject[];
  [key: string]: any;
}

export interface PlannerState {
  events: PlannerEvent[];
  [key: string]: any;
}
