export const examTabs = { IELTS: 'ielts_course', SAT: 'sat_prep', UNT: 'mock_unt' } as const;
export type Exam = keyof typeof examTabs;
