import React, { useState } from 'react';
import {
  BookmarkCheck,
  CheckCircle2,
  XCircle,
  Brain,
  Lightbulb,
  Sparkles,
  BookOpen,
  Calculator,
  ArrowRight
} from 'lucide-react';
import { microLessons } from '../data/microLessons';
import { MicroLesson, SubjectId } from '../types';
import { useApp } from '../context/AppContext';

export const MicroLessonsSection: React.FC = () => {
  const { setActiveTab, addXpNotification, triggerCelebration } = useApp();
  const [activeSubject, setActiveSubject] = useState<SubjectId | 'all'>('all');
  const [selectedLesson, setSelectedLesson] = useState<MicroLesson>(microLessons[0]);
  const [quizAnswer, setQuizAnswer] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);

  const filteredLessons = microLessons.filter((lesson) =>
    activeSubject === 'all' ? true : lesson.subjectId === activeSubject
  );

  const handleAnswerCheck = (optionId: string) => {
    if (isAnswered) return;
    setQuizAnswer(optionId);
    setIsAnswered(true);

    const isCorrect = optionId === selectedLesson.quickQuestion.correctAnswerId;
    if (isCorrect) {
      addXpNotification(25, 'Мини-тесттен 100%! +25 XP 🌟');
      triggerCelebration();
    } else {
      addXpNotification(5, 'Түсіндірмесін оқып шығыңыз! +5 XP');
    }
  };

  const handleSwitchLesson = (lesson: MicroLesson) => {
    setSelectedLesson(lesson);
    setQuizAnswer(null);
    setIsAnswered(false);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-amber-500/15 via-slate-800 to-slate-900 border border-amber-500/20 p-6 sm:p-8">
        <div className="max-w-2xl space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-bold">
            <BookmarkCheck className="w-3.5 h-3.5" />
            <span>ҰБT Микро-сабақтары</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Қысқа, нақты және есте сақтауға оңай 📖
          </h1>
          <p className="text-sm text-slate-300">
            Ұзақ лекциялардың орнына 5 минуттық нақты концепт: негізгі идея, алтын формула, мысал және бірден тексеру.
          </p>
        </div>
      </div>

      {/* Filter tabs */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          onClick={() => setActiveSubject('all')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
            activeSubject === 'all'
              ? 'bg-amber-500 text-slate-950 shadow-md'
              : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
          }`}
        >
          Барлық пәндер
        </button>
        <button
          onClick={() => setActiveSubject('history')}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-colors ${
            activeSubject === 'history'
              ? 'bg-amber-500 text-slate-950 shadow-md'
              : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" />
          Қазақстан тарихы
        </button>
        <button
          onClick={() => setActiveSubject('math')}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-colors ${
            activeSubject === 'math'
              ? 'bg-amber-500 text-slate-950 shadow-md'
              : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
          }`}
        >
          <Calculator className="w-3.5 h-3.5" />
          Матсауаттылық
        </button>
      </div>

      {/* Main Grid: Sidebar of topics + Selected Lesson Viewer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Topics List */}
        <div className="lg:col-span-4 space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400 px-1">
            Тақырыптар тізімі ({filteredLessons.length})
          </p>
          <div className="space-y-2">
            {filteredLessons.map((lesson) => {
              const isSelected = selectedLesson.id === lesson.id;
              return (
                <button
                  key={lesson.id}
                  onClick={() => handleSwitchLesson(lesson)}
                  className={`w-full text-left p-4 rounded-2xl border transition-all ${
                    isSelected
                      ? 'bg-slate-800/90 border-amber-500/50 shadow-lg shadow-amber-500/5'
                      : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                        lesson.subjectId === 'history'
                          ? 'bg-sky-500/10 text-sky-400 border border-sky-500/20'
                          : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                      }`}
                    >
                      {lesson.subjectId === 'history' ? 'Тарих' : 'Матсауат'}
                    </span>
                    <span className="text-xs text-slate-400 font-mono">5 мин</span>
                  </div>
                  <h3 className="text-xs font-bold text-white line-clamp-1">{lesson.title}</h3>
                  <p className="text-[11px] text-slate-400 line-clamp-1 mt-0.5">{lesson.topic}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Lesson Card */}
        <div className="lg:col-span-8 space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6">
            {/* Header */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span
                  className={`text-xs font-bold px-2.5 py-1 rounded-lg ${
                    selectedLesson.subjectId === 'history'
                      ? 'bg-sky-500/10 text-sky-400 border border-sky-500/20'
                      : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                  }`}
                >
                  {selectedLesson.subjectId === 'history' ? 'Қазақстан тарихы' : 'Математикалық сауаттылық'}
                </span>
                <span className="text-xs text-slate-400">• {selectedLesson.topic}</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-white">{selectedLesson.title}</h2>
            </div>

            {/* 1. Core Idea */}
            <div className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/60 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-400">
                <Lightbulb className="w-4 h-4" />
                <span>1. Негізгі идея</span>
              </div>
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                {selectedLesson.coreIdea}
              </p>
            </div>

            {/* 2. Key Date or Formula */}
            <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
                <Sparkles className="w-4 h-4" />
                <span>2. ҰБТ Алтын формуласы / Маңызды дата</span>
              </div>
              <p className="text-xs sm:text-sm font-semibold text-amber-200 leading-relaxed font-mono">
                {selectedLesson.keyDateOrFormula}
              </p>
            </div>

            {/* 3. Real Example & Short Task */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-slate-800/40 border border-slate-700/50 space-y-1.5">
                <p className="text-xs font-bold text-slate-300">3. Қарапайым мысал</p>
                <p className="text-xs text-slate-400 leading-relaxed">{selectedLesson.example}</p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-800/40 border border-slate-700/50 space-y-1.5">
                <p className="text-xs font-bold text-slate-300">4. Қысқа тапсырма</p>
                <p className="text-xs text-slate-400 leading-relaxed">{selectedLesson.shortTask}</p>
              </div>
            </div>

            {/* 5. Feynman bridge */}
            <div className="p-4 rounded-2xl bg-purple-500/10 border border-purple-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs font-bold text-purple-300">
                  <Brain className="w-4 h-4" />
                  <span>5. Фейнман әдісімен пысықтау</span>
                </div>
                <p className="text-xs text-slate-300 max-w-lg">{selectedLesson.feynmanPrompt}</p>
              </div>
              <button
                onClick={() => setActiveTab('feynman')}
                className="px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold shrink-0 flex items-center gap-2 transition-colors"
              >
                Түсіндіріп көру <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* 6. Mini Quiz */}
            <div className="pt-4 border-t border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  6. Интерактивті мини-тексеру
                </p>
                <span className="text-xs font-bold text-amber-400">+25 XP</span>
              </div>

              <p className="text-sm font-semibold text-white">
                {selectedLesson.quickQuestion.question}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {selectedLesson.quickQuestion.options.map((opt) => {
                  const isSelected = quizAnswer === opt.id;
                  const isCorrect = opt.id === selectedLesson.quickQuestion.correctAnswerId;

                  let btnStyle = 'bg-slate-800 border-slate-700 text-slate-200 hover:border-slate-600';
                  if (isAnswered) {
                    if (isCorrect) {
                      btnStyle = 'bg-emerald-500/20 border-emerald-500 text-emerald-300 font-bold';
                    } else if (isSelected) {
                      btnStyle = 'bg-rose-500/20 border-rose-500 text-rose-300';
                    } else {
                      btnStyle = 'bg-slate-800/40 border-slate-800 text-slate-500 opacity-60';
                    }
                  }

                  return (
                    <button
                      key={opt.id}
                      disabled={isAnswered}
                      onClick={() => handleAnswerCheck(opt.id)}
                      className={`p-3 rounded-xl border text-left text-xs transition-all flex items-center justify-between gap-2 ${btnStyle}`}
                    >
                      <span>
                        <strong className="mr-2">{opt.id})</strong> {opt.text}
                      </span>
                      {isAnswered && isCorrect && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
                      {isAnswered && isSelected && !isCorrect && <XCircle className="w-4 h-4 text-rose-400 shrink-0" />}
                    </button>
                  );
                })}
              </div>

              {isAnswered && (
                <div className="p-3.5 rounded-xl bg-slate-800/70 border border-slate-700 text-xs text-slate-300 leading-relaxed animate-in fade-in">
                  <strong className="text-amber-400 block mb-1">Түсіндірме:</strong>
                  {selectedLesson.quickQuestion.explanation}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
