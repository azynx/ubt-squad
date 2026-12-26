import { ExamBlueprint } from '../../types/mockUnt';

export const DEFAULT_EXAM_BLUEPRINT: ExamBlueprint = {
  id: 'blueprint-unt-standard-2025',
  title: 'ҰБТ 2025/2026 Ұлттық форматы (120 сұрақ / 140 балл)',
  version: 1,
  totalQuestions: 120,
  maxScore: 140,
  timeLimitMinutes: 240, // 4 hours
  isActive: true,
  sections: [
    {
      subjectId: 'history',
      subjectName: 'Қазақстан тарихы',
      questionCount: 20,
      order: 1,
      isProfile: false,
      scoringRule: 'single_1pt',
      maxScore: 20,
      difficultyDistribution: { easy: 8, medium: 9, hard: 3 },
      topicDistribution: {
        'Ежелгі Қазақстан': 5,
        'Орта ғасырлар & Қазақ хандығы': 8,
        'Жаңа заман & XX ғасыр': 7
      }
    },
    {
      subjectId: 'math_literacy',
      subjectName: 'Математикалық сауаттылық',
      questionCount: 10,
      order: 2,
      isProfile: false,
      scoringRule: 'single_1pt',
      maxScore: 10,
      difficultyDistribution: { easy: 4, medium: 4, hard: 2 },
      topicDistribution: {
        'Логика және заңдылықтар': 4,
        'Диаграмма және графиктер': 3,
        'Өмірлік есептер мен пайыздар': 3
      }
    },
    {
      subjectId: 'reading_literacy',
      subjectName: 'Оқу сауаттылығы',
      questionCount: 10,
      order: 3,
      isProfile: false,
      scoringRule: 'single_1pt',
      maxScore: 10,
      difficultyDistribution: { easy: 4, medium: 4, hard: 2 },
      topicDistribution: {
        'Мәтін идеясы мен фактілер': 4,
        'Қорытынды жасау және сараптама': 3,
        'Сөз мәнмәтіні': 3
      }
    },
    {
      subjectId: 'math', // Default profile 1 (replaced dynamically by student's chosen profile subject 1)
      subjectName: '1-ші Профильдік пән',
      questionCount: 40,
      order: 4,
      isProfile: true,
      profileSlot: 1,
      scoringRule: 'multi_2pt',
      maxScore: 50,
      difficultyDistribution: { easy: 15, medium: 18, hard: 7 }
    },
    {
      subjectId: 'cs', // Default profile 2 (replaced dynamically by student's chosen profile subject 2)
      subjectName: '2-ші Профильдік пән',
      questionCount: 40,
      order: 5,
      isProfile: true,
      profileSlot: 2,
      scoringRule: 'multi_2pt',
      maxScore: 50,
      difficultyDistribution: { easy: 15, medium: 18, hard: 7 }
    }
  ],
  createdAt: '2025-01-01T00:00:00.000Z',
  updatedAt: new Date().toISOString()
};
