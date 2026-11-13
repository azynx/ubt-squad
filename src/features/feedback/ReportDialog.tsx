import React, { useEffect, useState } from 'react';
import { CheckCircle2, Send } from 'lucide-react';
import { onReportOpen, REPORT_KINDS, type ReportContext, type ReportKind } from './bus';
import { REPORT_MAX, REPORT_MIN, REPORTS_PER_DAY, ReportLimitError, sendReport } from './feedbackApi';
import { Sheet } from './Sheet';

export const KIND_COPY: Record<ReportKind, { icon: string; kk: string; ru: string }> = {
  site: { icon: '🐞', kk: 'Сайттағы қате', ru: 'Ошибка на сайте' },
  question: { icon: '❓', kk: 'Тест сұрағы не жауабы қате', ru: 'Неверный вопрос или ответ' },
  lesson: { icon: '📘', kk: 'Сабақтағы қате', ru: 'Ошибка в уроке' },
  typo: { icon: '✏️', kk: 'Опечатка', ru: 'Опечатка' },
  idea: { icon: '💡', kk: 'Идея', ru: 'Идея' },
  other: { icon: '💬', kk: 'Басқа', ru: 'Другое' },
};

export function ReportDialog({ language, uid, userName, onSignIn }: {
  language: 'kk' | 'ru';
  uid: string | null;
  userName: string;
  onSignIn: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [context, setContext] = useState<ReportContext>({});
  const [kind, setKind] = useState<ReportKind>('site');
  const [message, setMessage] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [error, setError] = useState('');
  const t = (kk: string, ru: string) => (language === 'ru' ? ru : kk);

  useEffect(() => onReportOpen((ctx) => {
    setContext(ctx);
    setKind(ctx.kind ?? (ctx.itemType === 'question' ? 'question' : ctx.itemType === 'lesson' ? 'lesson' : 'site'));
    setState('idle');
    setError('');
    setOpen(true);
  }), []);

  const length = message.trim().length;
  const attached = !!(context.itemId || context.text);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uid || state === 'sending') return;
    if (length < REPORT_MIN) {
      setError(t(`Кемінде ${REPORT_MIN} таңба жаз.`, `Напиши хотя бы ${REPORT_MIN} символов.`));
      return;
    }
    setState('sending');
    setError('');
    try {
      await sendReport({ uid, userName, kind, message, context, lang: language });
      setState('sent');
      setMessage('');
    } catch (err) {
      setState('idle');
      if (err instanceof ReportLimitError) {
        setError(err.reason === 'gap'
          ? t(`Сәл күте тұр: ${err.waitSeconds} секундтан кейін тағы жібере аласың.`, `Подожди немного: отправить снова можно через ${err.waitSeconds} сек.`)
          : t(`Бүгінге лимит бітті (тәулігіне ${REPORTS_PER_DAY} хабарлама). Ертең жаз.`, `Лимит на сегодня исчерпан (${REPORTS_PER_DAY} сообщений в сутки). Напиши завтра.`));
      } else {
        setError(t('Жіберілмеді. Интернетті тексеріп, қайта көр.', 'Не отправилось. Проверь интернет и попробуй ещё раз.'));
      }
    }
  };

  return (
    <Sheet open={open} onClose={() => setOpen(false)} labelledBy="fb-report-title" closeLabel={t('Жабу', 'Закрыть')}
      title={<>🚩 {t('Қате туралы хабарлау', 'Сообщить об ошибке')}</>}>
      {!uid ? (
        <div className="fb-empty">
          <p>{t('Хабарлама жіберу үшін аккаунтқа кір.', 'Чтобы отправить сообщение, войди в аккаунт.')}</p>
          <button type="button" className="fb-btn" onClick={() => { setOpen(false); onSignIn(); }}>{t('Кіру', 'Войти')}</button>
        </div>
      ) : state === 'sent' ? (
        <div className="fb-done" role="status">
          <CheckCircle2 aria-hidden="true" />
          <strong>{t('Рахмет! Хабарламаң жіберілді.', 'Спасибо! Сообщение отправлено.')}</strong>
          <p>{t('Админдер оны оқып, түзетеді.', 'Админы прочитают и исправят.')}</p>
          <button type="button" className="fb-btn" onClick={() => setOpen(false)}>{t('Жабу', 'Закрыть')}</button>
        </div>
      ) : (
        <form className="fb-form" onSubmit={submit}>
          <fieldset className="fb-chips">
            <legend>{t('Не дұрыс емес?', 'Что не так?')}</legend>
            {REPORT_KINDS.map((k) => (
              <label key={k} className="fb-chip" data-on={kind === k || undefined}>
                <input type="radio" name="fb-kind" value={k} checked={kind === k} onChange={() => setKind(k)} />
                <span aria-hidden="true">{KIND_COPY[k].icon}</span> {t(KIND_COPY[k].kk, KIND_COPY[k].ru)}
              </label>
            ))}
          </fieldset>

          {attached && (
            <div className="fb-context">
              <small>{t('Хабарламаға автоматты түрде қосылады:', 'К сообщению автоматически прикрепится:')}</small>
              {(context.subject || context.topic) && <span>{[context.subject, context.topic].filter(Boolean).join(' · ')}</span>}
              {context.text && <q>{context.text.length > 180 ? `${context.text.slice(0, 180)}…` : context.text}</q>}
              {context.itemId && <code>{context.itemType === 'lesson' ? t('Сабақ', 'Урок') : t('Сұрақ', 'Вопрос')} id: {context.itemId}</code>}
            </div>
          )}

          <label className="fb-field">
            <span>{t('Не байқадың? Қысқаша жаз', 'Что заметил? Напиши коротко')}</span>
            <textarea
              value={message}
              maxLength={REPORT_MAX}
              rows={4}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={kind === 'question'
                ? t('Мысалы: дұрыс жауап B емес, C болуы керек, себебі…', 'Например: правильный ответ не B, а C, потому что…')
                : kind === 'idea'
                  ? t('Мысалы: тестте таймерді өшіру мүмкіндігі болса…', 'Например: хорошо бы выключать таймер в тесте…')
                  : t('Мысалы: «Бастау» батырмасы телефонда басылмайды', 'Например: на телефоне не нажимается кнопка «Начать»')}
            />
            <small className="fb-count b-num" data-low={length > 0 && length < REPORT_MIN || undefined}>{message.length} / {REPORT_MAX}</small>
          </label>

          {error && <p className="fb-error" role="alert">{error}</p>}

          <button type="submit" className="fb-btn" disabled={state === 'sending'}>
            <Send aria-hidden="true" /> {state === 'sending' ? t('Жіберілуде…', 'Отправляем…') : t('Жіберу', 'Отправить')}
          </button>
          <p className="fb-note">{t('Хабарламаны тек админдер көреді.', 'Сообщение видят только админы.')}</p>
        </form>
      )}
    </Sheet>
  );
}
