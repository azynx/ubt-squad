import React, { useState } from 'react';
import { EmailAuthProvider, reauthenticateWithCredential, sendPasswordResetEmail, updatePassword } from 'firebase/auth';
import { Check, KeyRound, Mail, ShieldCheck } from 'lucide-react';
import { auth } from '../../lib/firebase';

/**
 * «Аккаунт» in the profile: the e-mail the student signs in with and how they sign in.
 * A password is never stored or shown (Firebase keeps only a hash), so password accounts
 * get «change password» and «send a reset link» instead.
 */
export function AccountSection() {
  const user = auth.currentUser;
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [repeat, setRepeat] = useState('');
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  if (!user) return null;

  const email = user.email || '—';
  const viaGoogle = user.providerData.some((p) => p.providerId === 'google.com');
  const viaPassword = user.providerData.some((p) => p.providerId === 'password');

  const change = async (e: React.FormEvent) => {
    e.preventDefault();
    setNote(null);
    if (next.length < 6) { setNote({ ok: false, text: 'Жаңа құпиясөз кемінде 6 таңба болсын.' }); return; }
    if (next !== repeat) { setNote({ ok: false, text: 'Жаңа құпиясөздер сәйкес емес.' }); return; }
    setBusy(true);
    try {
      await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email || '', current));
      await updatePassword(user, next);
      setCurrent(''); setNext(''); setRepeat(''); setOpen(false);
      setNote({ ok: true, text: 'Құпиясөз өзгерді.' });
    } catch (err: any) {
      const code = String(err?.code || '');
      setNote({ ok: false, text: /wrong-password|invalid-credential/.test(code) ? 'Қазіргі құпиясөз дұрыс емес.' : /too-many-requests/.test(code) ? 'Тым көп әрекет. Біраздан соң қайталап көр.' : 'Өзгерту мүмкін болмады. Қайта көр.' });
    } finally {
      setBusy(false);
    }
  };

  const reset = async () => {
    setNote(null);
    try {
      await sendPasswordResetEmail(auth, user.email || '');
      setNote({ ok: true, text: `Құпиясөзді қалпына келтіру сілтемесі ${email} поштасына жіберілді.` });
    } catch {
      setNote({ ok: false, text: 'Хат жіберілмеді. Біраздан соң қайталап көр.' });
    }
  };

  const field = 'w-full px-3 py-2.5 rounded-xl bg-slate-800/80 border border-slate-700 text-sm text-white focus:outline-none focus:border-amber-500';

  return (
    <div className="space-y-2 p-3 rounded-2xl border border-slate-700/70 bg-slate-900/50">
      <div className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
        <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> Аккаунт
      </div>
      <div className="flex items-center gap-2 text-sm">
        <Mail className="w-4 h-4 text-slate-400 shrink-0" />
        <span className="text-white font-semibold break-all" translate="no">{email}</span>
        {user.emailVerified && <span className="text-[10px] font-bold text-emerald-400 flex items-center gap-0.5 shrink-0"><Check className="w-3 h-3" />расталған</span>}
      </div>
      {viaGoogle && !viaPassword && (
        <p className="text-xs text-slate-400 leading-snug">Google арқылы кіресің. Құпиясөз — Google аккаунтыңның құпиясөзі, ол осы жерде сақталмайды.</p>
      )}
      {viaPassword && (
        <>
          <div className="flex items-center gap-2 text-sm">
            <KeyRound className="w-4 h-4 text-slate-400 shrink-0" />
            <span className="text-slate-300 tracking-widest">••••••••</span>
            <button type="button" className="ml-auto text-xs font-bold text-amber-400 hover:text-amber-300" onClick={() => { setOpen((v) => !v); setNote(null); }}>
              {open ? 'Жабу' : 'Құпиясөзді өзгерту'}
            </button>
          </div>
          <p className="text-[11px] text-slate-500 leading-snug">Қауіпсіздік үшін құпиясөз ешқайда көрсетілмейді, тек өзгертуге болады.</p>
          {open && (
            <form onSubmit={change} className="space-y-2 pt-1">
              <input className={field} type="password" autoComplete="current-password" placeholder="Қазіргі құпиясөз" aria-label="Қазіргі құпиясөз" value={current} onChange={(e) => setCurrent(e.target.value)} required />
              <input className={field} type="password" autoComplete="new-password" placeholder="Жаңа құпиясөз (кемінде 6 таңба)" aria-label="Жаңа құпиясөз" value={next} onChange={(e) => setNext(e.target.value)} required />
              <input className={field} type="password" autoComplete="new-password" placeholder="Жаңа құпиясөзді қайтала" aria-label="Жаңа құпиясөзді қайтала" value={repeat} onChange={(e) => setRepeat(e.target.value)} required />
              <div className="flex items-center gap-3">
                <button type="submit" disabled={busy} className="px-4 py-2 rounded-xl bg-amber-500 text-slate-950 text-sm font-bold disabled:opacity-50">{busy ? 'Сақталуда…' : 'Сақтау'}</button>
                <button type="button" onClick={reset} className="text-xs font-semibold text-slate-400 hover:text-white">Қазіргісін ұмыттым</button>
              </div>
            </form>
          )}
        </>
      )}
      {note && <p className={`text-xs font-semibold ${note.ok ? 'text-emerald-400' : 'text-rose-400'}`}>{note.text}</p>}
    </div>
  );
}
