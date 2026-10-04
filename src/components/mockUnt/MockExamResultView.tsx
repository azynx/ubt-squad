import React, { useState } from 'react';
import {
  Trophy,
  Award,
  AlertTriangle,
  BookOpen,
  ArrowRight,
  RotateCcw,
  CheckCircle2,
  XCircle,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  Sparkles,
  BarChart3,
  Share2
} from 'lucide-react';
import { ExamAttempt, ExamScoreSummary } from '../../types/mockUnt';
import { ALL_EXAM_SUBJECTS } from '../../data/mockUnt/subjectsConfig';
import { useApp } from '../../context/AppContext';

interface MockExamResultViewProps {
  attempt: ExamAttempt;
  score: ExamScoreSummary;
  onRestart: () => void;
  onViewHistory: () => void;
}

export const MockExamResultView: React.FC<MockExamResultViewProps> = ({
  attempt,
  score,
  onRestart,
  onViewHistory
}) => {
  const { setActiveTab } = useApp();
  const [showWrongReview, setShowWrongReview] = useState<boolean>(false);
  const [copiedShare, setCopiedShare] = useState<boolean>(false);

  const questions = attempt.questions || [];
  const wrongQuestions = questions.filter((q) => {
    const userAns = attempt.answers[q.id]?.selectedOption;
    return !userAns || userAns.toUpperCase() !== q.correctAnswer.toUpperCase();
  });

  const handleOpenCourseTopic = (tabLink?: string) => {
    if (tabLink) {
      setActiveTab(tabLink);
    } else {
      setActiveTab('content');
    }
  };

  const handleShareResult = () => {
    const maxSc = score.maxScore || 140;
    const shareText = `🎯 Мен ҰБТ SQUAD сынағынан ${score.totalScore}/${maxSc} балл жинадым! (Дәлдік: ${score.percentage}%)\n\nСен қанша жинай аласың? Өзіңді тексер: @ubt_squad_bot`;
    const tg = (window as any).Telegram?.WebApp;

    if (tg?.openTelegramLink) {
      const shareUrl = `https://t.me/share/url?url=${encodeURIComponent('https://t.me/ubt_squad_bot')}&text=${encodeURIComponent(shareText)}`;
      tg.openTelegramLink(shareUrl);
      return;
    }

    if (navigator.share) {
      navigator.share({
        title: 'ҰБТ SQUAD Нәтижем',
        text: shareText,
        url: 'https://t.me/ubt_squad_bot'
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(shareText);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 3000);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* 1. Main Score Hero Card */}
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 border border-amber-500/30 p-8 sm:p-10 shadow-2xl text-center">
        <div className="absolute top-0 right-0 transform translate-x-8 -translate-y-8 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 transform -translate-x-8 translate-y-8 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-bold uppercase tracking-wider mb-4">
          <Trophy className="w-4 h-4 text-amber-400" />
          <span>ҰБТ Сынақ Нәтижесі</span>
        </div>

        <h1 className="text-3xl sm:text-4xl font-extrabold text-white mb-2">
          {attempt.variantTitle}
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 mb-8">
          Сынақ аяқталды. Төмендегі көрсеткіштер бойынша біліміңізді толықтырыңыз.
        </p>

        {/* Big Score Display */}
        <div className="inline-block p-6 sm:p-8 rounded-3xl bg-slate-850/80 border border-slate-700/80 shadow-inner mb-6">
          <div className="flex items-baseline justify-center gap-2">
            <span className="text-5xl sm:text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-200">
              {score.totalScore}
            </span>
            <span className="text-2xl sm:text-3xl font-bold text-slate-400">
              / {score.maxScore} балл
            </span>
          </div>
          <div className="mt-2 text-sm font-semibold text-slate-300">
            Жалпы дәлдік: <strong className="text-amber-400">{score.percentage}%</strong>
          </div>
        </div>

        {/* Pass / Grant status note */}
        <div>
          {score.totalScore >= 100 ? (
            <span className="px-4 py-2 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-bold inline-flex items-center gap-1.5">
              <Sparkles className="w-4 h-4" />
              <span>Керемет нәтиже! Мемлекеттік грант алу мүмкіндігі өте жоғары 🔥</span>
            </span>
          ) : score.totalScore >= 50 ? (
            <span className="px-4 py-2 rounded-xl bg-blue-500/15 border border-blue-500/30 text-blue-400 text-xs font-bold inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" />
              <span>Шекті балл жиналды (50+ балл). Әлі де шыңдалу қажет! 💪</span>
            </span>
          ) : (
            <span className="px-4 py-2 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-400 text-xs font-bold inline-flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4" />
              <span>Шекті баллға жетпеді. Төмендегі әлсіз тақырыптарды оқыңыз! ⚠️</span>
            </span>
          )}
        </div>
      </div>

      {/* 2. Subject Breakdown Cards */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4 shadow-xl">
        <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
          <BarChart3 className="w-4 h-4 text-amber-400" />
          <span>Пәндер бойынша нәтиже</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {Object.values(score.subjectScores).map((sub) => {
            const sMeta = ALL_EXAM_SUBJECTS[sub.subjectId];
            return (
              <div
                key={sub.subjectId}
                className="p-4 rounded-2xl bg-slate-850/80 border border-slate-800 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-lg">{sMeta?.icon || '📝'}</span>
                  <span className="text-xs font-bold px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                    {sub.percentage}%
                  </span>
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-200 line-clamp-1">{sub.subjectName}</h4>
                  <div className="flex items-baseline gap-1 mt-1">
                    <span className="text-xl font-black text-amber-400">{sub.score}</span>
                    <span className="text-xs font-semibold text-slate-400">/ {sub.maxScore} балл</span>
                  </div>
                </div>

                {/* Mini progress bar */}
                <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-amber-500 to-amber-400"
                    style={{ width: `${Math.min(100, sub.percentage)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. Weak Topics Analysis (Section 18 requirement) */}
      {score.weakTopics && score.weakTopics.length > 0 && (
        <div className="p-6 sm:p-8 rounded-3xl bg-slate-900 border border-amber-500/30 space-y-5 shadow-xl">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base sm:text-lg font-black text-white flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-amber-400" />
                <span>⚠️ Әлсіз тақырыптар сараптамасы</span>
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Қате кеткен сұрақтар бойынша анықталған осал тұстарыңыз. Түймені басып, материалды оқыңыз:
              </p>
            </div>
            <span className="px-3 py-1 rounded-full bg-amber-500/10 text-amber-400 text-xs font-bold">
              {score.weakTopics.length} тақырып
            </span>
          </div>

          <div className="space-y-2.5">
            {score.weakTopics.slice(0, 6).map((topic, i) => (
              <div
                key={i}
                className="p-4 rounded-2xl bg-slate-850/80 border border-slate-800 flex flex-wrap items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-white">{topic.topicName}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-400">
                      {topic.subjectName}
                    </span>
                  </div>
                  <p className="text-xs text-rose-400 mt-0.5">
                    Дәлдік: {topic.accuracyPercentage}% ({topic.wrongCount} қате сұрақ)
                  </p>
                </div>

                <button
                  onClick={() => handleOpenCourseTopic(topic.courseTabLink)}
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs inline-flex items-center gap-1.5 transition-all shadow"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Тақырыпты оқу</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. Wrong Answers Review & Mistake Bank note */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4 shadow-xl">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
              <XCircle className="w-4 h-4 text-rose-400" />
              <span>Қателер банкіне қосылды ({wrongQuestions.length} сұрақ)</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Барлық қате жіберілген сұрақтар автоматты түрде «Қателер банкі» бөлімінде сақталды.
            </p>
          </div>

          <button
            onClick={() => setShowWrongReview(!showWrongReview)}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs inline-flex items-center gap-1.5"
          >
            <span>{showWrongReview ? 'Жасыру' : 'Қателерді қарау'}</span>
            {showWrongReview ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>

        {showWrongReview && (
          <div className="space-y-4 pt-3 border-t border-slate-800">
            {wrongQuestions.map((q, idx) => {
              const userAns = attempt.answers[q.id]?.selectedOption;
              const correctOpt = q.options.find((o) => o.id === q.correctAnswer);
              const userOpt = q.options.find((o) => o.id === userAns);

              return (
                <div key={q.id} className="p-4 rounded-2xl bg-slate-850/80 border border-slate-800 space-y-3">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span className="font-bold text-slate-300">№{idx + 1}. {q.topicName}</span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-400">
                      {ALL_EXAM_SUBJECTS[q.subjectId]?.shortName}
                    </span>
                  </div>

                  <p className="text-sm text-white font-medium">{q.questionText}</p>

                  <div className="grid sm:grid-cols-2 gap-2 text-xs">
                    <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300">
                      <strong>Сіздің жауабыңыз:</strong> {userAns ? `${userAns}) ${userOpt?.text}` : 'Жауап берілмеді'}
                    </div>
                    <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300">
                      <strong>Дұрыс жауап:</strong> {q.correctAnswer}) {correctOpt?.text}
                    </div>
                  </div>

                  <div className="text-xs text-slate-400 bg-slate-900/60 p-3 rounded-xl border border-slate-800">
                    <strong className="text-amber-400">Түсіндірме:</strong> {q.explanation}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 5. Bottom Navigation Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <button
          onClick={onViewHistory}
          className="px-6 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs inline-flex items-center gap-2"
        >
          <BarChart3 className="w-4 h-4 text-amber-400" />
          <span>Менің нәтижелерім тарихы</span>
        </button>

        <div className="flex items-center gap-3">
          <button
            onClick={handleShareResult}
            className="px-5 py-3 rounded-2xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/30 text-sky-400 font-bold text-xs inline-flex items-center gap-2 transition-all active:scale-95"
          >
            <Share2 className="w-4 h-4 text-sky-400" />
            <span>{copiedShare ? 'Көшірілді! ✅' : 'Нәтижемен бөлісу 🚀'}</span>
          </button>

          <button
            onClick={onRestart}
            className="px-6 py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black text-xs uppercase tracking-wider inline-flex items-center gap-2 shadow-lg shadow-amber-500/10"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Жаңа пробный тапсыру</span>
          </button>
        </div>
      </div>
    </div>
  );
};
