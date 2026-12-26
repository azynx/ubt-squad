import {SUBJECT_CATALOG} from '../../data/study/subjectCatalog';
import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Camera,
  Upload,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  User,
  AtSign,
  Heart,
  Flame,
  Award,
  BookOpen
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  saveUserProfile,
  validateAndCompressAvatar,
  validateUsername,
  checkUsernameAvailableInDb,
  fetchCreatorProfile,
  FOUNDER_EMAIL
} from '../../services/flowService';
import { SquadVerificationBadge } from '../common/SquadVerificationBadge';
import { UserAvatar } from '../common/UserAvatar';
import { RankCard } from '../../features/rank/RankCard';
import { ANIME_AVATARS } from '../../features/avatars/animeAvatars';
import { AccountSection } from './AccountSection';
import { CreatorProfileData } from '../../types/flow';

interface UserProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenFollowersList?: (tab: 'followers' | 'following') => void;
  isOnboarding?: boolean;
}

const POPULAR_MASCOTS = ANIME_AVATARS.map((hero) => hero.src);

const AVAILABLE_SUBJECTS = SUBJECT_CATALOG.map(subject => subject.name.kk);

export const UserProfileModal: React.FC<UserProfileModalProps> = ({
  isOpen,
  onClose,
  onOpenFollowersList,
  isOnboarding = false
}) => {
  const { studyProfile, openStudyOnboarding, currentUser, updateMyProfile, addXpNotification } = useApp();
  const isAdmin = currentUser.email === FOUNDER_EMAIL;

  const [displayName, setDisplayName] = useState(currentUser.name || '');
  const [username, setUsername] = useState(currentUser.username || '');
  const [avatar, setAvatar] = useState(currentUser.avatar || '🐺');
  const [bio, setBio] = useState(currentUser.bio || currentUser.statusText || '');
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>(
    currentUser.selectedSubjects || ['Математикалық сауаттылық', 'Қазақстан тарихы']
  );

  const [profileStats, setProfileStats] = useState<CreatorProfileData | null>(null);
  const [loadingStats, setLoadingStats] = useState(false);

  // Form states
  const [usernameStatus, setUsernameStatus] = useState<{
    valid: boolean;
    checking: boolean;
    error?: string;
  }>({ valid: true, checking: false });

  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Populate data when modal opens
  useEffect(() => {
    if (!isOpen || !currentUser.id) return;

    setDisplayName(currentUser.name || '');
    setUsername(currentUser.username?.replace('@', '') || '');
    setAvatar(currentUser.avatar || '🐺');
    setBio(currentUser.bio || currentUser.statusText || '');
    setSelectedSubjects(
      currentUser.selectedSubjects || ['Математикалық сауаттылық', 'Қазақстан тарихы']
    );

    setLoadingStats(true);
    fetchCreatorProfile(currentUser.id, currentUser.id).then((stats) => {
      setProfileStats(stats);
      setLoadingStats(false);
    });
  }, [isOpen, currentUser]);

  // Live username validation & uniqueness check with debounce
  useEffect(() => {
    if (!username.trim()) {
      setUsernameStatus({ valid: false, checking: false, error: 'Username енгізіңіз.' });
      return;
    }

    const val = validateUsername(username, isAdmin);
    if (!val.valid) {
      setUsernameStatus({ valid: false, checking: false, error: val.error });
      return;
    }

    // If matches current unchanged username, it's valid
    const clean = val.cleanUsername;
    if (clean === currentUser.username?.replace('@', '').toLowerCase()) {
      setUsernameStatus({ valid: true, checking: false });
      return;
    }

    setUsernameStatus({ valid: true, checking: true });
    const timer = setTimeout(async () => {
      const avail = await checkUsernameAvailableInDb(clean, currentUser.id);
      if (!avail.available) {
        setUsernameStatus({ valid: false, checking: false, error: avail.error });
      } else {
        setUsernameStatus({ valid: true, checking: false });
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [username, currentUser.id, currentUser.username, isAdmin]);

  if (!isOpen) return null;

  // Handle image upload from disk
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingAvatar(true);
    setAvatarError(null);

    const result = await validateAndCompressAvatar(file);
    if (!result.valid || !result.dataUrl) {
      setAvatarError(result.error || 'Суретті өңдеу мүмкін болмады');
      setIsUploadingAvatar(false);
      return;
    }

    setAvatar(result.dataUrl);
    setIsUploadingAvatar(false);
  };

  // Toggle subject selection
  const handleToggleSubject = (subject: string) => {
    if(studyProfile){openStudyOnboarding();onClose();return;}
    setSelectedSubjects((prev) =>
      prev.includes(subject) ? prev.filter((s) => s !== subject) : [...prev, subject]
    );
  };

  // Submit profile changes
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim()) {
      setSaveError('Аты-жөніңізді енгізіңіз.');
      return;
    }
    if (!usernameStatus.valid || usernameStatus.checking) {
      setSaveError(usernameStatus.error || 'Username тексерілуде...');
      return;
    }

    setIsSaving(true);
    setSaveError(null);

    const res = await saveUserProfile({
      userId: currentUser.id,
      displayName: displayName.trim(),
      username: username.trim(),
      avatar: avatar.trim(),
      bio: bio.trim(),
      selectedSubjects: studyProfile ? currentUser.selectedSubjects || selectedSubjects : selectedSubjects,
      isAdmin
    });

    if (!res.success) {
      setSaveError(res.error || 'Профильді сақтау сәтсіз аяқталды.');
      setIsSaving(false);
      return;
    }

    // Update AppContext currentUser state
    await updateMyProfile({
      name: displayName.trim(),
      username: res.cleanUsername,
      avatar: avatar.trim(),
      bio: bio.trim(),
      statusText: bio.trim() || 'ҰБТ-ға дайындық үстінде',
      selectedSubjects: studyProfile ? currentUser.selectedSubjects || selectedSubjects : selectedSubjects
    });

    setIsSaving(false);
    setSaveSuccess(true);
    if (addXpNotification) {
      addXpNotification(15, 'Профиль сәтті жаңартылды! +15 XP');
    }
    setTimeout(() => {
      setSaveSuccess(false);
      onClose();
    }, 1200);
  };

  const isVerified = currentUser.isVerified || profileStats?.isVerified || isAdmin;
  const verificationType =
    currentUser.verificationType || profileStats?.verificationType || (isAdmin ? 'founder' : undefined);

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl p-5 sm:p-6 shadow-2xl flex flex-col max-h-[92vh] space-y-4"
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <User className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h2 className="text-base font-extrabold text-white">
                  {isOnboarding ? 'FLOW профиліңді жаса' : 'Жеке профиль'}
                </h2>
                <SquadVerificationBadge
                  isVerified={isVerified}
                  verificationType={verificationType}
                  size="sm"
                />
              </div>
              <p className="text-xs text-slate-400">
                {isOnboarding ? 'Аватар, бірегей @username және пәндерді таңда' : 'ҰБТ SQUAD авторлық идентификациясы'}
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

        {/* Scrollable Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto space-y-4 custom-scrollbar pr-1">
          <RankCard name={displayName || currentUser.name} avatar={avatar} xp={currentUser.xp} streak={currentUser.streak} subjects={selectedSubjects} />

          {/* Creator Live Statistics Bar */}
          <div className="grid grid-cols-4 gap-2 p-3 bg-slate-850/80 rounded-2xl border border-slate-800">
            <button
              type="button"
              onClick={() => onOpenFollowersList && onOpenFollowersList('followers')}
              className="text-center group cursor-pointer hover:bg-slate-800/80 p-1.5 rounded-xl transition-colors"
            >
              <div className="text-base font-black font-mono text-white group-hover:text-amber-400 transition-colors">
                {profileStats?.followersCount ?? 0}
              </div>
              <div className="text-[10px] text-slate-400">Оқырман</div>
            </button>
            <button
              type="button"
              onClick={() => onOpenFollowersList && onOpenFollowersList('following')}
              className="text-center group cursor-pointer hover:bg-slate-800/80 p-1.5 rounded-xl transition-colors"
            >
              <div className="text-base font-black font-mono text-white group-hover:text-amber-400 transition-colors">
                {profileStats?.followingCount ?? 0}
              </div>
              <div className="text-[10px] text-slate-400">Жазылым</div>
            </button>
            <div className="text-center p-1.5">
              <div className="text-base font-black font-mono text-amber-400">
                {profileStats?.publishedCount ?? 0}
              </div>
              <div className="text-[10px] text-slate-400">Сұрақтар</div>
            </div>
            <div className="text-center p-1.5">
              <div className="text-base font-black font-mono text-emerald-400">
                {profileStats?.usefulVotesCount ?? 0}
              </div>
              <div className="text-[10px] text-slate-400">Пайдалы</div>
            </div>
          </div>

          {/* Avatar Section: Upload custom image or choose mascot */}
          <div className="p-3.5 bg-slate-850/60 rounded-2xl border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white">Аватар мен сурет</span>
              <span className="text-[11px] text-slate-400">Сурет жүктеу немесе талисман таңдау</span>
            </div>

            <div className="flex items-center gap-4">
              <div className="relative group shrink-0">
                <UserAvatar
                  avatar={avatar}
                  name={displayName}
                  size="2xl"
                  className="ring-2 ring-amber-500/50"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute inset-0 rounded-full bg-slate-950/60 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center text-white transition-opacity cursor-pointer"
                  title="Суретті өзгерту"
                >
                  <Camera className="w-5 h-5 text-amber-400" />
                  <span className="text-[9px] font-bold">Өзгерту</span>
                </button>
              </div>

              <div className="flex-1 space-y-2">
                <input
                  type="file"
                  ref={fileInputRef}
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isUploadingAvatar}
                  className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-750 border border-slate-700 text-xs font-bold text-amber-300 flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>{isUploadingAvatar ? 'Сурет өңделуде...' : 'Галереядан сурет жүктеу'}</span>
                </button>
                <p className="text-[10px] text-slate-400">
                  JPEG, PNG, WebP (автоматты 256x256 шаршыға қиылады)
                </p>
                {avatarError && (
                  <p className="text-[11px] text-rose-400 font-semibold">{avatarError}</p>
                )}
              </div>
            </div>

            {/* Mascot Emojis Row */}
            <div className="pt-1">
              <div className="text-[10px] text-slate-400 font-semibold mb-1.5">
                Немесе аниме аватарлардан таңда:
              </div>
              <div className="flex flex-wrap gap-1.5">
                {POPULAR_MASCOTS.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => setAvatar(emoji)}
                    className={`w-12 h-12 p-0.5 rounded-xl flex items-center justify-center text-base transition-all cursor-pointer ${
                      avatar === emoji
                        ? 'bg-amber-500/25 border-2 border-amber-400 scale-110 shadow-md'
                        : 'bg-slate-800 border border-slate-700 hover:bg-slate-750'
                    }`}
                  >
                    <img src={emoji} alt="" className="w-full h-full rounded-xl object-cover" />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Display Name Input */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
              <span>Аты-жөніңіз:</span>
            </label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Мысалы: Әли Дәлелхан"
              maxLength={40}
              className="w-full px-3.5 py-2.5 bg-slate-850 border border-slate-750 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 font-semibold"
            />
          </div>

          {/* Unique @username Input */}
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-300 flex items-center gap-1">
                <AtSign className="w-3.5 h-3.5 text-amber-400" />
                <span>Бірегей @username:</span>
              </label>
              {usernameStatus.checking ? (
                <span className="text-[11px] text-amber-400 font-medium animate-pulse">
                  Тексерілуде...
                </span>
              ) : usernameStatus.valid ? (
                <span className="text-[11px] text-emerald-400 font-bold flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>Бос және қолжетімді</span>
                </span>
              ) : (
                <span className="text-[11px] text-rose-400 font-bold flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  <span>{usernameStatus.error}</span>
                </span>
              )}
            </div>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-mono font-bold text-amber-400 pointer-events-none">
                @
              </span>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
                placeholder="username"
                maxLength={24}
                className="w-full pl-8 pr-3.5 py-2.5 bg-slate-850 border border-slate-750 rounded-xl text-xs font-mono font-bold text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
              />
            </div>
            <p className="text-[10px] text-slate-400">
              3-24 таңба, тек кіші латын әріптері мен сандар. Ресми атаулар қорғалған.
            </p>
          </div>

          {/* Verification Badge Status Card */}
          <div className="p-3 bg-slate-850/60 rounded-2xl border border-slate-800 space-y-1.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-amber-400" />
                <span className="text-xs font-bold text-white">Верификация мәртебесі</span>
              </div>
              <SquadVerificationBadge
                isVerified={isVerified}
                verificationType={verificationType}
                size="md"
              />
            </div>
            <div className="text-[11px] text-slate-300 leading-relaxed">
              {isVerified ? (
                <span className="text-amber-300 font-semibold">
                  {verificationType === 'founder'
                    ? 'ҰБТ SQUAD негізін қалаушы (Founder verified) 👑'
                    : verificationType === 'admin'
                    ? 'ҰБТ SQUAD әкімшісі (Admin verified) 🛡️'
                    : verificationType === 'creator'
                    ? 'ҰБТ SQUAD расталған сұрақтар мен материалдар авторы ✨'
                    : 'ҰБТ SQUAD ресми аккаунты ⚡'}
                </span>
              ) : (
                <span className="text-slate-400">
                  Қазіргі күйі: Студент. Расталған автор болу үшін сапалы сұрақтар жариялап, студенттер сеніміне ие болыңыз.
                </span>
              )}
            </div>
          </div>

          {/* Bio / Status text */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-300">
              Өзіңіз туралы / Статус (Bio):
            </label>
            <textarea
              rows={2}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="ҰБТ-ға дайындалып жатырмын. Мақсатым — 130+ балл! 🎯"
              maxLength={120}
              className="w-full px-3.5 py-2 bg-slate-850 border border-slate-750 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 resize-none font-medium"
            />
          </div>

          {/* Subjects Selection */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-amber-400" />
              <span>Таңдау пәндері мен бағыттар:</span>
            </label>
            <div className="flex flex-wrap gap-1.5">
              {AVAILABLE_SUBJECTS.map((subj) => {
                const isSelected = selectedSubjects.includes(subj);
                return (
                  <button
                    key={subj}
                    type="button"
                    onClick={() => handleToggleSubject(subj)}
                    className={`px-2.5 py-1 rounded-xl text-[11px] font-bold border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 shadow-sm'
                        : 'bg-slate-800 text-slate-400 border-slate-750 hover:border-slate-600'
                    }`}
                  >
                    {subj}
                  </button>
                );
              })}
            </div>
          </div>

          {!isOnboarding && <AccountSection />}

          {/* Error Message */}
          {saveError && (
            <div className="p-2.5 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs font-semibold">
              {saveError}
            </div>
          )}

          {/* Success Message */}
          {saveSuccess && (
            <div className="p-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-bold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Профиль сәтті сақталды!</span>
            </div>
          )}

          {/* Save Action Buttons */}
          <div className="pt-2 flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-300 font-bold text-xs transition-colors cursor-pointer"
            >
              Бас тарту
            </button>
            <button
              type="submit"
              disabled={isSaving || !usernameStatus.valid || usernameStatus.checking}
              className="flex-1 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-black text-xs transition-all shadow-lg shadow-amber-500/20 cursor-pointer"
            >
              {isSaving ? 'Сақталуда...' : isOnboarding ? 'Дайын' : 'Өзгерістерді сақтау'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
