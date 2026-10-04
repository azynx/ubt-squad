import React, { useState, useEffect } from 'react';
import {
  Flame,
  Clock,
  Target,
  Sparkles,
  Play,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Swords,
  BookOpen,
  Award,
  ChevronRight,
  BarChart3,
  X,
  Users,
  Crown,
  Globe2,
  Zap,
  Lock
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { QuizModal } from './QuizModal';
import { teamWeakTopics } from '../data/initialState';
import { Question } from '../types';
import { checkAliCourseAccess, checkDjtCourseAccess } from '../utils/courseAccess';

export const Dashboard: React.FC = () => {
  const {
    group,
    currentUser,
    friends,
    dailyMission,
    completeDailyMission,
    questions,
    setActiveTab,
    setSelectedSubject
  } = useApp();

  const [activeQuizQuestions, setActiveQuizQuestions] = useState<Question[] | null>(null);
  const [quizTitle, setQuizTitle] = useState('');
  const [showStatsWidget, setShowStatsWidget] = useState(false);

  // Course access states
  const [hasAliAccess, setHasAliAccess] = useState(false);
  const [hasDjtAccess, setHasDjtAccess] = useState(false);

  useEffect(() => {
    let isMounted = true;
    Promise.all([
      checkAliCourseAccess(currentUser),
      checkDjtCourseAccess(currentUser)
    ]).then(([ali, djt]) => {
      if (isMounted) {
        setHasAliAccess(ali.hasAccess);
        setHasDjtAccess(djt.hasAccess);
      }
    });
    return () => {
      isMounted = false;
    };
  }, [currentUser]);

  // Daily Boss question
  const bossQuestion = questions.find((q) => q.difficulty === 'boss') || questions[0];

  // Team daily progress calculations
  const teamDailyProgress = 1420;
  const teamDailyTarget = 2000;
  const teamPercent = Math.min(Math.round((teamDailyProgress / teamDailyTarget) * 100), 100);

  const handleStartMission = () => {
    // Generate a set of 10 practice questions mixed between history and math
    const missionQs = [
      ...questions.filter((q) => q.subjectId === 'history').slice(0, 5),
      ...questions.filter((q) => q.subjectId === 'math').slice(0, 5)
    ];
    setQuizTitle('Бүгінгі миссия тапсырмалары');
    setActiveQuizQuestions(missionQs);
  };

  const handleStartBoss = () => {
    setQuizTitle('👹 BOSS OF THE DAY — Тәуліктік шайқас');
    setActiveQuizQuestions([bossQuestion]);
  };

  const handleStartWeakTopic = (topicName: string) => {
    const topicQs = questions.filter((q) => q.topic.toLowerCase().includes(topicName.toLowerCase())).slice(0, 8);
    const qs = topicQs.length > 0 ? topicQs : questions.slice(0, 5);
    setQuizTitle(`Командалық әлсіз тақырып: ${topicName}`);
    setActiveQuizQuestions(qs);
  };

  return (
    <div className="space-y-6 sm:space-y-8 pb-16 animate-in fade-in duration-300">
      {/* 1. Header with Airiness & Stats Widget Trigger */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="px-2.5 py-0.5 rounded-lg bg-amber-500/15 border border-amber-500/30 text-amber-300 font-bold text-xs">
              ҰБТ 2026
            </span>
            <span className="text-xs text-slate-400">
              Сәлем, <strong className="text-slate-200 font-semibold">{currentUser.name}</strong>!
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            {group.name}
          </h1>
        </div>

        {/* Stats Trigger Button (Opens the Modal Widget on Mobile & Desktop) */}
        <button
          id="btn-open-stats-widget"
          onClick={() => setShowStatsWidget(true)}
          className="flex items-center justify-between sm:justify-start gap-3 px-4 py-2.5 rounded-2xl bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-slate-200 transition-all shadow-md group shrink-0"
        >
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-amber-500/15 text-amber-400 flex items-center justify-center">
              <BarChart3 className="w-4 h-4" />
            </div>
            <div className="text-left">
              <p className="text-[11px] text-slate-400">Статистика</p>
              <p className="text-xs font-bold text-white flex items-center gap-1.5">
                <span>{currentUser.streak} күн 🔥</span>
                <span className="text-slate-600">•</span>
                <span className="text-amber-400 font-mono">{currentUser.xp} XP</span>
              </p>
            </div>
          </div>
          <span className="text-[11px] text-amber-400/90 font-semibold bg-amber-500/10 px-2 py-1 rounded-lg border border-amber-500/20 group-hover:bg-amber-500/20">
            Көру
          </span>
        </button>
      </div>

      {/* 2. THE ONE MAIN CARD OF THE DAY (Фокус внимания: 1 главная карточка задачи дня) */}
      <div className="relative rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-amber-950/30 border border-slate-800 p-6 sm:p-8 shadow-2xl overflow-hidden">
        <div className="absolute -right-12 -bottom-12 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative z-10 space-y-6">
          {/* Card Eyebrow */}
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-base">
                🎯
              </span>
              <div>
                <span className="text-[11px] font-bold tracking-wider text-amber-400 uppercase">
                  Бүгінгі басты міндет
                </span>
                <h2 className="text-lg sm:text-xl font-extrabold text-white">
                  {dailyMission.title}
                </h2>
              </div>
            </div>
            <span className="px-3 py-1 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-300 font-extrabold text-xs font-mono">
              +{dailyMission.rewardXp} XP сыйлық
            </span>
          </div>

          {/* Sub-goals with clean airy layout */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* History */}
            <div className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/60 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="text-lg">🇰🇿</span>
                <div>
                  <p className="text-xs font-bold text-white">Қазақстан тарихы</p>
                  <p className="text-[11px] text-slate-400">
                    {dailyMission.historyCompleted} / {dailyMission.historyTarget} сұрақ
                  </p>
                </div>
              </div>
              {dailyMission.historyCompleted >= dailyMission.historyTarget ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              ) : (
                <span className="text-xs font-bold text-amber-400 font-mono">
                  {Math.round((dailyMission.historyCompleted / dailyMission.historyTarget) * 100)}%
                </span>
              )}
            </div>

            {/* Math */}
            <div className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/60 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="text-lg">🧮</span>
                <div>
                  <p className="text-xs font-bold text-white">Матсауаттылық</p>
                  <p className="text-[11px] text-slate-400">
                    {dailyMission.mathCompleted} / {dailyMission.mathTarget} есеп
                  </p>
                </div>
              </div>
              {dailyMission.mathCompleted >= dailyMission.mathTarget ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              ) : (
                <span className="text-xs font-bold text-amber-400 font-mono">
                  {Math.round((dailyMission.mathCompleted / dailyMission.mathTarget) * 100)}%
                </span>
              )}
            </div>

            {/* Study Time */}
            <div className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/60 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="text-lg">⏱</span>
                <div>
                  <p className="text-xs font-bold text-white">Күндік уақыт</p>
                  <p className="text-[11px] text-slate-400">
                    {dailyMission.studyMinutesCompleted} / {dailyMission.studyMinutesTarget} мин
                  </p>
                </div>
              </div>
              {dailyMission.studyMinutesCompleted >= dailyMission.studyMinutesTarget ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              ) : (
                <span className="text-xs font-bold text-amber-400 font-mono">
                  {Math.round((dailyMission.studyMinutesCompleted / dailyMission.studyMinutesTarget) * 100)}%
                </span>
              )}
            </div>
          </div>

          {/* Primary Action Button */}
          <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            {dailyMission.completed ? (
              <div className="w-full py-4 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-bold text-sm text-center flex items-center justify-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                <span>Бүгінгі міндет толық орындалды! Жарайсың!</span>
              </div>
            ) : (
              <>
                <button
                  id="btn-primary-start-today"
                  onClick={handleStartMission}
                  className="flex-1 py-4 px-6 rounded-2xl bg-gradient-to-r from-amber-400 via-amber-500 to-yellow-400 hover:from-amber-300 hover:to-yellow-300 text-slate-950 font-black text-sm sm:text-base shadow-xl shadow-amber-500/20 flex items-center justify-center gap-2.5 transition-all hover:scale-[1.01] active:scale-[0.99]"
                >
                  <Play className="w-5 h-5 fill-slate-950" />
                  <span>Тапсырманы бастау</span>
                  <ArrowRight className="w-4 h-4 ml-1" />
                </button>
                <button
                  onClick={completeDailyMission}
                  className="py-4 px-5 rounded-2xl bg-slate-800 hover:bg-slate-750 text-slate-300 hover:text-white font-semibold text-xs sm:text-sm border border-slate-700 transition-colors"
                >
                  Орындалды деп белгілеу
                </button>
              </>
            )}
          </div>

          {/* Quick Subject Switch Bar */}
          <div className="pt-4 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3 text-xs">
            <span className="text-slate-400 font-medium">Пәндер бойынша бөлек жаттығу:</span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  setSelectedSubject('history');
                  setActiveTab('history');
                }}
                className="px-3.5 py-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-750 border border-slate-700 text-slate-200 hover:text-amber-300 flex items-center gap-1.5 transition-colors font-semibold"
              >
                <span>🇰🇿</span> Тарих
              </button>
              <button
                onClick={() => {
                  setSelectedSubject('math');
                  setActiveTab('math');
                }}
                className="px-3.5 py-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-750 border border-slate-700 text-slate-200 hover:text-sky-300 flex items-center gap-1.5 transition-colors font-semibold"
              >
                <span>🧮</span> Матсауат
              </button>
              <button
                onClick={() => setActiveTab('feynman')}
                className="px-3.5 py-1.5 rounded-xl bg-purple-500/15 hover:bg-purple-500/25 border border-purple-500/30 text-purple-300 flex items-center gap-1.5 transition-colors font-semibold"
              >
                <span>🧠</span> Фейнман
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 2.3. Mobile & Desktop Fast Access "Курстарым" Section */}
      <div className="p-4 sm:p-5 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xl">🎓</span>
            <div>
              <h3 className="text-sm sm:text-base font-black text-white">Курстарым</h3>
              <p className="text-[11px] text-slate-400 hidden xs:block">Жедел жалғастыру немесе қайталау</p>
            </div>
          </div>
          <button
            onClick={() => setActiveTab('courses')}
            className="text-xs font-bold text-amber-400 hover:text-amber-300 flex items-center gap-1 transition-colors px-2.5 py-1 rounded-xl bg-amber-500/10 border border-amber-500/20 hover:bg-amber-500/20 cursor-pointer"
          >
            <span>Барлық курсты көру</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Ali Course */}
          <button
            onClick={() => setActiveTab('ali_course')}
            className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-850 hover:bg-slate-800 border border-amber-500/20 hover:border-amber-500/50 transition-all text-left group cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-amber-500 to-yellow-400 text-slate-950 flex items-center justify-center font-black shrink-0 group-hover:scale-105 transition-transform shadow-md shadow-amber-500/20">
                <Crown className="w-6 h-6 stroke-[2.5]" />
              </div>
              <div className="truncate">
                <div className="flex items-center gap-1.5">
                  <p className="text-xs sm:text-sm font-bold text-white group-hover:text-amber-300 transition-colors truncate">
                    Али курсы
                  </p>
                  <span className="text-[9px] font-black px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300">
                    ҰБТ
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 truncate mt-0.5">
                  Қазақстан тарихы (6 & 10 сынып)
                </p>
              </div>
            </div>
            <div className="shrink-0 ml-2">
              {hasAliAccess ? (
                <span className="px-2.5 py-1 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[10px] font-black flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>Қолжетімді</span>
                </span>
              ) : (
                <span className="px-2.5 py-1 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-300 text-[10px] font-black flex items-center gap-1">
                  <Lock className="w-3 h-3" />
                  <span>500 ₸</span>
                </span>
              )}
            </div>
          </button>

          {/* JZT / Alinur Course */}
          <button
            onClick={() => setActiveTab('djt_course')}
            className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-850 hover:bg-slate-800 border border-sky-500/20 hover:border-sky-500/50 transition-all text-left group cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-sky-500 to-blue-600 text-white flex items-center justify-center font-black shrink-0 group-hover:scale-105 transition-transform shadow-md shadow-sky-500/20">
                <Globe2 className="w-6 h-6 stroke-[2.5]" />
              </div>
              <div className="truncate">
                <div className="flex items-center gap-1.5">
                  <p className="text-xs sm:text-sm font-bold text-white group-hover:text-sky-300 transition-colors truncate">
                    JZT / Алинұр
                  </p>
                  <span className="text-[9px] font-black px-1.5 py-0.2 rounded bg-sky-500/20 text-sky-300">
                    ДЖТ
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 truncate mt-0.5">
                  Дүниежүзі тарихы (4 кезең)
                </p>
              </div>
            </div>
            <div className="shrink-0 ml-2">
              {hasDjtAccess ? (
                <span className="px-2.5 py-1 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[10px] font-black flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>Қолжетімді</span>
                </span>
              ) : (
                <span className="px-2.5 py-1 rounded-xl bg-sky-500/15 border border-sky-500/30 text-sky-300 text-[10px] font-black flex items-center gap-1">
                  <Lock className="w-3 h-3" />
                  <span>599 ₸</span>
                </span>
              )}
            </div>
          </button>
        </div>
      </div>

      {/* 2.4. SQUAD FLOW Banner */}
      <div className="p-5 sm:p-6 rounded-3xl bg-gradient-to-r from-amber-500/10 via-slate-900 to-sky-950/30 border border-amber-500/30 shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-500 to-amber-400 text-slate-950 font-black flex items-center justify-center shadow-lg shadow-amber-500/20 shrink-0">
            <Zap className="w-6 h-6 fill-slate-950" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-black text-amber-400 uppercase tracking-wider">
                ⚡ SQUAD FLOW
              </span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-bold border border-amber-500/30">
                ЖАҢА
              </span>
            </div>
            <h3 className="text-base sm:text-lg font-black text-white">
              «Свайп жаса. Ойлан. Жауап бер.»
            </h3>
            <p className="text-xs text-slate-300">
              ҰБТ сұрақтарын тік свайп арқылы үздіксіз шешіп, бірге түсіндірме оқып, XP жинаңыз.
            </p>
          </div>
        </div>

        <button
          onClick={() => setActiveTab('flow')}
          className="px-6 py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs uppercase tracking-wider shadow-lg shadow-amber-500/20 flex items-center gap-2 transition-all shrink-0 cursor-pointer"
        >
          <span>FLOW бастау ⚡</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* 2.5. Mock UNT Quick Access Banner */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-slate-900 via-amber-950/20 to-slate-900 border border-amber-500/30 shadow-xl flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-2xl shrink-0">
            📝
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-black text-amber-400 uppercase tracking-wider">
                ЖАҢА МОДУЛЬ • 120 СҰРАҚ
              </span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold">
                AI Generator
              </span>
            </div>
            <h3 className="text-base sm:text-lg font-black text-white">
              Пробный ҰБТ (Жаңа нұсқалар)
            </h3>
            <p className="text-xs text-slate-400">
              Барлық пәндерге бейімделген жаңа нұсқалар, 4 сағаттық нақты таймер және әлсіз тақырыптар анализі.
            </p>
          </div>
        </div>

        <button
          onClick={() => setActiveTab('mock_unt')}
          className="px-6 py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg shadow-amber-500/20 flex items-center gap-2 transition-all"
        >
          <Play className="w-4 h-4 fill-slate-950" />
          <span>Сынақты бастау</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* 2.6. Author Courses Twin Grid (Әли курсы & Алинұр ДЖТ курсы қатарлас) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xl">🏆</span>
            <h3 className="text-base sm:text-lg font-black text-white">
              ҰБТ Авторлық жедел оқу курстары
            </h3>
          </div>
          <span className="text-xs text-amber-400 font-semibold hidden sm:inline">
            Али мен Алинұрдан арнайы бағдарламалар
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Card 1: Әлидің авторлық курсы */}
          <div className="relative rounded-3xl bg-gradient-to-br from-slate-900 via-amber-950/20 to-slate-900 border border-amber-500/30 p-5 sm:p-6 shadow-xl flex flex-col justify-between group hover:border-amber-500/50 transition-all">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-bold uppercase tracking-wider">
                  <Crown className="w-3.5 h-3.5" />
                  <span>Қазақстан тарихы</span>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-amber-500 text-slate-950 text-xs font-black shadow">
                  500 ₸
                </span>
              </div>

              <div>
                <h4 className="text-lg font-black text-white group-hover:text-amber-400 transition-colors">
                  Әлидің авторлық курсы
                </h4>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                  6 және 10-сынып параграфтары, 400+ сапалы сұрақ, 15 есте сақтау тәсілі, қателер банкі және бейнеуроктар.
                </p>
              </div>

              <div className="flex flex-wrap gap-2 pt-1 text-[11px] text-slate-400 font-medium">
                <span className="bg-slate-800/80 px-2.5 py-1 rounded-lg">✓ Конспектілер</span>
                <span className="bg-slate-800/80 px-2.5 py-1 rounded-lg">✓ Тесттер</span>
                <span className="bg-slate-800/80 px-2.5 py-1 rounded-lg">✓ Бейнесабақтар</span>
              </div>
            </div>

            <div className="pt-5 mt-2 border-t border-slate-800/80">
              <button
                onClick={() => setActiveTab('ali_course')}
                className="w-full py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 active:scale-95 transition-all"
              >
                <span>Әли курсына өту</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Card 2: Алинұр ДЖТ курсы */}
          <div className="relative rounded-3xl bg-gradient-to-br from-slate-900 via-sky-950/20 to-slate-900 border border-amber-500/30 p-5 sm:p-6 shadow-xl flex flex-col justify-between group hover:border-amber-500/50 transition-all">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-bold uppercase tracking-wider">
                  <Globe2 className="w-3.5 h-3.5" />
                  <span>Дүниежүзі тарихы</span>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-amber-500 text-slate-950 text-xs font-black shadow">
                  599 ₸
                </span>
              </div>

              <div>
                <h4 className="text-lg font-black text-white group-hover:text-amber-400 transition-colors">
                  Алинұр ДЖТ курсы
                </h4>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                  Ежелгі, Орта ғасырлар, Жаңа және Қазіргі заман. Duolingo оқу жолы, флэш-карталар және бейнесабақтар.
                </p>
              </div>

              <div className="flex flex-wrap gap-2 pt-1 text-[11px] text-slate-400 font-medium">
                <span className="bg-slate-800/80 px-2.5 py-1 rounded-lg">✓ 4 тарихи кезең</span>
                <span className="bg-slate-800/80 px-2.5 py-1 rounded-lg">✓ Duolingo соқпағы</span>
                <span className="bg-slate-800/80 px-2.5 py-1 rounded-lg">✓ Видеокурс</span>
              </div>
            </div>

            <div className="pt-5 mt-2 border-t border-slate-800/80">
              <button
                onClick={() => setActiveTab('djt_course')}
                className="w-full py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 active:scale-95 transition-all"
              >
                <span>Алинұр ДЖТ курсына өту</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Secondary Modules (On Desktop side-by-side; On Mobile naturally underneath with generous spacing) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* BOSS OF THE DAY Card */}
        <div className="p-6 rounded-3xl bg-gradient-to-br from-purple-950/40 via-slate-900 to-slate-900 border border-purple-500/30 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="text-2xl">👹</span>
              <div>
                <h3 className="text-base font-extrabold text-purple-200">BOSS OF THE DAY</h3>
                <p className="text-xs text-slate-400">Тәуліктің ең күрделі сұрағы</p>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-xl bg-purple-500/20 border border-purple-500/40 text-purple-300 font-bold text-xs font-mono">
              +50 XP
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-slate-800/80 border border-slate-700 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-amber-400">{bossQuestion.topic}</span>
              <span className="text-[11px] text-slate-400">Сквад сынағы</span>
            </div>
            <p className="text-xs sm:text-sm text-slate-200 line-clamp-2 leading-relaxed font-medium">
              {bossQuestion.question}
            </p>
          </div>

          <button
            onClick={handleStartBoss}
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-extrabold text-xs sm:text-sm shadow-lg shadow-purple-600/20 flex items-center justify-center gap-2 transition-all"
          >
            <Swords className="w-4 h-4" />
            <span>Босспен шайқасу</span>
          </button>
        </div>

        {/* Team Weak Topic Quick Workout */}
        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="text-2xl">⚠️</span>
              <div>
                <h3 className="text-base font-extrabold text-white">
                  Сквадтың әлсіз тақырыбы
                </h3>
                <p className="text-xs text-amber-400 font-bold">
                  {teamWeakTopics[0].topic}
                </p>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-300 font-bold text-xs">
              {teamWeakTopics[0].mistakeCount} қате
            </span>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed">
            Сквадтағы қатысушылар осы тақырыптан жиі қателесуде. Бірге 8 жаттығу есебін талдап, ұпайды көтеріңіз!
          </p>

          <button
            onClick={() => handleStartWeakTopic('пайыз')}
            className="w-full py-3.5 rounded-2xl bg-slate-800 hover:bg-slate-750 text-slate-200 hover:text-white font-bold text-xs sm:text-sm border border-slate-700 flex items-center justify-center gap-2 transition-colors"
          >
            <span>Қайталау жаттығуын бастау</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 4. POPUP STATS WIDGET MODAL (Всплывающий виджет статистики) */}
      {showStatsWidget && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden p-6 space-y-5 animate-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-amber-400" />
                <h3 className="text-base font-extrabold text-white">
                  Дайындық статистикасы
                </h3>
              </div>
              <button
                onClick={() => setShowStatsWidget(false)}
                className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* 4 Core Metrics Grid */}
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3.5 rounded-2xl bg-slate-800/60 border border-slate-700/60">
                <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-1">
                  <Clock className="w-3.5 h-3.5 text-sky-400" />
                  <span>ҰБТ-ға дейін</span>
                </div>
                <p className="text-xl font-black text-white">{group.daysUntilUbt} күн</p>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-800/60 border border-slate-700/60">
                <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-1">
                  <Target className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Бүгінгі мақсат</span>
                </div>
                <p className="text-xl font-black text-emerald-400">
                  {currentUser.questionsToday} / {currentUser.targetToday}
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-800/60 border border-slate-700/60">
                <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-1">
                  <Flame className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                  <span>Күндік серия</span>
                </div>
                <p className="text-xl font-black text-amber-400">{currentUser.streak} күн 🔥</p>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-800/60 border border-slate-700/60">
                <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-1">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>Жиналған XP</span>
                </div>
                <p className="text-xl font-black text-amber-300 font-mono">
                  {currentUser.xp.toLocaleString()} XP
                </p>
              </div>
            </div>

            {/* Squad Team Power Bar */}
            <div className="p-4 rounded-2xl bg-slate-800/50 border border-slate-800 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-white flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-amber-400" /> Командалық прогресс
                </span>
                <span className="font-bold text-amber-400 font-mono">{teamPercent}%</span>
              </div>
              <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden p-0.5 border border-slate-700">
                <div
                  className="bg-gradient-to-r from-amber-500 to-yellow-400 h-full rounded-full transition-all duration-500"
                  style={{ width: `${teamPercent}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-400">
                <span>{teamDailyProgress} XP жиналды</span>
                <span>Мақсат: {teamDailyTarget} XP</span>
              </div>
            </div>

            {/* Friends Online Preview */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-300 flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-slate-400" /> Қазір сквадта:
                </span>
                <button
                  onClick={() => {
                    setShowStatsWidget(false);
                    setActiveTab('team');
                  }}
                  className="text-amber-400 hover:underline text-[11px] font-semibold"
                >
                  Сквадқа өту →
                </button>
              </div>

              <div className="space-y-1.5">
                {friends.slice(0, 3).map((f) => (
                  <div
                    key={f.id}
                    className="p-2 rounded-xl bg-slate-800/40 border border-slate-800 flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-base">{f.avatar}</span>
                      <span className="text-slate-200 font-medium">{f.name}</span>
                    </div>
                    <span className="text-[11px] font-mono text-amber-400 font-bold">
                      {f.xp} XP
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Close Button */}
            <button
              onClick={() => setShowStatsWidget(false)}
              className="w-full py-3 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-300 hover:text-white font-bold text-xs transition-colors"
            >
              Жабу
            </button>
          </div>
        </div>
      )}

      {/* Active Quiz Modal */}
      {activeQuizQuestions && (
        <QuizModal
          questions={activeQuizQuestions}
          title={quizTitle}
          onClose={() => setActiveQuizQuestions(null)}
        />
      )}
    </div>
  );
};
