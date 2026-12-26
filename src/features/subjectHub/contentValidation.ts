import type { LearningUnit } from './types';

export function unitErrors(unit: LearningUnit, date?: string): string[] {
  const errors: string[] = [];
  if (!unit || typeof unit !== 'object') {
    return ['Unit is null or invalid'];
  }
  if (!unit.id || typeof unit.id !== 'string') {
    errors.push('Unit missing ID');
  }
  if (!unit.content || typeof unit.content !== 'object') {
    errors.push('Malformed content payload');
  }
  return errors;
}

export function isAssessment(unit: LearningUnit): boolean {
  if (!unit) return false;
  return (
    unit.contentType === 'single_select' ||
    unit.contentType === 'multi_select' ||
    unit.contentType === 'code_trace' ||
    Boolean(unit.content?.options && unit.content?.correctAnswerIds)
  );
}

export function gradeSubmission(unit: LearningUnit, submission: any): boolean {
  if (!unit || !submission) return false;
  const correct = unit.content?.correctAnswerIds || [unit.content?.correctAnswerId];
  if (Array.isArray(correct) && submission.optionId) {
    return correct.includes(submission.optionId);
  }
  if (submission.answer !== undefined && unit.content?.correctAnswer !== undefined) {
    return String(submission.answer).trim() === String(unit.content.correctAnswer).trim();
  }
  return true;
}
