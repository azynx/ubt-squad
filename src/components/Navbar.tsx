import React, { useState } from 'react';
import {
  Flame,
  Clock,
  Sparkles,
  Users,
  Copy,
  Check,
  LogOut,
  Target,
  ChevronDown,
  User,
  PlusCircle,
  Crown,
  Settings
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { FriendStatus } from '../types';
import { SquadVerificationBadge } from './common/SquadVerificationBadge';
import { UserAvatar } from './common/UserAvatar';
import { UserProfileModal } from './profile/UserProfileModal';
import { CreatorProfileModal } from './flow/CreatorProfileModal';
import { AdminVerificationModal } from './admin/AdminVerificationModal';

export const Navbar: React.FC = () => {
  const {
    currentGroup,
    currentUser,
    updateMyStatus,
    logout,
    setActiveTab,
    addXpNotification
  } = useApp();

  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [isViewProfileOpen, setIsViewProfileOpen] = useState(false);
  const [isAdminVerificationOpen, setIsAdminVerificationOpen] = useState(false);

  const isAdmin = currentUser.email === 'dalelhanali517@gmail.com';

  const handleCopyCode = () => {
    navigator.clipboard.writeText(currentGroup.inviteCode);
    setCopiedCode(true);
    addXpNotification(0, `Шақыру коды көшірілді: ${currentGroup.inviteCode}`);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const statusColors: Record<FriendStatus, string> = {
    online: 'bg-emerald-400',
    studying: 'bg-amber-400',
    resting: 'bg-sky-400',
    offline: 'bg-slate-500'
  };

  return (
    <>
      <header className="squad-app-chrome sticky top-0 z-40 bg-[#070A14]/85 backdrop-blur-xl border-b border-white/[0.08] shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Logo & Group */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setActiveTab('dashboard')}
              className="flex items-center gap-2.5 text-left group cursor-pointer"
            >
              <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-amber-400 via-amber-500 to-yellow-300 flex items-center justify-center font-black text-slate-950 text-lg shadow-lg shadow-amber-500/25 group-hover:scale-105 transition-transform">
                Ұ
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-black text-base sm:text-lg tracking-tight text-white group-hover:text-amber-400 transition-colors">
                    {currentGroup.name}
                  </span>
                  <span className="text-[10px] uppercase font-mono font-bold tracking-wider px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
                    Сквад
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 hidden sm:block">
                  {currentGroup.subtitle || 'Бірге дайындал. Бірге өс. ҰБТ-дан өт.'}
                </p>
              </div>
            </button>
          </div>

          {/* Center Indicators (Responsive: simplified on tablet, full on desktop) */}
          <div className="hidden lg:flex items-center gap-2 xl:gap-3">
            {/* Days until UBT */}
            <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800/80 border border-slate-700/60 text-xs font-semibold text-slate-200">
              <Clock className="w-3.5 h-3.5 text-sky-400" />
              <span>
                ҰБТ: <strong className="text-sky-400 font-bold">{currentGroup.daysUntilUbt}к</strong>
              </span>
            </div>

            {/* Today's Target (hidden on lg, visible on xl) */}
            <div className="hidden xl:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800/80 border border-slate-700/60 text-xs font-semibold text-slate-200">
              <Target className="w-3.5 h-3.5 text-emerald-400" />
              <span>
                Бүгін:{' '}
                <strong className="text-emerald-400 font-bold">
                  {currentUser.questionsToday}/{currentUser.targetToday}
                </strong>
              </span>
            </div>

            {/* Streak */}
            <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-xs font-semibold text-amber-300">
              <Flame className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
              <span>{currentUser.streak}к серия</span>
            </div>

            {/* Knowledge Worlds Fast Access */}
            <button
              onClick={() => setActiveTab('worlds')}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/30 text-xs font-bold text-indigo-300 transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              <span>Ғаламдар</span>
            </button>
          </div>

          {/* Right Section: Mobile Streak + Compact XP + Profile */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            {/* Mobile-only Streak pill */}
            <div className="flex md:hidden items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-bold">
              <Flame className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
              <span>{currentUser.streak}к</span>
            </div>

            {/* Invite Code button */}
            <button
              onClick={handleCopyCode}
              title="Достарды шақыру кодын көшіру"
              className="hidden sm:flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-750 text-slate-300 border border-slate-700 transition-colors cursor-pointer"
            >
              <span className="text-slate-400">Код:</span>
              <span className="font-mono font-bold text-amber-400">{currentGroup.inviteCode}</span>
              {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
            </button>

            {/* Current XP badge */}
            <div className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg bg-gradient-to-r from-amber-500/20 to-yellow-500/10 border border-amber-500/30 text-amber-300 text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span className="hidden sm:inline">{currentUser.xp.toLocaleString()} XP</span>
              <span className="sm:hidden font-mono">{currentUser.xp >= 1000 ? `${(currentUser.xp / 1000).toFixed(1)}k` : currentUser.xp}</span>
            </div>

            {/* User Profile Dropdown */}
            <div className="relative">
              <button
                onClick={() => {
                  if (window.innerWidth < 640) {
                    setIsViewProfileOpen(true);
                  } else {
                    setIsProfileOpen(!isProfileOpen);
                  }
                }}
                className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-slate-800 border border-transparent hover:border-slate-700 transition-colors cursor-pointer"
                title="Жеке профиль"
              >
                <div className="relative">
                  <UserAvatar
                    avatar={currentUser.avatar}
                    name={currentUser.name}
                    size="sm"
                    className="border-slate-700"
                  />
                  <span
                    className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full ring-2 ring-slate-900 ${
                      statusColors[currentUser.status] || 'bg-emerald-400'
                    }`}
                  />
                </div>
                <div className="hidden sm:flex items-center gap-1 max-w-[120px] truncate text-left">
                  <span className="text-xs font-bold text-slate-200 truncate">
                    {currentUser.name}
                  </span>
                  <SquadVerificationBadge
                    isVerified={currentUser.isVerified}
                    verificationType={currentUser.verificationType}
                    size="xs"
                  />
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {isProfileOpen && (
                <div
                  className="absolute right-0 mt-2 w-80 rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl p-3.5 z-50 animate-in fade-in zoom-in-95 duration-100 space-y-3"
                  onClick={(e) => e.stopPropagation()}
                >
                  {/* Profile Header */}
                  <div
                    onClick={() => {
                      setIsProfileOpen(false);
                      setIsViewProfileOpen(true);
                    }}
                    className="flex items-center gap-3 p-3 bg-slate-800/80 hover:bg-slate-800 rounded-2xl border border-slate-750 transition-all cursor-pointer group"
                    title="Профильді ашу"
                  >
                    <UserAvatar
                      avatar={currentUser.avatar}
                      name={currentUser.name}
                      size="lg"
                      className="ring-2 ring-amber-500/40"
                    />
                    <div className="overflow-hidden min-w-0">
                      <div className="flex items-center gap-1.5 truncate">
                        <p className="font-extrabold text-sm text-white group-hover:text-amber-300 transition-colors truncate">
                          {currentUser.name}
                        </p>
                        <SquadVerificationBadge
                          isVerified={currentUser.isVerified}
                          verificationType={currentUser.verificationType}
                          size="xs"
                        />
                      </div>
                      <p className="text-xs font-mono text-amber-400/90 font-bold truncate">
                        @{currentUser.username?.replace('@', '') || (currentUser.name || 'user').toLowerCase().replace(/[^a-z0-9_]/g, '')}
                      </p>
                      <p className="text-[11px] text-slate-400 truncate mt-0.5">
                        {currentUser.bio || currentUser.statusText || 'ҰБТ-ға дайындық үстінде'}
                      </p>
                    </div>
                  </div>

                  {/* View Profile & PULSE Posts */}
                  <button
                    onClick={() => {
                      setIsProfileOpen(false);
                      setIsViewProfileOpen(true);
                    }}
                    className="w-full py-2 px-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-md shadow-amber-500/20"
                  >
                    <User className="w-3.5 h-3.5 stroke-[2.5]" />
                    <span>Профиль & PULSE жазбалар</span>
                  </button>

                  {/* Edit Profile button */}
                  <button
                    onClick={() => {
                      setIsProfileOpen(false);
                      setIsEditProfileOpen(true);
                    }}
                    className="w-full py-1.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-300 border border-slate-700 text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                  >
                    <Settings className="w-3.5 h-3.5 text-slate-400" />
                    <span>Профильді өңдеу (SQUAD ID)</span>
                  </button>

                  {/* Status Switcher */}
                  <div>
                    <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5 px-1">
                      Күйімді өзгерту
                    </p>
                    <div className="grid grid-cols-3 gap-1.5">
                      <button
                        onClick={() => {
                          updateMyStatus('online', 'Онлайн дайындықта');
                          setIsProfileOpen(false);
                        }}
                        className={`px-2 py-1.5 rounded-lg text-xs font-medium flex items-center justify-center gap-1 border transition-colors cursor-pointer ${
                          currentUser.status === 'online'
                            ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                            : 'bg-slate-800 text-slate-400 border-transparent hover:bg-slate-700'
                        }`}
                      >
                        🟢 Онлайн
                      </button>
                      <button
                        onClick={() => {
                          updateMyStatus('studying', 'Тест талдап отырмын');
                          setIsProfileOpen(false);
                        }}
                        className={`px-2 py-1.5 rounded-lg text-xs font-medium flex items-center justify-center gap-1 border transition-colors cursor-pointer ${
                          currentUser.status === 'studying'
                            ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                            : 'bg-slate-800 text-slate-400 border-transparent hover:bg-slate-700'
                        }`}
                      >
                        🟡 Оқуда
                      </button>
                      <button
                        onClick={() => {
                          updateMyStatus('resting', 'Тынығып жатырмын');
                          setIsProfileOpen(false);
                        }}
                        className={`px-2 py-1.5 rounded-lg text-xs font-medium flex items-center justify-center gap-1 border transition-colors cursor-pointer ${
                          currentUser.status === 'resting'
                            ? 'bg-sky-500/20 text-sky-300 border-sky-500/40'
                            : 'bg-slate-800 text-slate-400 border-transparent hover:bg-slate-700'
                        }`}
                      >
                        🔵 Демалыс
                      </button>
                    </div>
                  </div>

                  {/* Admin Verification quick action if founder */}
                  {isAdmin && (
                    <div className="pt-2 border-t border-slate-800">
                      <button
                        onClick={() => {
                          setIsProfileOpen(false);
                          setIsAdminVerificationOpen(true);
                        }}
                        className="w-full flex items-center gap-2 px-2.5 py-2 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-bold transition-colors cursor-pointer"
                      >
                        <Crown className="w-4 h-4 text-amber-400" />
                        <span>👑 Верификацияны басқару (Founder)</span>
                      </button>
                    </div>
                  )}

                  {/* Quick Squad Management */}
                  <div className="space-y-1 pt-1 border-t border-slate-800">
                    <button
                      onClick={() => {
                        setActiveTab('admin');
                        setIsProfileOpen(false);
                      }}
                      className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs font-medium text-slate-300 hover:bg-slate-800 transition-colors text-left cursor-pointer"
                    >
                      <Users className="w-4 h-4 text-amber-400" />
                      <span>Сквадты басқару & Мүшелер</span>
                    </button>
                  </div>

                  {/* Logout Button */}
                  <button
                    onClick={() => {
                      setIsProfileOpen(false);
                      logout();
                    }}
                    className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-rose-400 hover:bg-rose-500/10 border border-rose-500/20 transition-colors cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Жүйеден шығу</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* User Profile Modal */}
      {isEditProfileOpen && (
        <UserProfileModal
          isOpen={isEditProfileOpen}
          onClose={() => setIsEditProfileOpen(false)}
        />
      )}

      {/* User Creator Profile Modal (Full PULSE posts, bio, followers) */}
      {isViewProfileOpen && currentUser.id && (
        <CreatorProfileModal
          isOpen={isViewProfileOpen}
          onClose={() => setIsViewProfileOpen(false)}
          creatorId={currentUser.id}
          onSelectPost={() => {
            setIsViewProfileOpen(false);
            setActiveTab('flow');
          }}
        />
      )}

      {/* Admin Verification Modal */}
      {isAdminVerificationOpen && (
        <AdminVerificationModal
          isOpen={isAdminVerificationOpen}
          onClose={() => setIsAdminVerificationOpen(false)}
        />
      )}
    </>
  );
};
