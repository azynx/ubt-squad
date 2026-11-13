import React, { useState } from 'react';
import { AvatarFace } from './common/AvatarFace';
import {
  ShieldCheck,
  PlusCircle,
  Database,
  Trash2,
  RefreshCw,
  Search,
  CheckCircle2,
  Settings,
  Users,
  KeyRound,
  UserPlus,
  Crown
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Difficulty, SubjectType } from '../types';
import { AliAdminModal } from './aliCourse/AliAdminModal';
import { AdminVerificationModal } from './admin/AdminVerificationModal';

const AdminFeedback = React.lazy(() => import('../features/feedback/AdminFeedback').then(m => ({ default: m.AdminFeedback })));

export const AdminPanel: React.FC = () => {
  const {
    currentGroup,
    questions,
    deleteQuestion,
    updateGroupSettings,
    regenerateInviteCode,
    createGroup,
    joinGroupByCode,
    allMembers,
    currentUser,
    firebaseUser,
    setActiveTab
  } = useApp();

  // Group settings state
  const [groupName, setGroupName] = useState(currentGroup.name);
  const [daysToUbt, setDaysToUbt] = useState(currentGroup.daysUntilUbt);
  const [inviteCode, setInviteCode] = useState(currentGroup.inviteCode);
  const [settingsSaved, setSettingsSaved] = useState(false);

  // Group management state
  const [newSquadName, setNewSquadName] = useState('');
  const [joinCodeInput, setJoinCodeInput] = useState('');
  const [groupActionMsg, setGroupActionMsg] = useState('');
  const [isVerificationModalOpen, setIsVerificationModalOpen] = useState(false);

  // Search in questions
  const [searchQuery, setSearchQuery] = useState('');

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateGroupSettings({
      name: groupName,
      daysUntilUbt: Number(daysToUbt),
      inviteCode
    });
    setSettingsSaved(true);
    setTimeout(() => setSettingsSaved(false), 2000);
  };

  const handleGenerateNewCode = async () => {
    const code = await regenerateInviteCode();
    setInviteCode(code);
  };

  const handleCreateNewSquad = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSquadName.trim()) return;
    try {
      const code = await createGroup(newSquadName.trim());
      setGroupActionMsg(`Жаңа сквад құрылды! Шақыру коды: ${code}`);
      setNewSquadName('');
      setTimeout(() => setGroupActionMsg(''), 4000);
    } catch (e: any) {
      setGroupActionMsg(e.message || 'Қате орын алды');
    }
  };

  const handleJoinByCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!joinCodeInput.trim()) return;
    const success = await joinGroupByCode(joinCodeInput.trim());
    if (success) {
      setGroupActionMsg('Сквадқа сәтті қосылдыңыз!');
      setJoinCodeInput('');
      setTimeout(() => setGroupActionMsg(''), 4000);
    } else {
      setGroupActionMsg('Қате шақыру коды! Мұндай топ табылмады.');
      setTimeout(() => setGroupActionMsg(''), 3000);
    }
  };

  const filteredQuestions = questions.filter(
    (q) =>
      q.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      q.topic.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-300">
      {firebaseUser?.email === 'dalelhanali517@gmail.com' && firebaseUser.emailVerified && <button className="px-5 py-3 rounded-xl border border-amber-500/40 text-amber-200" onClick={()=>setActiveTab('content_factory')}>Content Factory →</button>}
      {/* Header */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-slate-900 via-slate-900 to-amber-950/30 border border-slate-800 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-3xl">⚙️</span>
            <span className="px-2.5 py-0.5 rounded-lg bg-amber-500/10 text-amber-400 font-bold text-xs uppercase tracking-wider border border-amber-500/20">
              Сквадты басқару
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Сквад штабы & Баптаулар</h1>
          <p className="text-sm text-slate-300 mt-1 max-w-xl">
            Жеке сквадты басқару, шақыру кодын жаңарту, жаңа достар қосу және топтық параметрлерді реттеу.
          </p>
        </div>

        <div className="p-3.5 rounded-2xl bg-slate-800/80 border border-slate-700 text-xs text-amber-400 font-bold flex items-center gap-2 shrink-0">
          <Database className="w-4 h-4" />
          <span>Сұрақтар қоры: <strong>{questions.length}</strong></span>
        </div>
      </div>

      {firebaseUser?.email === 'dalelhanali517@gmail.com' && firebaseUser.emailVerified && (
        <React.Suspense fallback={null}><AdminFeedback /></React.Suspense>
      )}

      {currentUser?.email === 'dalelhanali517@gmail.com' && (
        <>
          <div className="p-6 rounded-3xl bg-gradient-to-r from-amber-500/10 via-slate-900 to-slate-900 border border-amber-500/30 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
                <Database className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <span>📚 ҰБТ Сұрақтар қорының басқару орталығы</span>
                </h3>
                <p className="text-xs text-slate-300 mt-0.5">
                  Қазақстан тарихы мен Математикалық сауаттылық сұрақтары: AI генерациясы, тексеру және басқару.
                </p>
              </div>
            </div>
            <button
              onClick={() => {
                if ((window as any).__openAdminQuestionManager) {
                  (window as any).__openAdminQuestionManager('math_literacy');
                }
              }}
              className="px-5 py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shrink-0 shadow-lg shadow-amber-500/20"
            >
              <span>[ Сұрақтар қорын ашу ]</span>
            </button>
          </div>
          {/* SQUAD Flow Verification Center */}
          <div className="p-6 rounded-3xl bg-gradient-to-r from-amber-500/10 via-slate-900 to-amber-950/20 border border-amber-500/30 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
                <Crown className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <span>👑 SQUAD Flow Верификация басқару орталығы</span>
                  <span className="px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-300 text-[10px] font-black uppercase">
                    Founder
                  </span>
                </h3>
                <p className="text-xs text-slate-300 mt-0.5">
                  Ресми аккаунттарға, сұрақ авторларына және әкімшілерге расталған белгілер тағайындау немесе жою.
                </p>
              </div>
            </div>
            <button
              onClick={() => setIsVerificationModalOpen(true)}
              className="px-5 py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-black text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shrink-0 shadow-lg shadow-amber-500/20"
            >
              <Crown className="w-4 h-4" />
              <span>[ Верификацияны басқару ]</span>
            </button>
          </div>
          <AliAdminModal />
          {isVerificationModalOpen && (
            <AdminVerificationModal
              isOpen={isVerificationModalOpen}
              onClose={() => setIsVerificationModalOpen(false)}
            />
          )}
        </>
      )}

      {groupActionMsg && (
        <div className="p-4 rounded-2xl bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs font-bold flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
          <span>{groupActionMsg}</span>
        </div>
      )}

      {/* Grid: Create/Join Squad + Current Squad Settings */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Current Squad Settings */}
        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl space-y-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Settings className="w-5 h-5 text-amber-400" />
            <span>«{currentGroup.name}» сквад параметрлері</span>
          </h3>

          <form onSubmit={handleSaveSettings} className="space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">Сквад атауы</label>
              <input
                type="text"
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">ҰБТ-ға қалған күн</label>
              <input
                type="number"
                value={daysToUbt}
                onChange={(e) => setDaysToUbt(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">Ресми шақыру коды</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={inviteCode}
                  onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
                  className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 font-mono text-xs font-bold text-amber-400 uppercase focus:outline-none focus:border-amber-500"
                />
                <button
                  type="button"
                  onClick={handleGenerateNewCode}
                  className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-300 border border-slate-700 transition-colors"
                  title="Жаңа кездейсоқ код жасау"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-lg shadow-amber-500/20 transition-all"
            >
              Баптауларды сақтау
            </button>

            {settingsSaved && (
              <div className="p-2.5 rounded-xl bg-emerald-500/20 text-emerald-300 text-xs text-center font-semibold">
                Сәтті сақталды! ✅
              </div>
            )}
          </form>
        </div>

        {/* Create / Join Another Squad */}
        <div className="space-y-6">
          {/* Join Squad by Code */}
          <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl space-y-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-amber-400" />
              <span>Басқа сквадқа кодпен қосылу</span>
            </h3>
            <p className="text-xs text-slate-400">
              Досыңыз берген шақыру кодын енгізіп, олардың тобына ауысыңыз.
            </p>
            <form onSubmit={handleJoinByCode} className="flex gap-2">
              <input
                type="text"
                value={joinCodeInput}
                onChange={(e) => setJoinCodeInput(e.target.value.toUpperCase())}
                placeholder="Мысалы: KOKTUMA-26"
                className="flex-1 px-3.5 py-2 rounded-xl bg-slate-800 border border-slate-700 font-mono text-xs font-bold text-amber-400 uppercase focus:outline-none focus:border-amber-500"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs"
              >
                Қосылу
              </button>
            </form>
          </div>

          {/* Create New Squad */}
          <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl space-y-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <UserPlus className="w-4 h-4 text-emerald-400" />
              <span>Жаңа сквад құру</span>
            </h3>
            <p className="text-xs text-slate-400">
              Өз сыныптастарыңыз немесе достарыңыз үшін жаңа жеке топ ашыңыз.
            </p>
            <form onSubmit={handleCreateNewSquad} className="flex gap-2">
              <input
                type="text"
                value={newSquadName}
                onChange={(e) => setNewSquadName(e.target.value)}
                placeholder="Мысалы: ҰБТ SQUAD 140 БАЛЛ"
                className="flex-1 px-3.5 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white focus:outline-none focus:border-emerald-500"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs"
              >
                Ашу
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Squad Members List */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl space-y-4">
        <h3 className="text-base font-bold text-white flex items-center gap-2">
          <Users className="w-4 h-4 text-amber-400" />
          <span>Сквад мүшелері ({allMembers.length > 0 ? allMembers.length : 1})</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {(allMembers.length > 0 ? allMembers : [currentUser]).map((m) => (
            <div
              key={m.id}
              className="p-3.5 rounded-2xl bg-slate-800/60 border border-slate-700/60 flex items-start gap-3 min-w-0"
            >
              <div className="w-10 h-10 rounded-xl bg-slate-700 flex items-center justify-center text-xl shrink-0">
                <AvatarFace avatar={m.avatar} fill />
              </div>
              <div className="flex-1 min-w-0 space-y-1">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 min-w-0">
                  <p className="text-xs font-bold text-white truncate" title={m.name}>
                    {m.name}
                  </p>
                  <span className="self-start sm:self-auto text-[10px] font-bold px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700/50 shrink-0 whitespace-nowrap">
                    {m.role === 'owner' ? '👑 Жетекші' : 'Мүше'}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-amber-400 font-mono font-semibold">
                    {m.xp.toLocaleString()} XP
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Database Questions Table */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Database className="w-4 h-4 text-amber-400" />
            <span>Сұрақтар қоры ({filteredQuestions.length})</span>
          </h3>

          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Сұрақ немесе тақырыпты іздеу..."
              className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-800/80 text-slate-400 font-semibold uppercase text-[10px] tracking-wider">
              <tr>
                <th className="p-3 rounded-l-xl">Пән</th>
                <th className="p-3">Тақырып</th>
                <th className="p-3">Сұрақ</th>
                <th className="p-3">Дұрыс</th>
                <th className="p-3">Қиындығы</th>
                <th className="p-3 text-right rounded-r-xl">Әрекет</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {filteredQuestions.slice(0, 15).map((q) => (
                <tr key={q.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="p-3 whitespace-nowrap font-medium">
                    {q.subjectId === 'history' ? '🇰🇿 Тарих' : '🧮 Матсауат'}
                  </td>
                  <td className="p-3 whitespace-nowrap font-semibold text-amber-400">{q.topic}</td>
                  <td className="p-3 max-w-xs truncate">{q.question}</td>
                  <td className="p-3 whitespace-nowrap font-bold text-emerald-400 font-mono">
                    {q.correctAnswerId}
                  </td>
                  <td className="p-3 whitespace-nowrap">
                    <span className="px-2 py-0.5 rounded bg-slate-800 text-[10px] font-semibold">
                      {q.difficulty}
                    </span>
                  </td>
                  <td className="p-3 whitespace-nowrap text-right">
                    <button
                      onClick={() => deleteQuestion(q.id)}
                      className="p-1 rounded-lg text-slate-500 hover:text-rose-400 transition-colors"
                      title="Өшіру"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
