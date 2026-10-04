import React, { useState } from 'react';
import { StorySeason, StoryChapter, UserStoryProgress, ChapterStatus } from '../../types/story';
import {
  Lock,
  Play,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  MapPin,
  Clock,
  Compass,
  Zap,
  Activity,
  ShieldAlert,
  Layers,
  Flame,
  Cpu,
  Ghost,
  Skull,
  Award,
  ChevronRight,
  RotateCcw
} from 'lucide-react';
import { playChoiceClick } from '../../utils/storyAudio';

interface StorySeasonMapProps {
  season: StorySeason;
  progress: UserStoryProgress;
  onSelectChapter: (chapter: StoryChapter) => void;
  onBackToCourses: () => void;
}

export const StorySeasonMap: React.FC<StorySeasonMapProps> = ({
  season,
  progress,
  onSelectChapter,
  onBackToCourses
}) => {
  const [selectedPreviewChapter, setSelectedPreviewChapter] = useState<StoryChapter | null>(null);

  // Helper to determine status for a chapter
  const getChapterStatus = (chapter: StoryChapter): ChapterStatus => {
    if (progress.completedChapterIds.includes(chapter.id)) return 'completed';

    // Prologue is available by default
    if (chapter.chapterNumber === 0) return progress.chapterStates[chapter.id]?.lastSceneId ? 'in_progress' : 'available';

    // If previous chapter is in completedChapterIds, unlock this chapter
    const prevChapter = season.chapters.find((c) => c.chapterNumber === chapter.chapterNumber - 1);
    if (prevChapter && progress.completedChapterIds.includes(prevChapter.id)) {
      return progress.chapterStates[chapter.id]?.sceneStates ? 'in_progress' : 'available';
    }

    return 'locked';
  };

  // Chapter icon resolver
  const renderChapterIcon = (iconName: string, isBoss?: boolean) => {
    if (isBoss) return <Skull className="w-6 h-6 text-rose-400 stroke-[2.5]" />;
    switch (iconName) {
      case 'Sparkles':
        return <Sparkles className="w-5 h-5 text-amber-400" />;
      case 'Compass':
        return <Compass className="w-5 h-5 text-sky-400" />;
      case 'Zap':
        return <Zap className="w-5 h-5 text-yellow-400" />;
      case 'Activity':
        return <Activity className="w-5 h-5 text-emerald-400" />;
      case 'ShieldAlert':
        return <ShieldAlert className="w-5 h-5 text-purple-400" />;
      case 'Layers':
        return <Layers className="w-5 h-5 text-cyan-400" />;
      case 'Flame':
        return <Flame className="w-5 h-5 text-orange-400" />;
      case 'Cpu':
        return <Cpu className="w-5 h-5 text-blue-400" />;
      case 'Ghost':
        return <Ghost className="w-5 h-5 text-pink-400" />;
      default:
        return <Compass className="w-5 h-5 text-amber-400" />;
    }
  };

  const completedCount = progress.completedChapterIds.length;
  const totalCount = season.chapters.length;
  const mapProgressPercent = Math.round((completedCount / totalCount) * 100);

  return (
    <div className="space-y-6 sm:space-y-8 pb-16 animate-in fade-in duration-300">
      {/* 1. Season Header Hero */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-850 to-indigo-950/60 border border-slate-800 p-6 sm:p-8">
        <div className="absolute -top-24 -right-24 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-black uppercase tracking-wider">
                SQUAD STORY • {season.title}
              </span>
              <span className="px-2.5 py-1 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-black uppercase">
                ТЕГІН КУРС
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white tracking-tight">
              PHYSICS: PROJECT ZERO
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-medium">
              2147 жыл. Жеті физикалық ядромен қорғалған алып NEXUS қаласы тоқтап қалды. Заңдылықтарды дәлелдеп, қаланың қозғалысын қайта жаңғыртыңыз.
            </p>
          </div>

          {/* Season Stats Badge */}
          <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-700/80 shrink-0 space-y-2 min-w-[200px]">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="text-slate-400">Прогресс</span>
              <span className="text-amber-400 font-mono">{completedCount} / {totalCount}</span>
            </div>
            <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-amber-500 to-yellow-400 transition-all duration-500"
                style={{ width: `${mapProgressPercent}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-slate-400 pt-0.5">
              <span>Жинақталған ұпай:</span>
              <span className="text-amber-400 font-bold font-mono">+{progress.totalXpEarned || 0} XP</span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Interactive NEXUS Season Circuit Map */}
      <div className="rounded-3xl bg-slate-900/80 border border-slate-800 p-5 sm:p-8 space-y-6">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div>
            <h2 className="text-lg sm:text-xl font-black text-white flex items-center gap-2">
              <Compass className="w-5 h-5 text-amber-400" />
              <span>NEXUS Секторлар Картасы</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Әрбір станция — жаңа физикалық ұғым мен қаланың жаңа жүйесі
            </p>
          </div>

          <span className="hidden sm:inline-flex text-xs font-mono font-bold text-slate-500">
            [ SEASON 01: MECHANICS ]
          </span>
        </div>

        {/* Nodes Circuit Track */}
        <div className="relative space-y-4">
          {season.chapters.map((chapter, index) => {
            const status = getChapterStatus(chapter);
            const isCompleted = status === 'completed';
            const isAvailable = status === 'available' || status === 'in_progress';
            const isLocked = status === 'locked';

            return (
              <div key={chapter.id} className="relative group">
                {/* Connecting energy beam between nodes */}
                {index < season.chapters.length - 1 && (
                  <div
                    className={`absolute left-7 sm:left-8 top-14 bottom-0 w-0.5 -mb-4 z-0 ${
                      isCompleted ? 'bg-amber-500/60' : 'bg-slate-800'
                    }`}
                  />
                )}

                <div
                  onClick={() => {
                    playChoiceClick();
                    setSelectedPreviewChapter(chapter);
                  }}
                  className={`relative z-10 p-4 sm:p-5 rounded-2xl border flex items-center justify-between gap-4 transition-all cursor-pointer touch-manipulation ${
                    chapter.isBoss
                      ? isLocked
                        ? 'bg-rose-950/20 border-rose-900/40 hover:border-rose-500/50'
                        : 'bg-rose-950/40 border-rose-500/60 hover:border-rose-400 shadow-xl shadow-rose-950/40'
                      : isCompleted
                      ? 'bg-slate-850 hover:bg-slate-800 border-amber-500/40 hover:border-amber-400 shadow-md shadow-amber-500/5'
                      : isAvailable
                      ? 'bg-slate-850 hover:bg-slate-800 border-sky-500/50 hover:border-sky-400 ring-1 ring-sky-500/20 shadow-lg shadow-sky-500/10'
                      : 'bg-slate-900/60 border-slate-800 hover:border-slate-750 opacity-70'
                  }`}
                >
                  <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
                    {/* Node Status Badge */}
                    <div
                      className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center shrink-0 shadow-lg transition-transform group-hover:scale-105 ${
                        chapter.isBoss
                          ? 'bg-gradient-to-tr from-rose-900 to-red-600 border border-rose-500/40'
                          : isCompleted
                          ? 'bg-amber-500/20 border border-amber-500/50'
                          : isAvailable
                          ? 'bg-sky-500/20 border border-sky-500/50 animate-pulse'
                          : 'bg-slate-800 border border-slate-700'
                      }`}
                    >
                      {isCompleted ? (
                        <CheckCircle2 className="w-6 h-6 text-amber-400 stroke-[2.5]" />
                      ) : isLocked ? (
                        <Lock className="w-5 h-5 text-slate-500" />
                      ) : (
                        renderChapterIcon(chapter.iconName, chapter.isBoss)
                      )}
                    </div>

                    {/* Chapter Title & Location Info */}
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-0.5">
                        <span className="font-mono text-xs font-bold text-amber-400">
                          {chapter.code}
                        </span>
                        <span className="text-slate-600">•</span>
                        <span className="text-xs text-slate-400 truncate max-w-[140px] sm:max-w-none">
                          {chapter.locationName}
                        </span>
                        {chapter.isBoss && (
                          <span className="px-2 py-0.5 rounded-lg bg-rose-500/20 border border-rose-500/40 text-rose-300 text-[10px] font-black uppercase">
                            FINAL BOSS
                          </span>
                        )}
                      </div>

                      <h3 className="text-sm sm:text-base font-black text-white group-hover:text-amber-300 transition-colors truncate">
                        {chapter.title}
                      </h3>

                      <p className="text-xs text-slate-400 truncate mt-0.5">
                        {chapter.subtitle}
                      </p>
                    </div>
                  </div>

                  {/* Status Indicator & Action CTA */}
                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-right hidden sm:block">
                      {isCompleted ? (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-400">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Аяқталды</span>
                        </span>
                      ) : isAvailable ? (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-sky-400">
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>Қолжетімді</span>
                        </span>
                      ) : (
                        <span className="text-xs font-semibold text-slate-500">
                          Құлыптаулы
                        </span>
                      )}
                    </div>

                    <button
                      className={`p-2.5 rounded-xl border transition-all ${
                        isAvailable
                          ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 border-amber-400 shadow-md shadow-amber-500/20'
                          : 'bg-slate-800 text-slate-400 border-slate-700'
                      }`}
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. Chapter Details Preview Modal */}
      {selectedPreviewChapter && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="relative rounded-3xl bg-slate-900 border border-slate-700 p-6 sm:p-8 max-w-lg w-full space-y-5 shadow-2xl overflow-hidden">
            {/* Ambient Background Glow */}
            <div className="absolute -top-16 -right-16 w-48 h-48 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

            {/* Header */}
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="px-2.5 py-0.5 rounded-lg bg-amber-500/15 border border-amber-500/30 text-amber-400 font-mono text-xs font-bold">
                    {selectedPreviewChapter.code}
                  </span>
                  <span className="text-xs text-slate-400 font-semibold">
                    {selectedPreviewChapter.locationName}
                  </span>
                </div>
                <h3 className="text-xl sm:text-2xl font-black text-white">
                  {selectedPreviewChapter.title}
                </h3>
                <p className="text-xs text-slate-300 mt-1">
                  {selectedPreviewChapter.subtitle}
                </p>
              </div>

              <div className="w-12 h-12 rounded-2xl bg-slate-800 border border-slate-700 flex items-center justify-center shrink-0">
                {renderChapterIcon(selectedPreviewChapter.iconName, selectedPreviewChapter.isBoss)}
              </div>
            </div>

            {/* Learning Target Focus */}
            <div className="p-4 rounded-2xl bg-slate-850 border border-slate-750 space-y-1">
              <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider block">
                🎯 Меңгеретін дағды / Мақсат:
              </span>
              <p className="text-xs text-slate-200 leading-relaxed font-medium">
                {selectedPreviewChapter.learningTarget}
              </p>
            </div>

            {/* Chapter Metrics */}
            <div className="grid grid-cols-2 gap-3 py-1">
              <div className="p-3 rounded-xl bg-slate-800/80 border border-slate-700/80 text-center">
                <span className="text-[10px] font-semibold text-slate-400 block">Уақыт</span>
                <span className="text-sm font-bold text-white flex items-center justify-center gap-1 mt-0.5">
                  <Clock className="w-3.5 h-3.5 text-sky-400" />
                  <span>~{selectedPreviewChapter.estimatedMinutes} мин</span>
                </span>
              </div>

              <div className="p-3 rounded-xl bg-slate-800/80 border border-slate-700/80 text-center">
                <span className="text-[10px] font-semibold text-slate-400 block">XP Марапаты</span>
                <span className="text-sm font-bold text-amber-400 flex items-center justify-center gap-1 mt-0.5">
                  <Award className="w-3.5 h-3.5 text-amber-400" />
                  <span>+{selectedPreviewChapter.xpReward} XP</span>
                </span>
              </div>
            </div>

            {/* Boss specific warning text if locked */}
            {selectedPreviewChapter.isBoss && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs text-center font-medium">
                ⚠️ Барлық механика заңдарын меңгергенде ашылады.
              </div>
            )}

            {/* Actions */}
            <div className="space-y-2.5 pt-2">
              {getChapterStatus(selectedPreviewChapter) !== 'locked' && selectedPreviewChapter.isPlayable ? (
                <button
                  onClick={() => {
                    const ch = selectedPreviewChapter;
                    setSelectedPreviewChapter(null);
                    onSelectChapter(ch);
                  }}
                  className="w-full py-4 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-black text-xs sm:text-sm flex items-center justify-center gap-2 shadow-xl shadow-amber-500/25 transition-all cursor-pointer active:scale-95 touch-manipulation"
                >
                  <Play className="w-4 h-4 fill-slate-950" />
                  <span>
                    {getChapterStatus(selectedPreviewChapter) === 'completed'
                      ? 'Қайта ойнау'
                      : 'Оқиғаны бастау'}
                  </span>
                </button>
              ) : (
                <div className="p-3 rounded-xl bg-slate-800/90 border border-slate-700 text-slate-400 text-xs text-center font-semibold flex items-center justify-center gap-2">
                  <Lock className="w-4 h-4 text-slate-500" />
                  <span>
                    {!selectedPreviewChapter.isPlayable
                      ? 'Бұл тарау келесі кезеңде ашылады'
                      : 'Алдыңғы тарауды аяқтаған соң ашылады'}
                  </span>
                </div>
              )}

              <button
                onClick={() => setSelectedPreviewChapter(null)}
                className="w-full py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs transition-colors cursor-pointer"
              >
                Жабу
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
