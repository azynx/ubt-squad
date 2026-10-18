import { useEffect } from 'react';

export function learnSubjectFromPath(pathname: string): string | null {
  const match = pathname.match(/^\/learn\/([a-zA-Z0-9_-]+)/);
  return match ? match[1] : null;
}

export function navigateToSubject(subjectId: string, setActiveTab?: (tab: string) => void) {
  window.history.pushState({}, '', `/learn/${subjectId}`);
  if (setActiveTab) {
    setActiveTab(`learn:${subjectId}`);
  }
}

export function useSubjectHubRouting(
  _activeTab: string,
  setActiveTab: (tab: string) => void
) {
  useEffect(() => {
    const handlePopState = () => {
      const subject = learnSubjectFromPath(window.location.pathname);
      if (subject) {
        setActiveTab(`learn:${subject}`);
      }
    };

    window.addEventListener('popstate', handlePopState);
    const initialSubject = learnSubjectFromPath(window.location.pathname);
    if (initialSubject) {
      setActiveTab(`learn:${initialSubject}`);
    }
    return () => window.removeEventListener('popstate', handlePopState);
  }, [setActiveTab]);
}
