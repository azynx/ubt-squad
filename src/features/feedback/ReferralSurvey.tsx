import React, { useEffect, useState } from 'react';
import { hasAnsweredReferral, REFERRAL_SOURCES, saveReferral, type ReferralSource } from './feedbackApi';
import { Sheet } from './Sheet';

export const REFERRAL_COPY: Record<ReferralSource, { icon: string; kk: string; ru: string }> = {
  tiktok: { icon: '🎵', kk: 'TikTok', ru: 'TikTok' },
  instagram: { icon: '📸', kk: 'Instagram', ru: 'Instagram' },
  youtube: { icon: '▶️', kk: 'YouTube', ru: 'YouTube' },
  telegram: { icon: '✈️', kk: 'Telegram', ru: 'Telegram' },
  friend: { icon: '🧑‍🤝‍🧑', kk: 'Досымнан не сыныптасымнан', ru: 'От друга или одноклассника' },
  teacher: { icon: '👩‍🏫', kk: 'Мұғалімнен', ru: 'От учителя' },
  google: { icon: '🔎', kk: 'Google іздеу', ru: 'Поиск Google' },
  other: { icon: '✍️', kk: 'Басқа', ru: 'Другое' },
  skipped: { icon: '⏭️', kk: 'Өткізіп жіберді', ru: 'Пропустили' },
};

const doneKey = (uid: string) => `sq_referral_done_${uid}`;
const isDoneHere = (uid: string) => { try { return localStorage.getItem(doneKey(uid)) === '1'; } catch { return false; } };
const markDoneHere = (uid: string) => { try { localStorage.setItem(doneKey(uid), '1'); } catch {} };

/** Something else is on screen (hero setup, study onboarding, a lesson): wait for it. */
const screenBusy = () => !!document.querySelector('dialog[open], [aria-modal="true"], .sq-install-wrap');

/** «Платформаны қайдан білдіңіз?» — asked once per student, after sign-up or the first sign-in. */
export function ReferralSurvey({ language, uid, ready }: { language: 'kk' | 'ru'; uid: string | null; ready: boolean }) {
  const [open, setOpen] = useState(false);
  const [source, setSource] = useState<ReferralSource | null>(null);
  const [other, setOther] = useState('');
  const [saving, setSaving] = useState(false);
  const t = (kk: string, ru: string) => (language === 'ru' ? ru : kk);

  useEffect(() => {
    if (!uid || !ready || isDoneHere(uid)) return;
    let cancelled = false;
    let timer = 0;
    (async () => {
      try {
        if (await hasAnsweredReferral(uid)) { markDoneHere(uid); return; }
      } catch {
        return; // Rules not published yet or offline: ask another time.
      }
      // Give the cabinet a moment, then wait until no other dialog is open.
      const tryOpen = () => {
        if (cancelled) return;
        if (screenBusy()) { timer = window.setTimeout(tryOpen, 2000); return; }
        setOpen(true);
      };
      timer = window.setTimeout(tryOpen, 2500);
    })();
    return () => { cancelled = true; window.clearTimeout(timer); };
  }, [uid, ready]);

  if (!uid) return null;

  const finish = async (answer: ReferralSource) => {
    // Close at once; the answer is saved in the background (Firestore also queues it offline).
    setSaving(true);
    markDoneHere(uid);
    setOpen(false);
    try { await saveReferral(uid, answer, other, language); } catch { /* not asked again on this device */ }
    setSaving(false);
  };

  return (
    <Sheet open={open} onClose={() => void finish('skipped')} labelledBy="fb-referral-title" closeLabel={t('Өткізу', 'Пропустить')}
      title={<>👋 {t('Платформа туралы қайдан білдің?', 'Откуда ты узнал о платформе?')}</>}>
      <p className="fb-lead">{t('Бір сұрақ қана, бізге сайтты дамытуға көмектеседі.', 'Всего один вопрос, он поможет нам развивать сайт.')}</p>
      <div className="fb-options" role="radiogroup" aria-labelledby="fb-referral-title">
        {REFERRAL_SOURCES.map((s) => (
          <button key={s} type="button" role="radio" aria-checked={source === s} className="fb-option" data-on={source === s || undefined} onClick={() => setSource(s)}>
            <span aria-hidden="true">{REFERRAL_COPY[s].icon}</span> {t(REFERRAL_COPY[s].kk, REFERRAL_COPY[s].ru)}
          </button>
        ))}
      </div>
      {source === 'other' && (
        <label className="fb-field">
          <span>{t('Қайдан? Қысқаша жаз', 'Откуда? Напиши коротко')}</span>
          <input type="text" value={other} maxLength={120} onChange={(e) => setOther(e.target.value)} autoFocus />
        </label>
      )}
      <div className="fb-foot fb-foot--split">
        <button type="button" className="fb-btn fb-btn--ghost" disabled={saving} onClick={() => void finish('skipped')}>{t('Өткізу', 'Пропустить')}</button>
        <button type="button" className="fb-btn" disabled={!source || saving || (source === 'other' && !other.trim())} onClick={() => source && void finish(source)}>
          {saving ? t('Сақталуда…', 'Сохраняем…') : t('Жіберу', 'Отправить')}
        </button>
      </div>
    </Sheet>
  );
}
