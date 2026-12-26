import React from 'react';
import { useApp } from '../../context/AppContext';
import { useShellLanguage } from '../../components/shell/navigation';
import { ReportDialog } from './ReportDialog';
import { WhatsNewPanel } from './WhatsNewPanel';
import { ReferralSurvey } from './ReferralSurvey';
import './feedback.css';

/** Mounted once next to the app: «Не жаңа», «Қате туралы хабарлау» and the one-time survey. */
export function FeedbackHost() {
  const { firebaseUser, currentUser, isAuthenticated, authLoading, setActiveTab } = useApp();
  const [language] = useShellLanguage();
  const uid = isAuthenticated && firebaseUser ? firebaseUser.uid : null;
  const go = (tab: string) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0 });
  };
  return (
    <>
      <WhatsNewPanel language={language} onGo={go} />
      <ReportDialog
        language={language}
        uid={uid}
        userName={currentUser?.name || ''}
        onSignIn={() => go('dashboard')}
      />
      <ReferralSurvey language={language} uid={uid} ready={!authLoading} />
    </>
  );
}
