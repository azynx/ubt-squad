import React, { useState, useEffect } from 'react';
import { ShieldCheck, UserCheck, UserX, Search, Sparkles, Check, AlertCircle, RefreshCw } from 'lucide-react';
import { collection, getDocs, getDoc, doc, setDoc, updateDoc, query, where } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { useApp } from '../../context/AppContext';

export const AlinurDjtAdminModal: React.FC = () => {
  const { allMembers, currentUser } = useApp();
  const [targetInput, setTargetInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [grantedUsers, setGrantedUsers] = useState<Array<{ id: string; email: string; grantedAt?: string }>>([]);

  const isAdmin = currentUser?.email === 'dalelhanali517@gmail.com';

  const loadGrantedList = async () => {
    try {
      const q = query(collection(db, 'alinur_djt_access'));
      const snap = await getDocs(q);
      const list: Array<{ id: string; email: string; grantedAt?: string }> = [];
      snap.forEach((d) => {
        const data = d.data();
        if (data.active !== false) {
          list.push({ id: d.id, email: data.email || d.id, grantedAt: data.grantedAt });
        }
      });
      setGrantedUsers(list);
    } catch (e) {
      console.error('Error loading granted users for DJT course:', e);
    }
  };

  useEffect(() => {
    if (isAdmin) {
      loadGrantedList();
    }
  }, [isAdmin]);

  const handleGrantAccess = async (emailOrUid: string) => {
    if (!emailOrUid.trim()) return;
    setLoading(true);
    setMessage(null);

    const cleanInput = emailOrUid.trim().toLowerCase();

    try {
      // 1. Record in alinur_djt_access collection
      const accessDocId = cleanInput.replace(/[^a-zA-Z0-9_-]/g, '_');
      await setDoc(doc(db, 'alinur_djt_access', accessDocId), {
        email: cleanInput,
        course: 'alinur_djt',
        grantedBy: currentUser?.email || 'admin',
        grantedAt: new Date().toISOString(),
        active: true
      });

      // 2. Also search if user document matches this email
      const usersRef = collection(db, 'users');
      const emailQuery = query(usersRef, where('email', '==', cleanInput));
      const querySnap = await getDocs(emailQuery);

      if (!querySnap.empty) {
        querySnap.forEach(async (uDoc) => {
          await updateDoc(doc(db, 'users', uDoc.id), { alinur_djt_access: true });
        });
      } else {
        // Direct UID update attempt
        try {
          const directDoc = await getDoc(doc(db, 'users', cleanInput));
          if (directDoc.exists()) {
            await updateDoc(doc(db, 'users', cleanInput), { alinur_djt_access: true });
          }
        } catch (_) {}
      }

      // Also set local storage fallback for immediate session
      localStorage.setItem(`alinur_djt_access_${cleanInput}`, 'granted');

      setMessage({ type: 'success', text: `«${cleanInput}» қолданушысына «Алинұр ДЖТ курсына» рұқсат сәтті ашылды!` });
      setTargetInput('');
      await loadGrantedList();
    } catch (err: any) {
      console.error(err);
      setMessage({ type: 'error', text: `Қате орын алды: ${err.message || 'Рұқсат берілмеді'}` });
    } finally {
      setLoading(false);
    }
  };

  const handleRevokeAccess = async (accessId: string) => {
    if (!confirm(`«${accessId}» қолданушысының рұқсатын жабуға сенімдісіз бе?`)) return;
    try {
      await updateDoc(doc(db, 'alinur_djt_access', accessId), { active: false });
      setGrantedUsers((prev) => prev.filter((u) => u.id !== accessId));
      setMessage({ type: 'success', text: 'Рұқсат жабылды.' });
    } catch (err: any) {
      setMessage({ type: 'error', text: `Қате: ${err.message}` });
    }
  };

  if (!isAdmin) {
    return (
      <div className="p-8 text-center text-slate-400">
        Бұл бөлім тек курс әкімшісіне (dalelhanali517@gmail.com) ғана қолжетімді.
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-extrabold text-white">«Алинұр ДЖТ курсы» басқару</h3>
              <p className="text-xs text-slate-400">599 ₸ төлеген оқушыларға рұқсат ашу және қадағалау</p>
            </div>
          </div>

          <button
            onClick={loadGrantedList}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
            title="Жаңарту"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>

        {/* Input box */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-300">
            Оқушының Email, Telegram ID немесе User ID енгізіңіз:
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="мысалы: student@gmail.com"
              value={targetInput}
              onChange={(e) => setTargetInput(e.target.value)}
              className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
            />
            <button
              onClick={() => handleGrantAccess(targetInput)}
              disabled={loading || !targetInput.trim()}
              className="px-5 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-bold text-sm flex items-center gap-1.5 transition-all shadow-md shadow-amber-500/20"
            >
              <UserCheck className="w-4 h-4" />
              <span>{loading ? 'Ашылуда...' : 'Рұқсат беру'}</span>
            </button>
          </div>
        </div>

        {/* Status message */}
        {message && (
          <div
            className={`p-4 rounded-xl border text-xs sm:text-sm font-semibold flex items-center gap-2 ${
              message.type === 'success'
                ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300'
                : 'bg-rose-950/40 border-rose-500/40 text-rose-300'
            }`}
          >
            {message.type === 'success' ? <Check className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
            <span>{message.text}</span>
          </div>
        )}

        {/* Granted Users List */}
        <div className="space-y-3 pt-2">
          <div className="flex items-center justify-between text-xs font-bold text-slate-400 uppercase tracking-wider">
            <span>Рұқсат берілгендер ({grantedUsers.length})</span>
          </div>

          <div className="max-h-60 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
            {grantedUsers.length === 0 ? (
              <p className="text-xs text-slate-500 italic py-2">Әзірге тізім бос</p>
            ) : (
              grantedUsers.map((u) => (
                <div
                  key={u.id}
                  className="flex items-center justify-between bg-slate-950/60 border border-slate-800 rounded-xl p-3 text-xs"
                >
                  <div className="flex items-center gap-2 truncate">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
                    <span className="font-semibold text-white truncate">{u.email}</span>
                    {u.grantedAt && (
                      <span className="text-[10px] text-slate-500 hidden sm:inline">
                        ({new Date(u.grantedAt).toLocaleDateString('kk-KZ')})
                      </span>
                    )}
                  </div>

                  <button
                    onClick={() => handleRevokeAccess(u.id)}
                    className="p-1.5 rounded-lg hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 transition-colors"
                    title="Рұқсатты қайтарып алу"
                  >
                    <UserX className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
