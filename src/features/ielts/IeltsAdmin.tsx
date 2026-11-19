// Founder-only: open or close the paid IELTS course for a learner after payment.
import React, { useCallback, useEffect, useState } from 'react';
import { collection, doc, getDocs, setDoc } from 'firebase/firestore';
import { auth, db } from '../../lib/firebase';
import { accessKey, IELTS_ACCESS_COLLECTION } from './access';
import { useIeltsLang } from './i18n';
import { TopBar } from './ui';
import { VoiceAdmin } from './VoiceAdmin';

interface Grant {
  id: string;
  email: string;
  active: boolean;
  grantedAt?: string;
}

export function IeltsAdmin({ onBack }: { onBack: () => void }) {
  const { t } = useIeltsLang();
  const [input, setInput] = useState('');
  const [grants, setGrants] = useState<Grant[]>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const load = useCallback(async () => {
    try {
      const snap = await getDocs(collection(db, IELTS_ACCESS_COLLECTION));
      setGrants(
        snap.docs
          .map((item) => ({ id: item.id, email: String(item.data().email || item.id), active: item.data().active !== false, grantedAt: item.data().grantedAt }))
          .sort((a, b) => String(b.grantedAt || '').localeCompare(String(a.grantedAt || ''))),
      );
    } catch {
      setMessage({ ok: false, text: t(['Не удалось загрузить список. Проверь, что правила Firestore опубликованы.', 'Тізімді жүктеу мүмкін болмады. Firestore ережелері жарияланғанын тексер.']) });
    }
  }, [t]);

  useEffect(() => {
    load();
  }, [load]);

  const write = async (raw: string, active: boolean) => {
    const value = raw.trim();
    if (!value) return;
    // An e-mail is matched in lower case by the rules; a UID is kept as typed.
    const target = value.includes('@') ? value.toLowerCase() : value;
    setBusy(true);
    setMessage(null);
    try {
      await setDoc(doc(db, IELTS_ACCESS_COLLECTION, accessKey(target)), {
        email: target,
        course: 'ielts',
        active,
        grantedBy: auth.currentUser?.email || 'admin',
        grantedAt: new Date().toISOString(),
      });
      setMessage({
        ok: true,
        text: active
          ? t([`Доступ открыт: ${target}`, `Қолжетімділік ашылды: ${target}`])
          : t([`Доступ закрыт: ${target}`, `Қолжетімділік жабылды: ${target}`]),
      });
      setInput('');
      await load();
    } catch {
      setMessage({ ok: false, text: t(['Не удалось сохранить. Проверь, что правила Firestore опубликованы и ты вошёл как основатель.', 'Сақтау мүмкін болмады. Firestore ережелері жарияланғанын және негізін қалаушы ретінде кіргеніңді тексер.']) });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="il-view">
      <TopBar onBack={onBack} label="IELTS" />
      <div className="il-player">
        <h1 className="il-h2">{t(['Доступ к курсу IELTS', 'IELTS курсына қолжетімділік'])}</h1>
        <form
          className="il-sheet il-stack--lg"
          onSubmit={(event) => {
            event.preventDefault();
            write(input, true);
          }}
        >
          <div className="il-field">
            <label htmlFor="il-grant">{t(['E-mail ученика из приложения (или UID)', 'Оқушының қолданбадағы e-mail-і (немесе UID)'])}</label>
            <input id="il-grant" className="il-input" value={input} autoComplete="off" onChange={(event) => setInput(event.target.value)} placeholder="student@gmail.com" />
          </div>
          <div className="il-btn-row">
            <button type="submit" className="b-btn" disabled={busy || !input.trim()}>{t(['Открыть доступ', 'Қолжетімділікті ашу'])}</button>
          </div>
          {message && <div className={`il-note${message.ok ? '' : ' il-note--warn'}`} role="status">{message.text}</div>}
          <p className="il-muted">
            {t([
              'Доступ по e-mail работает, когда адрес ученика подтверждён (вход через Google подтверждает его автоматически).',
              'E-mail бойынша қолжетімділік оқушының мекенжайы расталғанда жұмыс істейді (Google арқылы кіру оны автоматты түрде растайды).',
            ])}
          </p>
        </form>

        <section className="il-stack">
          <h2 className="il-h3">{t(['Выданные доступы', 'Берілген қолжетімділіктер'])} · {grants.filter((grant) => grant.active).length}</h2>
          {grants.length === 0 && <p className="il-muted">{t(['Пока никому не выдано.', 'Әзірге ешкімге берілмеген.'])}</p>}
          {grants.map((grant) => (
            <div className="il-q" key={grant.id}>
              <div className="il-between">
                <div>
                  <strong>{grant.email}</strong>
                  <p className="il-muted">
                    {grant.active ? t(['Активен', 'Белсенді']) : t(['Закрыт', 'Жабық'])}
                    {grant.grantedAt ? ` · ${grant.grantedAt.slice(0, 10)}` : ''}
                  </p>
                </div>
                <button type="button" className="il-link" disabled={busy} onClick={() => write(grant.email, !grant.active)}>
                  {grant.active ? t(['Закрыть', 'Жабу']) : t(['Открыть снова', 'Қайта ашу'])}
                </button>
              </div>
            </div>
          ))}
        </section>

        <VoiceAdmin />
      </div>
    </div>
  );
}
