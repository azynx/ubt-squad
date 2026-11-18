import React, { useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { PlannerWorkspace } from './PlannerWorkspace';
import { profilePlannerAdapter } from './adapters';
import { auth } from '../../lib/firebase';
import { plannerOwnerUid } from './plannerOwner';
import { selectedStudySubjects } from '../../services/studyPlanEngine';
import { studySubject } from '../../data/study/subjectCatalog';
export function SquadPlannerMain() {
  const {currentUser,firebaseUser,isAuthenticated,openStudyOnboarding,studyProfile}=useApp();
  const uid=plannerOwnerUid(auth.currentUser?.uid,firebaseUser?.uid,currentUser.id,isAuthenticated,currentUser.isGuest);
  const subjects=JSON.stringify(studyProfile && studyProfile.userId===uid
    ? selectedStudySubjects(studyProfile).map(id=>studySubject(id)!.name.kk)
    : currentUser.selectedSubjects||[]);
  const adapter=useMemo(()=>profilePlannerAdapter(JSON.parse(subjects)),[subjects]);
  if(!uid) return <p>Жеке жоспар үшін аккаунтыңа кір. / Войди, чтобы открыть личный план.</p>;
  return <PlannerWorkspace key={uid} ownerId={uid} adapter={adapter} onStudySetup={openStudyOnboarding}/>;
}
