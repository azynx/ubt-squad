import { checkAliCourseAccess } from '../../utils/courseAccess';
import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Lock,
  CheckCircle,
  Play,
  Flame,
  Trophy,
  BookOpen,
  Brain,
  ShieldCheck,
  Star,
  RefreshCw,
  Award,
  Zap,
  HelpCircle,
  Video
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { allGrade10Lessons } from '../../data/aliCourse/grade10Data';
import { allGrade6Lessons } from '../../data/aliCourse/grade6Data';
import { allGrade78Lessons } from '../../data/aliCourse/grade78Data';
import { AliLesson } from '../../data/aliCourse/types';
import { FREE_LIMITS, ProGate, takeDailyUnique, usePro } from '../../features/unt/gate';
import { AliLessonPlayer } from './AliLessonPlayer';
import { AliMethodsView } from './AliMethodsView';
import { AliMistakesBankView } from './AliMistakesBankView';
import { AliAdminModal } from './AliAdminModal';
import { VideoLessonsLibrary } from './VideoLessonsLibrary';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { GraduationCap } from 'lucide-react';
import { AliPath } from './AliPath';
import { CountUp, MotionRoot, SweepRing, item, list, m, spring } from '../../design/motion/Motion';
import './ali.css';

export const AliCourseMain: React.FC = () => {
  const { currentUser, setActiveTab: setMainTab } = useApp();

  const [activeTab, setActiveTab] = useState<'path' | 'methods' | 'mistakes' | 'videos' | 'admin'>('path');
  const [selectedGrade, setSelectedGrade] = useState<number | string>(6);
  const [activeLesson, setActiveLesson] = useState<AliLesson | null>(null);
  const [initialLessonStage, setInitialLessonStage] = useState<'konspekt' | 'video'>('konspekt');

  // Access state
  const [hasAccess, setHasAccess] = useState<boolean>(false);
  const { pro } = usePro();
  const [gate, setGate] = useState<string | null>(null);
  const [isCheckingAccess, setIsCheckingAccess] = useState<boolean>(true);

  // Current grade lessons
  const currentGradeLessons =
    selectedGrade === 6
      ? allGrade6Lessons
      : selectedGrade === '7(8)' || selectedGrade === 78
      ? allGrade78Lessons
      : selectedGrade === 10
      ? allGrade10Lessons
      : [];

  // Completed lessons map: lessonId -> stars/score
  const [completedLessons, setCompletedLessons] = useState<Record<string, { completed: boolean; score: number }>>({});

  const [isAdmin, setIsAdmin] = useState(false);

  // Check access
  const checkUserAccess = async () => {
    setIsCheckingAccess(true);
    try { const access = await checkAliCourseAccess(currentUser); setHasAccess(access.hasAccess); setIsAdmin(access.isAdmin); }
    finally { setIsCheckingAccess(false); }
  };

  // Load progress
  const loadProgress = async () => {
    const local = localStorage.getItem(`ali_progress_${currentUser?.id || 'guest'}`);
    let map = local ? JSON.parse(local) : {};

    if (currentUser?.id) {
      try {
        const progDoc = await getDoc(doc(db, 'users', currentUser.id, 'ali_course', 'progress'));
        if (progDoc.exists()) {
          map = { ...map, ...progDoc.data() };
        }
      } catch (_) {}
    }

    setCompletedLessons(map);
  };

  useEffect(() => {
    checkUserAccess();
    loadProgress();
  }, [currentUser?.id, currentUser?.email]);

  const handleLessonComplete = async (lessonId: string, score: number) => {
    const updated = {
      ...completedLessons,
      [lessonId]: { completed: true, score }
    };
    setCompletedLessons(updated);
    localStorage.setItem(`ali_progress_${currentUser?.id || 'guest'}`, JSON.stringify(updated));

    if (currentUser?.id) {
      try {
        await setDoc(doc(db, 'users', currentUser.id, 'ali_course', 'progress'), updated, { merge: true });
      } catch (_) {}
    }
  };

  // If a lesson is being played
  if (activeLesson) {
    return (
      <AliLessonPlayer
        lesson={activeLesson}
        onBack={() => {
          setActiveLesson(null);
          setInitialLessonStage('konspekt');
        }}
        onComplete={handleLessonComplete}
        initialStage={initialLessonStage}
      />
    );
  }

  // If checking access
  if (isCheckingAccess) {
    return (
      <div className="py-20 text-center">
        <RefreshCw className="w-8 h-8 animate-spin text-amber-400 mx-auto mb-3" />
        <p className="text-sm text-slate-400">Али курсына қолжетімділік тексерілуде...</p>
      </div>
    );
  }

  // If no access, show paywall
  // Free plan: two different lessons a day. Pro, earlier course access and admins: no limit.
  const openLesson = (lesson: AliLesson) => {
    if (pro || hasAccess || isAdmin || takeDailyUnique('ali-lessons', lesson.id, FREE_LIMITS.aliLessonsPerDay)) setActiveLesson(lesson);
    else setGate(`Тегін тарифте Али курсынан күніне ${FREE_LIMITS.aliLessonsPerDay} сабақ ашылады. Ертең жаңа сабақтар ашылады, ал Pro-да курс шектеусіз.`);
  };

  // User has access -> Show Course UI
  const gradeDone = currentGradeLessons.filter((l) => completedLessons[l.id]?.completed).length;
  const gradeShare = currentGradeLessons.length ? (gradeDone / currentGradeLessons.length) * 100 : 0;
  const gradeQuestions = currentGradeLessons.reduce((acc, curr) => acc + curr.questions.length, 0);
  return (
    <MotionRoot>
    <div className="al max-w-5xl mx-auto py-6 px-4">
      {/* Course Top Header */}
      <m.header className="al-hero" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={spring.soft}>
        <div className="al-hero-top">
          <div className="al-hero-copy">
            <span className="al-kicker">
              <Sparkles className="w-3.5 h-3.5" />
              Алидың курсы · ҰБТ Қазақстан тарихы
            </span>
            <m.h1 variants={list} initial="hidden" animate="show">
              <m.span variants={item}>Тарих</m.span> <m.span variants={item} className="al-mark">жолы</m.span>
            </m.h1>
            <p>Әр параграф: конспект, флэш-карталар, авторлық тест және Фейнман тапсырмасы. Жолдан адаспай, бір-бірлеп ал.</p>
          </div>
          <div className="al-hero-stats">
            <SweepRing value={gradeShare} label="өтілді" color="var(--b-yellow)" size={132} />
            <m.div className="al-hero-nums" variants={list} initial="hidden" animate="show">
              <m.div variants={item}><b><CountUp value={gradeDone} />/{currentGradeLessons.length}</b><span>параграф</span></m.div>
              <m.div variants={item}><b><CountUp value={gradeQuestions} duration={1.3} /></b><span>сұрақ</span></m.div>
            </m.div>
          </div>
        </div>

        {/* Curator Ali Greeting Banner */}
        <m.div className="al-curator" initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ ...spring.soft, delay: 0.25 }}>
          <span className="al-curator-photo">
            <img src="/curator_ali.jpg" alt="Куратор Али" referrerPolicy="no-referrer" />
          </span>
          <p>
            <b>Куратор Али</b>
            «Сәлем, досым! Сұрағың болса, төмендегі батырма арқылы маған жаз. Грантқа бірге жетеміз!»
          </p>
        </m.div>

        {/* Navigation Sub-tabs */}
        <div className="flex flex-wrap gap-2 mt-5">
          <button
            onClick={() => setActiveTab('path')}
            className="al-tab" data-on={activeTab === 'path'}
          >
            <BookOpen className="w-4 h-4 shrink-0" />
            <span>Оқу жолы</span>
          </button>

          <button
            onClick={() => setActiveTab('methods')}
            className="al-tab" data-on={activeTab === 'methods'}
          >
            <Zap className="w-4 h-4 shrink-0" />
            <span>15 Тәсіл</span>
          </button>

          <button
            onClick={() => setActiveTab('mistakes')}
            className="al-tab" data-on={activeTab === 'mistakes'}
          >
            <Brain className="w-4 h-4 shrink-0" />
            <span>Қателер банкі</span>
          </button>

          <button
            onClick={() => setActiveTab('videos')}
            className="al-tab" data-on={activeTab === 'videos'}
          >
            <Video className="w-4 h-4 shrink-0 text-red-400" />
            <span>🎥 Видеоуроктар</span>
          </button>

          <button
            onClick={() => setMainTab('mock_unt')}
            className="al-tab al-tab--exam"
          >
            <GraduationCap className="w-4 h-4 shrink-0 text-amber-400" />
            <span>📝 Пробный ҰБТ</span>
          </button>

          {isAdmin && (
            <button
              onClick={() => setActiveTab('admin')}
              className="al-tab" data-on={activeTab === 'admin'}
            >
              <ShieldCheck className="w-4 h-4 shrink-0 text-amber-400" />
              <span>👑 Админ басқару</span>
            </button>
          )}
        </div>
      </m.header>

      {/* Subtab Content */}
      {activeTab === 'methods' && <AliMethodsView />}
      {activeTab === 'mistakes' && <AliMistakesBankView />}
      {activeTab === 'videos' && (
        <VideoLessonsLibrary
          onSelectTopicLesson={(topicId) => {
            const l6 = allGrade6Lessons.find((l) => l.id === topicId);
            if (l6) {
              setSelectedGrade(6);
              setInitialLessonStage('video');
              openLesson(l6);
              return;
            }
            const l10 = allGrade10Lessons.find((l) => l.id === topicId);
            if (l10) {
              setSelectedGrade(10);
              setInitialLessonStage('video');
              openLesson(l10);
              return;
            }
          }}
        />
      )}
      {activeTab === 'admin' && isAdmin && <AliAdminModal />}

      {activeTab === 'path' && (
        <div className="space-y-6">
          {/* Grade Selector */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
              <button
                onClick={() => setSelectedGrade(6)}
                className="al-grade" data-on={selectedGrade === 6}
              >
                <span>6-сынып</span>
                <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-slate-950/30 font-extrabold">{allGrade6Lessons.length} тақырып</span>
              </button>

              <button
                onClick={() => setSelectedGrade('7(8)')}
                className="al-grade" data-on={selectedGrade === '7(8)' || selectedGrade === 78}
              >
                <span>7(8)-сынып</span>
                <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-slate-950/30 font-extrabold">{allGrade78Lessons.length} тақырып</span>
              </button>

              <button
                onClick={() => setSelectedGrade(10)}
                className="al-grade" data-on={selectedGrade === 10}
              >
                <span>10-сынып</span>
                <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-slate-950/30 font-extrabold">{allGrade10Lessons.length} тақырып</span>
              </button>

              <button
                onClick={() => setSelectedGrade(9)}
                className="al-grade" data-on={selectedGrade === 9}
              >
                9-сынып (Жақында)
              </button>

              <button
                onClick={() => setSelectedGrade(11)}
                className="al-grade" data-on={selectedGrade === 11}
              >
                11-сынып (Жақында)
              </button>
            </div>

            <div className="text-xs text-slate-400 font-medium">
              Алидың төл авторлық бағдарламасы
            </div>
          </div>

          {selectedGrade === 9 || selectedGrade === 11 ? (
            <div className="text-center py-16 bg-slate-900/50 border border-slate-800 rounded-3xl p-8">
              <div className="text-4xl mb-3">⏳</div>
              <h3 className="text-lg font-bold text-white mb-1">
                {selectedGrade === 9 ? '9-сынып' : '11-сынып'} материалдары дайындалуда
              </h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                Қазір 6-сыныптың {allGrade6Lessons.length} тақырыбы, 7(8)-сыныптың {allGrade78Lessons.length} тақырыбы және 10-сыныптың {allGrade10Lessons.length} тақырыбы толық қолжетімді. Оларды меңгеруге кірісіңіз!
              </p>
            </div>
          ) : (
            <AliPath
              key={String(selectedGrade)}
              lessons={currentGradeLessons}
              progress={completedLessons}
              isAdmin={isAdmin}
              onOpen={(lesson) => openLesson(lesson)}
            />
          )}
        </div>
      )}
      {gate && <ProGate reason={gate} onClose={() => setGate(null)} />}
    </div>
    </MotionRoot>
  );
};
