import { collection, onSnapshot, query, where, limit } from 'firebase/firestore';
import { auth, db } from '../../lib/firebase';
import type { LearningEvent } from '../../types/learningEvent';
import type { CanonicalQuestion } from '../../types/canonicalQuestion';
import { mapQuestions } from './data';

export interface MapEvidence { events: LearningEvent[]; questions: CanonicalQuestion[]; partial: boolean }
/** Independent read-only feature feed. No study profile, Materials or Planner dependency. */
export function watchKnowledgeMap(uid: string, publish: (value:MapEvidence)=>void, fail:(error:Error)=>void) {
  if (!uid || auth.currentUser?.uid !== uid) return () => {};
  let disposed=false, failed=false, events:LearningEvent[]=[], questions:CanonicalQuestion[]=[], partial=false;
  const ready = new Set<string>();
  const active = () => !disposed && !failed && auth.currentUser?.uid === uid;
  const emit = () => {if (active() && ready.size === 2) publish({events,questions,partial});};
  const error = (err:Error) => {if (active()) {failed=true;fail(err);}};
  const stops = [
    onSnapshot(query(collection(db,'learningEvents'),where('userId','==',uid),limit(2000)),{includeMetadataChanges:true},snap=>{
      if (!active() || (snap.metadata.fromCache && snap.empty)) return;
      events=snap.docs.filter(d=>!d.metadata.hasPendingWrites).map(d=>({...d.data(),id:d.id} as LearningEvent)).filter(e=>e.userId===uid);
      partial=snap.metadata.fromCache || snap.size>=2000 || snap.metadata.hasPendingWrites;
      ready.add('events');emit();
    },error),
    // Existing rules already allow signed-in questionBank reads; never open any rule.
    // Include unpublished overrides so a starter cannot resurrect an archived item.
    onSnapshot(collection(db,'questionBank'),{includeMetadataChanges:true},snap=>{
      if (!active() || snap.metadata.fromCache || snap.metadata.hasPendingWrites) return;
      questions=mapQuestions(snap.docs.map(d=>({...d.data(),id:d.id})));
      ready.add('questions');emit();
    },error),
  ];
  return () => {disposed=true;stops.forEach(stop=>stop());};
}
