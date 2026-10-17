export function isoTimestamp(value: any): string {
  if (!value) return new Date().toISOString();
  if (typeof value === 'string') return value;
  if (value instanceof Date) return value.toISOString();
  if (typeof value.toDate === 'function') return value.toDate().toISOString();
  return new Date().toISOString();
}

export function adaptStudyEvidence(uid: string, events: any[] = [], exams: any[] = []) {
  return {
    uid,
    events: events || [],
    exams: exams || []
  };
}
