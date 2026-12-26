// SAT prep: a composition notebook. This file only routes between its pages and full-screen layers.
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { satApi } from './api';
import { DISCLAIMER } from './blueprint';
import { createExam, finishExam, restoreExam, type ExamState } from './exam';
import { SatTextContext, useSatTextValue } from './i18n';
import { dailyKey, dailySet, placementSet, reviewQueue } from './practice';
import type { MockResult, SatProfile, SkillId } from './types';
import { examKey, useSatProgress } from './useSatProgress';
import { RouteFallback } from '../../components/shell/RouteFallback';
import { Cover } from './views/Cover';
import { MockPage, MockReport } from './views/MockPage';
import { MockRunner } from './views/MockRunner';
import { PracticePage } from './views/PracticePage';
import { ReviewPage } from './views/ReviewPage';
import { Session, type SessionPlan } from './views/Session';
import { StudyHall } from './views/StudyHall';
import { Today } from './views/Today';
import { WordsPage } from './views/WordsPage';
import './styles/notebook.css';
import './styles/pages.css';
import './styles/pages-study.css';
import './styles/session.css';
import './styles/feedback.css';
import './styles/exam.css';
import './styles/figures.css';
import './styles/hall.css';

const PAGES = [
  ['today', 'tabToday'],
  ['lessons', 'tabLessons'],
  ['lab', 'tabLab'],
  ['practice', 'tabPractice'],
  ['mock', 'tabMock'],
  ['review', 'tabReview'],
  ['words', 'tabWords'],
  ['hall', 'tabHall'],
] as const;
type Page = (typeof PAGES)[number][0];

// Heavy pages download lazily when opened.
const LabPage = React.lazy(() => import('./lab/LabPage'));
const LessonsPage = React.lazy(() => import('./views/LessonsPage'));

type Open =
  | { kind: 'session'; plan: SessionPlan; run: number; day?: string }
  | { kind: 'mock'; state: ExamState }
  | { kind: 'report'; state: ExamState; result: MockResult }
  | null;

function readExam(uid: string): ExamState | null {
  try {
    return restoreExam(JSON.parse(localStorage.getItem(examKey(uid)) || 'null'));
  } catch {
    return null;
  }
}

function writeExam(uid: string, state: ExamState | null) {
  try {
    if (state) localStorage.setItem(examKey(uid), JSON.stringify(state));
    else localStorage.removeItem(examKey(uid));
  } catch {
    /* the test still runs; it just will not survive a reload */
  }
}

export default function SatMain() {
  const { currentUser, firebaseUser, isAuthenticated } = useApp();
  const uid = isAuthenticated ? firebaseUser?.uid ?? currentUser.id ?? null : null;
  // The warm-up and the word queue are picked once, so every account gets its own notebook.
  return <Notebook key={uid ?? 'guest'} uid={uid} name={(isAuthenticated && currentUser.name) || 'Student'} />;
}

