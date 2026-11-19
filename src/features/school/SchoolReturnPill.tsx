import React, { useEffect, useState } from 'react';
import { doc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { useApp } from '../../context/AppContext';
import { useShellLanguage } from '../../components/shell/navigation';
import { RESULT_KEY, finishSession, readSession, tickSession, useSchoolChange } from './session';
import './pill.css';

/**
 * Shown over the platform while a school study session runs: the timer counts only while the
 * page is visible, and the button takes the student back to their desk in the school.
 */
export function SchoolReturnPill() {
  const { activeTab, setActiveTab, firebaseUser } = useApp();
  const [lang] = useShellLanguage();
  useSchoolChange();
  const session = readSession();
  const [ms, setMs] = useState(session?.ms || 0);
  const active = !!session && activeTab !== 'school';

  useEffect(() => {
    if (!active) return;
    let beat = 0;
    const id = window.setInterval(() => {
      if (document.hidden) return;
      tickSession(1000);
      setMs(readSession()?.ms || 0);
      // Others keep seeing this student at the desk while they study.
      if (firebaseUser && ++beat % 20 === 0) updateDoc(doc(db, 'schoolPresence', firebaseUser.uid), { updatedAt: serverTimestamp() }).catch(() => {});
    }, 1000);
    return () => window.clearInterval(id);
  }, [active, firebaseUser]);

  if (!active || !session) return null;
  const back = () => {
    const res = finishSession(firebaseUser?.uid || 'guest');
    try { if (res) sessionStorage.setItem(RESULT_KEY, JSON.stringify(res)); } catch { /* the toast is skipped */ }
    setActiveTab('school');
  };
  const m = Math.floor(ms / 60_000), s = Math.floor((ms % 60_000) / 1000);
  return (
    <button className="sch-pill" onClick={back}>
      <span className="sch-pill__dot" />
      <span className="sch-pill__time">{String(m).padStart(2, '0')}:{String(s).padStart(2, '0')}</span>
      <span className="sch-pill__label">{session.label}</span>
      <b>🏫 {lang === 'ru' ? 'Вернуться в школу' : 'Мектепке оралу'}</b>
    </button>
  );
}
