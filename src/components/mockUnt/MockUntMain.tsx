import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  BookOpen,
  Trophy,
  Clock,
  Layers,
  ShieldCheck,
  TrendingUp,
  Play,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  Lock,
  ArrowRight,
  GraduationCap,
  Shuffle,
  FileCheck
} from 'lucide-react';
import {
  ExamAttempt,
  ExamScoreSummary,
  MockSubjectId,
  ProfilePairOption,
  ExamBlueprint
} from '../../types/mockUnt';
import { ALL_EXAM_SUBJECTS, POPULAR_PROFILE_PAIRS } from '../../data/mockUnt/subjectsConfig';
import {
  getActiveBlueprint,
  assembleExamVariant,
  getUserExamHistory
} from '../../services/mockUntService';
import { checkAliCourseAccess } from '../../utils/courseAccess';
import { useApp } from '../../context/AppContext';
import { MockExamPlayer } from './MockExamPlayer';
import { MockExamResultView } from './MockExamResultView';
import { MockExamHistoryView } from './MockExamHistoryView';
import { MockAdminDashboard } from './MockAdminDashboard';
import { AliPaywall } from '../aliCourse/AliPaywall';

export const MockUntMain: React.FC = () => {
  const { currentUser } = useApp();

  // Access State
  const [hasAccess, setHasAccess] = useState<boolean>(false);
  const [accessLoading, setAccessLoading] = useState<boolean>(true);
  const [showPaywall, setShowPaywall] = useState<boolean>(false);

  // App View State
  const [viewState, setViewState] = useState<'lobby' | 'in_exam' | 'results' | 'history' | 'admin'>('lobby');
  const [activeAttempt, setActiveAttempt] = useState<ExamAttempt | null>(null);
  const [lastScore, setLastScore] = useState<ExamScoreSummary | null>(null);

  // Selected Profile Pair
  const [selectedPairKey, setSelectedPairKey] = useState<string>(() => {
    const saved = localStorage.getItem('mock_unt_profile_pair');
    if (saved === 'kazakh_lang_literature') return 'geography_world_history';
    return saved || 'math_cs';
  });

  // Selected Mode
  const [examMode, setExamMode] = useState<'standard' | 'random' | 'subject'>('standard');
  const [singleSubjectChoice, setSingleSubjectChoice] = useState<MockSubjectId>('history');

  // Generation loading
  const [isStartingExam, setIsStartingExam] = useState<boolean>(false);

  const isAdmin = currentUser?.email === 'dalelhanali517@gmail.com';

  // 1. Check Course Access
  useEffect(() => {
    const verifyAccess = async () => {
      setAccessLoading(true);
      const res = await checkAliCourseAccess(currentUser);
      setHasAccess(res.hasAccess || res.isAdmin);
      setAccessLoading(false);
    };

    verifyAccess();
  }, [currentUser]);

  // 2. Check for active uncompleted attempt in localStorage
  useEffect(() => {
    try {
      const savedAttemptJson = localStorage.getItem('active_mock_unt_attempt');
      if (savedAttemptJson) {
        const parsed = JSON.parse(savedAttemptJson);
        if (parsed && !parsed.isCompleted && parsed.remainingSeconds > 0) {
          setActiveAttempt(parsed);
        }
      }
    } catch (_) {}
  }, []);

  const handlePairChange = (key: string) => {
    setSelectedPairKey(key);
    localStorage.setItem('mock_unt_profile_pair', key);
  };

  // 3. Start Exam Action
  const handleStartExam = async () => {
    if (!hasAccess && !isAdmin) {
      setShowPaywall(true);
      return;
    }

    setIsStartingExam(true);
    try {
      const blueprint = await getActiveBlueprint();
      const currentPair = POPULAR_PROFILE_PAIRS.find((p) => p.key === selectedPairKey) || POPULAR_PROFILE_PAIRS[0];

      // Assemble fresh variant automatically
      const { variant, questions, warnings } = await assembleExamVariant({
        blueprint,
        profileSlot1: currentPair.slot1,
        profileSlot2: currentPair.slot2,
        createdBy: currentUser?.id || 'student' // variants are readable by every student: no e-mail
      });

      let finalQuestions = questions;
      // Same pace as the real exam (240 min for 120 questions), scaled to this variant.
      let timeLimit = Math.max(
        10,
        Math.round((blueprint.timeLimitMinutes * questions.length) / (blueprint.totalQuestions || questions.length || 1)),
      );
      if (warnings?.length) console.info('[mock-unt] variant notes:', warnings);

      // If single subject mode chosen
      if (examMode === 'subject') {
        finalQuestions = questions.filter((q) => q.subjectId === singleSubjectChoice);
        timeLimit = Math.max(30, finalQuestions.length * 2);
      }

      const newAttempt: ExamAttempt = {
        id: `att-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        userId: currentUser?.id || 'guest',
        userEmail: currentUser?.email || 'guest@ubtsquad.kz',
        variantId: variant.id,
        variantTitle: examMode === 'subject'
          ? `${ALL_EXAM_SUBJECTS[singleSubjectChoice]?.name} (${finalQuestions.length} сұрақ)`
          : variant.title,
        blueprintVersion: blueprint.version,
        profileSubjects: {
          slot1: currentPair.slot1,
          slot2: currentPair.slot2
        },
        questions: finalQuestions,
        answers: {},
        markedQuestions: {},
        timeLimitMinutes: timeLimit,
        remainingSeconds: timeLimit * 60,
        startedAt: new Date().toISOString(),
        isCompleted: false
      };

      setActiveAttempt(newAttempt);
      localStorage.setItem('active_mock_unt_attempt', JSON.stringify(newAttempt));
      setViewState('in_exam');
    } catch (err: any) {
      alert(err.message || 'Сынақты бастауда қате орын алды.');
    } finally {
      setIsStartingExam(false);
    }
  };

  // 4. Resume saved attempt
  const handleResumeAttempt = () => {
    if (activeAttempt) {
      setViewState('in_exam');
    }
  };

  // 5. Discard active attempt and start clean
  const handleDiscardAttempt = () => {
    localStorage.removeItem('active_mock_unt_attempt');
    setActiveAttempt(null);
  };

  const selectedPair = POPULAR_PROFILE_PAIRS.find((p) => p.key === selectedPairKey) || POPULAR_PROFILE_PAIRS[0];

  // Render Subviews
  if (viewState === 'in_exam' && activeAttempt) {
    return (
      <MockExamPlayer
        attempt={activeAttempt}
        onFinish={(score) => {
          setLastScore(score);
          setViewState('results');
        }}
        onLeave={() => setViewState('lobby')}
      />
    );
  }

  if (viewState === 'results' && activeAttempt && lastScore) {
    return (
      <MockExamResultView
        attempt={activeAttempt}
        score={lastScore}
        onRestart={() => {
          setActiveAttempt(null);
          setLastScore(null);
          setViewState('lobby');
        }}
        onViewHistory={() => setViewState('history')}
      />
    );
  }

  if (viewState === 'history') {
    return (
      <MockExamHistoryView
        onStartNew={() => setViewState('lobby')}
      />
    );
  }

  if (viewState === 'admin' && isAdmin) {
    return (
      <div className="space-y-4">
        <button
          onClick={() => setViewState('lobby')}
          className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-bold hover:bg-slate-700"
        >
          ← Сынақ лоббиіне қайту
        </button>
        <MockAdminDashboard />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* 1. Header Banner */}
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-slate-900 via-slate-850 to-slate-900 border border-amber-500/30 p-6 sm:p-8 shadow-2xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-400 text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI-Powered Mock UNT Generator</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white">
              📝 Пробный ҰБТ (Жаңа нұсқалар)
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 max-w-xl">
              Әр тапсырған сайын жаңа бірегей нұсқа құрастырылады. Нақты ҰБТ форматы (120 сұрақ, 140 балл, 4 сағат) және қателер банкімен байланыс.
            </p>
          </div>

          {/* Action pills: History & Admin */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setViewState('history')}
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-slate-700 flex items-center gap-2"
            >
              <TrendingUp className="w-4 h-4 text-amber-400" />
              <span>Нәтижелерім</span>
            </button>

            {isAdmin && (
              <button
                onClick={() => setViewState('admin')}
                className="px-4 py-2.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 text-xs font-bold flex items-center gap-2"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Басқару панелі</span>
              </button>
            )}
          </div>
        </div>

        {/* Access status banner */}
        {!accessLoading && !hasAccess && !isAdmin && (
          <div className="mt-6 p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center text-amber-400 shrink-0">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-amber-300">«Алидың курсы» премиум сынағы</h4>
                <p className="text-[11px] text-slate-400">
                  Шексіз пробный ҰБТ тапсыру, нәтижелер анализі және бейнесабақтар бір реттік 500 ₸ төлемге кіреді.
                </p>
              </div>
            </div>

            <button
              onClick={() => setShowPaywall(true)}
              className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs uppercase tracking-wider shadow"
            >
              Қолжетімділікті ашу (500 ₸)
            </button>
          </div>
        )}
      </div>

      {/* 2. Resume Active Attempt Banner (if existing) */}
      {activeAttempt && !activeAttempt.isCompleted && (
        <div className="p-5 rounded-3xl bg-amber-500/15 border border-amber-500/40 flex flex-wrap items-center justify-between gap-4 shadow-lg animate-in fade-in duration-300">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 text-amber-300 flex items-center justify-center">
              <Clock className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">
                Сізде аяқталмаған сынақ бар: {activeAttempt.variantTitle}
              </h4>
              <p className="text-xs text-amber-200/80">
                Қалған уақыт: {Math.floor(activeAttempt.remainingSeconds / 60)} мин. Жауаптарыңыз толық сақталған.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleDiscardAttempt}
              className="px-3.5 py-2 rounded-xl bg-slate-850 hover:bg-slate-800 text-slate-400 hover:text-rose-400 text-xs font-bold"
            >
              Бас тарту
            </button>
            <button
              onClick={handleResumeAttempt}
              className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs uppercase tracking-wider flex items-center gap-2"
            >
              <Play className="w-4 h-4 fill-slate-950" />
              <span>Жалғастыру</span>
            </button>
          </div>
        </div>
      )}

      {/* 3. Main Configuration Card */}
      <div className="p-6 sm:p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-6 shadow-xl">
        <div className="border-b border-slate-800 pb-4">
          <h2 className="text-lg font-black text-white flex items-center gap-2">
            <span>🎯 Жаңа пробный ҰБТ</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Пәндеріңізді және сынақ режимін таңдап, батырманы басыңыз.
          </p>
        </div>

        {/* Profile Subject Selection */}
        <div className="space-y-3">
          <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
            1. Профильдік пәндеріңізді таңдаңыз:
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {POPULAR_PROFILE_PAIRS.map((pair) => {
              const isSelected = selectedPairKey === pair.key;
              return (
                <button
                  key={pair.key}
                  onClick={() => handlePairChange(pair.key)}
                  className={`p-4 rounded-2xl border text-left transition-all ${
                    isSelected
                      ? 'bg-amber-500/15 border-amber-500/50 text-white shadow-md shadow-amber-500/5'
                      : 'bg-slate-850/80 hover:bg-slate-800 border-slate-750 text-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold text-white">{pair.title}</span>
                    {isSelected && (
                      <span className="w-2 h-2 rounded-full bg-amber-400 shadow-sm shadow-amber-400" />
                    )}
                  </div>
                  <p className="text-[11px] text-slate-400 line-clamp-2">{pair.specialties}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Exam Mode Selection */}
        <div className="space-y-3 pt-2">
          <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
            2. Сынақ режимін таңдаңыз:
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <button
              onClick={() => setExamMode('standard')}
              className={`p-4 rounded-2xl border text-left transition-all ${
                examMode === 'standard'
                  ? 'bg-amber-500/15 border-amber-500/50 text-white'
                  : 'bg-slate-850/80 hover:bg-slate-800 border-slate-750 text-slate-300'
              }`}
            >
              <div className="flex items-center gap-2 mb-1">
                <FileCheck className="w-4 h-4 text-amber-400" />
                <span className="text-xs font-bold">1. Стандартты пробный</span>
              </div>
              <p className="text-[11px] text-slate-400">
                120 сұрақ, 140 балл, 4 сағат. Нақты ҰБТ спецификациясы.
              </p>
            </button>

            <button
              onClick={() => setExamMode('random')}
              className={`p-4 rounded-2xl border text-left transition-all ${
                examMode === 'random'
                  ? 'bg-amber-500/15 border-amber-500/50 text-white'
                  : 'bg-slate-850/80 hover:bg-slate-800 border-slate-750 text-slate-300'
              }`}
            >
              <div className="flex items-center gap-2 mb-1">
                <Shuffle className="w-4 h-4 text-amber-400" />
                <span className="text-xs font-bold">2. Жаңа кездейсоқ нұсқа</span>
              </div>
              <p className="text-[11px] text-slate-400">
                Қайталанбайтын сұрақтардан жиналған тың нұсқа.
              </p>
            </button>

            <button
              onClick={() => setExamMode('subject')}
              className={`p-4 rounded-2xl border text-left transition-all ${
                examMode === 'subject'
                  ? 'bg-amber-500/15 border-amber-500/50 text-white'
                  : 'bg-slate-850/80 hover:bg-slate-800 border-slate-750 text-slate-300'
              }`}
            >
              <div className="flex items-center gap-2 mb-1">
                <BookOpen className="w-4 h-4 text-amber-400" />
                <span className="text-xs font-bold">3. Пән бойынша жеке сынақ</span>
              </div>
              <p className="text-[11px] text-slate-400">
                Таңдалған бір ғана пәннен экспресс тест тапсыру.
              </p>
            </button>
          </div>
        </div>

        {/* Single Subject Picker if mode is 'subject' */}
        {examMode === 'subject' && (
          <div className="p-4 rounded-2xl bg-slate-850 border border-slate-750 space-y-2">
            <label className="block text-xs font-bold text-slate-300">
              Сынақ тапсыратын пәнді таңдаңыз:
            </label>
            <select
              value={singleSubjectChoice}
              onChange={(e) => setSingleSubjectChoice(e.target.value as any)}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white focus:outline-none"
            >
              {Object.values(ALL_EXAM_SUBJECTS).map((s) => (
                <option key={s.id} value={s.id}>
                  {s.icon} {s.name} ({s.defaultQuestionCount} сұрақ)
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Blueprint Summary Card */}
        <div className="p-4 sm:p-5 rounded-2xl bg-slate-950/60 border border-slate-800/80 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Емтихан құрылымы:</span>
            <span className="font-mono text-amber-400 font-bold">ҰБТ форматына бейімделген</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-1 text-[11px]">
            <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
              <span className="block text-slate-400">Қаз. тарихы</span>
              <span className="font-bold text-white">20 сұрақ</span>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
              <span className="block text-slate-400">Мат. сауат</span>
              <span className="font-bold text-white">10 сұрақ</span>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
              <span className="block text-slate-400">Оқу сауат</span>
              <span className="font-bold text-white">10 сұрақ</span>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
              <span className="block text-slate-400">{ALL_EXAM_SUBJECTS[selectedPair.slot1]?.shortName}</span>
              <span className="font-bold text-amber-400">40 сұрақ</span>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
              <span className="block text-slate-400">{ALL_EXAM_SUBJECTS[selectedPair.slot2]?.shortName}</span>
              <span className="font-bold text-amber-400">40 сұрақ</span>
            </div>
          </div>
        </div>

        {/* Start Button */}
        <div className="pt-2">
          <button
            onClick={handleStartExam}
            disabled={isStartingExam}
            className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 disabled:opacity-50 text-slate-950 font-black text-sm uppercase tracking-wider shadow-xl shadow-amber-500/20 inline-flex items-center justify-center gap-3 transition-all transform active:scale-95"
          >
            <Play className="w-5 h-5 fill-slate-950" />
            <span>{isStartingExam ? 'Нұсқа құрастырылуда...' : 'Бастау'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Ali Paywall Modal */}
      {showPaywall && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <AliPaywall
            userEmail={currentUser?.email}
            onClose={() => setShowPaywall(false)}
            onRefreshAccess={async () => {
              const res = await checkAliCourseAccess(currentUser);
              if (res.hasAccess || res.isAdmin) {
                setHasAccess(true);
                setShowPaywall(false);
              }
            }}
          />
        </div>
      )}
    </div>
  );
};
