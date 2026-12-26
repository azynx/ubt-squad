import React, { useEffect, useState } from 'react';
import { sendEmailVerification, signOut } from 'firebase/auth';
import { MailCheck, RefreshCw } from 'lucide-react';
import { auth } from '../../lib/firebase';
import { useApp } from '../../context/AppContext';
import { useShellLanguage } from '../../components/shell/navigation';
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
  const [language] = useShellLanguage();
  const t = (kk: string, ru: string) => (language === 'ru' ? ru : kk);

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
        setNote(t('Әзірге расталмаған. Хаттағы сілтемені басып, қайта тексер.', 'Пока не подтверждено. Нажми ссылку в письме и проверь снова.'));
      }
    } catch {
      setNote(t('Тексеру мүмкін болмады. Интернетті тексер.', 'Не удалось проверить. Проверь интернет.'));
    } finally {
      setBusy(false);
    }
  };

  const resend = async () => {
    setNote('');
    try {
      await sendEmailVerification(user!);
      setWait(RESEND_WAIT_S);
      setNote(t('Хат қайта жіберілді. «Спам» бумасын да қара.', 'Письмо отправлено ещё раз. Загляни и в «Спам».'));
    } catch {
      setWait(RESEND_WAIT_S);
      setNote(t('Хат жіберілмеді, біраздан соң қайталап көр.', 'Письмо не отправилось, попробуй чуть позже.'));
    }
  };

  return (
    <div className="hs" role="dialog" aria-modal="true" aria-label={t('Поштаңды раста', 'Подтверди почту')}>
      <div className="ax-lines" aria-hidden="true" />
      <div className="hs-card">
        <MailCheck size={44} className="hs-mail-icon" aria-hidden="true" />
        <h2>{t('Поштаңды раста', 'Подтверди почту')}</h2>
        <p>
          {language === 'ru' ? 'Мы отправили письмо на ' : ''}<b translate="no">{user!.email}</b>{t(' поштасына растау хаты жіберілді. Хаттағы сілтемені бас, сосын осында «Растадым» түймесін бас.', '. Нажми ссылку в письме, потом здесь — «Я подтвердил».')}
        </p>
        <button type="button" className="hs-next" disabled={busy} onClick={check}>
          {busy ? <RefreshCw size={18} className="animate-spin" /> : null} {t('Растадым', 'Я подтвердил')}
        </button>
        <button type="button" className="hs-skip" disabled={wait > 0} onClick={resend}>
          {wait > 0 ? t(`Хатты қайта жіберу (${wait} с)`, `Отправить письмо ещё раз (${wait} с)`) : t('Хатты қайта жіберу', 'Отправить письмо ещё раз')}
        </button>
        <button type="button" className="hs-skip" onClick={() => void signOut(auth)}>
          {t('Басқа поштамен кіру', 'Войти с другой почтой')}
        </button>
        {note && <p className="hs-error">{note}</p>}
      </div>
    </div>
  );
}