function Notebook({ uid, name }: { uid: string | null; name: string }) {
  const text = useSatTextValue();
  const { t } = text;
  const account = uid ?? '';
  const { progress, update, sync } = useSatProgress(uid);
  const [page, setPage] = useState<Page>('today');
  const [open, setOpen] = useState<Open>(null);
  const [saved, setSaved] = useState<ExamState | null>(() => readExam(account));
  const [attach, setAttach] = useState<string | null>(null);
  const [boardVersion, setBoardVersion] = useState(0);
  const tabs = useRef<HTMLElement>(null);
  const running = useRef<ExamState | null>(null);

  useEffect(() => {
    // Keep the chosen tab in view on a narrow screen, without scrolling the document.
    const bar = tabs.current;
    const tab = bar?.querySelector<HTMLElement>('[aria-current="page"]');
    if (bar && tab) bar.scrollLeft = tab.offsetLeft - (bar.clientWidth - tab.clientWidth) / 2;
  }, [page]);

  const startSession = (plan: SessionPlan, day?: string) =>
    setOpen((current) => ({ kind: 'session', plan, day, run: (current?.kind === 'session' ? current.run : 0) + 1 }));

  const endless = () => startSession({ mode: 'endless', count: 0 });
  const review = (ids: string[]) => ids.length && startSession({ mode: 'review', ids, count: ids.length });
  const daily = () => {
    const day = dailyKey();
    startSession({ mode: 'daily', ids: dailySet(day), count: 5 }, day);
  };
  const placement = () => {
    const ids = placementSet(progress);
    startSession({ mode: 'placement', ids, count: ids.length });
  };
  const practiceSkill = (skill: SkillId) => startSession({ mode: 'practice', count: 10, wish: { skill } });

  const sendDaily = (day: string | undefined, answers: Record<string, string>) => {
    if (!uid || !day) return;
    // The board is a bonus: the attempts are already saved if this fails.
    satApi('/api/sat/daily', 'POST', { day, answers }).then(() => setBoardVersion((n) => n + 1)).catch(() => {});
  };

  const saveExam = useCallback((state: ExamState) => {
    if (state.phase === 'done') return;
    writeExam(account, state);
    // The runner saves every second; the notebook only needs the result when the test closes.
    running.current = state;
  }, [account]);

  const finishMock = useCallback((state: ExamState) => {
    const { result, attempts } = finishExam(state);
    writeExam(account, null);
    running.current = null;
    setSaved(null);
    update((current) => ({ ...current, attempts: [...current.attempts, ...attempts], mocks: [...current.mocks, result] }));
    setOpen({ kind: 'report', state, result });
  }, [account, update]);

  const askHall = (questionId: string) => {
    if (window.history.state?.satLayer) window.history.back();
    setOpen(null);
    setAttach(questionId);
    setPage('hall');
  };

  const changeProfile = (patch: Partial<SatProfile>) =>
    update((current) => ({ ...current, profile: { ...current.profile, ...patch, at: Date.now() } }));

  const close = useCallback(() => {
    setOpen(null);
    if (running.current) setSaved(running.current);
    running.current = null;
  }, []);

  return (
    <SatTextContext.Provider value={text}>
      {/* The notebook has its own languages; machine translation must not touch questions. */}
      <div className="st st-book" translate="no" lang={text.lang}>
        <Cover name={name} profile={progress.profile} onChange={changeProfile} />

        <nav className="st-tabs" aria-label={t('pages')} ref={tabs}>
          {PAGES.map(([id, label]) => (
            <button key={id} type="button" data-page={id} aria-current={page === id ? 'page' : undefined} onClick={() => setPage(id)}>
              {t(label)}
            </button>
          ))}
        </nav>

        <div className="st-paper">
          {page === 'today' && (
            <Today
              progress={progress}
              update={update}
              actions={{
                endless,
                placement,
                daily,
                review: () => review(reviewQueue(progress)),
                skill: practiceSkill,
                words: () => setPage('words'),
              }}
            />
          )}
          {page === 'lessons' && (
            <React.Suspense fallback={<RouteFallback />}>
              <LessonsPage onPractice={practiceSkill} />
            </React.Suspense>
          )}
          {page === 'lab' && (
            <React.Suspense fallback={<RouteFallback />}>
              <LabPage onPractice={practiceSkill} />
            </React.Suspense>
          )}
          {page === 'practice' && <PracticePage onStart={startSession} />}
          {page === 'mock' && (
            <MockPage
              progress={progress}
              saved={saved}
              onStart={(size) => setOpen({ kind: 'mock', state: createExam(progress, size) })}
              onResume={() => saved && setOpen({ kind: 'mock', state: saved })}
              onDiscard={() => {
                writeExam(account, null);
                setSaved(null);
              }}
            />
          )}
          {page === 'review' && <ReviewPage progress={progress} onReview={review} />}
          {page === 'words' && <WordsPage progress={progress} update={update} />}
          {page === 'hall' && (
            <StudyHall
              signedIn={!!uid}
              attach={attach}
              onDetach={() => setAttach(null)}
              boardVersion={boardVersion}
              onDaily={daily}
              onOpenQuestion={(id) => startSession({ mode: 'practice', ids: [id], count: 1 })}
            />
          )}
          <footer className="st-legal">
            {sync === 'pending' && <p role="status">{t('syncing')}</p>}
            <p lang="en">{DISCLAIMER}</p>
          </footer>
        </div>

        {open?.kind === 'session' && (
          <Session
            key={open.run}
            plan={open.plan}
            progress={progress}
            update={update}
            onClose={close}
            onAskHall={askHall}
            onAgain={open.plan.ids ? undefined : () => startSession(open.plan)}
            onDone={open.plan.mode === 'daily' ? (answers) => sendDaily(open.day, answers) : undefined}
          />
        )}
        {open?.kind === 'mock' && (
          <MockRunner key={open.state.id} initial={open.state} progress={progress} save={saveExam} onFinish={finishMock} onClose={close} />
        )}
        {open?.kind === 'report' && <MockReport state={open.state} result={open.result} onClose={close} />}
      </div>
    </SatTextContext.Provider>
  );
}
// ai-studio-resync: 2026-12-14
