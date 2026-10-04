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
  Heart,
  Zap,
  Globe2,
  GraduationCap,
  Award,
  ChevronRight,
  Video
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ALINUR_DJT_PERIODS, ALL_DJT_LESSONS } from '../../data/alinurDjtCourse/periodsData';
import { DjtLessonNode, DjtHistoricalPeriod, HistoricalPeriodId } from '../../data/alinurDjtCourse/types';
import { AlinurDjtPaywall } from './AlinurDjtPaywall';
import { AlinurDjtLessonPlayer } from './AlinurDjtLessonPlayer';
import { AlinurDjtFlashcardsView } from './AlinurDjtFlashcardsView';
import { AlinurDjtVideosView } from './AlinurDjtVideosView';
import { AlinurDjtAdminModal } from './AlinurDjtAdminModal';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../../lib/firebase';

export const AlinurDjtCourseMain: React.FC = () => {
  const { currentUser, addXpNotification, setActiveTab: setMainTab } = useApp();

  // Internal Navigation
  const [activeTab, setActiveTab] = useState<'path' | 'videos' | 'flashcards' | 'admin'>('path');
  const [selectedPeriodId, setSelectedPeriodId] = useState<HistoricalPeriodId>('ancient');
  const [activeLesson, setActiveLesson] = useState<DjtLessonNode | null>(null);

  // Access control
  const [hasAccess, setHasAccess] = useState<boolean>(false);
  const [isCheckingAccess, setIsCheckingAccess] = useState<boolean>(true);
  const [showPaywallModal, setShowPaywallModal] = useState<boolean>(false);

  // Duolingo Gamification Stats
  const [hearts, setHearts] = useState<number>(5);
  const [streakDays, setStreakDays] = useState<number>(3);
  const [completedLessons, setCompletedLessons] = useState<
    Record<string, { completed: boolean; stars: number; score: number }>
  >({});
  const [lockedNotice, setLockedNotice] = useState<string | null>(null);

  const isAdmin = currentUser?.email === 'dalelhanali517@gmail.com';

  // 1. Check user access for "Алинұр ДЖТ курсы"
  const checkUserAccess = async () => {
    setIsCheckingAccess(true);

    // Admin always has immediate full access
    if (currentUser?.email === 'dalelhanali517@gmail.com') {
      setHasAccess(true);
      setIsCheckingAccess(false);
      return;
    }

    // Check user Firestore document
    if (currentUser?.id) {
      try {
        const userDoc = await getDoc(doc(db, 'users', currentUser.id));
        if (userDoc.exists() && userDoc.data()?.alinur_djt_access === true) {
          setHasAccess(true);
          setIsCheckingAccess(false);
          return;
        }

        // Check alinur_djt_access collection
        if (currentUser?.email) {
          const cleanEmail = currentUser.email.toLowerCase().replace(/[^a-zA-Z0-9_-]/g, '_');
          const accessDoc = await getDoc(doc(db, 'alinur_djt_access', cleanEmail));
          if (accessDoc.exists() && accessDoc.data()?.active !== false) {
            setHasAccess(true);
            setIsCheckingAccess(false);
            return;
          }
        }
      } catch (err) {
        console.warn('DJT Access check error:', err);
      }
    }

    // Local storage check fallback
    const localAccess = localStorage.getItem(`alinur_djt_access_${currentUser?.id || 'guest'}`);
    if (localAccess === 'granted') {
      setHasAccess(true);
    } else {
      setHasAccess(false);
    }

    setIsCheckingAccess(false);
  };

  // 2. Load user progress from Firestore / localStorage
  const loadProgress = async () => {
    const local = localStorage.getItem(`alinur_djt_progress_${currentUser?.id || 'guest'}`);
    let map = local ? JSON.parse(local) : {};

    if (currentUser?.id) {
      try {
        const progDoc = await getDoc(doc(db, 'users', currentUser.id, 'djt_course', 'progress'));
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

  // Handle lesson completion
  const handleLessonComplete = async (lessonId: string, stars: number, xpGained: number) => {
    const updated = {
      ...completedLessons,
      [lessonId]: { completed: true, stars, score: xpGained }
    };
    setCompletedLessons(updated);

    // Save to localStorage
    localStorage.setItem(`alinur_djt_progress_${currentUser?.id || 'guest'}`, JSON.stringify(updated));

    // Save to Firestore
    if (currentUser?.id) {
      try {
        await setDoc(
          doc(db, 'users', currentUser.id, 'djt_course', 'progress'),
          updated,
          { merge: true }
        );
      } catch (e) {
        console.warn('Failed to save DJT progress to Firestore:', e);
      }
    }

    // Reward XP
    if (addXpNotification) {
      addXpNotification(xpGained, `«${activeLesson?.title || 'ДЖТ сабағы'}» сәтті меңгерілді!`);
    }

    setActiveLesson(null);
  };

  const handleLoseHeart = () => {
    setHearts((prev) => Math.max(prev - 1, 0));
  };

  // Refill hearts
  const handleRefillHearts = () => {
    setHearts(5);
  };

  // Check if a lesson is unlocked
  const isLessonUnlocked = (lessonIndexInAll: number) => {
    // Admin (dalelhanali517@gmail.com) has ALL lessons completely unlocked!
    if (isAdmin) return true;

    // For other users: sequential progression
    if (lessonIndexInAll === 0) return true; // first lesson always unlocked
    const prevLesson = ALL_DJT_LESSONS[lessonIndexInAll - 1];
    return !!completedLessons[prevLesson.id]?.completed;
  };

  const totalCompletedCount = Object.keys(completedLessons).filter((k) => completedLessons[k]?.completed).length;
  const totalLessonsCount = ALL_DJT_LESSONS.length;
  const progressPercent = Math.round((totalCompletedCount / Math.max(totalLessonsCount, 1)) * 100);

  // If loading access state
  if (isCheckingAccess) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <RefreshCw className="w-8 h-8 text-amber-500 animate-spin" />
        <p className="text-slate-400 text-sm">«Алинұр ДЖТ курсы» деректері жүктелуде...</p>
      </div>
    );
  }

  // If user does not have access yet
  if (!hasAccess && !showPaywallModal) {
    return (
      <div className="space-y-6">
        <AlinurDjtPaywall
          userEmail={currentUser?.email}
          onRefreshAccess={checkUserAccess}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-16">
      {/* 1. TOP HEADER & GAMIFICATION DASHBOARD */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-slate-950 border border-amber-500/30 rounded-3xl p-5 sm:p-6 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-bold uppercase tracking-wider">
              <Globe2 className="w-3.5 h-3.5" />
              <span>Дүниежүзі тарихы (ДЖТ) • Авторлық курс</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Алинұр ДЖТ курсы
            </h1>
            <p className="text-slate-400 text-xs sm:text-sm">
              Ежелгіден бүгінге дейінгі дүниежүзі тарихының толық ҰБТ бағдарламасы.
            </p>
          </div>

          {/* Gamification Stats: Hearts, Streak, Progress */}
          <div className="flex items-center gap-3">
            {/* Hearts Counter */}
            <div
              onClick={handleRefillHearts}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-slate-800/80 border border-slate-700/80 text-rose-400 font-extrabold text-sm cursor-pointer hover:bg-slate-800 transition-all"
              title="Жүрекшелерді толықтыру (басыңыз)"
            >
              <Heart className="w-4 h-4 fill-rose-500 text-rose-500 animate-pulse" />
              <span>{hearts} / 5</span>
            </div>

            {/* Streak Counter */}
            <div className="flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-slate-800/80 border border-slate-700/80 text-amber-400 font-extrabold text-sm">
              <Flame className="w-4 h-4 fill-amber-400 text-amber-400" />
              <span>{streakDays} күн</span>
            </div>

            {/* Progress Badge */}
            <div className="flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-300 font-extrabold text-sm">
              <Trophy className="w-4 h-4 text-amber-400" />
              <span>{totalCompletedCount}/{totalLessonsCount} деңгей</span>
            </div>
          </div>
        </div>

        {/* Global Progress Bar */}
        <div className="mt-5 space-y-1.5">
          <div className="flex justify-between text-xs text-slate-400 font-semibold">
            <span>Курстың меңгерілуі</span>
            <span className="text-amber-400 font-bold">{progressPercent}%</span>
          </div>
          <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden">
            <div
              className="bg-gradient-to-r from-amber-500 to-yellow-400 h-full rounded-full transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Admin status pill */}
        {isAdmin && (
          <div className="mt-4 pt-3 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-bold">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>👑 Бас әкімші: Сізге барлық 16 сабақ бірден ашық • Бейнесабақ қосу құқығы берілген</span>
            </div>
            <button
              onClick={() => setActiveTab('admin')}
              className="text-xs text-amber-400 hover:text-amber-300 font-bold underline underline-offset-4"
            >
              Қатысушыларға рұқсат беру →
            </button>
          </div>
        )}
      </div>

      {/* Floating Locked Notice Toast */}
      {lockedNotice && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-2xl bg-slate-900 border border-amber-500/50 text-white text-xs sm:text-sm font-semibold shadow-2xl flex items-center gap-3 animate-in fade-in slide-in-from-bottom-4 duration-200 max-w-md w-[92%]">
          <Lock className="w-5 h-5 text-amber-400 shrink-0" />
          <span className="flex-1">{lockedNotice}</span>
          <button
            onClick={() => setLockedNotice(null)}
            className="text-slate-400 hover:text-white text-xs font-bold p-1"
          >
            ✕
          </button>
        </div>
      )}

      {/* 2. SUB-NAVIGATION TABS */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setActiveTab('path')}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm flex items-center gap-2 transition-all ${
              activeTab === 'path'
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            <GraduationCap className="w-4 h-4" />
            <span>Оқу соқпағы (Duolingo Path)</span>
          </button>

          <button
            onClick={() => setActiveTab('videos')}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm flex items-center gap-2 transition-all ${
              activeTab === 'videos'
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            <Video className="w-4 h-4" />
            <span>Бейнесабақтар (Видеокурс)</span>
          </button>

          <button
            onClick={() => setActiveTab('flashcards')}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm flex items-center gap-2 transition-all ${
              activeTab === 'flashcards'
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            <Brain className="w-4 h-4" />
            <span>Флэш-карталар</span>
          </button>
        </div>

        {/* Admin Tab if curator */}
        {isAdmin && (
          <button
            onClick={() => setActiveTab('admin')}
            className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
              activeTab === 'admin'
                ? 'bg-amber-500 text-slate-950'
                : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Админ-панель</span>
          </button>
        )}
      </div>

      {/* 3. TAB CONTENT */}
      {activeTab === 'admin' && isAdmin ? (
        <AlinurDjtAdminModal />
      ) : activeTab === 'videos' ? (
        <AlinurDjtVideosView />
      ) : activeTab === 'flashcards' ? (
        <AlinurDjtFlashcardsView
          onAddXp={(amount, reason) => {
            if (addXpNotification) addXpNotification(amount, reason);
          }}
        />
      ) : (
        /* DUOLINGO-STYLE CHRONOLOGICAL LEARNING PATH */
        <div className="space-y-12">
          {ALINUR_DJT_PERIODS.map((period, periodIndex) => {
            return (
              <div key={period.id} className="space-y-6">
                {/* Period Banner Header */}
                <div
                  className={`relative overflow-hidden rounded-3xl p-6 border border-slate-800 bg-gradient-to-r ${period.accentGradient} shadow-lg`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <span className="text-xs uppercase font-extrabold tracking-wider text-amber-400">
                        {period.kazakhTitle}
                      </span>
                      <h2 className="text-xl sm:text-2xl font-extrabold text-white">{period.title}</h2>
                      <span className="inline-block text-xs text-slate-400 font-medium">
                        Уақыт шеңбері: {period.timeframe}
                      </span>
                      <p className="text-xs text-slate-300 max-w-2xl mt-1 leading-relaxed">
                        {period.description}
                      </p>
                    </div>

                    <div className="shrink-0 flex items-center gap-2">
                      <div className="w-12 h-12 rounded-2xl bg-slate-900/80 border border-slate-700 flex items-center justify-center text-amber-400 font-extrabold">
                        {period.order}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Duolingo Winding Steps Path */}
                <div className="flex flex-col items-center gap-6 py-4">
                  {period.lessons.map((lesson, lessonIdx) => {
                    const globalIndex = ALL_DJT_LESSONS.findIndex((l) => l.id === lesson.id);
                    const isUnlocked = isLessonUnlocked(globalIndex);
                    const isCompleted = !!completedLessons[lesson.id]?.completed;
                    const stars = completedLessons[lesson.id]?.stars || 0;

                    // Alternating zigzag offset: -24px, 0px, 24px, 0px
                    const offsetIndex = lessonIdx % 4;
                    const offsetClass =
                      offsetIndex === 1
                        ? 'sm:translate-x-12'
                        : offsetIndex === 3
                        ? 'sm:-translate-x-12'
                        : 'translate-x-0';

                    return (
                      <div
                        key={lesson.id}
                        className={`flex flex-col items-center transition-all ${offsetClass}`}
                      >
                        {/* Interactive Node Button */}
                        <div className="relative group">
                          {/* Active / Current lesson pulsing highlight */}
                          {isUnlocked && !isCompleted && (
                            <div className="absolute -inset-2 bg-amber-500/30 rounded-full blur-md animate-pulse pointer-events-none" />
                          )}

                          <button
                            onClick={() => {
                              if (!isUnlocked) {
                                setLockedNotice(`🔒 №${lesson.unitNumber} «${lesson.title}» сабағы құлыптаулы. Алдыңғы сабақты сәтті аяқтаған соң ашылады!`);
                                setTimeout(() => setLockedNotice(null), 4000);
                                return;
                              }
                              setActiveLesson(lesson);
                            }}
                            className={`w-20 h-20 sm:w-24 sm:h-24 rounded-full flex flex-col items-center justify-center border-4 transition-all shadow-xl active:scale-95 relative ${
                              isCompleted
                                ? 'bg-gradient-to-b from-amber-400 to-amber-500 border-amber-300 text-slate-950 shadow-amber-500/30 font-bold'
                                : isUnlocked
                                ? 'bg-gradient-to-b from-slate-800 to-slate-900 border-amber-400 text-white hover:border-amber-300 hover:scale-105 shadow-amber-500/20'
                                : 'bg-slate-900 border-slate-800 text-slate-600 opacity-60 hover:opacity-80 cursor-pointer'
                            }`}
                          >
                            {isCompleted ? (
                              <>
                                <CheckCircle className="w-8 h-8 text-slate-950" />
                                <div className="flex gap-0.5 mt-0.5">
                                  {[1, 2, 3].map((s) => (
                                    <Star
                                      key={s}
                                      className={`w-2.5 h-2.5 ${
                                        s <= stars
                                          ? 'fill-slate-950 text-slate-950'
                                          : 'text-slate-950/40'
                                      }`}
                                    />
                                  ))}
                                </div>
                              </>
                            ) : isUnlocked ? (
                              <>
                                <Play className="w-8 h-8 fill-amber-400 text-amber-400 group-hover:scale-110 transition-transform" />
                                <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-300 mt-1">
                                  Бастау
                                </span>
                              </>
                            ) : (
                              <Lock className="w-7 h-7 text-slate-600" />
                            )}

                            {/* Crown / Level Number Badge */}
                            <div className="absolute -bottom-2 px-2.5 py-0.5 rounded-full bg-slate-950 border border-slate-700 text-[10px] font-black text-amber-300 shadow">
                              №{lesson.unitNumber}
                            </div>
                          </button>
                        </div>

                        {/* Title and details preview below node */}
                        <div className="text-center mt-3 max-w-xs space-y-1">
                          <h4 className="font-bold text-sm text-white leading-tight">
                            {lesson.title}
                          </h4>
                          <p className="text-[11px] text-slate-400 line-clamp-1">
                            {lesson.shortDesc}
                          </p>
                          <div className="inline-flex items-center gap-2 text-[10px] text-amber-400 font-semibold">
                            <span>+{lesson.xpReward} XP</span>
                            <span>•</span>
                            <span>~{lesson.estimatedMinutes} мин</span>
                          </div>
                        </div>

                        {/* Connecting Path Line */}
                        {lessonIdx < period.lessons.length - 1 && (
                          <div className="w-1.5 h-8 bg-slate-800 my-1 rounded-full" />
                        )}
                      </div>
                    );
                  })}

                  {/* Period Boss Checkpoint Trophy */}
                  <div className="pt-2 text-center flex flex-col items-center">
                    <div className="w-1.5 h-8 bg-slate-800 rounded-full mb-2" />
                    <div className="p-4 rounded-3xl bg-slate-900 border border-amber-500/30 flex items-center gap-3 shadow-lg">
                      <div className="w-10 h-10 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center">
                        <Award className="w-6 h-6" />
                      </div>
                      <div className="text-left">
                        <h4 className="text-xs font-bold text-white uppercase">
                          {period.title} белесі
                        </h4>
                        <p className="text-[11px] text-slate-400">
                          Барлық бөлімді оқып, дәуірді толық меңгеріңіз
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 4. ACTIVE LESSON PLAYER MODAL */}
      {activeLesson && (
        <AlinurDjtLessonPlayer
          lesson={activeLesson}
          userHearts={hearts}
          onLoseHeart={handleLoseHeart}
          onLessonComplete={handleLessonComplete}
          onClose={() => setActiveLesson(null)}
        />
      )}
    </div>
  );
};
