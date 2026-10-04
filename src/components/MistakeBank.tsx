import React, { useState } from 'react';
import {
  RotateCcw,
  BookOpen,
  Trash2,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  TrendingDown,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { QuizModal } from './QuizModal';
import { Question } from '../types';
import { teamWeakTopics } from '../data/initialState';

export const MistakeBank: React.FC = () => {
  const { mistakes, questions, resolveMistake, deleteMistake } = useApp();
  const [filterSubject, setFilterSubject] = useState<'all' | 'history' | 'math'>('all');
  const [activeQuiz, setActiveQuiz] = useState<Question[] | null>(null);
  const [quizTitle, setQuizTitle] = useState('');
  const [expandedExplanationId, setExpandedExplanationId] = useState<string | null>(null);

  // Match mistakes with questions
  const mistakeItems = mistakes
    .map((m) => {
      const q = questions.find((item) => item.id === m.questionId);
      return { mistake: m, question: q };
    })
    .filter((item): item is { mistake: typeof item.mistake; question: Question } => !!item.question);

  const filteredMistakes = mistakeItems.filter((item) => {
    if (filterSubject === 'all') return true;
    return item.question.subjectId === filterSubject;
  });

  const unresolvedCount = mistakes.filter((m) => !m.resolved).length;

  const handleStartMistakesQuiz = () => {
    const unresolvedQs = mistakeItems
      .filter((item) => !item.mistake.resolved)
      .map((item) => item.question);

    if (unresolvedQs.length === 0) {
      alert('Сізде белсенді қателер жоқ! Барлық қателер толық талданған. Керемет нәтиже!');
      return;
    }

    setQuizTitle('📕 Қателерді қайталау тесті');
    setActiveQuiz(unresolvedQs);
  };

  const handleRetrySingle = (q: Question) => {
    setQuizTitle(`Қатені қайта шешу: ${q.topic}`);
    setActiveQuiz([q]);
  };

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-300">
      {/* Header */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-rose-950/40 via-slate-900 to-slate-900 border border-rose-500/20 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-3xl">📕</span>
            <span className="px-2.5 py-0.5 rounded-lg bg-rose-500/10 text-rose-400 font-bold text-xs uppercase tracking-wider border border-rose-500/20">
              Жеке қателер базасы
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Менің қателерім</h1>
          <p className="text-sm text-slate-300 mt-1 max-w-xl">
            Тест барысында жіберген әрбір қатеңіз осында жинақталады. Қателерді қайталап шығу — ұпайды еселеудің ең сенімді тәсілі.
          </p>
        </div>

        {/* Action Button: Repeat all mistakes */}
        <div className="shrink-0 flex items-center gap-3">
          <button
            onClick={handleStartMistakesQuiz}
            className="px-5 py-3 rounded-2xl bg-gradient-to-r from-rose-500 to-amber-500 hover:from-rose-400 hover:to-amber-400 text-slate-950 font-extrabold text-xs shadow-lg shadow-rose-500/20 flex items-center gap-2 transition-all cursor-pointer"
          >
            <RotateCcw className="w-4 h-4 text-slate-950" />
            <span>Қателерді қайталау ({unresolvedCount})</span>
          </button>
        </div>
      </div>

      {/* TEAM WEAK TOPICS SECTION (⚠️ Команданың әлсіз тақырыптары) */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
              <TrendingDown className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">⚠️ Команданың әлсіз тақырыптары</h2>
              <p className="text-xs text-slate-400">Сквад мүшелерінің қателерін талдау нәтижесі</p>
            </div>
          </div>
          <div className="px-3 py-1 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-bold">
            Бүгін ең қажет: Пайыз бен пропорция
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
          {teamWeakTopics.map((wt) => (
            <div
              key={wt.id}
              className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/60 space-y-2 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[11px] font-semibold text-slate-400">{wt.subject}</span>
                  <span className="text-xs font-bold text-rose-400 flex items-center gap-1">
                    <span>🔴</span> {wt.mistakeCount} адам
                  </span>
                </div>
                <h4 className="text-xs font-bold text-white leading-snug">{wt.topic}</h4>
                <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">{wt.advice}</p>
              </div>

              <button
                onClick={() => {
                  const match = questions.filter((q) => q.topic.toLowerCase().includes(wt.topic.toLowerCase().slice(0, 5)));
                  setQuizTitle(`Командалық жаттығу: ${wt.topic}`);
                  setActiveQuiz(match.length > 0 ? match : questions.slice(0, 5));
                }}
                className="w-full mt-2 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-amber-400 text-xs font-bold flex items-center justify-center gap-1 transition-colors"
              >
                <span>Бірге пысықтау</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {[
            { id: 'all', label: `Барлық қателер (${mistakeItems.length})` },
            { id: 'history', label: '🇰🇿 Тарих' },
            { id: 'math', label: '🧮 Матсауат' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilterSubject(tab.id as any)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                filterSubject === tab.id
                  ? 'bg-rose-500 text-white font-bold'
                  : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <span className="text-xs text-slate-400">
          Жойылмаған: <strong className="text-rose-400">{unresolvedCount} қате</strong>
        </span>
      </div>

      {/* Mistake Cards List */}
      <div className="space-y-4">
        {filteredMistakes.length === 0 ? (
          <div className="p-12 text-center rounded-3xl bg-slate-900 border border-slate-800 text-slate-400 space-y-2">
            <span className="text-3xl">🎉</span>
            <h3 className="text-base font-bold text-white">Қателер табылған жоқ!</h3>
            <p className="text-xs max-w-sm mx-auto">
              Бұл бөлімде қателер жоқ. Тесттерді шығара беріңіз, қате болса автоматты түрде осында сақталады.
            </p>
          </div>
        ) : (
          filteredMistakes.map(({ mistake, question }) => {
            const userOption = question.options.find((o) => o.id === mistake.userAnswerId);
            const correctOption = question.options.find((o) => o.id === question.correctAnswerId);
            const isExplanationOpen = expandedExplanationId === mistake.id;

            return (
              <div
                key={mistake.id}
                className={`p-5 sm:p-6 rounded-3xl border transition-all ${
                  mistake.resolved
                    ? 'bg-slate-900/40 border-slate-800/60 opacity-75'
                    : 'bg-slate-900 border-rose-500/20 shadow-lg'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">
                      {question.subjectId === 'history' ? '🇰🇿 Қазақстан тарихы' : '🧮 Матсауат'}
                    </span>
                    <span className="text-slate-600">•</span>
                    <span className="text-xs text-slate-300 font-semibold">{question.topic}</span>
                    <span className="text-slate-600">•</span>
                    <span className="text-[11px] text-slate-500">{mistake.timestamp}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    {mistake.resolved ? (
                      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Түзелді</span>
                      </span>
                    ) : (
                      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-lg bg-rose-500/10 text-rose-400 border border-rose-500/30">
                        {mistake.mistakeCount} рет қателестіңіз
                      </span>
                    )}
                  </div>
                </div>

                {/* Question text */}
                <h3 className="text-sm sm:text-base font-bold text-white mb-3 leading-relaxed">
                  {question.question}
                </h3>

                {/* Answer comparison */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-4 text-xs">
                  <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300">
                    <span className="font-bold block text-[11px] uppercase tracking-wider text-rose-400 mb-0.5">
                      Сіздің жауабыңыз:
                    </span>
                    <span>
                      {userOption ? `${userOption.id}) ${userOption.text}` : 'Белгісіз'}
                    </span>
                  </div>

                  <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300">
                    <span className="font-bold block text-[11px] uppercase tracking-wider text-emerald-400 mb-0.5">
                      Дұрыс жауап:
                    </span>
                    <span>
                      {correctOption ? `${correctOption.id}) ${correctOption.text}` : 'Белгісіз'}
                    </span>
                  </div>
                </div>

                {/* Expandable Explanation */}
                {isExplanationOpen && (
                  <div className="p-4 rounded-2xl bg-slate-800/80 border border-slate-700/80 text-slate-300 text-xs mb-4 leading-relaxed whitespace-pre-line animate-in fade-in duration-150">
                    <p className="font-bold text-amber-400 mb-1">Толық түсіндірме:</p>
                    {question.explanation}
                  </div>
                )}

                {/* Card Action Buttons */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800/80">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleRetrySingle(question)}
                      className="px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition-colors"
                    >
                      <RotateCcw className="w-3 h-3 text-slate-950" />
                      <span>Қайта шешу</span>
                    </button>

                    <button
                      onClick={() => setExpandedExplanationId(isExplanationOpen ? null : mistake.id)}
                      className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                    >
                      <HelpCircle className="w-3 h-3 text-amber-400" />
                      <span>{isExplanationOpen ? 'Түсіндірмені жабу' : 'Түсіндіру'}</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    {!mistake.resolved && (
                      <button
                        onClick={() => resolveMistake(mistake.id)}
                        className="px-3 py-1.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                      >
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Түзелді деп белгілеу</span>
                      </button>
                    )}

                    <button
                      onClick={() => deleteMistake(mistake.id)}
                      className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 transition-colors"
                      title="Өшіру"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {activeQuiz && (
        <QuizModal
          questions={activeQuiz}
          title={quizTitle}
          onClose={() => setActiveQuiz(null)}
        />
      )}
    </div>
  );
};
