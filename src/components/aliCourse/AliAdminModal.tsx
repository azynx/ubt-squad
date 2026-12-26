import { apiFetch } from '../../lib/apiFetch';
import { AvatarFace } from '../common/AvatarFace';
import React, { useState, useEffect } from 'react';
import { ShieldCheck, UserCheck, UserX, Search, Sparkles, Check, AlertCircle, RefreshCw, Video, Plus } from 'lucide-react';
import { collection, getDocs, getDoc, doc, setDoc, updateDoc, query, where } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { useApp } from '../../context/AppContext';
import { VideoManagementModal } from './VideoManagementModal';

export const AliAdminModal: React.FC = () => {
  const { allMembers, currentUser } = useApp();
  const [targetInput, setTargetInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [grantedUsers, setGrantedUsers] = useState<Array<{ id: string; email: string; grantedAt?: string }>>([]);
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);

  const isAdmin = currentUser?.email === 'dalelhanali517@gmail.com';

  const loadGrantedList = async () => {
    try {
      const q = query(collection(db, 'ali_course_access'));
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
      console.error('Error loading granted users:', e);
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

    const rawInput = emailOrUid.trim();
    const cleanInput = rawInput.includes('@') || /^tg_/i.test(rawInput) ? rawInput.toLowerCase() : rawInput;

    try {
      // 1. Record in ali_course_access collection
      const accessDocId = cleanInput.replace(/[^a-zA-Z0-9_-]/g, '_');
      await setDoc(doc(db, 'ali_course_access', accessDocId), {
        email: cleanInput,
        grantedBy: currentUser?.email || 'admin',
        grantedAt: new Date().toISOString(),
        active: true
      });

      // 2. Also search if a user document matches this email or UID
      const usersRef = collection(db, 'users');
      const emailQuery = query(usersRef, where('email', '==', cleanInput));
      const querySnap = await getDocs(emailQuery);

      let foundTelegramId: string | null = null;
      let targetUserName = '';

      if (!querySnap.empty) {
        await Promise.all(querySnap.docs.map(async (uDoc) => {
          const uData = uDoc.data();
          if (uData.telegram_id) foundTelegramId = String(uData.telegram_id);
          if (uData.name) targetUserName = uData.name;
          await updateDoc(doc(db, 'users', uDoc.id), { ali_access: true });
        }));
      } else {
        // Try direct UID update
        try {
          const directDoc = await getDoc(doc(db, 'users', cleanInput));
          if (directDoc.exists()) {
            const uData = directDoc.data();
            if (uData.telegram_id) foundTelegramId = String(uData.telegram_id);
            if (uData.name) targetUserName = uData.name;
          }
          await updateDoc(doc(db, 'users', cleanInput), { ali_access: true });
        } catch (_) {}
      }

      // Check if input itself is a telegram ID
      if (!foundTelegramId) {
        if (/^\d{6,15}$/.test(cleanInput)) {
          foundTelegramId = cleanInput;
        } else if (cleanInput.startsWith('tg_')) {
          foundTelegramId = cleanInput.replace('tg_', '').replace(/@.*$/, '');
        }
      }

      // Trigger Telegram bot congratulatory message if user is on Telegram
      if (foundTelegramId) {
        apiFetch('/api/telegram-notify-purchase', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ telegramId: foundTelegramId, userName: targetUserName })
        }).catch((e) => console.log('Telegram purchase notification error:', e));
      }

      setMessage({
        type: 'success',
        text: `«${cleanInput}» қолданушысына Али курсына толық рұқсат берілді! ${foundTelegramId ? '(Telegram арқылы құттықтау жіберілді 🚀)' : ''}`
      });
      setTargetInput('');
      loadGrantedList();
    } catch (e: any) {
      console.error('Error granting access:', e);
      setMessage({ type: 'error', text: e.message || 'Рұқсат беру барысында қате орын алды.' });
    } finally {
      setLoading(false);
    }
  };

  const handleRevokeAccess = async (docId: string, email: string) => {
    setLoading(true);
    try {
      await updateDoc(doc(db, 'ali_course_access', docId), { active: false });

      // Also remove flag in users collection if exists
      const usersRef = collection(db, 'users');
      const emailQuery = query(usersRef, where('email', '==', email.toLowerCase()));
      const querySnap = await getDocs(emailQuery);
      await Promise.all(querySnap.docs.map(async (uDoc) => {
        await updateDoc(doc(db, 'users', uDoc.id), { ali_access: false });
      }));

      setMessage({
        type: 'success',
        text: `«${email}» қолданушысынан рұқсат кері қайтарылды.`
      });
      loadGrantedList();
    } catch (e: any) {
      setMessage({ type: 'error', text: e.message || 'Қате орын алды.' });
    } finally {
      setLoading(false);
    }
  };

  if (!isAdmin) {
    return null;
  }

  return (
    <div className="bg-slate-900 border border-amber-500/40 rounded-3xl p-6 sm:p-8 shadow-2xl mb-8">
      <div className="flex items-center justify-between gap-4 mb-6 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              Али Курсы — Админ Панель
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40">
                Тек dalelhanali517@gmail.com
              </span>
            </h2>
            <p className="text-xs text-slate-400">
              500 ₸ донат жасаған оқушыларға немесе достарыңызға курсқа рұқсат ашыңыз немесе жабыңыз
            </p>
          </div>
        </div>

        <button
          onClick={loadGrantedList}
          className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
          title="Тізімді жаңарту"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {/* Video Lessons Admin Card */}
      <div className="mb-6 p-4 rounded-2xl bg-gradient-to-r from-red-950/30 via-slate-900 to-amber-950/20 border border-red-500/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-red-500/20 text-red-400 border border-red-500/30 flex items-center gap-1">
              <Video className="w-3 h-3" />
              <span>YouTube сабақтар</span>
            </span>
            <span className="text-xs font-bold text-white">Бейнесабақтарды басқару</span>
          </div>
          <p className="text-xs text-slate-300">
            6-сынып немесе 10-сынып параграфтарына YouTube видеоларын бекітіп, барлық қатысушыларға қолжетімді етіңіз.
          </p>
        </div>

        <button
          onClick={() => setIsVideoModalOpen(true)}
          className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-md shadow-amber-500/20 transition-all shrink-0 active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>+ Видеоурок қосу</span>
        </button>
      </div>

      {message && (
        <div
          className={`mb-6 p-4 rounded-xl flex items-center gap-3 text-sm font-medium ${
            message.type === 'success'
              ? 'bg-emerald-500/15 border border-emerald-500/30 text-emerald-300'
              : 'bg-rose-500/15 border border-rose-500/30 text-rose-300'
          }`}
        >
          {message.type === 'success' ? <Check className="w-5 h-5 shrink-0" /> : <AlertCircle className="w-5 h-5 shrink-0" />}
          <span>{message.text}</span>
        </div>
      )}

      {/* Input box */}
      <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-4 mb-6">
        <label className="block text-xs font-semibold text-slate-300 mb-2">
          Қолданушының Email-ін немесе UID-ін енгізіңіз:
        </label>
        <div className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={targetInput}
              onChange={(e) => setTargetInput(e.target.value)}
              placeholder="мысалы: student@gmail.com немесе UID..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-amber-400"
            />
          </div>
          <button
            onClick={() => handleGrantAccess(targetInput)}
            disabled={loading || !targetInput.trim()}
            className="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 transition-all active:scale-95 shrink-0"
          >
            <UserCheck className="w-4 h-4" />
            <span>Рұқсат беру</span>
          </button>
        </div>
      </div>

      {/* Quick squad members section */}
      {allMembers.length > 0 && (
        <div className="mb-6">
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
            Сквад мүшелеріне жылдам рұқсат беру:
          </div>
          <div className="flex flex-wrap gap-2">
            {allMembers.map((m) => (
              <button
                key={m.id}
                onClick={() => handleGrantAccess(m.email || m.id)}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-medium text-slate-200 flex items-center gap-2 transition-colors"
              >
                <span><AvatarFace avatar={m.avatar} /></span>
                <span>{m.name}</span>
                <span className="text-[10px] text-slate-400">({m.email || 'UID'})</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Granted Users List */}
      <div>
        <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
          Рұқсат берілгендер ({grantedUsers.length}):
        </div>
        {grantedUsers.length === 0 ? (
          <div className="text-sm text-slate-500 py-4 text-center bg-slate-950/40 rounded-xl">
            Әзірге бөлек рұқсат берілгендер жоқ.
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 gap-2 max-h-56 overflow-y-auto pr-1">
            {grantedUsers.map((u) => (
              <div
                key={u.id}
                className="flex items-center justify-between p-3 rounded-xl bg-slate-950/60 border border-slate-800 text-xs"
              >
                <div className="truncate pr-2">
                  <div className="font-semibold text-white truncate">{u.email}</div>
                  {u.grantedAt && (
                    <div className="text-[10px] text-slate-500">
                      {new Date(u.grantedAt).toLocaleDateString('kk-KZ')}
                    </div>
                  )}
                </div>
                <button
                  onClick={() => handleRevokeAccess(u.id, u.email)}
                  disabled={loading}
                  className="px-2.5 py-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40 font-semibold flex items-center gap-1 transition-colors shrink-0"
                  title="Рұқсатты қайтарып алу"
                >
                  <UserX className="w-3.5 h-3.5" />
                  <span>Жабу</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Video Management Modal */}
      {isAdmin && (
        <VideoManagementModal
          isOpen={isVideoModalOpen}
          onClose={() => setIsVideoModalOpen(false)}
        />
      )}
    </div>
  );
};
