// Other students' profiles come from the server (server/publicProfiles.ts): users/{uid} holds
// the e-mail, so the Firestore rules let only its owner and the founder read that document.
import { apiFetch } from '../lib/apiFetch';

export interface PublicProfile {
  id: string;
  displayName: string;
  name: string;
  username: string;
  avatar: string;
  bio: string;
  statusText: string;
  selectedSubjects?: string[];
  createdAt?: string;
  xp: number;
  bestCombo: number;
  isVerified: boolean;
  verificationType?: string;
  verifiedAt?: string;
}

export interface WeeklyTopUser {
  id: string;
  name: string;
  weeklyXp: number;
}

async function read<T>(path: string): Promise<T> {
  const response = await apiFetch(`/api/profiles/${path}`);
  if (!response.ok) throw new Error(`Profiles request failed (${response.status})`);
  return response.json();
}

/** Null when there is no such profile; throws when the server cannot answer. */
export async function fetchPublicProfile(uid: string): Promise<PublicProfile | null> {
  return (await read<{ profile: PublicProfile | null }>(`user?id=${encodeURIComponent(uid)}`)).profile;
}

/** Null when nobody has this username; throws when the server cannot answer. */
export async function fetchPublicProfileByUsername(username: string): Promise<PublicProfile | null> {
  return (await read<{ profile: PublicProfile | null }>(`username?name=${encodeURIComponent(username)}`)).profile;
}

export async function fetchWeeklyTop(count: number): Promise<WeeklyTopUser[]> {
  return (await read<{ users: WeeklyTopUser[] }>(`leaderboard?limit=${count}`)).users;
}
