import { useEffect } from 'react';

/** The subject «Пәндер» should open next (set by the dashboard, read once by SubjectsMain). */
export const OPEN_SUBJECT_KEY = 'ubt-open-subject';

export function learnSubjectFromPath(pathname: string): string | null {
  const match = pathname.match(/^\/learn\/([a-zA-Z0-9_-]+)/);
  return match ? match[1] : null;
}

/** Opens a subject's course in «Пәндер». The old «Ғаламдар» hub is gone. */
export function navigateToSubject(subjectId: string, setActiveTab?: (tab: string) => void) {
  try { sessionStorage.setItem(OPEN_SUBJECT_KEY, subjectId); } catch { /* storage blocked: the list opens instead */ }
  setActiveTab?.('subjects');
}

/** The topic sheet a course in «Пәндер» should open first (set by the knowledge map, read once). */
export const OPEN_TOPIC_KEY = 'ubt-open-topic';

/** Opens one official topic of a subject in «Пәндер»: its lessons, notes and test. */
export function navigateToTopic(subjectId: string, topicId: string, setActiveTab?: (tab: string) => void) {
  try { sessionStorage.setItem(OPEN_TOPIC_KEY, topicId); } catch { /* storage blocked: the course opens instead */ }
  navigateToSubject(subjectId, setActiveTab);
}

/** Reads and forgets the pending topic, if it belongs to this subject. */
export function takeOpenTopic(subjectId: string): string | null {
  try {
    const id = sessionStorage.getItem(OPEN_TOPIC_KEY);
    sessionStorage.removeItem(OPEN_TOPIC_KEY);
    return id && id.startsWith(`${subjectId}@`) ? id : null;
  } catch { return null; }
}

/** Old /learn/<subject> links (bookmarks, history) now land on the same subject in «Пәндер», with a clean URL. */
export function useSubjectHubRouting(_activeTab: string, setActiveTab: (tab: string) => void) {
  useEffect(() => {
    const subject = learnSubjectFromPath(window.location.pathname);
    if (!subject) return;
    window.history.replaceState({}, '', '/');
    navigateToSubject(subject, setActiveTab);
  }, [setActiveTab]);
}
