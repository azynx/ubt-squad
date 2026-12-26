import { SUBJECT_REGISTRY } from './registry';
import { OFFICIAL_SPECIFICATIONS } from './specifications';
import type { OfficialSpecification } from './types';

export function evaluationDate(asOf: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(asOf) || !Number.isFinite(Date.parse(asOf)) ||
      new Date(asOf).toISOString().slice(0,10) !== asOf) throw new Error('Invalid curriculum evaluation date');
  return asOf;
}
/** Archived versions remain addressable for historical receipts, never active generation. */
export function specification(id: string, versions = OFFICIAL_SPECIFICATIONS) {
  return versions.find(s => s.id === id);
}
export function isActiveSpecification(s: OfficialSpecification, asOf: string) {
  evaluationDate(asOf);
  return s.status === 'active' && s.effectiveFrom <= asOf.slice(0,4) &&
    (!s.activeUntil || asOf <= s.activeUntil);
}
export function activeSpecification(subjectId: string, asOf: string, versions = OFFICIAL_SPECIFICATIONS) {
  const subject = SUBJECT_REGISTRY.find(s => s.id === subjectId);
  const pinned = subject && specification(subject.activeSpecId, versions);
  return pinned && isActiveSpecification(pinned, asOf) ? pinned : undefined;
}
export const officialTopics = (versions = OFFICIAL_SPECIFICATIONS) => versions.flatMap(s => s.sections.flatMap(section => section.topics));
