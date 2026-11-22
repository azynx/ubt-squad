import React from 'react';
import { ExternalLink } from 'lucide-react';
import { OFFICIAL, TEST_DATES } from '../blueprint';
import { useSatText, type SatLang } from '../i18n';
import type { SatProfile } from '../types';
import { HangingLogo } from '../ui/HangingLogo';
import '../styles/cover.css';

const LANGS: Array<[SatLang, string]> = [['en', 'EN'], ['ru', 'RU'], ['kk', 'KZ']];
const TARGETS = Array.from({ length: 17 }, (_, i) => 800 + i * 50);

const isoToday = () => {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
};

const daysBetween = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000);

/** The marbled composition-book cover. Its label is the student's plan. */
export function Cover({ name, profile, onChange }: { name: string; profile: SatProfile; onChange: (patch: Partial<SatProfile>) => void }) {
  const { t, lang, setLang, day } = useSatText();
  const today = isoToday();
  const dates = TEST_DATES.filter((item) => item.date >= today);
  const chosen = dates.find((item) => item.date === profile.testDate);
  const left = chosen ? daysBetween(today, chosen.date) : null;

  let registration = '';
  if (chosen?.register && today <= chosen.register) registration = `${t('registerBy')} ${day(chosen.register)}`;
  else if (chosen?.late && today <= chosen.late) registration = `${t('lateOnly')} ${day(chosen.late)}`;
  else if (chosen?.late) registration = t('closed');

  return (
    <header className="st-cover">
      <div className="st-spine" aria-hidden="true" />
      <div className="st-lang" role="group" aria-label={t('language')}>
        {LANGS.map(([id, label]) => (
          <button key={id} type="button" lang={id} aria-pressed={lang === id} onClick={() => setLang(id)}>{label}</button>
        ))}
      </div>

      <HangingLogo />

      <div className="st-label">
        <h1 className="st-label-title">
          <span className="st-sr">SAT </span>
          <span className="st-label-book">{t('coverBook')}</span>
        </h1>
        <dl className="st-label-lines">
          <div>
            <dt>{t('coverName')}</dt>
            <dd className="st-hand">{name}</dd>
          </div>
          <div>
            <dt><label htmlFor="sat-target">{t('coverTarget')}</label></dt>
            <dd>
              <select id="sat-target" className="st-hand" value={profile.target} onChange={(event) => onChange({ target: Number(event.target.value) })}>
                {!TARGETS.includes(profile.target) && <option value={profile.target}>{profile.target}</option>}
                {TARGETS.map((score) => <option key={score} value={score}>{score}</option>)}
              </select>
            </dd>
          </div>
          <div>
            <dt><label htmlFor="sat-date">{t('coverDate')}</label></dt>
            <dd>
              <select id="sat-date" className="st-hand" value={chosen?.date ?? ''} onChange={(event) => onChange({ testDate: event.target.value })}>
                <option value="">{t('pickDate')}</option>
                {dates.map((item) => (
                  <option key={item.date} value={item.date}>
                    {day(item.date, true)}{item.tentative ? ` (${t('expected')})` : ''}
                  </option>
                ))}
              </select>
            </dd>
          </div>
        </dl>
      </div>

      {left !== null && (
        <div className="st-countdown">
          <p><b>{left === 0 ? t('today') : left}</b>{left > 0 && <span>{t('daysLeft')}</span>}</p>
          {registration && <small>{registration}</small>}
          <a href={OFFICIAL.register} target="_blank" rel="noopener noreferrer">
            {t('register')}
            <ExternalLink aria-hidden="true" />
          </a>
        </div>
      )}
    </header>
  );
}
