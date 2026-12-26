import React, { useState, useEffect } from 'react';
import {
  X,
  ShieldCheck,
  Search,
  CheckCircle2,
  AlertCircle,
  UserCheck,
  UserX,
  Crown,
  Sparkles,
  ShieldAlert
} from 'lucide-react';
import { CreatorProfileData } from '../../types/flow';
import {
  fetchVerifiedAccounts,
  setAccountVerification,
  searchUsersForVerification,
  FOUNDER_EMAIL
} from '../../services/flowService';
import { SquadVerificationBadge, VerificationType } from '../common/SquadVerificationBadge';
import { UserAvatar } from '../common/UserAvatar';
import { useApp } from '../../context/AppContext';

interface AdminVerificationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AdminVerificationModal: React.FC<AdminVerificationModalProps> = ({
  isOpen,
  onClose
}) => {
  const { currentUser, addXpNotification } = useApp();
  const isAdmin = currentUser.email === FOUNDER_EMAIL;

  const [verifiedList, setVerifiedList] = useState<CreatorProfileData[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<CreatorProfileData[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  // Selected user for action
  const [selectedUser, setSelectedUser] = useState<CreatorProfileData | null>(null);
  const [selectedType, setSelectedType] = useState<VerificationType>('creator');
  const [actionLoading, setActionLoading] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<{ text: string; success: boolean } | null>(null);

  const loadVerified = async () => {
    setLoading(true);
    const list = await fetchVerifiedAccounts();
    setVerifiedList(list);
    setLoading(false);
  };

  useEffect(() => {
    if (isOpen) {
      loadVerified();
    }
  }, [isOpen]);

  // Search users in Firestore
  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setIsSearching(true);
    const results = await searchUsersForVerification(searchQuery);
    setSearchResults(results);
    setIsSearching(false);
  };

  if (!isOpen) return null;

  if (!isAdmin) {
    return (
      <div
        onClick={onClose}
        className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in"
      >
        <div className="w-full max-w-sm bg-slate-900 border border-slate-800 rounded-3xl p-6 text-center space-y-3">
          <ShieldAlert className="w-12 h-12 text-rose-500 mx-auto" />
          <h3 className="text-base font-bold text-white">Қолжетімді емес</h3>
          <p className="text-xs text-slate-400">
            Бұл бөлім тек ҰБТ SQUAD Негізін қалаушысы ({FOUNDER_EMAIL}) үшін ашық.
          </p>
          <button
            onClick={onClose}
            className="w-full py-2 bg-slate-800 text-white rounded-xl text-xs font-bold"
          >
            Жабу
          </button>
        </div>
      </div>
    );
  }

  const handleGrant = async () => {
    if (!selectedUser) return;
    setActionLoading(true);

    const res = await setAccountVerification({
      targetUserId: selectedUser.userId,
      isVerified: true,
      verificationType: selectedType,
      adminIdentifier: currentUser.email || 'founder'
    });

    if (res.success) {
      setFeedbackMsg({
        text: `@${selectedUser.displayName} аккаунтына «${selectedType}» верификациясы берілді!`,
        success: true
      });
      if (addXpNotification) {
        addXpNotification(0, `Верификация расталды: @${selectedUser.displayName}`);
      }
      setSelectedUser(null);
      loadVerified();
    } else {
      setFeedbackMsg({ text: res.error || 'Қате орын алды', success: false });
    }

    setActionLoading(false);
  };

  const handleRevoke = async (user: CreatorProfileData) => {
    if (
      !window.confirm(
        `@${user.displayName} аккаунтының верификациясын қайтарып алуға сенімдісіз бе?`
      )
    )
      return;

    setActionLoading(true);
    const res = await setAccountVerification({
      targetUserId: user.userId,
      isVerified: false,
      adminIdentifier: currentUser.email || 'founder'
    });

    if (res.success) {
      setFeedbackMsg({
        text: `@${user.displayName} аккаунтының верификациясы жойылды.`,
        success: true
      });
      loadVerified();
    } else {
      setFeedbackMsg({ text: res.error || 'Қате орын алды', success: false });
    }
    setActionLoading(false);
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-3xl p-5 sm:p-6 shadow-2xl flex flex-col max-h-[90vh] space-y-4"
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <Crown className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-extrabold text-white">Верификацияны басқару</h2>
                <span className="px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-300 text-[10px] font-black uppercase tracking-wider">
                  Founder
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Ресми аккаунттар, авторлар және негізін қалаушы белгілерін беру
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Feedback message */}
        {feedbackMsg && (
          <div
            className={`p-3 rounded-2xl text-xs font-bold flex items-center justify-between gap-2 ${
              feedbackMsg.success
                ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                : 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
            }`}
          >
            <span>{feedbackMsg.text}</span>
            <button
              onClick={() => setFeedbackMsg(null)}
              className="text-slate-400 hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        <div className="flex-1 overflow-y-auto space-y-4 custom-scrollbar pr-1">
          {/* User Search & Grant Tool */}
          <div className="p-4 bg-slate-850/80 rounded-2xl border border-slate-800 space-y-3">
            <span className="text-xs font-bold text-white flex items-center gap-1.5">
              <Search className="w-4 h-4 text-amber-400" />
              <span>Қолданушыны іздеу және белгі тағайындау</span>
            </span>

            <form onSubmit={handleSearch} className="flex gap-2">
              <div className="relative flex-1">
                <input
                  type="text"
                  placeholder="Username, аты немесе email бойынша іздеу..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-3.5 pr-3 py-2 bg-slate-900 border border-slate-750 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                />
              </div>
              <button
                type="submit"
                disabled={isSearching}
                className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-xl transition-colors cursor-pointer"
              >
                {isSearching ? 'Ізделуде...' : 'Іздеу'}
              </button>
            </form>

            {/* Search Results list */}
            {searchResults.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-slate-800">
                <span className="text-[11px] text-slate-400 font-semibold">
                  Табылған қолданушылар:
                </span>
                <div className="space-y-1.5 max-h-48 overflow-y-auto custom-scrollbar">
                  {searchResults.map((u) => (
                    <div
                      key={u.userId}
                      className="p-2.5 rounded-xl bg-slate-900 border border-slate-750 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <UserAvatar avatar={u.avatar} name={u.displayName} size="sm" />
                        <div className="min-w-0 truncate">
                          <div className="flex items-center gap-1">
                            <span className="text-xs font-bold text-white truncate">
                              {u.displayName}
                            </span>
                            <SquadVerificationBadge
                              isVerified={u.isVerified}
                              verificationType={u.verificationType}
                              size="xs"
                            />
                          </div>
                          <span className="text-[10px] text-amber-400 font-mono">
                            {u.username}
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setSelectedUser(u);
                          setSelectedType(u.verificationType || 'creator');
                        }}
                        className="px-3 py-1 bg-amber-500/20 hover:bg-amber-500 text-amber-300 hover:text-slate-950 border border-amber-500/40 rounded-lg text-[11px] font-bold transition-all cursor-pointer shrink-0"
                      >
                        Таңдау
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Verification Assign Card when a user is selected */}
          {selectedUser && (
            <div className="p-4 bg-gradient-to-r from-amber-950/40 via-slate-850 to-slate-900 border-2 border-amber-500/50 rounded-2xl space-y-3 animate-in zoom-in-95">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-amber-300 uppercase tracking-wide">
                  Верификация мәртебесін беру
                </span>
                <button
                  onClick={() => setSelectedUser(null)}
                  className="text-slate-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center gap-3">
                <UserAvatar
                  avatar={selectedUser.avatar}
                  name={selectedUser.displayName}
                  size="md"
                />
                <div>
                  <h4 className="text-sm font-black text-white">{selectedUser.displayName}</h4>
                  <p className="text-xs font-mono text-amber-400">{selectedUser.username}</p>
                </div>
              </div>

              {/* Badge Type Selector */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300">Белгі түрін таңдаңыз:</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { id: 'founder', label: '👑 Негізін қалаушы', desc: 'Founder' },
                    { id: 'official', label: '⚡ Ресми ҰБТ', desc: 'Official' },
                    { id: 'creator', label: '✨ Расталған автор', desc: 'Creator' },
                    { id: 'admin', label: '🛡️ Әкімші', desc: 'Admin' }
                  ].map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setSelectedType(t.id as any)}
                      className={`p-2 rounded-xl text-left border transition-all cursor-pointer ${
                        selectedType === t.id
                          ? 'bg-amber-500 text-slate-950 font-black border-amber-400 shadow-md'
                          : 'bg-slate-800 text-slate-300 border-slate-700 hover:border-slate-600'
                      }`}
                    >
                      <div className="text-xs font-bold truncate">{t.label}</div>
                      <div
                        className={`text-[9px] ${
                          selectedType === t.id ? 'text-slate-900 font-semibold' : 'text-slate-400'
                        }`}
                      >
                        {t.desc}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedUser(null)}
                  className="flex-1 py-2 bg-slate-800 text-slate-300 rounded-xl text-xs font-bold"
                >
                  Бас тарту
                </button>
                <button
                  type="button"
                  onClick={handleGrant}
                  disabled={actionLoading}
                  className="flex-1 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl text-xs font-black shadow-lg shadow-amber-500/20"
                >
                  {actionLoading ? 'Сақталуда...' : 'Верификацияны бекіту'}
                </button>
              </div>
            </div>
          )}

          {/* Currently Verified Accounts List */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-white flex items-center gap-1.5">
                <UserCheck className="w-4 h-4 text-emerald-400" />
                <span>Расталған аккаунттар ({verifiedList.length})</span>
              </span>
              <button
                type="button"
                onClick={loadVerified}
                className="text-[11px] text-amber-400 hover:underline cursor-pointer"
              >
                Жаңарту
              </button>
            </div>

            {loading ? (
              <div className="py-8 text-center text-xs text-slate-400">Тізім жүктелуде...</div>
            ) : verifiedList.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400">
                Әзірге верификацияланған қолданушылар жоқ.
              </div>
            ) : (
              <div className="space-y-2">
                {verifiedList.map((acc) => (
                  <div
                    key={acc.userId}
                    className="p-3 rounded-2xl bg-slate-850/80 border border-slate-800 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <UserAvatar avatar={acc.avatar} name={acc.displayName} size="md" />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 truncate">
                          <span className="text-xs font-bold text-white truncate">
                            {acc.displayName}
                          </span>
                          <SquadVerificationBadge
                            isVerified={true}
                            verificationType={acc.verificationType}
                            size="sm"
                          />
                        </div>
                        <p className="text-[11px] font-mono text-amber-400 truncate">
                          {acc.username}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="px-2 py-0.5 rounded-lg bg-amber-500/10 text-amber-300 text-[10px] font-extrabold border border-amber-500/20">
                        {acc.verificationType || 'official'}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRevoke(acc)}
                        disabled={actionLoading}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                        title="Верификацияны қайтарып алу"
                      >
                        <UserX className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
