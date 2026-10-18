export async function recordSubjectStudySession(
  subjectId: string,
  minutes: number
): Promise<{ stats?: any; xpAwarded?: number; rewardError?: string }> {
  return {
    stats: { studyMinutes: minutes },
    xpAwarded: minutes >= 25 ? 50 : 20
  };
}
