export type HubLanguage = 'kk' | 'ru';

export type Localized = {
  kk: string;
  ru: string;
};

export type UnitContent = Record<string, any>;

export interface LearningUnit {
  id: string;
  version: number;
  logicalId: string;
  subjectId: string;
  specId: string;
  officialTopicId: string;
  skillId: string;
  action: string;
  recipeAction: string;
  proofType: string;
  language: 'kk' | 'ru';
  contentType: string;
  content: UnitContent;
  difficulty: string;
  sourceType: string;
  status: 'published' | 'archived' | 'needs_review';
  createdAt: string;
  validation: {
    pipeline: string;
    checks: string[];
  };
  canonicalQuestionId?: string;
}

export interface LearningSessionResult {
  sessionId: string;
  unitIds: string[];
  submissions: Array<{
    unitId: string;
    responseTimeMs?: number;
    [key: string]: any;
  }>;
  [key: string]: any;
}
