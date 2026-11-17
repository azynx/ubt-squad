import React, { useEffect, useState } from 'react';
import { sendEmailVerification, signOut } from 'firebase/auth';
import { MailCheck, RefreshCw } from 'lucide-react';
import { auth } from '../../lib/firebase';
import { useApp } from '../../context/AppContext';
import './auth.css';

/**
 * E-mail sign-ups must confirm their address before using the platform, so nobody can register
 * with an address that does not exist. Accounts made before this rule (and Google accounts,
 * whose e-mail Google has already checked) are not stopped.
 */
const RULE_SINCE = Date.parse('2026-11-17T00:00:00Z');
const RESEND_WAIT_S = 60;

export function needsEmailCheck(user: typeof auth.currentUser): boolean {
  if (!user || user.emailVerified) return false;
  if (!user.providerData.some((p) => p.providerId === 'password')) return false;
  const created = Date.parse(user.metadata.creationTime || '');
  return Number.isFinite(created) && created >= RULE_SINCE;
}

export function VerifyEmailGate() {
  const { firebaseUser } = useApp();
  const [verified, setVerified] = useState(false);
  const [wait, setWait] = useState(0);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');

  useEffect(() => { setVerified(false); setNote(''); }, [firebaseUser?.uid]);
  useEffect(() => {
    if (wait <= 0) return;
    const t = window.setTimeout(() => setWait((w) => w - 1), 1000);
    return () => window.clearTimeout(t);
  }, [wait]);

  const user = auth.currentUser;
  if (!firebaseUser || verified || !needsEmailCheck(user)) return null;

  const check = async () => {
    setBusy(true);
    setNote('');
    try {
      await user!.reload();
      if (auth.currentUser?.emailVerified) {
        await auth.currentUser.getIdToken(true); // the server sees the confirmed address at once
        setVerified(true);
      } else {
        setNote('Әзірге расталмаған. Хаттағы сілтемені басып, қайта тексер.');
      }
    } catch {
      setNote('Тексеру мүмкін болмады. Интернетті тексер.');
    } finally {
      setBusy(false);
    }
  };

  const resend = async () => {
    setNote('');
    try {
      await sendEmailVerification(user!);
      setWait(RESEND_WAIT_S);
      setNote('Хат қайта жіберілді. «Спам» бумасын да қара.');
    } catch {
      setWait(RESEND_WAIT_S);
      setNote('Хат жіберілмеді, біраздан соң қайталап көр.');
    }
  };

  return (
    <div className="hs" role="dialog" aria-modal="true" aria-label="Поштаңды раста">
      <div className="ax-lines" aria-hidden="true" />
      <div className="hs-card">
        <MailCheck size={44} className="hs-mail-icon" aria-hidden="true" />
        <h2>Поштаңды раста</h2>
        <p>
          <b translate="no">{user!.email}</b> поштасына растау хаты жіберілді. Хаттағы сілтемені бас, сосын осында «Растадым» түймесін бас.
        </p>
        <button type="button" className="hs-next" disabled={busy} onClick={check}>
          {busy ? <RefreshCw size={18} className="animate-spin" /> : null} Растадым
        </button>
        <button type="button" className="hs-skip" disabled={wait > 0} onClick={resend}>
          {wait > 0 ? `Хатты қайта жіберу (${wait} с)` : 'Хатты қайта жіберу'}
        </button>
        <button type="button" className="hs-skip" onClick={() => void signOut(auth)}>
          Басқа поштамен кіру
        </button>
        {note && <p className="hs-error">{note}</p>}
      </div>
    </div>
  );
}
