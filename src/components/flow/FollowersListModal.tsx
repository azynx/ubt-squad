import React, { useState, useEffect } from 'react';
import { X, UserPlus, UserCheck, Users, Search } from 'lucide-react';
import { CreatorProfileData } from '../../types/flow';
import {
  fetchFollowersList,
  fetchFollowingList,
  toggleFollowCreator
} from '../../services/flowService';
import { SquadVerificationBadge } from '../common/SquadVerificationBadge';
import { UserAvatar } from '../common/UserAvatar';
import { useApp } from '../../context/AppContext';

interface FollowersListModalProps {
  isOpen: boolean;
  onClose: () => void;
  userId: string;
  userName: string;
  initialTab?: 'followers' | 'following';
  onSelectCreator: (creatorId: string) => void;
}

export const FollowersListModal: React.FC<FollowersListModalProps> = ({
  isOpen,
  onClose,
  userId,
  userName,
  initialTab = 'followers',
  onSelectCreator
}) => {
  const { currentUser, addXpNotification } = useApp();
  const [activeTab, setActiveTab] = useState<'followers' | 'following'>(initialTab);
  const [usersList, setUsersList] = useState<CreatorProfileData[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchFilter, setSearchFilter] = useState('');
  const [followProcessing, setFollowProcessing] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!isOpen || !userId) return;
    setLoading(true);
    const fetcher = activeTab === 'followers' ? fetchFollowersList : fetchFollowingList;
    fetcher(userId, currentUser?.id).then((list) => {
      setUsersList(list);
      setLoading(false);
    });
  }, [isOpen, userId, activeTab, currentUser?.id]);

  if (!isOpen) return null;

  const handleToggleFollow = async (e: React.MouseEvent, target: CreatorProfileData) => {
    e.stopPropagation();
    if (!currentUser?.id || target.userId === currentUser.id) return;

    setFollowProcessing((prev) => ({ ...prev, [target.userId]: true }));
    try {
      const { isFollowing } = await toggleFollowCreator(currentUser.id, target.userId);

      setUsersList((prev) =>
        prev.map((u) => (u.userId === target.userId ? { ...u, isFollowing } : u))
      );

      if (addXpNotification) {
        addXpNotification(
          0,
          isFollowing
            ? `@${target.displayName} авторына жазылдыңыз!`
            : `@${target.displayName} авторына жазылу тоқтатылды`
        );
      }
    } catch (err) {
      console.error('FollowersListModal follow error:', err);
    } finally {
      setFollowProcessing((prev) => ({ ...prev, [target.userId]: false }));
    }
  };

  const filteredUsers = usersList.filter((u) => {
    const term = searchFilter.toLowerCase();
    return (
      u.displayName.toLowerCase().includes(term) ||
      u.username.toLowerCase().includes(term)
    );
  });

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-2xl flex flex-col max-h-[85vh] space-y-4"
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-white leading-tight">
                {userName}
              </h2>
              <p className="text-xs text-slate-400">
                {activeTab === 'followers' ? 'Оқырмандар тізімі' : 'Жазылған ортасы'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab switch */}
        <div className="flex items-center p-1 bg-slate-800/80 rounded-2xl border border-slate-750">
          <button
            onClick={() => setActiveTab('followers')}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
              activeTab === 'followers'
                ? 'bg-amber-500 text-slate-950 font-black shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Оқырмандар ({activeTab === 'followers' ? usersList.length : '...'})
          </button>
          <button
            onClick={() => setActiveTab('following')}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
              activeTab === 'following'
                ? 'bg-amber-500 text-slate-950 font-black shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Жазылымдар ({activeTab === 'following' ? usersList.length : '...'})
          </button>
        </div>

        {/* Search inside list */}
        {usersList.length > 5 && (
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Тізімнен іздеу..."
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-slate-850 border border-slate-750 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
            />
          </div>
        )}

        {/* Users list */}
        <div className="flex-1 overflow-y-auto space-y-2 custom-scrollbar pr-1 min-h-[220px]">
          {loading ? (
            <div className="py-14 text-center text-xs text-slate-400 flex flex-col items-center gap-3">
              <div className="w-7 h-7 rounded-full border-2 border-amber-400 border-t-transparent animate-spin" />
              <span>Тізім жүктелуде...</span>
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="py-14 text-center text-xs text-slate-400">
              {searchFilter
                ? 'Табылған қолданушы жоқ.'
                : activeTab === 'followers'
                ? 'Әзірге оқырмандар жоқ.'
                : 'Әзірге ешкімге жазылмаған.'}
            </div>
          ) : (
            filteredUsers.map((u) => {
              const isSelf = currentUser?.id === u.userId;
              const isBusy = followProcessing[u.userId];

              return (
                <div
                  key={u.userId}
                  onClick={() => {
                    onSelectCreator(u.userId);
                    onClose();
                  }}
                  className="p-2.5 rounded-2xl bg-slate-800/60 hover:bg-slate-800 border border-slate-750 transition-all flex items-center justify-between gap-3 cursor-pointer group"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <UserAvatar
                      avatar={u.avatar}
                      name={u.displayName}
                      size="md"
                      className="border-amber-500/30"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 truncate">
                        <span className="text-xs font-black text-white group-hover:text-amber-300 transition-colors truncate">
                          {u.displayName}
                        </span>
                        <SquadVerificationBadge
                          isVerified={u.isVerified}
                          verificationType={u.verificationType}
                          size="xs"
                        />
                      </div>
                      <p className="text-[11px] font-mono text-amber-400/90 truncate">
                        {u.username}
                      </p>
                    </div>
                  </div>

                  {!isSelf && (
                    <button
                      onClick={(e) => handleToggleFollow(e, u)}
                      disabled={isBusy}
                      className={`px-3 py-1.5 rounded-xl text-[11px] font-extrabold flex items-center gap-1 shrink-0 transition-all cursor-pointer ${
                        u.isFollowing
                          ? 'bg-slate-750 text-slate-300 border border-slate-700 hover:bg-slate-700'
                          : 'bg-amber-500 hover:bg-amber-400 text-slate-950 font-black shadow-sm'
                      }`}
                    >
                      {u.isFollowing ? (
                        <>
                          <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Жазылғансыз</span>
                        </>
                      ) : (
                        <>
                          <UserPlus className="w-3.5 h-3.5" />
                          <span>Жазылу</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
