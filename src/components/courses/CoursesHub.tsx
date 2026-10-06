import React, { useState, useEffect } from 'react';
import {
  Crown,
  Globe2,
  CheckCircle2,
  Lock,
  ArrowRight,
  Sparkles,
  BookOpen,
  Calculator,
  Brain,
  BookmarkCheck,
  GraduationCap,
  Star,
  Users,
  PlayCircle
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { checkAliCourseAccess, checkDjtCourseAccess } from '../../utils/courseAccess';
import { loadStoryProgress } from '../../services/storyProgressService';
import { UserStoryProgress } from '../../types/story';

export const CoursesHub: React.FC = () => {
  const { currentUser, setActiveTab } = useApp();

  const [hasAliAccess, setHasAliAccess] = useState(false);
  const [hasDjtAccess, setHasDjtAccess] = useState(false);
  const [storyProgress, setStoryProgress] = useState<UserStoryProgress | null>(null);
  const [chronicleProgress, setChronicleProgress] = useState<UserStoryProgress | null>(null);
  const [loadingAccess, setLoadingAccess] = useState(true);

  useEffect(() => {
    let isMounted = true;
    Promise.all([
      checkAliCourseAccess(currentUser).catch(() => ({ hasAccess: false })),
      checkDjtCourseAccess(currentUser).catch(() => ({ hasAccess: false })),
      loadStoryProgress('physics_project_zero').catch(() => null),
      loadStoryProgress('history_chronicle').catch(() => null)
    ]).then(([aliRes, djtRes, storyRes, chronicleRes]) => {
      if (isMounted) {
        setHasAliAccess(aliRes?.hasAccess || false);
        setHasDjtAccess(djtRes?.hasAccess || false);
        setStoryProgress(storyRes);
        setChronicleProgress(chronicleRes);
        setLoadingAccess(false);
      }
    }).catch(() => {
      if (isMounted) {
        setLoadingAccess(false);
      }
    });

    return () => {
      isMounted = false;
    };
  }, [currentUser]);

  return (
    <div className="space-y-6 sm:space-y-8 pb-16 animate-in fade-in duration-300">
      {/* 1. Header Hero */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-850 to-amber-950/40 border border-slate-800 p-6 sm:p-8">
        <div className="absolute -top-24 -right-24 w-72 h-72 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 max-w-2xl space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-black uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            <span>SQUAD Авторлық курстары</span>
          </div>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white tracking-tight">
            Курстар мен тренажерлар
          </h1>
          <p className="text-sm text-slate-300 leading-relaxed font-medium">
            ҰБТ 2026-ға арналған авторлық жүйелі курстар, Duolingo форматындағы интерактивті конспекттер және жедел дайындық бағдарламалары.
          </p>
        </div>
      </div>

      {/* 2. Primary Courses Grid */}
      <div className="space-y-6">
        <div className="rounded-3xl overflow-hidden bg-[#f6eddd] text-[#3f3930] border border-[#cfbea4]">
          <img src="/story/english/ep00/art/city-day-768.webp" alt="Тёплая иллюстрированная улица SQUAD ENGLISH" className="w-full h-44 sm:h-56 object-cover" loading="lazy"/>
          <div className="p-6 sm:p-8 space-y-3"><p className="text-xs tracking-widest">SQUAD ENGLISH · БЕСПЛАТНО</p><h2 className="text-3xl sm:text-4xl font-serif">EPISODE 00 — NO WORDS</h2><p className="max-w-xl leading-relaxed">Чужой город. Один ребёнок. Первые слова, которые помогут найти путь домой.</p><button className="min-h-12 rounded-xl px-6 bg-[#49666e] text-[#fff8eb]" onClick={() => setActiveTab('squad_english')}>Открыть историю →</button><p className="text-xs">7–10 минут · интерактивная история · первые 11 слов</p></div>
        </div>
        {/* NEW FEATURED: ⚡ SQUAD STORY — PHYSICS: PROJECT ZERO */}
        <div className="group relative rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950/60 border border-amber-500/40 hover:border-amber-400 p-6 sm:p-7 shadow-2xl transition-all">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-400 text-xs font-black uppercase tracking-wider">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>SQUAD STORY</span>
                </span>
                <span className="px-2.5 py-1 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-black uppercase">
                  ТЕГІН
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300 text-xs font-semibold">
                  Season 1 — Механика
                </span>
              </div>

              <div>
                <h2 className="text-xl sm:text-2xl lg:text-3xl font-black text-white group-hover:text-amber-300 transition-colors">
                  PHYSICS: PROJECT ZERO
                </h2>
                <p className="text-sm font-bold text-amber-300/90 mt-1">
                  Физиканы оқыма. Оқиғаның ішінде өмір сүр.
                </p>
                <p className="text-xs text-slate-300 mt-2 leading-relaxed font-medium">
                  2147 жыл. Жеті физикалық ядромен қорғалған алып NEXUS қаласы бір түнде қозғалысын жоғалтты. Санақ жүйесінен бастап Ньютон заңдары мен импульске дейінгі физикалық заңдарды дәлелдеп, қаланы апаттан құтқарыңыз.
                </p>
              </div>

              {/* Progress bar if started */}
              <div className="flex items-center gap-4 pt-1 max-w-md">
                <div className="flex-1">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-400 mb-1">
                    <span>Прогресс:</span>
                    <span className="text-amber-400 font-mono font-bold">
                      {storyProgress?.completedChapterIds.length || 0} / 10
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-amber-500 to-yellow-400 transition-all duration-300"
                      style={{
                        width: `${Math.round(((storyProgress?.completedChapterIds.length || 0) / 10) * 100)}%`
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* CTA Action */}
            <div className="shrink-0 w-full lg:w-auto">
              <button
                onClick={() => setActiveTab('squad_story')}
                className="w-full lg:w-auto px-8 py-4 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-yellow-300 text-slate-950 font-black text-sm flex items-center justify-center gap-2 shadow-xl shadow-amber-500/25 transition-all cursor-pointer active:scale-95 touch-manipulation"
              >
                <span>
                  {(storyProgress?.completedChapterIds.length || 0) > 0 ? 'Жалғастыру' : 'Оқиғаны бастау'}
                </span>
                <ArrowRight className="w-4 h-4 stroke-[3]" />
              </button>
            </div>
          </div>
        </div>

        <article className="rounded-3xl border border-amber-300/30 bg-gradient-to-br from-stone-800 to-emerald-950 p-6 sm:p-8 text-stone-100">
          <div className="flex flex-wrap gap-3 text-xs font-bold text-amber-200"><span>SQUAD STORY</span><span>ТЕГІН</span><span>ҚАЗАҚСТАН ТАРИХЫ</span></div>
          <h2 className="text-2xl sm:text-3xl font-black mt-4">ҰЛЫ ДАЛА ХРОНИКАСЫ</h2>
          <p className="mt-2 text-stone-300">Тарихты өзгертпе. Байланысын қалпына келтір.</p>
          <p className="my-4 text-sm text-stone-300">Түркі әлемі · 6 миссия · Дәлелдер, карта және хронология</p>
          <button className="min-h-12 rounded-xl bg-amber-200 text-stone-950 px-6 py-3 font-bold" onClick={() => setActiveTab('history_chronicle')}>{chronicleProgress && (chronicleProgress.completedChapterIds.length > 0 || Object.values(chronicleProgress.chapterStates).some(state => !!state.sceneStates)) ? 'Жалғастыру' : 'Хрониканы бастау'}</button>
        </article>
        {/* Existing Courses Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
        {/* Course 1: ⭐ Әлидің авторлық курсы */}
        <div className="group relative rounded-3xl bg-gradient-to-b from-slate-900 to-slate-900/90 border border-amber-500/30 hover:border-amber-400 p-6 flex flex-col justify-between transition-all shadow-xl hover:shadow-amber-500/10">
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-amber-500 to-yellow-400 text-slate-950 flex items-center justify-center font-black shadow-lg shadow-amber-500/20 group-hover:scale-105 transition-transform">
                <Crown className="w-8 h-8 stroke-[2.5]" />
              </div>
              <div>
                {hasAliAccess ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-black">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Қолжетімді</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs font-black">
                    <Lock className="w-3.5 h-3.5" />
                    <span>500 ₸</span>
                  </span>
                )}
              </div>
            </div>

            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[11px] font-bold text-amber-400 uppercase tracking-wider">
                  👑 Авторлық курс
                </span>
                <span className="text-slate-600">•</span>
                <span className="text-[11px] text-slate-400">Қазақстан тарихы</span>
              </div>
              <h2 className="text-xl font-black text-white group-hover:text-amber-300 transition-colors">
                Әлидің авторлық курсы
              </h2>
              <p className="text-xs text-slate-300 mt-2 leading-relaxed font-medium">
                6 және 10 сынып бағдарламасы толық қамтылған. Duolingo стиліндегі интерактивті сабақтар, видео-дәрістер, Фейнман зертханасы, қателер банкі және авторлық тесттер.
              </p>
            </div>

            {/* Course Features Pills */}
            <div className="flex flex-wrap gap-1.5 pt-1">
              <span className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300 text-[11px] font-semibold">
                📚 6 & 10 сыныптар
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300 text-[11px] font-semibold">
                🎬 Видео-дәрістер
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300 text-[11px] font-semibold">
                🧠 Фейнман әдісі
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300 text-[11px] font-semibold">
                ⚡ Пробный ҰБТ
              </span>
            </div>
          </div>

          <div className="pt-6 border-t border-slate-800/80 mt-6">
            <button
              onClick={() => setActiveTab('ali_course')}
              className={`w-full py-3.5 px-4 rounded-2xl font-black text-xs sm:text-sm flex items-center justify-center gap-2 transition-all shadow-lg cursor-pointer ${
                hasAliAccess
                  ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-emerald-500/20'
                  : 'bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 shadow-amber-500/20'
              }`}
            >
              <span>{hasAliAccess ? 'Курсқа кіру' : 'Курсты ашу — 500 ₸'}</span>
              <ArrowRight className="w-4 h-4 stroke-[3]" />
            </button>
          </div>
        </div>

        {/* Course 2: 📘 JZT / Алинұр курсы */}
        <div className="group relative rounded-3xl bg-gradient-to-b from-slate-900 to-slate-900/90 border border-sky-500/30 hover:border-sky-400 p-6 flex flex-col justify-between transition-all shadow-xl hover:shadow-sky-500/10">
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-sky-500 to-blue-600 text-white flex items-center justify-center font-black shadow-lg shadow-sky-500/20 group-hover:scale-105 transition-transform">
                <Globe2 className="w-8 h-8 stroke-[2.5]" />
              </div>
              <div>
                {hasDjtAccess ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-black">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Қолжетімді</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-sky-500/20 border border-sky-500/40 text-sky-300 text-xs font-black">
                    <Lock className="w-3.5 h-3.5" />
                    <span>599 ₸</span>
                  </span>
                )}
              </div>
            </div>

            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[11px] font-bold text-sky-400 uppercase tracking-wider">
                  🌍 Жүйелі курс
                </span>
                <span className="text-slate-600">•</span>
                <span className="text-[11px] text-slate-400">Дүниежүзі тарихы</span>
              </div>
              <h2 className="text-xl font-black text-white group-hover:text-sky-300 transition-colors">
                JZT / Алинұр ДЖТ курсы
              </h2>
              <p className="text-xs text-slate-300 mt-2 leading-relaxed font-medium">
                Дүниежүзі тарихы (4 кезең): Ежелгі заман, Орта ғасырлар, Жаңа заман және Қазіргі заман. Duolingo интерактивті форматы, видео-сабақтар, flashcards карточкалары және сынақтар.
              </p>
            </div>

            {/* Course Features Pills */}
            <div className="flex flex-wrap gap-1.5 pt-1">
              <span className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300 text-[11px] font-semibold">
                🏛️ 4 Тарихи кезең
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300 text-[11px] font-semibold">
                🃏 Flashcards
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300 text-[11px] font-semibold">
                🎥 Видеолар
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300 text-[11px] font-semibold">
                ❤️ 5 өмір (Duolingo)
              </span>
            </div>
          </div>

          <div className="pt-6 border-t border-slate-800/80 mt-6">
            <button
              onClick={() => setActiveTab('djt_course')}
              className={`w-full py-3.5 px-4 rounded-2xl font-black text-xs sm:text-sm flex items-center justify-center gap-2 transition-all shadow-lg cursor-pointer ${
                hasDjtAccess
                  ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-emerald-500/20'
                  : 'bg-gradient-to-r from-sky-500 to-blue-500 hover:from-sky-400 hover:to-blue-400 text-slate-950 shadow-sky-500/20'
              }`}
            >
              <span>{hasDjtAccess ? 'Курсқа кіру' : 'Курсты ашу — 599 ₸'}</span>
              <ArrowRight className="w-4 h-4 stroke-[3]" />
            </button>
          </div>
        </div>
      </div>
      </div>

      {/* 3. Included Subject Sections */}
      <div className="rounded-3xl bg-slate-900 border border-slate-800 p-6 space-y-4">
        <div>
          <h3 className="text-base sm:text-lg font-black text-white">
            Қосымша тегін оқу модулдері
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Сквад базасындағы барлық пәндер мен құралдарға жедел қол жеткізу
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <button
            onClick={() => setActiveTab('history')}
            className="p-3.5 rounded-2xl bg-slate-850 hover:bg-slate-800 border border-slate-750 text-left transition-all group cursor-pointer"
          >
            <BookOpen className="w-5 h-5 text-amber-400 mb-2 group-hover:scale-110 transition-transform" />
            <h4 className="font-extrabold text-xs text-white group-hover:text-amber-300">Қазақстан тарихы</h4>
            <p className="text-[11px] text-slate-400 mt-0.5">Дәуірлер & тесттер</p>
          </button>

          <button
            onClick={() => setActiveTab('math')}
            className="p-3.5 rounded-2xl bg-slate-850 hover:bg-slate-800 border border-slate-750 text-left transition-all group cursor-pointer"
          >
            <Calculator className="w-5 h-5 text-blue-400 mb-2 group-hover:scale-110 transition-transform" />
            <h4 className="font-extrabold text-xs text-white group-hover:text-blue-300">Матсауаттылық</h4>
            <p className="text-[11px] text-slate-400 mt-0.5">Формулалар мен логика</p>
          </button>

          <button
            onClick={() => setActiveTab('mock_unt')}
            className="p-3.5 rounded-2xl bg-slate-850 hover:bg-slate-800 border border-slate-750 text-left transition-all group cursor-pointer"
          >
            <GraduationCap className="w-5 h-5 text-emerald-400 mb-2 group-hover:scale-110 transition-transform" />
            <h4 className="font-extrabold text-xs text-white group-hover:text-emerald-300">Пробный ҰБТ</h4>
            <p className="text-[11px] text-slate-400 mt-0.5">120 сұрақ толық сынақ</p>
          </button>

          <button
            onClick={() => setActiveTab('feynman')}
            className="p-3.5 rounded-2xl bg-slate-850 hover:bg-slate-800 border border-slate-750 text-left transition-all group cursor-pointer"
          >
            <Brain className="w-5 h-5 text-purple-400 mb-2 group-hover:scale-110 transition-transform" />
            <h4 className="font-extrabold text-xs text-white group-hover:text-purple-300">Фейнман зертханасы</h4>
            <p className="text-[11px] text-slate-400 mt-0.5">Өз сөзіңмен бекіту</p>
          </button>
        </div>
      </div>
    </div>
  );
};
