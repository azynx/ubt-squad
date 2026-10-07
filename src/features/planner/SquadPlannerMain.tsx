import React, { useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { PlannerWorkspace } from './PlannerWorkspace';
import { profilePlannerAdapter } from './adapters';
export function SquadPlannerMain() {
  const {currentUser,isAuthenticated,openStudyOnboarding}=useApp();
  const subjects=JSON.stringify(currentUser.selectedSubjects||[]);
  const adapter=useMemo(()=>profilePlannerAdapter(JSON.parse(subjects)),[subjects]);
  if(!isAuthenticated||currentUser.isGuest) return <p>Жеке жоспар үшін аккаунтыңа кір. / Войди, чтобы открыть личный план.</p>;
  return <PlannerWorkspace key={currentUser.id} ownerId={currentUser.id} adapter={adapter} onStudySetup={openStudyOnboarding}/>;
}
