import React, { useState, useEffect } from 'react';
import {
  Home,
  CalendarDays,
  BookOpen,
  Calculator,
  Swords,
  BookX,
  Clock,
  Send,
  BarChart3,
  Users,
  Trophy,
  MessageSquare,
  ShieldCheck,
  Brain,
  FileText,
  BookmarkCheck,
  Crown,
  Menu,
  X,
  ChevronRight,
  GraduationCap,
  Globe2,
  Zap,
  Plus,
  User,
  Sparkles,
  Lock,
  CheckCircle2,
  Bookmark,
  UserCheck
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { UserAvatar } from './common/UserAvatar';
import { SquadVerificationBadge } from './common/SquadVerificationBadge';
import { UserProfileModal } from './profile/UserProfileModal';
import { CreatorProfileModal } from './flow/CreatorProfileModal';
import { FollowersListModal } from './flow/FollowersListModal';
import { CreateFlowPostModal } from './flow/CreateFlowPostModal';
import { checkAliCourseAccess, checkDjtCourseAccess } from '../utils/courseAccess';

export const Sidebar: React.FC = () => {
  const { activeTab, setActiveTab, mistakes, challenges, chatMessages, currentUser } = useApp();
  const [isMoreOpen, setIsMoreOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isViewProfileOpen, setIsViewProfileOpen] = useState(false);
  const [selectedCreatorId, setSelectedCreatorId] = useState<string | null>(null);
  const [isFollowersModalOpen, setIsFollowersModalOpen] = useState(false);
  const [isCreateFlowOpen, setIsCreateFlowOpen] = useState(false);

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

  const unresolvedMistakesCount = mistakes.filter((m) => !m.resolved).length;
  const pendingChallengesCount = challenges.filter((c) => c.status === 'pending').length;
  const unreadChatCount = chatMessages.length > 0 ? chatMessages.length : 0;

  // Desktop navigation items (all modules preserved)
  const navItems = [
    { id: 'dashboard', label: 'Басты бет', icon: Home },
    { id: 'worlds', label: '🌌 Knowledge Worlds', icon: Sparkles, hot: true, badge: 'ҒАЛАМДАР' },
    { id: 'squad_planner', label: 'SQUAD PLANNER', icon: CalendarDays },
    { id: 'courses', label: '🎓 Барлық курстар', icon: GraduationCap, hot: true, badge: 'КУРСТАР' },
    { id: 'flow', label: '⚡ SQUAD FLOW', icon: Zap, hot: true, badge: 'ЖАҢА' },
    { id: 'mock_unt', label: '📝 Пробный ҰБТ', icon: GraduationCap, hot: true, badge: 'ЖАҢА' },
    { id: 'ali_course', label: '👑 Әлидің авторлық курсы', icon: Crown, hot: true, badge: '500₸' },
    { id: 'djt_course', label: '🌍 Алинұр ДЖТ курсы', icon: Globe2, hot: true, badge: '599₸' },
    { id: 'history', label: 'Қазақстан тарихы', icon: BookOpen, badge: 'Тарих' },
    { id: 'math', label: 'Матсауаттылық', icon: Calculator, badge: 'Мат' },
    { id: 'microlessons', label: 'Микро-сабақтар', icon: BookmarkCheck },
    { id: 'feynman', label: 'Фейнман әдісі', icon: Brain, labelDetail: 'Түсіндіру' },
    { id: 'content', label: 'Материалдар & AI Курс', icon: FileText, hot: true, badge: 'AI' },
    { id: 'battle', label: 'Достар шайқасы', icon: Swords, hot: true },
    { id: 'mistakes', label: 'Қателер банкі', icon: BookX, count: unresolvedMistakesCount },
    { id: 'study', label: '👥 Бірге оқу (Study HQ)', icon: Users, hot: true, badge: 'HOT' },
    { id: 'challenges', label: 'Досқа тапсырма', icon: Send, count: pendingChallengesCount },
    { id: 'progress', label: 'Прогресс & Рейтинг', icon: BarChart3 },
    { id: 'team', label: 'Біздің сквад', icon: Users },
    { id: 'championship', label: 'Апталық чемпион', icon: Trophy },
    { id: 'chat', label: 'Сквад чаты', icon: MessageSquare, count: unreadChatCount > 0 ? unreadChatCount : undefined },
    { id: 'admin', label: 'Сквадты басқару', icon: ShieldCheck }
  ];

  const handleMobileNavClick = (tabId: string) => {
    setIsMoreOpen(false);
    setActiveTab(tabId);
  };

  const handleOpenMyProfile = () => {
    setIsMoreOpen(false);
    setSelectedCreatorId(currentUser?.id || null);
    setIsViewProfileOpen(true);
  };

  const isCoursesActive =
    activeTab === 'courses' || activeTab === 'ali_course' || activeTab === 'djt_course' || activeTab === 'squad_story' || activeTab === 'history_chronicle';

  return (
    <>
      {/* Desktop Left Sidebar (Linear / Raycast Elegance) */}
      <aside className="squad-app-sidebar hidden lg:flex flex-col w-64 bg-[#070A14]/60 backdrop-blur-xl border-r border-white/[0.08] p-4 shrink-0 min-h-[calc(100vh-4rem)]">
        <div className="text-[11px] font-mono font-bold uppercase tracking-widest text-slate-400 px-3 mb-2 flex items-center justify-between">
          <span>Штаб бөлімдері</span>
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
        </div>
        <nav className="space-y-1 flex-1 overflow-y-auto pr-1 custom-scrollbar">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                id={`nav-item-${item.id}`}
                onClick={() => setActiveTab(item.id)}
                className={`relative w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold transition-all duration-200 group cursor-pointer ${
                  isActive
                    ? 'bg-gradient-to-r from-indigo-500/15 via-white/[0.06] to-transparent text-white font-bold border-l-2 border-indigo-400 shadow-sm'
                    : 'text-slate-400 hover:bg-white/[0.04] hover:text-white'
                }`}
              >
                <div className="flex items-center gap-3 truncate">
                  <Icon
                    className={`w-4 h-4 shrink-0 transition-transform group-hover:scale-110 ${
                      isActive ? 'text-indigo-400' : 'text-slate-400 group-hover:text-slate-200'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </div>

                {/* Badges */}
                {item.count !== undefined && item.count > 0 && (
                  <span
                    className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full shrink-0 ${
                      isActive
                        ? 'bg-indigo-500/30 text-indigo-200 border border-indigo-400/40'
                        : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                    }`}
                  >
                    {item.count}
                  </span>
                )}
                {item.hot && (
                  <span
                    className={`text-[9px] uppercase font-mono font-black tracking-wider px-2 py-0.5 rounded-full shrink-0 ${
                      isActive ? 'bg-amber-500/25 text-amber-300 border border-amber-500/40' : 'bg-amber-500/15 text-amber-300 border border-amber-500/25'
                    }`}
                  >
                    HOT
                  </span>
                )}
                {!item.hot && item.badge && (
                  <span
                    className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full shrink-0 ${
                      isActive ? 'bg-white/10 text-white' : 'bg-[#090D1C] text-slate-400 border border-white/5'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Motivation Card at bottom of sidebar */}
        <div className="mt-auto pt-4 border-t border-slate-800/80">
          <div className="p-3 rounded-2xl bg-gradient-to-br from-amber-500/10 via-slate-800/40 to-slate-800 border border-amber-500/20">
            <p className="text-xs font-bold text-amber-300 flex items-center gap-1.5 mb-1">
              <span>💡</span> Сквад қағидасы
            </p>
            <p className="text-[11px] text-slate-300 leading-relaxed">
              «Бір-бірімізге сұрақ қойып, материал бөлісіп, қатені бірге түзеткенде ғана ҰБТ балы самғайды!»
            </p>
          </div>
        </div>
      </aside>

      {/* RESPONSIVE MOBILE BOTTOM NAVIGATION: Apple-dock floating feel */}
      <nav className="squad-app-chrome lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#070A14]/90 backdrop-blur-2xl border-t border-white/[0.08] px-2 py-2 flex items-center justify-around shadow-2xl safe-area-bottom">
        {/* 1. Басты бет (Home) */}
        <button
          id="mobile-nav-dashboard"
          onClick={() => handleMobileNavClick('dashboard')}
          className={`flex-1 flex flex-col items-center justify-center gap-1 py-1 rounded-2xl transition-all duration-200 relative cursor-pointer ${
            activeTab === 'dashboard' ? 'text-amber-400 font-bold scale-105' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Home className="w-5 h-5" />
          <span className="text-[10px] font-semibold tracking-tight">Басты бет</span>
        </button>

        {/* 2. Knowledge Worlds (Ғаламдар) */}
        <button
          id="mobile-nav-worlds"
          onClick={() => handleMobileNavClick('worlds')}
          className={`flex-1 flex flex-col items-center justify-center gap-1 py-1 rounded-2xl transition-all duration-200 relative cursor-pointer ${
            activeTab === 'worlds' || activeTab === 'knowledge_worlds'
              ? 'text-indigo-400 font-bold scale-105'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Sparkles className="w-5 h-5" />
          <span className="text-[10px] font-semibold tracking-tight">Ғаламдар</span>
        </button>

        {/* 3. Study Room (Бірге оқу) */}
        <button
          id="mobile-nav-study"
          onClick={() => handleMobileNavClick('study')}
          className={`flex-1 flex flex-col items-center justify-center gap-1 py-1 rounded-2xl transition-all duration-200 relative cursor-pointer ${
            activeTab === 'study' ? 'text-amber-400 font-bold scale-105' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Users className="w-5 h-5" />
          <span className="text-[10px] font-semibold tracking-tight">Бірге оқу</span>
        </button>

        {/* 4. Біздің сквад (My Squad) */}
        <button
          id="mobile-nav-team"
          onClick={() => handleMobileNavClick('team')}
          className={`flex-1 flex flex-col items-center justify-center gap-1 py-1 rounded-2xl transition-all duration-200 relative cursor-pointer ${
            activeTab === 'team' ? 'text-amber-400 font-bold scale-105' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <ShieldCheck className="w-5 h-5" />
          <span className="text-[10px] font-semibold tracking-tight">Сквад</span>
        </button>

        {/* 5. Прогресс */}
        <button
          id="mobile-nav-progress"
          onClick={() => handleMobileNavClick('progress')}
          className={`flex-1 flex flex-col items-center justify-center gap-1 py-1 rounded-2xl transition-all duration-200 relative cursor-pointer ${
            activeTab === 'progress' ? 'text-amber-400 font-bold scale-105' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <BarChart3 className="w-5 h-5" />
          <span className="text-[10px] font-semibold tracking-tight">Прогресс</span>
        </button>

        {/* 6. Мәзір */}
        <button
          id="mobile-nav-menu"
          onClick={() => setIsMoreOpen(true)}
          className={`flex-1 flex flex-col items-center justify-center gap-1 py-1 rounded-2xl transition-all duration-200 relative cursor-pointer ${
            isMoreOpen ? 'text-amber-400 font-bold scale-105' : 'text-slate-400 hover:text-slate-200'
          }`}
          title="Мәзір"
        >
          <Menu className="w-5 h-5" />
          <span className="text-[10px] font-semibold tracking-tight">Мәзір</span>
        </button>
      </nav>

      {/* MOBILE "МӘЗІР" BEAUTIFUL SECTIONED DRAWER SHEET */}
      {isMoreOpen && (
        <div
          onClick={() => setIsMoreOpen(false)}
          className="lg:hidden fixed inset-0 z-50 flex flex-col justify-end bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200"
        >
          <div
            className="w-full bg-slate-900 border-t border-slate-800 rounded-t-3xl max-h-[88vh] flex flex-col shadow-2xl p-4 sm:p-5 overflow-hidden animate-in slide-in-from-bottom duration-300"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header: User Profile Card & Close */}
            <div className="flex items-center justify-between pb-3.5 border-b border-slate-800 shrink-0">
              {/* Authenticated user profile card */}
              <div
                onClick={handleOpenMyProfile}
                className="flex items-center gap-3 p-2 -m-1 rounded-2xl hover:bg-slate-850 transition-colors cursor-pointer group flex-1 mr-2"
                title="Жеке профильді ашу"
              >
                <div className="relative shrink-0">
                  <UserAvatar
                    avatar={currentUser.avatar}
                    name={currentUser.name}
                    size="md"
                    className="ring-2 ring-amber-500/40"
                  />
                  <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full ring-2 ring-slate-900 bg-emerald-400" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 truncate">
                    <span className="font-extrabold text-xs sm:text-sm text-white group-hover:text-amber-300 transition-colors truncate">
                      {currentUser.name}
                    </span>
                    <SquadVerificationBadge
                      isVerified={currentUser.isVerified}
                      verificationType={currentUser.verificationType}
                      size="xs"
                    />
                  </div>
                  <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-0.5">
                    <span className="font-mono text-amber-400/90 font-bold truncate">
                      @{currentUser.username?.replace('@', '') || (currentUser.name || 'user').toLowerCase().replace(/[^a-z0-9_]/g, '')}
                    </span>
                    <span>•</span>
                    <span className="text-amber-400 font-bold font-mono">{currentUser.xp} XP</span>
                  </div>
                </div>
                <span className="text-[11px] font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-lg border border-amber-500/20 shrink-0">
                  Профиль →
                </span>
              </div>

              <button
                onClick={() => setIsMoreOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                title="Жабу"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Scrollable Structured Sections */}
            <div className="overflow-y-auto py-3 space-y-4 custom-scrollbar pr-1">

              {/* SECTION: КУРСТАР */}
              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5 px-1 text-[11px] font-black uppercase tracking-wider text-amber-400">
                  <Crown className="w-3.5 h-3.5 text-amber-400" />
                  <span>КУРСТАР</span>
                </div>
                <div className="grid grid-cols-1 gap-1.5">
                  {/* Ali Course */}
                  <button
                    onClick={() => handleMobileNavClick('ali_course')}
                    className={`w-full p-2.5 rounded-2xl flex items-center justify-between border transition-all text-left ${
                      activeTab === 'ali_course'
                        ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                        : 'bg-slate-850/70 border-slate-800 hover:bg-slate-800 text-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-500 to-yellow-400 text-slate-950 flex items-center justify-center font-black shrink-0">
                        <Crown className="w-5 h-5 stroke-[2.5]" />
                      </div>
                      <div className="truncate">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-xs text-white truncate">Али курсы</span>
                          <span className="text-[9px] font-black px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300">
                            АВТОРЛЫҚ
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 truncate">Қазақстан тарихы (6 & 10 сынып)</p>
                      </div>
                    </div>
                    <div className="shrink-0 ml-2">
                      {hasAliAccess ? (
                        <span className="px-2 py-0.5 rounded-lg bg-emerald-500/20 text-emerald-300 text-[10px] font-black border border-emerald-500/30 flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Қолжетімді</span>
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-lg bg-amber-500/20 text-amber-300 text-[10px] font-black border border-amber-500/30 flex items-center gap-1">
                          <Lock className="w-3 h-3" />
                          <span>500 ₸</span>
                        </span>
                      )}
                    </div>
                  </button>

                  {/* JZT / Alinur Course */}
                  <button
                    onClick={() => handleMobileNavClick('djt_course')}
                    className={`w-full p-2.5 rounded-2xl flex items-center justify-between border transition-all text-left ${
                      activeTab === 'djt_course' || activeTab === 'alinur_djt'
                        ? 'bg-sky-500/15 border-sky-500/40 text-sky-300'
                        : 'bg-slate-850/70 border-slate-800 hover:bg-slate-800 text-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-sky-500 to-blue-600 text-white flex items-center justify-center font-black shrink-0">
                        <Globe2 className="w-5 h-5 stroke-[2.5]" />
                      </div>
                      <div className="truncate">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-xs text-white truncate">JZT / Алинұр курсы</span>
                          <span className="text-[9px] font-black px-1.5 py-0.2 rounded bg-sky-500/20 text-sky-300">
                            ДЖТ
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 truncate">Дүниежүзі тарихы (4 кезең, Duolingo)</p>
                      </div>
                    </div>
                    <div className="shrink-0 ml-2">
                      {hasDjtAccess ? (
                        <span className="px-2 py-0.5 rounded-lg bg-emerald-500/20 text-emerald-300 text-[10px] font-black border border-emerald-500/30 flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Қолжетімді</span>
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-lg bg-sky-500/20 text-sky-300 text-[10px] font-black border border-sky-500/30 flex items-center gap-1">
                          <Lock className="w-3 h-3" />
                          <span>599 ₸</span>
                        </span>
                      )}
                    </div>
                  </button>

                  {/* All Courses Hub link */}
                  <button
                    onClick={() => handleMobileNavClick('courses')}
                    className={`w-full p-2 rounded-xl flex items-center justify-between text-left text-xs font-bold transition-colors ${
                      activeTab === 'courses' ? 'text-amber-400' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <GraduationCap className="w-4 h-4 text-amber-400" />
                      <span>Барлық курстар хабын ашу</span>
                    </span>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
                  </button>
                </div>
              </div>

              {/* SECTION: ОҚУ */}
              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5 px-1 text-[11px] font-black uppercase tracking-wider text-slate-400">
                  <BookOpen className="w-3.5 h-3.5 text-amber-400" />
                  <span>ОҚУ</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  <button
                    onClick={() => handleMobileNavClick('history')}
                    className={`p-2.5 rounded-2xl flex items-center justify-between border transition-all text-left ${
                      activeTab === 'history'
                        ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                        : 'bg-slate-850/60 border-slate-800 hover:bg-slate-800 text-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 truncate">
                      <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center shrink-0">
                        <BookOpen className="w-4 h-4" />
                      </div>
                      <div className="truncate">
                        <p className="font-bold text-xs truncate">Қазақстан тарихы</p>
                        <p className="text-[10px] text-slate-400 truncate">Дәуірлер мен тесттер қоры</p>
                      </div>
                    </div>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-500 shrink-0 ml-1" />
                  </button>

                  <button
                    onClick={() => handleMobileNavClick('math')}
                    className={`p-2.5 rounded-2xl flex items-center justify-between border transition-all text-left ${
                      activeTab === 'math'
                        ? 'bg-blue-500/15 border-blue-500/40 text-blue-300'
                        : 'bg-slate-850/60 border-slate-800 hover:bg-slate-800 text-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 truncate">
                      <div className="w-8 h-8 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center shrink-0">
                        <Calculator className="w-4 h-4" />
                      </div>
                      <div className="truncate">
                        <p className="font-bold text-xs truncate">Математикалық сауаттылық</p>
                        <p className="text-[10px] text-slate-400 truncate">Логика мен есептер</p>
                      </div>
                    </div>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-500 shrink-0 ml-1" />
                  </button>

                  <button
                    onClick={() => handleMobileNavClick('microlessons')}
                    className={`p-2.5 rounded-2xl flex items-center justify-between border transition-all text-left ${
                      activeTab === 'microlessons'
                        ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                        : 'bg-slate-850/60 border-slate-800 hover:bg-slate-800 text-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 truncate">
                      <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0">
                        <BookmarkCheck className="w-4 h-4" />
                      </div>
                      <div className="truncate">
                        <p className="font-bold text-xs truncate">Микро-сабақтар</p>
                        <p className="text-[10px] text-slate-400 truncate">5 минуттық жедел сабақтар</p>
                      </div>
                    </div>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-500 shrink-0 ml-1" />
                  </button>

                  <button
                    onClick={() => handleMobileNavClick('feynman')}
                    className={`p-2.5 rounded-2xl flex items-center justify-between border transition-all text-left ${
                      activeTab === 'feynman'
                        ? 'bg-purple-500/15 border-purple-500/40 text-purple-300'
                        : 'bg-slate-850/60 border-slate-800 hover:bg-slate-800 text-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 truncate">
                      <div className="w-8 h-8 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center shrink-0">
                        <Brain className="w-4 h-4" />
                      </div>
                      <div className="truncate">
                        <p className="font-bold text-xs truncate">Фейнман әдісі</p>
                        <p className="text-[10px] text-slate-400 truncate">Өз сөзіңмен бекіту лабораториясы</p>
                      </div>
                    </div>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-500 shrink-0 ml-1" />
                  </button>

                  <button
                    onClick={() => handleMobileNavClick('content')}
                    className={`p-2.5 rounded-2xl flex items-center justify-between border transition-all text-left ${
                      activeTab === 'content'
                        ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                        : 'bg-slate-850/60 border-slate-800 hover:bg-slate-800 text-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 truncate">
                      <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center shrink-0">
                        <FileText className="w-4 h-4" />
                      </div>
                      <div className="truncate">
                        <div className="flex items-center gap-1.5">
                          <p className="font-bold text-xs truncate">Материалдар & AI Курс</p>
                          <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300">
                            AI
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-400 truncate">Оқулықтар мен сұрақтар қоры</p>
                      </div>
                    </div>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-500 shrink-0 ml-1" />
                  </button>
                </div>
              </div>

              <button onClick={()=>handleMobileNavClick('squad_planner')} className="w-full flex items-center gap-3 p-3 rounded-xl border border-slate-700 text-sm text-slate-200"><CalendarDays className="w-5 h-5 text-amber-300"/>SQUAD PLANNER</button>
              {/* SECTION: ТЕСТ ЖӘНЕ ДАЙЫНДЫҚ */}
              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5 px-1 text-[11px] font-black uppercase tracking-wider text-slate-400">
                  <GraduationCap className="w-3.5 h-3.5 text-emerald-400" />
                  <span>ТЕСТ ЖӘНЕ ДАЙЫНДЫҚ</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  <button
                    onClick={() => handleMobileNavClick('mock_unt')}
                    className={`p-2.5 rounded-2xl flex items-center justify-between border transition-all text-left ${
                      activeTab === 'mock_unt'
                        ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                        : 'bg-slate-850/60 border-slate-800 hover:bg-slate-800 text-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 truncate">
                      <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0">
                        <GraduationCap className="w-4 h-4" />
                      </div>
                      <div className="truncate">
                        <div className="flex items-center gap-1.5">
                          <p className="font-bold text-xs truncate">Пробный ҰБТ</p>
                          <span className="text-[9px] font-black px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300">
                            120 СҰРАҚ
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-400 truncate">Жаңа нұсқалар генераторы</p>
                      </div>
                    </div>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-500 shrink-0 ml-1" />
                  </button>

                  <button
                    onClick={() => handleMobileNavClick('mistakes')}
                    className={`p-2.5 rounded-2xl flex items-center justify-between border transition-all text-left ${
                      activeTab === 'mistakes'
                        ? 'bg-rose-500/15 border-rose-500/40 text-rose-300'
                        : 'bg-slate-850/60 border-slate-800 hover:bg-slate-800 text-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 truncate">
                      <div className="w-8 h-8 rounded-xl bg-rose-500/10 text-rose-400 flex items-center justify-center shrink-0">
                        <BookX className="w-4 h-4" />
                      </div>
                      <div className="truncate">
                        <p className="font-bold text-xs truncate">Қателер банкі</p>
                        <p className="text-[10px] text-slate-400 truncate">Қатемен жұмыс & қайталау</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0 ml-1">
                      {unresolvedMistakesCount > 0 && (
                        <span className="px-1.5 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-bold">
                          {unresolvedMistakesCount}
                        </span>
                      )}
                      <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
                    </div>
                  </button>

                  <button
                    onClick={() => handleMobileNavClick('progress')}
                    className={`p-2.5 rounded-2xl flex items-center justify-between border transition-all text-left ${
                      activeTab === 'progress'
                        ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                        : 'bg-slate-850/60 border-slate-800 hover:bg-slate-800 text-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 truncate">
                      <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center shrink-0">
                        <BarChart3 className="w-4 h-4" />
                      </div>
                      <div className="truncate">
                        <p className="font-bold text-xs truncate">Прогресс & Рейтинг</p>
                        <p className="text-[10px] text-slate-400 truncate">Тақырыптар аналитикасы</p>
                      </div>
                    </div>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-500 shrink-0 ml-1" />
                  </button>
                </div>
              </div>

              {/* SECTION: SQUAD */}
              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5 px-1 text-[11px] font-black uppercase tracking-wider text-slate-400">
                  <Users className="w-3.5 h-3.5 text-sky-400" />
                  <span>SQUAD</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  <button
                    onClick={() => handleMobileNavClick('team')}
                    className={`p-2.5 rounded-2xl flex items-center justify-between border transition-all text-left ${
                      activeTab === 'team'
                        ? 'bg-sky-500/15 border-sky-500/40 text-sky-300'
                        : 'bg-slate-850/60 border-slate-800 hover:bg-slate-800 text-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 truncate">
                      <div className="w-8 h-8 rounded-xl bg-sky-500/10 text-sky-400 flex items-center justify-center shrink-0">
                        <Users className="w-4 h-4" />
                      </div>
                      <div className="truncate">
                        <p className="font-bold text-xs truncate">Менің SQUAD-ым</p>
                        <p className="text-[10px] text-slate-400 truncate">Команда мүшелері мен нәтижелер</p>
                      </div>
                    </div>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-500 shrink-0 ml-1" />
                  </button>

                  <button
                    onClick={() => handleMobileNavClick('study')}
                    className={`p-2.5 rounded-2xl flex items-center justify-between border transition-all text-left ${
                      activeTab === 'study'
                        ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                        : 'bg-slate-850/60 border-slate-800 hover:bg-slate-800 text-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 truncate">
                      <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center shrink-0">
                        <Clock className="w-4 h-4" />
                      </div>
                      <div className="truncate">
                        <div className="flex items-center gap-1.5">
                          <p className="font-bold text-xs truncate">Бірге оқу (Study Room)</p>
                          <span className="text-[9px] font-black px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300">
                            HOT
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-400 truncate">Таймермен бірлескен фокус</p>
                      </div>
                    </div>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-500 shrink-0 ml-1" />
                  </button>

                  <button
                    onClick={() => handleMobileNavClick('battle')}
                    className={`p-2.5 rounded-2xl flex items-center justify-between border transition-all text-left ${
                      activeTab === 'battle'
                        ? 'bg-rose-500/15 border-rose-500/40 text-rose-300'
                        : 'bg-slate-850/60 border-slate-800 hover:bg-slate-800 text-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 truncate">
                      <div className="w-8 h-8 rounded-xl bg-rose-500/10 text-rose-400 flex items-center justify-center shrink-0">
                        <Swords className="w-4 h-4" />
                      </div>
                      <div className="truncate">
                        <p className="font-bold text-xs truncate">Достар шайқасы</p>
                        <p className="text-[10px] text-slate-400 truncate">1v1 онлайн ҰБТ дуэлі</p>
                      </div>
                    </div>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-500 shrink-0 ml-1" />
                  </button>

                  <button
                    onClick={() => handleMobileNavClick('challenges')}
                    className={`p-2.5 rounded-2xl flex items-center justify-between border transition-all text-left ${
                      activeTab === 'challenges'
                        ? 'bg-purple-500/15 border-purple-500/40 text-purple-300'
                        : 'bg-slate-850/60 border-slate-800 hover:bg-slate-800 text-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 truncate">
                      <div className="w-8 h-8 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center shrink-0">
                        <Send className="w-4 h-4" />
                      </div>
                      <div className="truncate">
                        <p className="font-bold text-xs truncate">Досқа тапсырма</p>
                        <p className="text-[10px] text-slate-400 truncate">Сұрақ жіберіп бақ сынасу</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0 ml-1">
                      {pendingChallengesCount > 0 && (
                        <span className="px-1.5 py-0.5 rounded-full bg-purple-500 text-white text-[10px] font-bold">
                          {pendingChallengesCount}
                        </span>
                      )}
                      <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
                    </div>
                  </button>

                  <button
                    onClick={() => handleMobileNavClick('championship')}
                    className={`p-2.5 rounded-2xl flex items-center justify-between border transition-all text-left ${
                      activeTab === 'championship'
                        ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                        : 'bg-slate-850/60 border-slate-800 hover:bg-slate-800 text-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 truncate">
                      <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center shrink-0">
                        <Trophy className="w-4 h-4" />
                      </div>
                      <div className="truncate">
                        <p className="font-bold text-xs truncate">Апталық чемпион</p>
                        <p className="text-[10px] text-slate-400 truncate">Сквад рейтинг көшбасшылары</p>
                      </div>
                    </div>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-500 shrink-0 ml-1" />
                  </button>
                </div>
              </div>

              {/* SECTION: FLOW */}
              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5 px-1 text-[11px] font-black uppercase tracking-wider text-slate-400">
                  <Zap className="w-3.5 h-3.5 text-amber-400" />
                  <span>FLOW</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
                  <button
                    onClick={() => handleMobileNavClick('flow')}
                    className={`p-2.5 rounded-2xl flex items-center justify-between border transition-all text-left ${
                      activeTab === 'flow' || activeTab === 'squad_flow'
                        ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                        : 'bg-slate-850/60 border-slate-800 hover:bg-slate-800 text-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 truncate">
                      <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center shrink-0">
                        <Zap className="w-4 h-4 fill-amber-400/30" />
                      </div>
                      <div className="truncate">
                        <div className="flex items-center gap-1.5">
                          <p className="font-bold text-xs truncate">SQUAD FLOW</p>
                          <span className="text-[9px] font-black px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300">
                            ЖАҢА
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-400 truncate">Свайп лентасы</p>
                      </div>
                    </div>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-500 shrink-0 ml-1" />
                  </button>

                  <button
                    onClick={handleOpenMyProfile}
                    className="p-2.5 rounded-2xl flex items-center justify-between border bg-slate-850/60 border-slate-800 hover:bg-slate-800 text-slate-200 transition-all text-left"
                  >
                    <div className="flex items-center gap-2.5 truncate">
                      <div className="w-8 h-8 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center shrink-0">
                        <Bookmark className="w-4 h-4" />
                      </div>
                      <div className="truncate">
                        <p className="font-bold text-xs truncate">Сақталған PULSE</p>
                        <p className="text-[10px] text-slate-400 truncate">Пайдалы жазбалар</p>
                      </div>
                    </div>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-500 shrink-0 ml-1" />
                  </button>

                  <button
                    onClick={() => {
                      setIsMoreOpen(false);
                      setIsFollowersModalOpen(true);
                    }}
                    className="p-2.5 rounded-2xl flex items-center justify-between border bg-slate-850/60 border-slate-800 hover:bg-slate-800 text-slate-200 transition-all text-left"
                  >
                    <div className="flex items-center gap-2.5 truncate">
                      <div className="w-8 h-8 rounded-xl bg-sky-500/10 text-sky-400 flex items-center justify-center shrink-0">
                        <UserCheck className="w-4 h-4" />
                      </div>
                      <div className="truncate">
                        <p className="font-bold text-xs truncate">Жазылымдар</p>
                        <p className="text-[10px] text-slate-400 truncate">Сквад авторлары</p>
                      </div>
                    </div>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-500 shrink-0 ml-1" />
                  </button>
                </div>
              </div>

              {/* SECTION: АККАУНТ */}
              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5 px-1 text-[11px] font-black uppercase tracking-wider text-slate-400">
                  <User className="w-3.5 h-3.5 text-amber-400" />
                  <span>АККАУНТ</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
                  <button
                    onClick={handleOpenMyProfile}
                    className="p-2.5 rounded-2xl flex items-center justify-between border bg-slate-850/60 border-slate-800 hover:bg-slate-800 text-slate-200 transition-all text-left"
                  >
                    <div className="flex items-center gap-2.5 truncate">
                      <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center shrink-0">
                        <User className="w-4 h-4" />
                      </div>
                      <div className="truncate">
                        <p className="font-bold text-xs truncate">Профиль (SQUAD ID)</p>
                        <p className="text-[10px] text-slate-400 truncate">Жеке ақпарат & баптау</p>
                      </div>
                    </div>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-500 shrink-0 ml-1" />
                  </button>

                  <button
                    onClick={() => handleMobileNavClick('chat')}
                    className={`p-2.5 rounded-2xl flex items-center justify-between border transition-all text-left ${
                      activeTab === 'chat'
                        ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                        : 'bg-slate-850/60 border-slate-800 hover:bg-slate-800 text-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 truncate">
                      <div className="w-8 h-8 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center shrink-0">
                        <MessageSquare className="w-4 h-4" />
                      </div>
                      <div className="truncate">
                        <p className="font-bold text-xs truncate">Хабарламалар</p>
                        <p className="text-[10px] text-slate-400 truncate">Сквад жедел чаты</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0 ml-1">
                      {unreadChatCount > 0 && (
                        <span className="px-1.5 py-0.5 rounded-full bg-amber-500 text-slate-950 text-[10px] font-bold">
                          {unreadChatCount}
                        </span>
                      )}
                      <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
                    </div>
                  </button>

                  <button
                    onClick={() => handleMobileNavClick('admin')}
                    className={`p-2.5 rounded-2xl flex items-center justify-between border transition-all text-left ${
                      activeTab === 'admin'
                        ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                        : 'bg-slate-850/60 border-slate-800 hover:bg-slate-800 text-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 truncate">
                      <div className="w-8 h-8 rounded-xl bg-slate-800 text-slate-300 flex items-center justify-center shrink-0">
                        <ShieldCheck className="w-4 h-4" />
                      </div>
                      <div className="truncate">
                        <p className="font-bold text-xs truncate">Баптаулар</p>
                        <p className="text-[10px] text-slate-400 truncate">Сквадты басқару</p>
                      </div>
                    </div>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-500 shrink-0 ml-1" />
                  </button>
                </div>
              </div>

            </div>

            {/* Bottom Close Button */}
            <div className="pt-3 border-t border-slate-800 shrink-0">
              <button
                onClick={() => setIsMoreOpen(false)}
                className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-300 hover:text-white text-xs font-bold transition-colors cursor-pointer"
              >
                Жабу
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Creator Profile Modal (Shows Avatar, Name, @username, Bio, Verification, Followers, PULSE posts) */}
      {isViewProfileOpen && (
        <CreatorProfileModal
          isOpen={isViewProfileOpen}
          onClose={() => {
            setIsViewProfileOpen(false);
            setSelectedCreatorId(null);
          }}
          creatorId={selectedCreatorId || currentUser.id}
          onSelectPost={() => {
            setIsViewProfileOpen(false);
            setActiveTab('flow');
          }}
        />
      )}

      {/* Followers / Following List Modal */}
      {isFollowersModalOpen && currentUser.id && (
        <FollowersListModal
          isOpen={isFollowersModalOpen}
          onClose={() => setIsFollowersModalOpen(false)}
          userId={currentUser.id}
          userName={currentUser.name}
          initialTab="following"
          onSelectCreator={(creatorId) => {
            setIsFollowersModalOpen(false);
            setSelectedCreatorId(creatorId);
            setIsViewProfileOpen(true);
          }}
        />
      )}

      {/* Edit Profile Modal */}
      {isProfileModalOpen && (
        <UserProfileModal
          isOpen={isProfileModalOpen}
          onClose={() => setIsProfileModalOpen(false)}
        />
      )}

      {/* Create Flow Post Modal triggered from Mobile Nav central '+' button */}
      {isCreateFlowOpen && (
        <CreateFlowPostModal
          isOpen={isCreateFlowOpen}
          onClose={() => setIsCreateFlowOpen(false)}
          onPostCreated={() => {
            setIsCreateFlowOpen(false);
            setActiveTab('flow');
          }}
        />
      )}
    </>
  );
};
