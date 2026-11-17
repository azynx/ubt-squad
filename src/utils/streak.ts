/** Calendar day in Almaty (YYYY-MM-DD), the same clock the server uses for streaks. */
export const almatyDay = (offsetDays = 0): string =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Almaty' }).format(new Date(Date.now() + offsetDays * 86_400_000));

/**
 * The flame as the student should see it: the stored streak stays alive through today and
 * yesterday (they can still study today), and shows 0 once a whole day was missed.
 * The server writes `streak` and `lastStudyDate` on every rewarded study (server/trustedMutations.ts).
 */
export function liveStreak(data: { streak?: unknown; lastStudyDate?: unknown }): number {
  const stored = Math.max(0, Math.floor(Number(data.streak) || 0));
  const last = typeof data.lastStudyDate === 'string' ? data.lastStudyDate : '';
  if (!last) return 0;
  return last === almatyDay() || last === almatyDay(-1) ? stored : 0;
}
