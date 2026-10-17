export function isPublicPublishedQuestion(q: any): boolean {
  if (!q) return false;
  return q.status === 'published' && (!q.visibility || q.visibility === 'public');
}
