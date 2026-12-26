import type { LearningUnit } from './types';

export const SEED_LEARNING_UNITS: LearningUnit[] = [
  {
    id: 'seed_math_kk_1',
    version: 1,
    logicalId: 'seed_math_kk_1',
    subjectId: 'math',
    specId: 'spec_math',
    officialTopicId: 'topic_1',
    skillId: 'skill_1',
    action: 'learn',
    recipeAction: 'explain',
    proofType: 'understand',
    language: 'kk',
    contentType: 'single_select',
    content: {
      title: 'Математика негіздері',
      body: 'Түсіндірме',
      options: [{ id: 'A', text: '1' }, { id: 'B', text: '2' }],
      correctAnswerIds: ['A']
    },
    difficulty: 'medium',
    sourceType: 'authored',
    status: 'published',
    createdAt: '2026-01-01T00:00:00Z',
    validation: {
      pipeline: 'test',
      checks: []
    }
  }
];
