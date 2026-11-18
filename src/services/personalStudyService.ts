import {
  collection,
  doc,
  onSnapshot,
  query,
  where,
  limit,
  updateDoc,
  setDoc,
} from "firebase/firestore";
import { auth, db } from "../lib/firebase";
import { apiFetch } from "../lib/apiFetch";
import { validateStudyProfile, selectedStudySubjects } from "./studyPlanEngine";
import { studySubject } from "../data/study/subjectCatalog";
import { adaptStudyEvidence, isoTimestamp } from "./studyEvidenceAdapter";
import type {
  StudyProfile,
  StudySnapshot,
  StudySessionEvidence,
} from "../types/study";
import type { SquadMember } from "../types";

export function watchPersonalStudy(
  uid: string,
  onChange: (value: StudySnapshot) => void,
  onError: (error: Error) => void,
  profileObserver?: {
    onProfile: (profile: StudyProfile | null) => void;
    onError: () => void;
  },
): () => void {
  const bucket: {
    profile: StudyProfile | null;
    events: any[];
    exams: any[];
    sessions: StudySessionEvidence[];
  } = { profile: null, events: [], exams: [], sessions: [] };
  const ready = new Set<string>(),
    partial = new Set<string>();
  let disposed = false,
    failed = false;
  const emit = () => {
    if (disposed || failed || auth.currentUser?.uid !== uid || ready.size !== 4)
      return;
    const adapted = adaptStudyEvidence(uid, bucket.events, bucket.exams);
    onChange({
      profile: bucket.profile,
      ...adapted,
      sessions: bucket.sessions,
      partial: partial.size > 0,
    });
  };
  const error = (err: Error) => {
    if (!disposed && auth.currentUser?.uid === uid) {
      failed = true;
      onError(err);
    }
  };
  const subscriptions = [
    onSnapshot(
      doc(db, "users", uid, "studyProfiles", "current"),
      { includeMetadataChanges: true },
      (snap) => {
        if (
          disposed ||
          auth.currentUser?.uid !== uid ||
          snap.metadata.hasPendingWrites
        )
          return;
        // An empty cache does not prove that the server has no profile.
        if (!snap.exists() && snap.metadata.fromCache) return;
        try {
          bucket.profile = snap.exists()
            ? validateStudyProfile(snap.data(), uid)
            : null;
          profileObserver?.onProfile(bucket.profile);
          if (snap.metadata.fromCache) partial.add("profile");
          else partial.delete("profile");
          ready.add("profile");
          emit();
        } catch (e) {
          profileObserver?.onError();
          error(e as Error);
        }
      },
      (err) => {
        if (!disposed && auth.currentUser?.uid === uid) {
          profileObserver?.onError();
          error(err);
        }
      },
    ),
  ];
  for (const [key, name] of [
    ["events", "learningEvents"],
    ["exams", "examAttempts"],
    ["sessions", "studySessions"],
  ] as const) {
    subscriptions.push(
      onSnapshot(
        query(collection(db, name), where("userId", "==", uid), limit(2000)),
        { includeMetadataChanges: true },
        (snap) => {
          if (auth.currentUser?.uid !== uid) return;
          if (snap.metadata.fromCache && snap.empty) return;
          const values = snap.docs
            .filter((d) => !d.metadata.hasPendingWrites)
            .map((d) => ({ ...d.data(), id: d.id }));
          if (key === "sessions")
            bucket.sessions = values
              .filter(
                (v: any) =>
                  v.userId === uid &&
                  Number.isFinite(v.durationMinutes) &&
                  v.durationMinutes > 0,
              )
              .map((v: any) => ({
                id: v.id,
                userId: uid,
                subjectId: v.subjectId,
                durationMinutes: v.durationMinutes,
                timestamp: isoTimestamp(v.timestamp || v.createdAt),
              }));
          else bucket[key] = values;
          if (snap.size === 2000 || snap.metadata.fromCache) partial.add(key);
          else partial.delete(key);
          ready.add(key);
          emit();
        },
        error,
      ),
    );
  }
  return () => {
    disposed = true;
    subscriptions.forEach((unsubscribe) => unsubscribe());
  };
}
export async function savePersonalStudyProfile(
  profile: StudyProfile,
): Promise<StudyProfile> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error("Authentication required");
  const checked = validateStudyProfile(
    { ...profile, updatedAt: new Date().toISOString() },
    uid,
  );
  const profilePath = `users/${uid}/studyProfiles/current`;
  try {
    await setDoc(doc(db, profilePath), checked);
  } catch (error) {
    console.error(studyWriteDiagnostic("saveStudyProfile", profilePath, error));
    throw error;
  }
  if (auth.currentUser?.uid !== uid) throw new Error("Study account changed");
  // The acknowledged private profile is the source of truth. Legacy sync must
  // neither delay successful onboarding nor roll back the saved plan.
  void syncLegacySelectedSubjects(uid, checked);
  return checked;
}

async function syncLegacySelectedSubjects(uid: string, profile: StudyProfile) {
  if (auth.currentUser?.uid !== uid) return;
  try {
    await updateDoc(doc(db, "users", uid), {
      selectedSubjects: selectedStudySubjects(profile).map(
        (id) => studySubject(id)!.name.kk,
      ),
    });
  } catch (error) {
    console.warn(studyWriteDiagnostic("syncSelectedSubjects", `users/${uid}`, error));
  }
}

function studyWriteDiagnostic(operation: string, path: string, error: unknown) {
  const code = (error as { code?: unknown } | null)?.code;
  return { operation, path, code: typeof code === "string" ? code : "unknown" };
}
export async function recordSubjectStudySession(
  subjectId: string,
  minutes: number,
): Promise<{
  rewardError?: string;
  stats?: Partial<SquadMember>;
  xpAwarded?: number;
}> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error("Authentication required");
  if (
    !studySubject(subjectId) ||
    !Number.isInteger(minutes) ||
    minutes < 1 ||
    minutes > 120
  )
    throw new Error("Invalid study session");
  const ref = doc(collection(db, "studySessions"));
  await setDoc(ref, {
    id: ref.id,
    userId: uid,
    memberId: uid,
    subjectId,
    durationMinutes: minutes,
    mode: "custom",
    timestamp: new Date().toISOString(),
    createdAt: new Date().toISOString(),
  });
  if (auth.currentUser?.uid !== uid) throw new Error("Study account changed");
  // Existing trusted server remains the only reward writer. Evidence has already been saved.
  try {
    const response = await apiFetch("/api/learning/reward", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "study", sessionId: ref.id }),
    });
    if (
      !response.ok ||
      !response.headers.get("Content-Type")?.includes("application/json")
    )
      return { rewardError: "Session saved; reward acknowledgement failed" };
    const result = await response.json();
    if (auth.currentUser?.uid !== uid)
      return { rewardError: "Study account changed" };
    return { stats: result.stats, xpAwarded: result.xpAwarded };
  } catch {
    return { rewardError: "Session saved; reward acknowledgement failed" };
  }
}
