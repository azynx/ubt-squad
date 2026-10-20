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
import { AliPaywall } from './AliPaywall';
import { AliLessonPlayer } from './AliLessonPlayer';
import { AliMethodsView } from './AliMethodsView';
import { AliMistakesBankView } from './AliMistakesBankView';
import { AliAdminModal } from './AliAdminModal';
import { VideoLessonsLibrary } from './VideoLessonsLibrary';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { GraduationCap } from 'lucide-react';

export const AliCourseMain: React.FC = () => {
  const { currentUser, setActiveTab: setMainTab } = useApp();

  const [activeTab, setActiveTab] = useState<'path' | 'methods' | 'mistakes' | 'videos' | 'admin'>('path');
  const [selectedGrade, setSelectedGrade] = useState<number | string>(6);
  const [activeLesson, setActiveLesson] = useState<AliLesson | null>(null);
  const [initialLessonStage, setInitialLessonStage] = useState<'konspekt' | 'video'>('konspekt');

  // Access state
  const [hasAccess, setHasAccess] = useState<boolean>(false);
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
  if (!hasAccess && !isAdmin) {
    return <AliPaywall userEmail={currentUser?.email} onRefreshAccess={checkUserAccess} />;
  }

  // User has access -> Show Course UI
  return (
    <div className="max-w-5xl mx-auto py-6 px-4">
      {/* Course Top Header */}
      <div className="bg-gradient-to-r from-slate-900 via-amber-950/20 to-slate-900 border border-amber-500/30 rounded-3xl p-6 sm:p-8 mb-8 shadow-xl">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 text-xs font-bold uppercase mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Алидың Премиум Курсы • ҰБТ Қазақстан тарихы</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold text-white">
              Алидың төл авторлық оқу жүйесі
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-xl">
              Әр параграф 25+ авторлық сұрақпен, флэш-карталармен және Фейнман AI әдісімен толық қамтылған.
            </p>
          </div>

          {/* Quick stats badges */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <div className="flex-1 sm:flex-initial px-3.5 py-2 rounded-2xl bg-slate-950/70 border border-slate-800 text-center min-w-[100px]">
              <div className="text-[11px] text-slate-400 font-semibold">Оқылғаны</div>
              <div className="text-sm sm:text-base font-black text-amber-400">
                {Object.keys(completedLessons).filter((id) => currentGradeLessons.some((l) => l.id === id)).length} / {currentGradeLessons.length}
              </div>
            </div>
            <div className="flex-1 sm:flex-initial px-3.5 py-2 rounded-2xl bg-slate-950/70 border border-slate-800 text-center min-w-[100px]">
              <div className="text-[11px] text-slate-400 font-semibold">Сұрақтар</div>
              <div className="text-sm sm:text-base font-black text-emerald-400">
                {currentGradeLessons.reduce((acc, curr) => acc + curr.questions.length, 0)}+ сұрақ
              </div>
            </div>
          </div>
        </div>

        {/* Curator Ali Greeting Banner */}
        <div className="mt-6 pt-5 border-t border-slate-800/80 flex flex-col sm:flex-row sm:items-center gap-3 bg-slate-950/60 p-3.5 rounded-2xl border border-amber-500/20">
          <div className="relative w-12 h-12 rounded-xl overflow-hidden border border-amber-400 shrink-0">
            <img
              src="/curator_ali.jpg"
              alt="Куратор Али"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-black text-amber-400">Куратор Али</span>
              <span className="text-[10px] text-slate-300 font-semibold bg-slate-800 px-2 py-0.5 rounded-full">
                Жеке AI кураторың
              </span>
            </div>
            <p className="text-xs text-slate-200 mt-0.5">
              «Сәлем, досым! Сұрағың болса немесе көмек керек болса, төмендегі батырма арқылы маған жаз. Грантқа бірге жетеміз!»
            </p>
          </div>
        </div>

        {/* Navigation Sub-tabs */}
        <div className="flex flex-wrap gap-2 mt-5">
          <button
            onClick={() => setActiveTab('path')}
            className={`min-h-[42px] px-3.5 sm:px-4 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all flex-1 sm:flex-initial ${
              activeTab === 'path'
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                : 'bg-slate-800/70 text-slate-300 hover:bg-slate-750'
            }`}
          >
            <BookOpen className="w-4 h-4 shrink-0" />
            <span>Оқу жолы</span>
          </button>

          <button
            onClick={() => setActiveTab('methods')}
            className={`min-h-[42px] px-3.5 sm:px-4 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all flex-1 sm:flex-initial ${
              activeTab === 'methods'
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                : 'bg-slate-800/70 text-slate-300 hover:bg-slate-750'
            }`}
          >
            <Zap className="w-4 h-4 shrink-0" />
            <span>15 Тәсіл</span>
          </button>

          <button
            onClick={() => setActiveTab('mistakes')}
            className={`min-h-[42px] px-3.5 sm:px-4 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all flex-1 sm:flex-initial ${
              activeTab === 'mistakes'
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                : 'bg-slate-800/70 text-slate-300 hover:bg-slate-750'
            }`}
          >
            <Brain className="w-4 h-4 shrink-0" />
            <span>Қателер банкі</span>
          </button>

          <button
            onClick={() => setActiveTab('videos')}
            className={`min-h-[42px] px-3.5 sm:px-4 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all flex-1 sm:flex-initial ${
              activeTab === 'videos'
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                : 'bg-slate-800/70 text-slate-300 hover:bg-slate-750'
            }`}
          >
            <Video className="w-4 h-4 shrink-0 text-red-400" />
            <span>🎥 Видеоуроктар</span>
          </button>

          <button
            onClick={() => setMainTab('mock_unt')}
            className="min-h-[42px] px-3.5 sm:px-4 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all bg-gradient-to-r from-amber-500/20 via-yellow-500/20 to-amber-500/20 hover:from-amber-500/30 hover:to-yellow-500/30 text-amber-300 border border-amber-500/40 shadow-sm flex-1 sm:flex-initial"
          >
            <GraduationCap className="w-4 h-4 shrink-0 text-amber-400" />
            <span>📝 Пробный ҰБТ (120 сұрақ)</span>
          </button>

          {isAdmin && (
            <button
              onClick={() => setActiveTab('admin')}
              className={`min-h-[42px] px-3.5 sm:px-4 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all w-full sm:w-auto ${
                activeTab === 'admin'
                  ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                  : 'bg-slate-800/70 text-amber-300 border border-amber-500/30'
              }`}
            >
              <ShieldCheck className="w-4 h-4 shrink-0 text-amber-400" />
              <span>👑 Админ басқару</span>
            </button>
          )}
        </div>
      </div>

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
              setActiveLesson(l6);
              return;
            }
            const l10 = allGrade10Lessons.find((l) => l.id === topicId);
            if (l10) {
              setSelectedGrade(10);
              setInitialLessonStage('video');
              setActiveLesson(l10);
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
                className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                  selectedGrade === 6
                    ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                    : 'bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700'
                }`}
              >
                <span>6-сынып</span>
                <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-slate-950/30 font-extrabold">{allGrade6Lessons.length} тақырып</span>
              </button>

              <button
                onClick={() => setSelectedGrade('7(8)')}
                className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                  selectedGrade === '7(8)' || selectedGrade === 78
                    ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                    : 'bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700'
                }`}
              >
                <span>7(8)-сынып</span>
                <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-slate-950/30 font-extrabold">{allGrade78Lessons.length} тақырып</span>
              </button>

              <button
                onClick={() => setSelectedGrade(10)}
                className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                  selectedGrade === 10
                    ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                    : 'bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700'
                }`}
              >
                <span>10-сынып</span>
                <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-slate-950/30 font-extrabold">{allGrade10Lessons.length} тақырып</span>
              </button>

              <button
                onClick={() => setSelectedGrade(9)}
                className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 ${
                  selectedGrade === 9
                    ? 'bg-amber-500 text-slate-950'
                    : 'bg-slate-900 border border-slate-800 text-slate-500 hover:text-slate-400'
                }`}
              >
                9-сынып (Жақында)
              </button>

              <button
                onClick={() => setSelectedGrade(11)}
                className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 ${
                  selectedGrade === 11
                    ? 'bg-amber-500 text-slate-950'
                    : 'bg-slate-900 border border-slate-800 text-slate-500 hover:text-slate-400'
                }`}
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
            /* Duolingo-style Levels Path */
            <div className="relative py-4 max-w-xl mx-auto px-2">
              <div className="space-y-6">
                {currentGradeLessons.map((lesson, idx) => {
                  const isCompleted = !!completedLessons[lesson.id]?.completed;
                  // Level is unlocked if it's the first one OR the previous one is completed
                  const isUnlocked = idx === 0 || !!completedLessons[currentGradeLessons[idx - 1].id]?.completed || isAdmin;

                  // Horizontal wiggle offset for Duolingo effect
                  const offsets = ['translate-x-0', 'translate-x-5 sm:translate-x-6', '-translate-x-5 sm:-translate-x-6', 'translate-x-3 sm:translate-x-4', '-translate-x-3 sm:-translate-x-4'];
                  const offsetClass = offsets[idx % offsets.length];

                  return (
                    <div key={lesson.id} className={`flex flex-col items-center transform ${offsetClass}`}>
                      {/* Vertical line connector */}
                      {idx > 0 && (
                        <div
                          className={`w-1.5 h-8 -mt-6 mb-2 rounded-full transition-colors ${
                            isUnlocked ? 'bg-amber-400/80 shadow-sm shadow-amber-500/30' : 'bg-slate-800'
                          }`}
                        />
                      )}

                      {/* Main Level Circle / Card */}
                      <div className="relative group">
                        <button
                          disabled={!isUnlocked}
                          onClick={() => setActiveLesson(lesson)}
                          aria-label={`§${lesson.paragraphNumber} ${lesson.title}`}
                          className={`relative w-20 h-20 sm:w-24 sm:h-24 rounded-3xl flex flex-col items-center justify-center transition-all duration-300 shadow-xl touch-manipulation ${
                            isCompleted
                              ? 'bg-gradient-to-b from-amber-400 to-amber-500 text-slate-950 shadow-amber-500/25 active:scale-95'
                              : isUnlocked
                              ? 'bg-gradient-to-b from-slate-800 to-slate-900 border-2 border-amber-400 text-white hover:scale-105 shadow-amber-500/10 active:scale-95'
                              : 'bg-slate-900/60 border border-slate-800 text-slate-600 opacity-60 cursor-not-allowed'
                          }`}
                        >
                          {isCompleted ? (
                            <CheckCircle className="w-8 h-8 text-slate-950" />
                          ) : isUnlocked ? (
                            <Play className="w-7 h-7 text-amber-400 fill-amber-400 ml-1" />
                          ) : (
                            <Lock className="w-6 h-6 text-slate-600" />
                          )}

                          <span className="text-[10px] sm:text-xs font-black mt-1">
                            {lesson.paragraphNumber}
                          </span>
                        </button>

                        {/* XP Tag */}
                        <div className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-slate-950 border border-slate-800 text-[10px] font-bold text-amber-400 whitespace-nowrap shadow-md">
                          +{lesson.xp ? (lesson.xp.read + lesson.xp.test + lesson.xp.feynman) : (lesson.xpReward || 100)} XP
                        </div>
                      </div>

                      {/* Lesson title tooltip/label */}
                      <div className="mt-4 text-center max-w-xs px-2">
                        <div className="text-xs font-bold text-slate-200 line-clamp-2">
                          {lesson.paragraphNumber} {lesson.title}
                        </div>
                        <div className="text-[10px] text-slate-400 mt-0.5">
                          {lesson.questions.length} сұрақ • {lesson.flashcards.length} флэш-карта
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
