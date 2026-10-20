import React, { useState, useMemo } from 'react';
import {
  ArrowLeft,
  Sparkles,
  Compass,
  Trophy,
  Filter,
  Search,
  CheckCircle2,
  Lock,
  Play,
  RotateCcw,
  Users,
  Target,
  Zap,
  Clock,
  Layers,
  ChevronRight,
  Flame,
  Award,
  BookOpen
} from 'lucide-react';
import { KnowledgeWorld, WorldSkillNode, WorldUnit } from './worldDefinitions';
import { WorldArtScene } from './WorldArtScenes';
import { MasteryState } from '../lessonEngine/types';

interface WorldExplorationViewProps {
  world: KnowledgeWorld;
  onBackToWorlds: () => void;
  onOpenLesson: (node: WorldSkillNode) => void;
  onOpenStudyRoom: () => void;
}

export const WorldExplorationView: React.FC<WorldExplorationViewProps> = ({
  world,
  onBackToWorlds,
  onOpenLesson,
  onOpenStudyRoom
}) => {
  const [selectedUnitId, setSelectedUnitId] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | MasteryState>('all');
  const [viewMode, setViewMode] = useState<'map' | 'list'>('map');

  const displayUnits: WorldUnit[] = useMemo(() => {
    let units = world.units;
    if (selectedUnitId !== 'all') {
      units = units.filter((u) => u.id === selectedUnitId);
    }

    if (!searchQuery.trim() && statusFilter === 'all') {
      return units;
    }

    return units
      .map((u) => {
        const filteredNodes = u.nodes.filter((n) => {
          const matchesSearch =
            !searchQuery.trim() ||
            n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            n.code.includes(searchQuery);
          const matchesStatus = statusFilter === 'all' || n.status === statusFilter;
          return matchesSearch && matchesStatus;
        });
        return {
          ...u,
          nodes: filteredNodes
        };
      })
      .filter((u) => u.nodes.length > 0);
  }, [world, selectedUnitId, searchQuery, statusFilter]);

  const revisionCount = useMemo(() => {
    let count = 0;
    world.units.forEach((u) => {
      u.nodes.forEach((n) => {
        if (n.status === 'needs_revision') count++;
      });
    });
    return count;
  }, [world]);

  const nextRecommendedNode = useMemo(() => {
    for (const unit of world.units) {
      for (const node of unit.nodes) {
        if (node.status === 'in_progress' || node.status === 'not_started' || node.status === 'needs_revision') {
          return { unit, node };
        }
      }
    }
    return null;
  }, [world]);

  return (
    <div className="space-y-8 pb-20 w-full max-w-full">
      {/* 1. TOP BREADCRUMB & BACK ACTION */}
      <div className="flex items-center justify-between gap-4">
        <button
          onClick={onBackToWorlds}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-[#090D1C] hover:bg-[#121935] border border-white/10 text-slate-300 hover:text-white text-xs font-bold transition-all cursor-pointer group shadow-sm"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          <span>Барлық ғаламдар картасы</span>
        </button>

        <div className="flex items-center gap-2">
          {/* View mode toggle */}
          <div className="flex items-center p-1 rounded-2xl bg-[#090D1C] border border-white/10 text-xs shadow-inner">
            <button
              onClick={() => setViewMode('map')}
              className={`px-3 py-1.5 rounded-xl font-bold transition-all cursor-pointer ${
                viewMode === 'map' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Интерактивті карта
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`px-3 py-1.5 rounded-xl font-bold transition-all cursor-pointer ${
                viewMode === 'list' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Тізім
            </button>
          </div>
        </div>
      </div>

      {/* 2. WORLD ATMOSPHERE HERO PANORAMA */}
      <div className="kw-surface-panel relative overflow-hidden shadow-2xl">
        {/* Full-width artistic scene */}
        <div className="relative h-48 sm:h-56 w-full overflow-hidden bg-slate-950">
          <WorldArtScene subjectId={world.subjectId} className="h-full" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#141D3B] via-transparent to-transparent pointer-events-none" />

          {/* Quick jump to Next Recommended Node */}
          {nextRecommendedNode && (
            <div className="absolute top-4 right-4 z-20">
              <button
                onClick={() => onOpenLesson(nextRecommendedNode.node)}
                className="flex items-center gap-2 px-4 py-2 rounded-2xl kw-btn-primary text-xs font-extrabold shadow-xl backdrop-blur-md transition-all cursor-pointer group"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Оқуды жалғастыру: №{nextRecommendedNode.node.code}</span>
                <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </button>
            </div>
          )}
        </div>

        {/* Hero Info Details */}
        <div className="p-6 sm:p-8 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2.5">
              <div className="flex items-center gap-2 flex-wrap">
                <span
                  className="px-3 py-1 rounded-full text-xs font-extrabold text-white"
                  style={{ backgroundColor: `${world.themeColor}30`, border: `1px solid ${world.themeColor}50` }}
                >
                  {world.name.kk}
                </span>
                <span className="text-xs text-slate-400 font-mono font-medium">
                  {world.units.length} СЕКТОР · {world.totalSkills} ДАҒДЫ
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white tracking-tight">
                {world.loreName.kk}
              </h1>

              <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
                {world.description.kk}
              </p>
            </div>

            {/* Quick Metrics Badge Group */}
            <div className="flex items-center gap-5 bg-[#090D1C]/90 p-4 rounded-3xl border border-white/10 shrink-0 shadow-inner">
              <div className="text-center px-2">
                <span className="text-xs text-slate-400 block font-semibold">Меңгеру</span>
                <span className="text-2xl font-black" style={{ color: world.themeColor }}>
                  {world.overallMasteryPercent}%
                </span>
              </div>
              <div className="h-8 w-px bg-white/10" />
              <div className="text-center px-2">
                <span className="text-xs text-slate-400 block font-semibold">Шебер</span>
                <span className="text-xl font-extrabold text-emerald-400">
                  {world.masteredSkills}
                </span>
              </div>
              <div className="h-8 w-px bg-white/10" />
              <div className="text-center px-2">
                <span className="text-xs text-slate-400 block font-semibold">Барлығы</span>
                <span className="text-xl font-extrabold text-slate-200">
                  {world.totalSkills}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. SQUAD MISSION & SPACED REVISION BANNER */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Squad Mission Collaboration Location */}
        <div className="p-5 rounded-3xl bg-gradient-to-r from-indigo-950/40 via-[#0E152F] to-[#0A0E22] border border-indigo-500/25 flex items-center justify-between gap-4 shadow-lg">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center shrink-0 shadow-inner">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs sm:text-sm font-extrabold text-white">Сквадпен бірге талдау станциясы</h4>
              <p className="text-[11px] text-slate-400">Study Room арқылы сквад достарымен синхронды дайындал.</p>
            </div>
          </div>
          <button
            onClick={onOpenStudyRoom}
            className="px-4 py-2 rounded-xl kw-btn-primary text-xs font-bold shrink-0 transition-all cursor-pointer shadow-md"
          >
            Study HQ
          </button>
        </div>

        {/* Spaced Revision Mission */}
        <div className="p-5 rounded-3xl bg-gradient-to-r from-amber-950/30 via-[#18140E] to-[#0A0906] border border-amber-500/25 flex items-center justify-between gap-4 shadow-lg">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0 shadow-inner">
              <RotateCcw className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs sm:text-sm font-extrabold text-white">Интервалды қайталау миссиясы</h4>
              <p className="text-[11px] text-slate-400">
                {revisionCount > 0
                  ? `${revisionCount} дағды бойынша қайталау мерзімі келді!`
                  : 'Барлық дағдылар жадыңызға берік сақталған.'}
              </p>
            </div>
          </div>
          <span className="text-xs font-mono font-bold text-amber-400 px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/25 shrink-0">
            {revisionCount} дағды
          </span>
        </div>
      </div>

      {/* 4. SECTOR SELECTOR & SEARCH CONTROLS */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Sector buttons */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            onClick={() => setSelectedUnitId('all')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              selectedUnitId === 'all'
                ? 'bg-white text-slate-950 shadow-md font-extrabold'
                : 'bg-[#090D1C] text-slate-400 hover:text-white border border-white/10'
            }`}
          >
            Барлық секторлар
          </button>
          {world.units.map((unit) => (
            <button
              key={unit.id}
              onClick={() => setSelectedUnitId(unit.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                selectedUnitId === unit.id
                  ? 'bg-white text-slate-950 shadow-md font-extrabold'
                  : 'bg-[#090D1C] text-slate-400 hover:text-white border border-white/10'
              }`}
            >
              №{unit.code} {unit.loreName.split('(')[0]}
            </button>
          ))}
        </div>

        {/* Search & Status */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="relative flex-1 sm:w-48">
            <Search className="w-3.5 h-3.5 absolute left-3 top-3 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Дағдыны іздеу..."
              className="w-full pl-8 pr-3 py-2 rounded-xl bg-[#090D1C] border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 shadow-inner"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="px-3 py-2 rounded-xl bg-[#090D1C] border border-white/10 text-xs text-slate-300 focus:outline-none cursor-pointer shadow-inner"
          >
            <option value="all">Барлығы</option>
            <option value="mastered">Шебер деңгей</option>
            <option value="practiced">Жаттықтырылды</option>
            <option value="in_progress">Оқылуда</option>
            <option value="needs_revision">Қайталау қажет</option>
            <option value="not_started">Басталмаған</option>
          </select>
        </div>
      </div>

      {/* 5. INTERACTIVE MAP: SECTORS & CONNECTED SKILL NODES */}
      <div className="space-y-10">
        {displayUnits.map((unit) => {
          const masteredInUnit = unit.nodes.filter((n) => n.status === 'mastered').length;
          const unitPercent = unit.nodes.length > 0 ? Math.round((masteredInUnit / unit.nodes.length) * 100) : 0;

          return (
            <div
              key={unit.id}
              className="kw-surface-panel p-6 sm:p-8 space-y-6 relative overflow-hidden shadow-2xl"
            >
              {/* Sector Header with Ambient Lighting */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
                <div className="flex items-center gap-3">
                  <div
                    className="w-11 h-11 rounded-2xl flex items-center justify-center font-mono font-black text-white text-base shadow-lg"
                    style={{ backgroundColor: world.themeColor }}
                  >
                    {unit.code}
                  </div>
                  <div>
                    <h3 className="text-lg sm:text-xl font-black text-white tracking-tight">{unit.loreName}</h3>
                    <span className="text-xs text-slate-400 block">{unit.name}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3 self-start sm:self-center">
                  <div className="text-right">
                    <span className="text-xs font-bold text-white block">
                      {masteredInUnit} / {unit.nodes.length} дағды
                    </span>
                    <span className="text-[11px] text-slate-400 font-mono">{unitPercent}% меңгерілді</span>
                  </div>
                  <div className="w-10 h-10 rounded-2xl bg-[#090D1C] border border-white/10 flex items-center justify-center font-black text-xs font-mono text-indigo-400 shadow-inner">
                    {unitPercent}%
                  </div>
                </div>
              </div>

              {/* Connected Skill Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 relative">
                {unit.nodes.map((node) => {
                  const isNodeMastered = node.status === 'mastered';
                  const isNodePracticed = node.status === 'practiced';
                  const isNodeRevision = node.status === 'needs_revision';

                  return (
                    <div
                      key={node.id}
                      onClick={() => onOpenLesson(node)}
                      className={`group relative p-5 rounded-2xl border transition-all duration-200 cursor-pointer flex flex-col justify-between space-y-3.5 shadow-md hover:-translate-y-0.5 ${
                        isNodeMastered
                          ? 'bg-gradient-to-b from-[#13233E] to-[#0D182E] border-emerald-500/35 hover:border-emerald-400/70'
                          : isNodePracticed
                          ? 'bg-gradient-to-b from-[#141F3C] to-[#0D162B] border-sky-500/35 hover:border-sky-400/70'
                          : isNodeRevision
                          ? 'bg-gradient-to-b from-[#241A20] to-[#140E14] border-amber-500/40 hover:border-amber-400/80'
                          : 'bg-[#0B1024]/90 border-white/[0.08] hover:border-indigo-500/50 hover:bg-[#121A38]'
                      }`}
                    >
                      {/* Top Code & Status */}
                      <div className="flex items-center justify-between">
                        <span className="px-2 py-0.5 rounded-lg bg-[#070A14] border border-white/10 font-mono text-[11px] font-bold text-slate-300">
                          №{node.code}
                        </span>

                        {isNodeMastered && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-black text-emerald-400 bg-emerald-500/15 px-2.5 py-0.5 rounded-full border border-emerald-500/30">
                            <CheckCircle2 className="w-3 h-3" />
                            Меңгерілді
                          </span>
                        )}
                        {isNodePracticed && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-sky-400 bg-sky-500/15 px-2.5 py-0.5 rounded-full border border-sky-500/30">
                            <Target className="w-3 h-3" />
                            Жаттықты
                          </span>
                        )}
                        {isNodeRevision && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-400 bg-amber-500/15 px-2.5 py-0.5 rounded-full border border-amber-500/30">
                            <RotateCcw className="w-3 h-3" />
                            Қайталау
                          </span>
                        )}
                        {!isNodeMastered && !isNodePracticed && !isNodeRevision && (
                          <span className="text-[11px] text-slate-400 font-medium">
                            Басталмаған
                          </span>
                        )}
                      </div>

                      {/* Title */}
                      <h4 className="text-sm font-extrabold text-white group-hover:text-indigo-200 transition-colors line-clamp-2 leading-snug">
                        {node.title}
                      </h4>

                      {/* Footer & CTA */}
                      <div className="pt-2 border-t border-white/[0.06] flex items-center justify-between text-xs text-slate-400">
                        <span className="flex items-center gap-1 font-mono text-[11px]">
                          <Clock className="w-3 h-3 text-slate-500" />
                          <span>~{node.estimatedMinutes || 12} мин</span>
                        </span>

                        <span className="inline-flex items-center gap-1 font-bold text-indigo-400 group-hover:text-indigo-300">
                          <span>Сабақ</span>
                          <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* SPECIAL CHALLENGE LOCATION: SECTOR ARENA BOSS NODE */}
              <div className="mt-4 p-6 rounded-3xl bg-gradient-to-r from-amber-950/30 via-[#181F3D] to-indigo-950/30 border border-amber-500/35 flex flex-col sm:flex-row sm:items-center justify-between gap-5 shadow-xl">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-amber-500 via-amber-400 to-yellow-300 flex items-center justify-center text-slate-950 shadow-xl shadow-amber-500/30 shrink-0">
                    <Trophy className="w-7 h-7 stroke-[2.5]" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                        Шеберлік сынағы
                      </span>
                      <span className="text-xs font-mono font-bold text-amber-400">+50 XP</span>
                    </div>
                    <h4 className="text-base font-black text-white mt-1">
                      {unit.loreName}: Қорытынды бақылау сынағы
                    </h4>
                    <p className="text-xs text-slate-300 max-w-xl leading-relaxed">
                      Бөлімдегі барлық дағдылар бойынша дербес сынақтан өтіп, тақырыптық деңгейді дәлелдеңіз.
                    </p>
                  </div>
                </div>

                {unit.nodes.length > 0 && (
                  <button
                    onClick={() => onOpenLesson(unit.nodes[0])}
                    className="px-5 py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 text-xs font-black shadow-lg shadow-amber-500/30 shrink-0 transition-all cursor-pointer flex items-center gap-2"
                  >
                    <Award className="w-4 h-4" />
                    <span>Сынақты бастау</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}

        {displayUnits.length === 0 && (
          <div className="p-12 text-center rounded-3xl bg-[#090D1C] border border-white/10 space-y-3">
            <Compass className="w-12 h-12 text-slate-600 mx-auto" />
            <h3 className="text-base font-bold text-white">Дағды табылмады</h3>
            <p className="text-xs text-slate-400">Іздеу сөзін өзгертіңіз немесе басқа сүзгіні таңдаңыз.</p>
            <button
              onClick={() => {
                setSearchQuery('');
                setStatusFilter('all');
                setSelectedUnitId('all');
              }}
              className="text-xs text-indigo-400 hover:text-indigo-300 underline font-bold cursor-pointer"
            >
              Сүзгілерді тазарту
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
