export interface StudyProfile {
  userId: string;
  language: 'kk' | 'ru';
  selectedSubjects: string[];
  daysPerWeek?: number;
  availableMinutesPerDay?: number;
  goal?: number;
  examDate?: string;
  [key: string]: any;
}

export function studyDate(): string {
  return new Date().toISOString().slice(0, 10);
}

export function selectedStudySubjects(profile: any): string[] {
  return profile?.selectedSubjects || ['history', 'math_literacy'];
}

export function relevantMockScores(mockScores: any[] = [], _subjectIds?: string[]): any[] {
  return Array.isArray(mockScores) ? mockScores : [];
}

export function validateStudyProfile(data: any, uid: string): StudyProfile {
  if (!data || typeof data !== 'object') {
    return {
      userId: uid,
      language: 'kk',
      selectedSubjects: ['history', 'math_literacy']
    };
  }
  return {
    ...data,
    userId: uid,
    language: data.language === 'ru' ? 'ru' : 'kk',
    selectedSubjects: Array.isArray(data.selectedSubjects) ? data.selectedSubjects : ['history', 'math_literacy']
  };
}

export function buildStudyWeek(
  profile: StudyProfile,
  _events: any[],
  _date: string
): any {
  return {
    profile,
    days: []
  };
}
