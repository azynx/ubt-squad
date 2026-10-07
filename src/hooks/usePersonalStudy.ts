import { useCallback, useEffect, useMemo, useState } from "react";
import {
  watchPersonalStudy,
  savePersonalStudyProfile,
} from "../services/personalStudyService";
import {
  buildStudyWeek,
  computeStudyAnalytics,
  selectedStudySubjects,
  studyDate,
} from "../services/studyPlanEngine";
import {
  canonicalStudySubject,
  configuration,
} from "../data/study/subjectCatalog";
import type { StudyProfile, StudySnapshot } from "../types/study";
import type { DailyMission } from "../types";

const empty: StudySnapshot = {
  profile: null,
  events: [],
  sessions: [],
  mockScores: [],
  partial: false,
};
export function usePersonalStudy(
  uid: string | undefined,
  legacySubjects: string[] = [],
) {
  const [state, setState] = useState<{
    uid?: string;
    data: StudySnapshot;
    loading: boolean;
    error: string | null;
    profileReady: boolean;
  }>({ data: empty, loading: true, error: null, profileReady: false });
  const [open, setOpen] = useState(false),
    [revision, setRevision] = useState(0),
    [date, setDate] = useState(studyDate());
  useEffect(() => {
    const timer = setInterval(() => setDate(studyDate()), 30000);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    setOpen(false);
    setState({
      uid,
      data: empty,
      loading: !!uid,
      error: null,
      profileReady: false,
    });
    if (!uid) return;
    return watchPersonalStudy(
      uid,
      (data) =>
        setState({
          uid,
          data,
          loading: false,
          error: null,
          profileReady: true,
        }),
      (err) =>
        setState((prev) =>
          prev.uid === uid
            ? { ...prev, loading: false, error: err.message }
            : prev,
        ),
      {
        onProfile: (profile) =>
          setState((prev) =>
            prev.uid === uid
              ? { ...prev, data: { ...prev.data, profile }, profileReady: true }
              : prev,
          ),
        onError: () =>
          setState((prev) =>
            prev.uid === uid ? { ...prev, profileReady: false } : prev,
          ),
      },
    );
  }, [uid, revision]);
  const data = state.uid === uid ? state.data : empty,
    loading = state.uid !== uid || state.loading,
    error = state.uid === uid ? state.error : null;
  const subjectIds = useMemo(
    () =>
      data.profile
        ? selectedStudySubjects(data.profile)
        : [
            ...new Set([
              ...(configuration("standard")?.mandatorySubjectIds || []),
              ...legacySubjects
                .map((id) => canonicalStudySubject(id))
                .filter((id): id is string => !!id),
            ]),
          ],
    [data.profile, legacySubjects.join("|")],
  );
  const analytics = useMemo(
    () =>
      computeStudyAnalytics(uid || "", subjectIds, data.events, data.partial),
    [uid, subjectIds.join("|"), data.events, data.partial],
  );
  const week = useMemo(
    () =>
      data.profile
        ? buildStudyWeek(
            data.profile,
            data.events,
            data.sessions,
            new Date(date + "T12:00:00+05:00"),
            data.partial,
          )
        : [],
    [data, date],
  );
  const today = week[0];
  const dailyMission: DailyMission = {
    id: `study-${date}`,
    date,
    title:
      today?.kind === "adapted"
        ? "Деректерге негізделген жоспар"
        : "Бастапқы жоспар",
    tasks: today?.tasks || [],
    studyMinutesTarget: today?.totalMinutes || 0,
    studyMinutesCompleted:
      today?.tasks.reduce(
        (sum, t) =>
          sum + Math.min(t.studyMinutesCompleted, t.studyMinutesTarget),
        0,
      ) || 0,
    rewardXp: 300,
    completed:
      !!today?.tasks.length &&
      today.tasks.every(
        (t) =>
          t.questionsCompleted >= t.questionTarget &&
          t.studyMinutesCompleted >= t.studyMinutesTarget,
      ),
  };
  const save = useCallback(
    async (profile: StudyProfile) => {
      if (profile.userId !== uid) throw new Error("Study account changed");
      const checked = await savePersonalStudyProfile(profile);
      setState((prev) =>
        prev.uid === uid
          ? {
              ...prev,
              data: { ...prev.data, profile: checked },
              profileReady: true,
            }
          : prev,
      );
      setOpen(false);
      return checked;
    },
    [uid],
  );
  return {
    studyProfile: data.profile,
    studyProfileReady: state.uid === uid && state.profileReady,
    studyAnalytics: analytics,
    studyWeek: week,
    studySnapshot: data,
    studyLoading: loading,
    studyError: error,
    dailyMission,
    studyOnboardingOpen: open,
    openStudyOnboarding: () => setOpen(true),
    closeStudyOnboarding: () => setOpen(false),
    saveStudyProfile: save,
    reloadStudy: () => setRevision((n) => n + 1),
  };
}
