import {SUBJECT_CATALOG} from '../../data/study/subjectCatalog';
import React, { useState } from 'react';
import { Sparkles, Check, AtSign, BookOpen, Camera, CheckCircle2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  saveUserProfile,
  validateUsername,
  checkUsernameAvailableInDb,
  validateAndCompressAvatar
} from '../../services/flowService';
import { UserAvatar } from '../common/UserAvatar';

interface ProfileOnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const ONBOARDING_AVATARS = ['🐺', '⚡', '👑', '🦅', '🦁', '🧠', '🎯', '🚀'];
const QUICK_SUBJECTS = SUBJECT_CATALOG.map(subject => subject.name.kk);

export const ProfileOnboardingModal: React.FC<ProfileOnboardingModalProps> = ({
  isOpen,
  onClose
}) => {
  const { studyProfile, openStudyOnboarding, currentUser, updateMyProfile, addXpNotification, triggerCelebration } = useApp();

  const [name, setName] = useState(currentUser.name || '');
  const [username, setUsername] = useState(
    currentUser.username?.replace('@', '') ||
      (currentUser.name || 'student').toLowerCase().replace(/[^a-z0-9_]/g, '')
  );
  const [avatar, setAvatar] = useState(currentUser.avatar || '🐺');
  const [bio, setBio] = useState('Бірге дайындалып, бірге өсеміз. ⚡');
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>([
    'Математикалық сауаттылық',
    'Қазақстан тарихы'
  ]);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [usernameAvailable, setUsernameAvailable] = useState<boolean | null>(null);

  if (!isOpen) return null;

  const handleAvatarFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const res = await validateAndCompressAvatar(file);
    if (res.valid && res.dataUrl) {
      setAvatar(res.dataUrl);
    }
  };

  const handleToggleSubject = (s: string) => {
    if(studyProfile){openStudyOnboarding();onClose();return;}
    setSelectedSubjects((prev) =>
      prev.includes(s) ? prev.filter((i) => i !== s) : [...prev, s]
    );
  };

  const handleComplete = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setErrorMsg('Аты-жөніңізді жазыңыз.');
      return;
    }
    const val = validateUsername(username);
    if (!val.valid) {
      setErrorMsg(val.error || 'Username дұрыс емес.');
      return;
    }

    setSaving(true);
    setErrorMsg('');

    const avail = await checkUsernameAvailableInDb(val.cleanUsername, currentUser.id);
    if (!avail.available) {
      setErrorMsg(avail.error || 'Бұл username бос емес.');
      setSaving(false);
      return;
    }

    const res = await saveUserProfile({
      userId: currentUser.id,
      displayName: name.trim(),
      username: val.cleanUsername,
      avatar,
      bio: bio.trim(),
      selectedSubjects: studyProfile ? currentUser.selectedSubjects || selectedSubjects : selectedSubjects
    });

    if (!res.success) {
      setErrorMsg(res.error || 'Профиль сақталмады.');
      setSaving(false);
      return;
    }

    await updateMyProfile({
      name: name.trim(),
      username: val.cleanUsername,
      avatar,
      bio: bio.trim(),
      selectedSubjects: studyProfile ? currentUser.selectedSubjects || selectedSubjects : selectedSubjects
    });

    localStorage.setItem(`flow_onboarding_done_${currentUser.id}`, 'true');

    if (triggerCelebration) triggerCelebration();
    if (addXpNotification) {
      addXpNotification(50, 'FLOW профиліңіз дайын! +50 XP сыйлық!');
    }

    setSaving(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-md bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 border border-amber-500/30 rounded-3xl p-6 shadow-2xl space-y-4">
        {/* Header */}
        <div className="text-center space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-black uppercase tracking-wider mb-1">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>SQUAD FLOW</span>
          </div>
          <h2 className="text-xl font-black text-white">FLOW профиліңді жаса ⚡</h2>
          <p className="text-xs text-slate-400">
            Сұрақтар қойып, жауап беріп, өзге оқушылармен білім бөлісу үшін жылдам бапта
          </p>
        </div>

        <form onSubmit={handleComplete} className="space-y-3.5">
          {/* Avatar selector */}
          <div className="flex flex-col items-center gap-2">
            <div className="relative group">
              <UserAvatar avatar={avatar} name={name} size="2xl" className="ring-2 ring-amber-500" />
              <label
                htmlFor="onboarding-avatar-file"
                className="absolute inset-0 rounded-full bg-slate-950/60 opacity-0 group-hover:opacity-100 flex items-center justify-center text-amber-400 cursor-pointer transition-opacity"
              >
                <Camera className="w-5 h-5" />
              </label>
              <input
                id="onboarding-avatar-file"
                type="file"
                accept="image/*"
                onChange={handleAvatarFile}
                className="hidden"
              />
            </div>
            <div className="flex flex-wrap gap-1 justify-center">
              {ONBOARDING_AVATARS.map((em) => (
                <button
                  key={em}
                  type="button"
                  onClick={() => setAvatar(em)}
                  className={`w-7 h-7 rounded-xl flex items-center justify-center text-sm transition-all cursor-pointer ${
                    avatar === em
                      ? 'bg-amber-500 text-slate-950 scale-110 font-bold shadow-md'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-750'
                  }`}
                >
                  {em}
                </button>
              ))}
            </div>
          </div>

          {/* Name input */}
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-slate-300">Аты-жөніңіз</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Мысалы: Әли Дәлелхан"
              className="w-full px-3.5 py-2.5 bg-slate-850 border border-slate-750 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 font-semibold"
            />
          </div>

          {/* Username input */}
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-slate-300 flex items-center gap-1">
              <AtSign className="w-3 h-3 text-amber-400" />
              <span>@username (бірегей сілтеме)</span>
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-mono font-bold text-amber-400 pointer-events-none">
                @
              </span>
              <input
                type="text"
                value={username}
                onChange={(e) =>
                  setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))
                }
                placeholder="username"
                className="w-full pl-7 pr-3 py-2 bg-slate-850 border border-slate-750 rounded-xl text-xs font-mono font-bold text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
              />
            </div>
          </div>

          {/* Bio input */}
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-slate-300">Өзіңіз туралы (Bio)</label>
            <input
              type="text"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="ҰБТ-ға дайындалып жатырмын 🎯"
              maxLength={80}
              className="w-full px-3.5 py-2 bg-slate-850 border border-slate-750 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
            />
          </div>

          {/* Subjects */}
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-slate-300">Пәндер</label>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_SUBJECTS.map((s) => {
                const sel = selectedSubjects.includes(s);
                return (
                  <button
                    key={s}
                    type="button"
                    onClick={() => handleToggleSubject(s)}
                    className={`px-2.5 py-1 rounded-xl text-[10px] font-bold transition-all cursor-pointer ${
                      sel
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                        : 'bg-slate-800 text-slate-400 border border-slate-750'
                    }`}
                  >
                    {s}
                  </button>
                );
              })}
            </div>
          </div>

          {errorMsg && (
            <p className="text-xs text-rose-400 font-semibold bg-rose-500/10 p-2 rounded-xl border border-rose-500/20">
              {errorMsg}
            </p>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={saving}
            className="w-full py-3 bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-black text-xs rounded-xl shadow-lg shadow-amber-500/20 transition-all cursor-pointer flex items-center justify-center gap-1.5"
          >
            <span>{saving ? 'Дайындалуда...' : 'Дайын ➔'}</span>
          </button>
        </form>
      </div>
    </div>
  );
};
