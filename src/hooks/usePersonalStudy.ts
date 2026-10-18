import { useState } from 'react';
import type { DailyMission } from '../types';

export function usePersonalStudy(uid: string | undefined, selectedSubjects: string[] = []) {
  const [studyProfile, setStudyProfile] = useState<any>(null);
  const [studyLoading, setStudyLoading] = useState(false);
  const [studyError, setStudyError] = useState<string | null>(null);

  const dailyMission: DailyMission = {
    id: 'daily_mission',
    title: 'Күнделікті оқу миссиясы',
    target: 3,
    current: 0,
    rewardXp: 300,
    completed: false
  };

  const studySnapshot = {
    mockScores: []
  };

  const studyAnalytics: any[] = [];

  const saveStudyProfile = async (profile: any) => {
    setStudyProfile(profile);
    return profile;
  };

  return {
    studyProfile,
    studyLoading,
    studyError,
    dailyMission,
    studySnapshot,
    studyAnalytics,
    saveStudyProfile
  };
}
