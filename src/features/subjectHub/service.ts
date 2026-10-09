import {
  collection,
  doc,
  getDocFromServer,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  where,
  writeBatch,
} from "firebase/firestore";
import { auth, db } from "../../lib/firebase";
import { mapQuestions } from "../knowledgeMap/data";
import type { CanonicalQuestion } from "../../types/canonicalQuestion";
import { sessionEvidence } from "./sessionEvidence";
import type { LearningEvent } from "../../types/learningEvent";
import type { HubEvidence } from "./model";
import type { LearningSessionResult, LearningUnit } from "./types";

/** Public curriculum/content and private evidence fail independently. Existing rules
 * already protect learningEvents by UID and make them append-only. No new collection. */
export function watchHubEvidence(
  uid: string,
  bankSupported: boolean,
  next: (value: HubEvidence) => void,
  fail: (error: Error) => void,
) {
  if (!uid || auth.currentUser?.uid !== uid) return () => {};
  let disposed = false,
    eventFailed = false,
    bankFailed = false,
    eventsReady = false,
    bankReady = !bankSupported,
    partial = false;
  let events: LearningEvent[] = [],
    questions: CanonicalQuestion[] = [];
  const active = () => !disposed && auth.currentUser?.uid === uid;
  const emit = () => {
    if (active())
      next({
        status: eventFailed ? "error" : eventsReady ? "ready" : "loading",
        userId: uid,
        events,
        questions,
        partial,
        bankStatus: bankFailed ? "error" : bankReady ? "ready" : "loading",
      });
  };
  const stops = [
    onSnapshot(
      query(
        collection(db, "learningEvents"),
        where("userId", "==", uid),
        limit(2000),
      ),
      { includeMetadataChanges: true },
      (snap) => {
        if (!active() || eventFailed || (snap.metadata.fromCache && snap.empty))
          return;
        events = snap.docs
          .filter((d) => !d.metadata.hasPendingWrites)
          .map((d) => ({ ...d.data(), id: d.id }) as LearningEvent)
          .filter((e) => e.userId === uid);
        partial =
          snap.metadata.fromCache ||
          snap.metadata.hasPendingWrites ||
          snap.size >= 2000;
        eventsReady = true;
        emit();
      },
      (error) => {
        if (active()) {
          eventFailed = true;
          events = [];
          fail(error);
          emit();
        }
      },
    ),
  ];
  if (bankSupported)
    stops.push(
      onSnapshot(
        collection(db, "questionBank"),
        { includeMetadataChanges: true },
        (snap) => {
          if (
            !active() ||
            bankFailed ||
            snap.metadata.fromCache ||
            snap.metadata.hasPendingWrites
          )
            return;
          // Unpublished/private overrides suppress starters; never resurrect archived content.
          questions = mapQuestions(
            snap.docs.map((d) => ({ ...d.data(), id: d.id })),
          );
          bankReady = true;
          emit();
        },
        () => {
          if (active()) {
            bankFailed = true;
            questions = [];
            emit();
          }
        },
      ),
    );
  return () => {
    disposed = true;
    stops.forEach((stop) => stop());
  };
}
export async function saveHubSession(
  expectedUid: string,
  result: LearningSessionResult,
  units: readonly LearningUnit[],
): Promise<string[]> {
  if (!expectedUid || auth.currentUser?.uid !== expectedUid)
    throw new Error("Learning account changed");
  const events = sessionEvidence(
    expectedUid,
    result,
    units,
    new Date().toISOString(),
  );
  const batch = writeBatch(db);
  for (const event of events)
    batch.set(doc(db, "learningEvents", event.id), {
      ...event,
      createdAt: serverTimestamp(),
    });
  try {
    await batch.commit();
  } catch (error) {
    // If an acknowledgement was lost, retry can meet append-only update denial.
    // Only existing server-confirmed matching records count as an acknowledged retry.
    const confirmed = await Promise.all(
      events.map(async (event) => {
        try {
          const snap = await getDocFromServer(
              doc(db, "learningEvents", event.id),
            ),
            stored = snap.data();
          return (
            snap.exists() &&
            stored?.userId === expectedUid &&
            stored.metadata?.hubSessionId === result.sessionId &&
            stored.metadata?.unitId === event.metadata?.unitId &&
            stored.metadata?.specId === event.metadata?.specId &&
            stored.subjectId === event.subjectId &&
            stored.topicId === event.topicId &&
            stored.questionId === event.questionId &&
            stored.correct === event.correct &&
            stored.selectedAnswer === event.selectedAnswer
          );
        } catch {
          return false;
        }
      }),
    );
    if (!confirmed.every(Boolean)) {
      console.warn({
        operation: "saveHubSession",
        path: "learningEvents/{sessionEventId}",
        code:
          typeof (error as { code?: unknown })?.code === "string"
            ? (error as { code: string }).code
            : "unknown",
      });
      throw error;
    }
  }
  if (auth.currentUser?.uid !== expectedUid)
    throw new Error("Learning account changed");
  return events.map((e) => e.id);
}
