export function isPublicPublishedQuestion(question: { status?: unknown; visibility?: unknown }): boolean {
  return question.status === 'published' && question.visibility === 'public';
}
