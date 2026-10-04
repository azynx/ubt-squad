import React, { useState } from 'react';
import {
  Users,
  Plus,
  LogIn,
  Copy,
  Check,
  Share2,
  Send,
  Sparkles,
  Shield,
  ChevronDown,
  X,
  ExternalLink,
  Flame,
  Award
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface SquadActionHeaderProps {
  compact?: boolean;
}

export const SquadActionHeader: React.FC<SquadActionHeaderProps> = ({ compact = false }) => {
  const {
    currentGroup,
    myGroups,
    allMembers,
    currentUser,
    createGroup,
    joinGroupByCode,
    updateGroupSettings,
    addXpNotification,
    triggerCelebration
  } = useApp();

  const [showCreateModal, setShowCreateModal] = useState<boolean>(false);
  const [showJoinModal, setShowJoinModal] = useState<boolean>(false);
  const [showShareModal, setShowShareModal] = useState<boolean>(false);
  const [showGroupDropdown, setShowGroupDropdown] = useState<boolean>(false);

  // Form states
  const [newSquadName, setNewSquadName] = useState<string>('');
  const [customInviteCode, setCustomInviteCode] = useState<string>('');
  const [joinCodeInput, setJoinCodeInput] = useState<string>('');
  const [copiedCode, setCopiedCode] = useState<boolean>(false);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');

  // Calculate real online members
  const onlineMembers = allMembers.filter((m) => {
    if (m.status === 'offline') return false;
    if (!m.lastSeen) return m.id === currentUser.id;
    const diffMs = Date.now() - new Date(m.lastSeen).getTime();
    return diffMs < 3 * 60 * 1000;
  });

  const inviteLink = typeof window !== 'undefined'
    ? `${window.location.origin}/?join=${currentGroup?.inviteCode || 'SQUAD'}`
    : '';

  const handleCopyCode = async () => {
    if (!currentGroup?.inviteCode) return;
    try {
      await navigator.clipboard.writeText(currentGroup.inviteCode);
      setCopiedCode(true);
      addXpNotification(5, 'Шақыру коды көшірілді! 📋');
      setTimeout(() => setCopiedCode(false), 2000);
    } catch (e) {
      // fallback
    }
  };

  const handleCopyLink = async () => {
    if (!inviteLink) return;
    try {
      await navigator.clipboard.writeText(inviteLink);
      setCopiedLink(true);
      addXpNotification(10, 'Сквад сілтемесі көшірілді! 🔗');
      setTimeout(() => setCopiedLink(false), 2000);
    } catch (e) {
      // fallback
    }
  };

  const handleWhatsAppShare = () => {
    const text = `Сәлем! ҰБТ-ға бірге дайындалу үшін менің «${currentGroup.name}» сквадыма қосыл!\n\nСілтеме: ${inviteLink}\nШақыру коды: ${currentGroup.inviteCode}\n\nСайтқа кіріп, бірге тест талдайық! 🚀`;
    const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  const handleTelegramShare = () => {
    const text = `Сәлем! ҰБТ-ға бірге дайындалу үшін менің «${currentGroup.name}» сквадыма қосыл!`;
    const url = `https://t.me/share/url?url=${encodeURIComponent(inviteLink)}&text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  const handleCreateSquad = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSquadName.trim()) {
      setErrorMsg('Сквад атауын жазыңыз');
      return;
    }
    setErrorMsg('');
    setIsSubmitting(true);
    try {
      const code = await createGroup(newSquadName.trim(), customInviteCode.trim() || undefined);
      setShowCreateModal(false);
      setNewSquadName('');
      setCustomInviteCode('');
      addXpNotification(100, `«${newSquadName}» жаңа сквады құрылды! Код: ${code} 🚀`);
      triggerCelebration();
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Сквад құру кезінде қате шықты');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleJoinSquad = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!joinCodeInput.trim()) {
      setErrorMsg('Шақыру кодын енгізіңіз');
      return;
    }
    setErrorMsg('');
    setIsSubmitting(true);
    try {
      const ok = await joinGroupByCode(joinCodeInput.trim().toUpperCase());
      if (ok) {
        setShowJoinModal(false);
        setJoinCodeInput('');
        addXpNotification(50, 'Сквадқа сәтті қосылдыңыз! 🎉');
        triggerCelebration();
      } else {
        setErrorMsg('Мұндай шақыру коды бар сквад табылмады. Қайта тексеріңіз.');
      }
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Қосылу кезінде қате шықты');
    } finally {
      setIsSubmitting(false);
    }
  };

  const isOnlyMember = allMembers.length <= 1;

  return (
    <div id="squad-action-header" className="space-y-4">
      {/* Main Squad Control Card */}
      <div className="bg-slate-900/90 backdrop-blur-md border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xl relative overflow-hidden">
        {/* Glow accent */}
        <div className="absolute top-0 left-1/4 w-96 h-20 bg-amber-500/10 blur-3xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 relative z-10">
          {/* Left: Squad Identity & Online Counter */}
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500 to-amber-600 text-slate-950 flex items-center justify-center font-black text-xl shadow-lg shadow-amber-500/20 shrink-0">
              🐺
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-lg sm:text-xl font-black text-white tracking-tight truncate">
                  {currentGroup?.name || 'ҰБТ SQUAD'}
                </h1>

                {/* SQUAD Switcher if user has multiple squads */}
                {myGroups.length > 1 && (
                  <div className="relative">
                    <button
                      id="switch-squad-btn"
                      onClick={() => setShowGroupDropdown(!showGroupDropdown)}
                      className="text-xs px-2 py-0.5 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center gap-1 border border-slate-700"
                    >
                      <span>Ауыстыру</span>
                      <ChevronDown className="w-3 h-3" />
                    </button>

                    {showGroupDropdown && (
                      <div className="absolute top-full left-0 mt-2 w-60 bg-slate-900 border border-slate-800 rounded-xl p-1.5 shadow-2xl z-50">
                        <div className="text-[10px] text-slate-400 font-bold px-2 py-1 uppercase tracking-wider">
                          Менің сквадтарым:
                        </div>
                        {myGroups.map((g) => (
                          <button
                            key={g.id}
                            onClick={() => {
                              joinGroupByCode(g.inviteCode);
                              setShowGroupDropdown(false);
                            }}
                            className={`w-full text-left px-2.5 py-2 rounded-lg text-xs font-semibold flex items-center justify-between transition-colors ${
                              g.id === currentGroup.id
                                ? 'bg-amber-500/10 text-amber-400 font-bold'
                                : 'text-slate-300 hover:bg-slate-800'
                            }`}
                          >
                            <span className="truncate">{g.name}</span>
                            <span className="text-[10px] text-slate-500 font-mono">{g.inviteCode}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Sub-info: Live presence & Invite Code */}
              <div className="flex items-center gap-3 mt-1 text-xs text-slate-400 flex-wrap">
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span>{onlineMembers.length} онлайн</span>
                </span>

                <span className="text-slate-500">•</span>

                <span className="text-slate-400">
                  Барлығы: <b className="text-slate-200">{allMembers.length} мүше</b>
                </span>

                <span className="text-slate-500">•</span>

                {/* Invite Code Badge with 1-click copy */}
                <button
                  id="header-copy-code-btn"
                  onClick={handleCopyCode}
                  title="Шақыру кодын көшіру"
                  className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-slate-800 hover:bg-slate-700 text-amber-300 font-mono font-bold border border-slate-700/80 hover:border-amber-500/40 transition-all text-xs group"
                >
                  <span>Код: {currentGroup?.inviteCode || 'SQUAD'}</span>
                  {copiedCode ? (
                    <Check className="w-3 h-3 text-emerald-400" />
                  ) : (
                    <Copy className="w-3 h-3 text-slate-400 group-hover:text-amber-300 transition-colors" />
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Right: The Two Primary Social Actions & Share */}
          <div className="flex items-center gap-2 sm:gap-2.5 flex-wrap">
            {/* SQUAD ҚҰРУ Button */}
            <button
              id="header-create-squad-btn"
              onClick={() => setShowCreateModal(true)}
              className="px-3.5 sm:px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-750 text-white font-bold text-xs sm:text-sm border border-slate-700 hover:border-amber-500/40 transition-all flex items-center gap-1.5 shadow-sm active:scale-95"
            >
              <Plus className="w-4 h-4 text-amber-400" />
              <span>SQUAD ҚҰРУ</span>
            </button>

            {/* SQUAD-ҚА ҚОСЫЛУ Button */}
            <button
              id="header-join-squad-btn"
              onClick={() => setShowJoinModal(true)}
              className="px-3.5 sm:px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs sm:text-sm shadow-md shadow-amber-500/20 transition-all flex items-center gap-1.5 active:scale-95"
            >
              <LogIn className="w-4 h-4" />
              <span>SQUAD-ҚА ҚОСЫЛУ</span>
            </button>

            {/* Share / Invite Friends Button */}
            <button
              id="header-share-squad-btn"
              onClick={() => setShowShareModal(true)}
              className="p-2 sm:px-3 sm:py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white font-semibold text-xs sm:text-sm border border-slate-700 transition-all flex items-center gap-1.5"
              title="Достарды шақыру"
            >
              <Share2 className="w-4 h-4 text-amber-400" />
              <span className="hidden sm:inline">Достарды шақыру</span>
            </button>
          </div>
        </div>
      </div>

      {/* Encouraging Invitation Card if user is alone in the squad */}
      {isOnlyMember && (
        <div
          id="squad-empty-members-invite"
          className="bg-gradient-to-r from-amber-500/15 via-slate-900 to-slate-900 border border-amber-500/30 rounded-2xl p-4 sm:p-5 shadow-lg relative overflow-hidden"
        >
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-xl">🤝</span>
                <h3 className="text-sm sm:text-base font-bold text-white">
                  Сыныптастарыңыз бен достарыңызды бірге оқуға шақырыңыз!
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
                Бұл сквадта әзірге сіз ғанасыз. Шақыру сілтемесін немесе кодын сынып чатына немесе достарыңызға жіберіңіз.
                Олар қосылған бойда осында нақты уақытта онлайн болып көрінеді және бірге тест талдай аласыздар!
              </p>
            </div>

            <div className="flex items-center gap-2 flex-wrap shrink-0">
              {/* WhatsApp direct share */}
              <button
                id="empty-squad-whatsapp-share"
                onClick={handleWhatsAppShare}
                className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs sm:text-sm flex items-center gap-1.5 shadow-md shadow-emerald-500/20 transition-all"
              >
                <Send className="w-3.5 h-3.5" />
                <span>WhatsApp арқылы жіберу</span>
              </button>

              {/* Copy Invite Link */}
              <button
                id="empty-squad-copy-link"
                onClick={handleCopyLink}
                className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 font-bold text-xs sm:text-sm border border-slate-700 flex items-center gap-1.5 transition-all"
              >
                {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedLink ? 'Сілтеме көшірілді!' : 'Сілтемені көшіру'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 1: SQUAD ҚҰРУ (Create Squad) */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div
            id="modal-create-squad"
            className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200"
          >
            <button
              onClick={() => setShowCreateModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2.5 mb-5">
              <div className="w-10 h-10 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center font-black text-lg">
                ➕
              </div>
              <div>
                <h2 className="text-lg font-black text-white">Жаңа SQUAD құру</h2>
                <p className="text-xs text-slate-400">Өз достарыңызбен жеке оқу бөлмесін ашыңыз</p>
              </div>
            </div>

            {errorMsg && (
              <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-semibold">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleCreateSquad} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                  Сквад атауы *
                </label>
                <input
                  type="text"
                  required
                  value={newSquadName}
                  onChange={(e) => setNewSquadName(e.target.value)}
                  placeholder="Мысалы: Алаш 140, 11А Сынып, Қырандар"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                  Шақыру коды (Қосымша, мысалы: ALASH-26)
                </label>
                <input
                  type="text"
                  value={customInviteCode}
                  onChange={(e) => setCustomInviteCode(e.target.value.toUpperCase())}
                  placeholder="Бос қалдырсаңыз, автоматты жасалады"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 font-mono focus:outline-none focus:border-amber-500 transition-colors uppercase"
                />
                <p className="text-[11px] text-slate-400 mt-1">
                  Достарыңыз осы код арқылы сквадыңызға оп-оңай қосыла алады.
                </p>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                >
                  Бас тарту
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs sm:text-sm shadow-md shadow-amber-500/20 transition-all flex items-center gap-1.5 disabled:opacity-50"
                >
                  <Plus className="w-4 h-4" />
                  <span>{isSubmitting ? 'Құрылуда...' : 'Сквадты құру'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: SQUAD-ҚА ҚОСЫЛУ (Join Squad) */}
      {showJoinModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div
            id="modal-join-squad"
            className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200"
          >
            <button
              onClick={() => setShowJoinModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2.5 mb-5">
              <div className="w-10 h-10 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center font-black text-lg">
                🔑
              </div>
              <div>
                <h2 className="text-lg font-black text-white">SQUAD-қа қосылу</h2>
                <p className="text-xs text-slate-400">Досыңыз берген шақыру кодын енгізіңіз</p>
              </div>
            </div>

            {errorMsg && (
              <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-semibold">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleJoinSquad} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                  Шақыру коды *
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  value={joinCodeInput}
                  onChange={(e) => setJoinCodeInput(e.target.value.toUpperCase())}
                  placeholder="Мысалы: KOKTUMA-2026 немесе ALASH-1234"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-3 text-base text-center font-mono font-black tracking-widest text-amber-400 placeholder-slate-600 focus:outline-none focus:border-amber-500 transition-colors uppercase"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowJoinModal(false)}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                >
                  Бас тарту
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs sm:text-sm shadow-md shadow-amber-500/20 transition-all flex items-center gap-1.5 disabled:opacity-50"
                >
                  <LogIn className="w-4 h-4" />
                  <span>{isSubmitting ? 'Тексерілуде...' : 'Сквадқа қосылу'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: SHARE SQUAD / INVITE FRIENDS */}
      {showShareModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div
            id="modal-share-squad"
            className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200"
          >
            <button
              onClick={() => setShowShareModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center mb-5">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center mx-auto mb-2 text-2xl">
                🚀
              </div>
              <h2 className="text-lg font-black text-white">Достарды сквадқа шақыру</h2>
              <p className="text-xs text-slate-400 mt-0.5">«{currentGroup?.name}» оқу штабы</p>
            </div>

            <div className="space-y-4">
              {/* Invite Code Card */}
              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                <div>
                  <div className="text-[10px] uppercase font-bold text-slate-400">Шақыру коды</div>
                  <div className="text-base font-mono font-black text-amber-400 tracking-wider mt-0.5">
                    {currentGroup?.inviteCode}
                  </div>
                </div>
                <button
                  onClick={handleCopyCode}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 border border-slate-700 flex items-center gap-1.5 transition-colors"
                >
                  {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedCode ? 'Көшірілді!' : 'Көшіру'}</span>
                </button>
              </div>

              {/* Invite Link Card */}
              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                <div className="text-[10px] uppercase font-bold text-slate-400">Тікелей қосылу сілтемесі</div>
                <div className="text-xs text-slate-300 font-mono truncate bg-slate-900 px-2.5 py-1.5 rounded-lg border border-slate-800">
                  {inviteLink}
                </div>
                <button
                  onClick={handleCopyLink}
                  className="w-full py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-white border border-slate-700 flex items-center justify-center gap-1.5 transition-colors"
                >
                  {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedLink ? 'Сілтеме көшірілді!' : 'Сілтемені көшіру'}</span>
                </button>
              </div>

              {/* Messengers 1-tap share */}
              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <button
                  onClick={handleWhatsAppShare}
                  className="py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md shadow-emerald-600/20 transition-all"
                >
                  <Send className="w-4 h-4" />
                  <span>WhatsApp</span>
                </button>

                <button
                  onClick={handleTelegramShare}
                  className="py-2.5 px-3 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md shadow-sky-600/20 transition-all"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>Telegram</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
