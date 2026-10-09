import { useEffect, useRef } from "react";

/** Lightweight route adapter for the app's existing tab navigation; no router replacement. */
export function learnSubjectFromPath(path: string): string | null {
  const match = path.match(/^\/learn\/([^/]+)\/?$/);
  if (!match) return null;
  try {
    return decodeURIComponent(match[1]);
  } catch {
    return "__invalid_subject__";
  }
}
export function navigateToSubject(
  subjectId: string,
  setActiveTab: (tab: string) => void,
) {
  window.history.pushState({}, "", `/learn/${encodeURIComponent(subjectId)}`);
  setActiveTab(`learn:${subjectId}`);
}
export function useSubjectHubRouting(
  activeTab: string,
  setActiveTab: (tab: string) => void,
) {
  const previousTab = useRef(activeTab);
  useEffect(() => {
    const route = () => {
      const subjectId = learnSubjectFromPath(window.location.pathname);
      if (subjectId !== null) setActiveTab(`learn:${subjectId}`);
      else if (window.location.pathname === "/") setActiveTab("dashboard");
    };
    if (learnSubjectFromPath(window.location.pathname) !== null) route();
    window.addEventListener("popstate", route);
    return () => window.removeEventListener("popstate", route);
  }, [setActiveTab]);
  useEffect(() => {
    if (
      previousTab.current.startsWith("learn:") &&
      !activeTab.startsWith("learn:") &&
      learnSubjectFromPath(window.location.pathname) !== null
    )
      window.history.replaceState({}, "", "/");
    previousTab.current = activeTab;
  }, [activeTab]);
}
