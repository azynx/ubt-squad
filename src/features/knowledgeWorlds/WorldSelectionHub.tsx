import React, { useState, useMemo } from 'react';
import {
  Sparkles,
  Search,
  Compass,
  Trophy,
  ArrowRight,
  Zap,
  Users,
  CheckCircle2,
  Clock,
  Layers,
  ChevronRight,
  Flame,
  Globe2
} from 'lucide-react';
import { KnowledgeWorld } from './worldDefinitions';
import { WorldArtScene } from './WorldArtScenes';

interface WorldSelectionHubProps {
  worlds: KnowledgeWorld[];
  onSelectWorld: (worldId: string) => void;
  onOpenStudyRoom?: () => void;
  recentlyVisitedWorldId?: string;
}

export const WorldSelectionHub: React.FC<WorldSelectionHubProps> = ({
  worlds,
  onSelectWorld,
  onOpenStudyRoom,
  recentlyVisitedWorldId
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'compulsory' | 'elective'>('all');

  const compulsorySubjectIds = ['history', 'math_literacy', 'reading_literacy', 'kazakh_lang'];

  const filteredWorlds = useMemo(() => {
    return worlds.filter((w) => {
      const matchesSearch =
        !searchQuery.trim() ||
        w.name.kk.toLowerCase().includes(searchQuery.toLowerCase()) ||
        w.name.ru.toLowerCase().includes(searchQuery.toLowerCase()) ||
        w.loreName.kk.toLowerCase().includes(searchQuery.toLowerCase());

      const isCompulsory = compulsorySubjectIds.includes(w.subjectId);
      const matchesCategory =
        categoryFilter === 'all' ||
        (categoryFilter === 'compulsory' && isCompulsory) ||
        (categoryFilter === 'elective' && !isCompulsory);

      return matchesSearch && matchesCategory;
    });
  }, [worlds, searchQuery, categoryFilter]);

  const overallStats = useMemo(() => {
    let totalSkills = 0;
    let masteredSkills = 0;
    worlds.forEach((w) => {
      totalSkills += w.totalSkills;
      masteredSkills += w.masteredSkills;
    });
    const percent = totalSkills > 0 ? Math.round((masteredSkills / totalSkills) * 100) : 0;
    return { totalSkills, masteredSkills, percent };
  }, [worlds]);

  const recentWorld = worlds.find((w) => w.id === recentlyVisitedWorldId) || worlds[0];

  return (
    <div className="space-y-8 pb-20 w-full max-w-full">
      {/* 1. HERO GALAXY PORTAL HEADER (Stripe / Apple High-Trust Canvas) */}
      <div className="kw-surface-panel p-6 sm:p-8 relative overflow-hidden">
        {/* Ambient Cosmic Radial Orbs */}
        <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-indigo-600/15 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-96 h-96 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3.5 max-w-2xl">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 text-xs font-mono font-bold tracking-wide uppercase">
                <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                UBT SQUAD · KNOWLEDGE WORLDS
              </span>
              <span className="px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-bold font-mono">
                ҰТО 2026 СТАНДАРТЫ
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight leading-tight">
              Білім ғаламдарын шарлап,{' '}
              <span className="bg-gradient-to-r from-indigo-400 via-teal-300 to-amber-300 bg-clip-text text-transparent">
                дағдыларды бағындыр!
              </span>
            </h1>

            <p className="text-sm sm:text-base text-slate-300 leading-relaxed font-normal">
              Әрбір пән — өзіндік табиғаты мен құпиясы бар жеке ғалам. Алгоритмдер алқабынан ежелгі дала
              өркениетіне дейін дағдыларды сатылап меңгеріп, ҰБТ-да максималды балл жинаңыз.
            </p>
          </div>

          {/* Student Galaxy Mastery Card */}
          <div className="flex flex-col sm:flex-row lg:flex-col gap-4 p-5 rounded-3xl bg-[#090D1C]/90 border border-white/10 shadow-2xl shrink-0 lg:w-72">
            <div className="flex items-center gap-4">
              <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                  <path
                    className="text-slate-800/80"
                    strokeWidth="3.5"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                  <path
                    className="text-indigo-400 transition-all duration-1000"
                    strokeDasharray={`${overallStats.percent}, 100`}
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-base font-black text-white leading-none">{overallStats.percent}%</span>
                  <span className="text-[9px] text-slate-400 font-mono">МЕҢГЕРУ</span>
                </div>
              </div>

              <div>
                <span className="text-xs text-slate-400 block font-semibold">Жалпы прогресс</span>
                <span className="text-lg font-black text-white">
                  {overallStats.masteredSkills}{' '}
                  <span className="text-xs text-slate-400 font-normal">/ {overallStats.totalSkills} дағды</span>
                </span>
                <div className="text-[11px] text-emerald-400 flex items-center gap-1 font-semibold mt-0.5">
                  <Zap className="w-3 h-3" />
                  <span>{worlds.length} ғалам ашық</span>
                </div>
              </div>
            </div>

            {/* Quick Resume Button */}
            {recentWorld && (
              <button
                onClick={() => onSelectWorld(recentWorld.id)}
                className="w-full flex items-center justify-between px-4 py-2.5 rounded-xl kw-btn-primary text-xs font-bold transition-all cursor-pointer group shadow-md"
              >
                <div className="flex items-center gap-2 truncate">
                  <span className="w-2 h-2 rounded-full animate-ping" style={{ backgroundColor: recentWorld.themeColor }} />
                  <span className="truncate">{recentWorld.loreName.kk.split('(')[0]}</span>
                </div>
                <ArrowRight className="w-4 h-4 shrink-0 group-hover:translate-x-1 transition-transform" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 2. RESPONSIVE CONTROLS & FILTERING BAR */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Category Pills */}
        <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-[#090D1C] border border-white/10 self-start sm:self-center shadow-inner">
          <button
            onClick={() => setCategoryFilter('all')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              categoryFilter === 'all'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Барлық ғаламдар ({worlds.length})
          </button>
          <button
            onClick={() => setCategoryFilter('compulsory')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              categoryFilter === 'compulsory'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Міндетті пәндер
          </button>
          <button
            onClick={() => setCategoryFilter('elective')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              categoryFilter === 'elective'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Бейіндік пәндер
          </button>
        </div>

        {/* Search Input */}
        <div className="relative sm:w-72">
          <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Ғаламды немесе пәнді іздеу..."
            className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-[#090D1C] border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors shadow-inner"
          />
        </div>
      </div>

      {/* 3. IMMERSIVE WORLDS CONSTELLATION GRID (Stripe / Linear Architectural Cards) */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredWorlds.map((world) => {
          return (
            <div
              key={world.id}
              onClick={() => onSelectWorld(world.id)}
              className="group relative flex flex-col rounded-3xl bg-gradient-to-b from-[#121935]/90 to-[#0A0F22]/90 hover:from-[#172044] hover:to-[#0D142C] border border-white/[0.08] hover:border-indigo-400/50 shadow-xl hover:shadow-2xl transition-all duration-300 cursor-pointer overflow-hidden transform hover:-translate-y-1"
              style={{
                boxShadow: `0 12px 35px -12px ${world.themeColor}25`
              }}
            >
              {/* Top Custom SVG Landscape Environment */}
              <div className="relative h-44 w-full overflow-hidden bg-slate-950">
                <WorldArtScene subjectId={world.subjectId} compact className="h-full" />

                {/* Subtle Gradient Fog to Card Body */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#121935] via-transparent to-transparent pointer-events-none" />

                {/* Subject Lore Category Badge */}
                <div className="absolute top-3.5 left-3.5 flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-950/85 backdrop-blur-md border border-white/10 text-white text-[11px] font-bold">
                  <div
                    className="w-2.5 h-2.5 rounded-full shadow-sm"
                    style={{ backgroundColor: world.themeColor }}
                  />
                  <span>{world.name.kk}</span>
                </div>

                {/* Mastery Percentage Ring / Badge */}
                <div className="absolute top-3.5 right-3.5 px-3 py-1 rounded-full bg-slate-950/85 backdrop-blur-md border border-white/10 flex items-center gap-1.5 text-xs font-mono font-bold text-white">
                  <span style={{ color: world.themeColor }}>{world.overallMasteryPercent}%</span>
                </div>
              </div>

              {/* Card Body */}
              <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <h3 className="text-xl font-black text-white group-hover:text-indigo-200 transition-colors tracking-tight">
                    {world.loreName.kk}
                  </h3>
                  <p className="text-xs text-slate-400 mt-1.5 line-clamp-2 leading-relaxed">
                    {world.description.kk}
                  </p>
                </div>

                {/* World Dimensions & Metrics */}
                <div className="space-y-2.5 pt-2 border-t border-white/[0.06]">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400 flex items-center gap-1.5 font-semibold">
                      <Layers className="w-3.5 h-3.5 text-slate-500" />
                      <span>{world.units.length} сектор</span>
                    </span>
                    <span className="text-slate-300 font-mono font-bold">
                      {world.masteredSkills} / {world.totalSkills} дағды
                    </span>
                  </div>

                  {/* Progress Bar with Theme Color */}
                  <div className="w-full h-1.5 rounded-full bg-[#080B17] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{
                        width: `${Math.max(5, world.overallMasteryPercent)}%`,
                        backgroundColor: world.themeColor
                      }}
                    />
                  </div>
                </div>

                {/* Primary Action Button */}
                <div className="pt-2">
                  <div
                    className="w-full flex items-center justify-between px-4 py-2.5 rounded-2xl font-bold text-xs transition-all duration-200 group-hover:shadow-md"
                    style={{
                      backgroundColor: `${world.themeColor}15`,
                      color: world.themeColor,
                      border: `1px solid ${world.themeColor}35`
                    }}
                  >
                    <span className="flex items-center gap-1.5">
                      <Compass className="w-4 h-4" />
                      Ғаламға кіру
                    </span>
                    <ChevronRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filteredWorlds.length === 0 && (
        <div className="p-12 text-center rounded-3xl bg-[#090D1C] border border-white/10 space-y-3">
          <Globe2 className="w-12 h-12 text-slate-600 mx-auto" />
          <h3 className="text-base font-bold text-white">Мұндай ғалам табылмады</h3>
          <p className="text-xs text-slate-400">Іздеу сөзін өзгертіп көріңіз немесе барлық санатты таңдаңыз.</p>
          <button
            onClick={() => {
              setSearchQuery('');
              setCategoryFilter('all');
            }}
            className="px-5 py-2.5 rounded-2xl kw-btn-primary text-xs font-bold transition-all cursor-pointer"
          >
            Барлық ғаламдарды көрсету
          </button>
        </div>
      )}
    </div>
  );
};
