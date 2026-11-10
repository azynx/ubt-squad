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

/** Old /learn/<subject> links (bookmarks, history) now land on the same subject in «Пәндер», with a clean URL. */
export function useSubjectHubRouting(_activeTab: string, setActiveTab: (tab: string) => void) {
  useEffect(() => {
    const subject = learnSubjectFromPath(window.location.pathname);
    if (!subject) return;
    window.history.replaceState({}, '', '/');
    navigateToSubject(subject, setActiveTab);
  }, [setActiveTab]);
}
