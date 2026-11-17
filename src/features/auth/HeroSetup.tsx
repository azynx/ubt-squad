import React, { useState } from 'react';
import { ArrowRight, Camera, Check } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { validateAndCompressAvatar } from '../../services/flowService';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { ANIME_AVATARS, DEFAULT_ANIME_AVATAR, animeFallback, isImageAvatar } from '../avatars/animeAvatars';
import { RankCard } from '../rank/RankCard';
import './auth.css';

export const HERO_SETUP_PENDING = 'hero_setup_pending';
const doneKey = (uid: string) => `hero_setup_done_${uid}`;

/**
 * Three short steps after sign-up, and once for anyone still on an old emoji avatar.
 * «Done» lives in the profile itself: finishing or skipping saves a picture avatar, so the
 * question never comes back on another phone or after the browser's storage is cleared.
 */
export function HeroSetup() {
  const { isAuthenticated, authLoading, currentUser, updateMyProfile } = useApp();
  const uid = currentUser?.id;
  const [closed, setClosed] = useState(false);
  const [step, setStep] = useState(0);
  const [avatar, setAvatar] = useState(isImageAvatar(currentUser?.avatar) ? currentUser.avatar! : DEFAULT_ANIME_AVATAR);
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  if (!isAuthenticated || authLoading || !uid || closed) return null;
  const pending = sessionStorage.getItem(HERO_SETUP_PENDING) === '1';
  if (localStorage.getItem(doneKey(uid)) || !(pending || !isImageAvatar(currentUser.avatar))) return null;

  const finish = () => {
    try {
      localStorage.setItem(doneKey(uid), '1');
      sessionStorage.removeItem(HERO_SETUP_PENDING);
    } catch {
      /* storage blocked: the saved avatar below is what keeps this closed */
    }
    // Skipped on an emoji avatar: keep the hero they already see (picked from the name) for good.
    if (!isImageAvatar(currentUser.avatar) && step === 0) {
      void updateDoc(doc(db, 'users', uid), { avatar: animeFallback(currentUser.name || currentUser.avatar || uid) }).catch(() => {});
    }
    setClosed(true);
  };

  const shownName = name.trim() || currentUser.name || '';

  const upload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const res = await validateAndCompressAvatar(file);
    if (res.valid && res.dataUrl) {
      setAvatar(res.dataUrl);
      setError('');
    } else {
      setError('Суретті жүктеу мүмкін болмады. Басқа сурет таңда.');
    }
  };

  const save = async () => {
    setSaving(true);
    setError('');
    try {
      await updateMyProfile({ avatar, name: shownName });
      setStep(2);
    } catch {
      setError('Сақталмады. Интернетті тексеріп, қайта көр.');
    } finally {
      setSaving(false);
    }
  };

  const chosen = ANIME_AVATARS.find((a) => a.src === avatar);

  return (
    <div className="hs" role="dialog" aria-modal="true" aria-label="Кейіпкеріңді жаса">
      <div className="ax-lines" aria-hidden="true" />
      <div className="hs-card">
        <div className="hs-top">
          <span>{step + 1} / 3 кезең</span>
          {step === 0 && (
            <button type="button" className="hs-skip" onClick={finish}>
              Кейін
            </button>
          )}
        </div>

        {step === 0 && (
          <>
            <h2>Кейіпкеріңді таңда</h2>
            <p>Ол сенімен бірге ҰБТ жолынан өтеді.</p>
            <div className="hs-grid">
              {ANIME_AVATARS.map((a) => (
                <button key={a.id} type="button" className="hs-pick" data-on={avatar === a.src} onClick={() => setAvatar(a.src)}>
                  <img src={a.src} alt="" />
                  <b>{a.name}</b>
                  <small>{a.hero}</small>
                  {avatar === a.src && <Check className="hs-tick" size={18} />}
                </button>
              ))}
            </div>
            <label className="hs-upload" data-on={!chosen}>
              {!chosen ? <img src={avatar} alt="" /> : <Camera size={20} />}
              <span>{!chosen ? 'Сенің суретің таңдалды' : 'Өз суретіңді жүкте'}</span>
              <input type="file" accept="image/*" onChange={upload} />
            </label>
            <button type="button" className="hs-next" onClick={() => setStep(1)}>
              Әрі қарай <ArrowRight size={18} />
            </button>
          </>
        )}

        {step === 1 && (
          <>
            <img className="hs-big" src={avatar} alt="" />
            <h2>Атың кім, батыр?</h2>
            <p>Достарың сені осы атпен көреді.</p>
            <input
              className="hs-input"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Мысалы: Батырхан"
              aria-label="Сенің атың"
              autoComplete="given-name"
              maxLength={32}
            />
            <button type="button" className="hs-next" disabled={saving || !name.trim()} onClick={save}>
              {saving ? 'Сақталып жатыр…' : 'Сақтау'} <ArrowRight size={18} />
            </button>
            <button type="button" className="hs-skip" onClick={() => setStep(0)}>
              Артқа
            </button>
          </>
        )}

        {step === 2 && (
          <>
            <h2>Жолың басталды!</h2>
            <p>Әр дұрыс жауап XP береді: E рангінен S рангіне дейін көтеріл.</p>
            <RankCard name={shownName} avatar={avatar} xp={currentUser.xp} streak={currentUser.streak} subjects={currentUser.selectedSubjects} />
            <button type="button" className="hs-next" onClick={finish}>
              Бастау <ArrowRight size={18} />
            </button>
          </>
        )}

        {error && <p className="hs-error">{error}</p>}
      </div>
    </div>
  );
}
