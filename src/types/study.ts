export type StudyLanguage = 'kk' | 'ru';

export interface StudyProfile {
  userId: string;
  language: StudyLanguage;
  selectedSubjects: string[];
  configurationId?: string;
  daysPerWeek?: number;
  availableMinutesPerDay?: number;
  goal?: number;
  examDate?: string;
  pace?: 'steady' | 'intensive';
  [key: string]: any;
}
