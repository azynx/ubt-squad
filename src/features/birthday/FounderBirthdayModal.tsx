// Founder's Birthday Drop:
// 1) FounderBirthdayModal — 3D Interactive Gift Capsule + OVR 100 Card + +500 XP + Themes + Wrapped Stories
// 2) FounderBirthdayHost — auto-opens once per broadcast version when Founder presses "МОЙ ДЕНЬ РОЖДЕНИЯ"
// 3) FounderBirthdayBanner — live festive banner & Platform Raid 100,000 progress bar on Dashboard
// 4) FounderAdminTriggerModal — Founder's one-click "🎂 МОЙ ДЕНЬ РОЖДЕНИЯ — ЗАПУСТИТЬ ДЛЯ ВСЕХ" control panel!
import React, { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import { Cake, Crown, Flame, Gift, Rocket, Snowflake, Sparkles, Square, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useShellLanguage } from '../../components/shell/navigation';
import { setThemeChoice } from '../../design/theme/theme';
import { grantFounderBirthdayLegend } from '../legends/legendsData';
import {
  DEFAULT_FOUNDER_EVENT,
  hasSeenBirthdayVersion,
  launchFounderEvent,
  markBirthdayGiftClaimed,
  markSeenBirthdayVersion,
  setLocalPreviewForced,
  stopFounderEvent,
  useFounderEvent,
  type FounderEventState,
} from './founderBirthdayStore';
import { SquadWrappedModal } from './SquadWrappedModal';
import './birthday.css';

export const FOUNDER_ADMIN_EMAIL = 'dalelhanali517@gmail.com';

export function isFounderUser(email?: string | null): boolean {
  if (email?.toLowerCase() === FOUNDER_ADMIN_EMAIL) return true;
  if (import.meta.env.DEV && typeof window !== 'undefined') {
    try {
      if (new URLSearchParams(window.location.search).get('founder-admin') === '1') {
        sessionStorage.setItem('ubt_dev_founder_admin', '1');
        return true;
      }
      return sessionStorage.getItem('ubt_dev_founder_admin') === '1';
    } catch {
      return false;
    }
  }
  return false;
}

function fireGoldConfetti() {
  try {
    void confetti({
      particleCount: 90,
      spread: 85,
      origin: { y: 0.55 },
      colors: ['#ffe074', '#f3c969', '#5ef2c6', '#ffffff', '#ff8dc4'],
    });
  } catch {}
}

export const FounderBirthdayModal: React.FC<{
  event: FounderEventState;
  claimed: boolean;
  onClaimed: () => void;
  onOpenWrapped: () => void;
  onClose: () => void;
}> = ({ event, claimed, onClaimed, onOpenWrapped, onClose }) => {
  const { currentUser, addXpNotification, setActiveTab } = useApp();
  const [language] = useShellLanguage();
  const t = (kk: string, ru: string) => (language === 'ru' ? ru : kk);
  const [justOpened, setJustOpened] = useState(claimed);

  const openGift = () => {
    fireGoldConfetti();
    if (!claimed) {
      markBirthdayGiftClaimed();
      grantFounderBirthdayLegend(currentUser.id);
      addXpNotification(500, t('🎂 Туған күн сыйлығы: +500 XP + OVR 100 Легенда!', '🎂 Подарок Основателя: +500 XP + OVR 100 Легенда!'));
      onClaimed();
    }
    setJustOpened(true);
  };

  return (
    <div className="bd-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="bd-modal" role="dialog" aria-modal="true" aria-labelledby="bd-modal-title">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
          <div>
            <span className="bd-kicker">
              <Cake size={13} aria-hidden="true" />
              {t('FOUNDER’S BIRTHDAY DROP · АРНАЙЫ МЕРЕКЕ', 'FOUNDER’S BIRTHDAY DROP · ГЛОБАЛЬНЫЙ ПРАЗДНИК')}
            </span>
            <h2 id="bd-modal-title" className="bd-title">
              {language === 'ru' ? event.titleRu : event.titleKk}
            </h2>
          </div>
          <button type="button" className="bd-icon-close" onClick={onClose} aria-label={t('Жабу', 'Закрыть')}>
            <X size={18} />
          </button>
        </div>

        <p className="bd-msg">{language === 'ru' ? event.messageRu : event.messageKk}</p>

        {/* 3D Interactive Gift Capsule */}
        <div className="bd-capsule-stage">
          {!justOpened ? (
            <>
              <button
                type="button"
                className="bd-gift-box"
                onClick={openGift}
                aria-label={t('3D сыйлық капсуласын ашу', 'Открыть 3D-капсулу с подарком')}
              >
                <span aria-hidden="true">🎁</span>
              </button>
              <button type="button" className="bd-gold-btn" onClick={openGift}>
                <Gift size={16} />
                <span>{t('3D КАПСУЛАНЫ АШУ 🎁', 'ОТКРЫТЬ 3D-ПОДАРОК ОТ ОСНОВАТЕЛЯ 🎁')}</span>
              </button>
            </>
          ) : (
            <>
              <div style={{ fontWeight: 900, color: '#5ef2c6', fontSize: 15 }}>
                🎉 {t('ҚҰТТЫҚТАЙМЫЗ! Барлық мерекелік сыйлықтар ашылды:', 'ПОЗДРАВЛЯЕМ! Все праздничные подарки активированы:')}
              </div>
              <div className="bd-rewards-grid">
                <div className="bd-reward-chip">
                  <strong>👑 OVR 100 Легенда</strong>
                  <small>{t('«Алтын Негізін Қалаушы» 5★ картасы коллекцияңа қосылды!', 'Карта 5★ «Золотой Основатель» уже в твоих Легендах!')}</small>
                </div>
                <div className="bd-reward-chip">
                  <strong>⚡ +500 XP + СТ Бонус</strong>
                  <small>{t('СТ Куратор (Али) +2 бонус минут ашылды!', '+2 бонусные минуты в СТ Кураторе (Али)!')}</small>
                </div>
                <div className="bd-reward-chip">
                  <strong>❄️ Жаңа жыл 3D + Алтын</strong>
                  <small>{t('Екі жаңа анимациялы тақырып 1 басумен қолжетімді!', 'Новогодняя 3D со снегом и Золото Основателя открыты!')}</small>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Instant Festive Actions */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <button
              type="button"
              className="bd-ghost"
              onClick={() => setThemeChoice('newyear')}
            >
              <Snowflake size={15} color="#7cd4ff" />
              <span>{t('❄️ Жаңа жыл 3D қосу', '❄️ Включить Новогоднюю 3D')}</span>
            </button>
            <button
              type="button"
              className="bd-ghost"
              onClick={() => setThemeChoice('gold')}
            >
              <Crown size={15} color="#f3c969" />
              <span>{t('👑 Алтын тақырып', '👑 Тема Золото')}</span>
            </button>
            <button
              type="button"
              className="bd-ghost"
              onClick={() => {
                onClose();
                setActiveTab('st_curator');
              }}
            >
              <Flame size={15} color="#ff7c66" />
              <span>{t('🔥 СТ Кураторға өту', '🔥 В СТ Куратор')}</span>
            </button>
          </div>

          <button type="button" className="bd-gold-btn" onClick={onOpenWrapped}>
            <Sparkles size={15} />
            <span>{t('🎬 Менің Легендам (Stories)', '🎬 Моя Легенда (Stories)')}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export const FounderAdminTriggerModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { event, refresh } = useFounderEvent();
  const [language] = useShellLanguage();
  const t = (kk: string, ru: string) => (language === 'ru' ? ru : kk);

  const [titleRu, setTitleRu] = useState(event.titleRu || DEFAULT_FOUNDER_EVENT.titleRu);
  const [titleKk, setTitleKk] = useState(event.titleKk || DEFAULT_FOUNDER_EVENT.titleKk);
  const [messageRu, setMessageRu] = useState(event.messageRu || DEFAULT_FOUNDER_EVENT.messageRu);
  const [messageKk, setMessageKk] = useState(event.messageKk || DEFAULT_FOUNDER_EVENT.messageKk);
  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  const handleLaunch = async () => {
    setBusy(true);
    setStatusMsg('');
    try {
      await launchFounderEvent({ titleRu, titleKk, messageRu, messageKk, durationHours: 72 });
      fireGoldConfetti();
      setStatusMsg(t('🚀 Іске қосылды! Барлық оқушыларға туған күн хабарламасы шықты!', '🚀 ЗАПУЩЕНО! Объявление о твоём Дне Рождения появилось у всех пользователей платформы!'));
      refresh();
    } catch (e: any) {
      setStatusMsg(`Ошибка: ${e?.message || 'не удалось запустить'}`);
    } finally {
      setBusy(false);
    }
  };

  const handleStop = async () => {
    setBusy(true);
    try {
      await stopFounderEvent();
      setStatusMsg(t('Мерекелік режим тоқтатылды.', 'Праздничный баннер остановлен.'));
      refresh();
    } catch (e: any) {
      setStatusMsg(`Ошибка: ${e?.message || 'не удалось остановить'}`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="bd-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="bd-modal" role="dialog" aria-modal="true" aria-label="Мой День Рождения — Панель Основателя">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
          <div>
            <span className="bd-kicker">
              <Crown size={13} /> FOUNDER CONTROL · {event.active ? '🟢 АКТИВЕН ДЛЯ ВСЕХ' : '⚪ ГОТОВ К ЗАПУСКУ'}
            </span>
            <h2 className="bd-title" style={{ fontSize: 22 }}>
              🎂 {t('МОЙ ДЕНЬ РОЖДЕНИЯ — Пульт Основателя', 'МОЙ ДЕНЬ РОЖДЕНИЯ — Пульт Основателя')}
            </h2>
          </div>
          <button type="button" className="bd-icon-close" onClick={onClose} aria-label="Закрыть">
            <X size={18} />
          </button>
        </div>

        <p className="bd-msg">
          Нажми красную/золотую кнопку ниже — и прямо в эту секунду у **всех учеников платформы** откроется праздничный экран, 3D-подарок от Основателя, рейд на 100 000 ответов и генератор «Моей Легенды SQUAD»!
        </p>

        <div style={{ display: 'grid', gap: 10 }}>
          <label style={{ display: 'grid', gap: 4, fontSize: 12, color: '#f3c969', fontWeight: 700 }}>
            Заголовок (RU)
            <input className="st-input" value={titleRu} onChange={(e) => setTitleRu(e.target.value)} />
          </label>
          <label style={{ display: 'grid', gap: 4, fontSize: 12, color: '#f3c969', fontWeight: 700 }}>
            Послание ученикам (RU)
            <textarea className="st-textarea" rows={3} value={messageRu} onChange={(e) => setMessageRu(e.target.value)} />
          </label>
          <label style={{ display: 'grid', gap: 4, fontSize: 12, color: '#f3c969', fontWeight: 700 }}>
            Қазақша тақырып (KZ)
            <input className="st-input" value={titleKk} onChange={(e) => setTitleKk(e.target.value)} />
          </label>
          <label style={{ display: 'grid', gap: 4, fontSize: 12, color: '#f3c969', fontWeight: 700 }}>
            Оқушыларға тілек (KZ)
            <textarea className="st-textarea" rows={3} value={messageKk} onChange={(e) => setMessageKk(e.target.value)} />
          </label>
        </div>

        {statusMsg && (
          <div style={{ padding: '10px 14px', borderRadius: 14, background: 'rgba(94, 242, 198, 0.14)', border: '1px solid rgba(94, 242, 198, 0.4)', fontSize: 13, color: '#c4ffec', fontWeight: 700 }}>
            {statusMsg}
          </div>
        )}

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="bd-ghost"
              onClick={() => {
                setLocalPreviewForced(true);
                onClose();
              }}
            >
              👀 Предпросмотр у себя
            </button>
            {event.active && (
              <button type="button" className="bd-ghost" disabled={busy} onClick={() => void handleStop()}>
                <Square size={14} /> Остановить для всех
              </button>
            )}
          </div>

          <button type="button" className="bd-gold-btn" disabled={busy} onClick={() => void handleLaunch()}>
            <Rocket size={16} />
            <span>{busy ? 'Запуск…' : '🎂 НАЖАТЬ: МОЙ ДЕНЬ РОЖДЕНИЯ ДЛЯ ВСЕХ!'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

/** Mounted once in App.tsx: auto-shows celebration modal once when Founder launches the event. */
export const FounderBirthdayHost: React.FC = () => {
  const { event, claimed, refresh } = useFounderEvent();
  const [modalOpen, setModalOpen] = useState(false);
  const [wrappedOpen, setWrappedOpen] = useState(false);

  useEffect(() => {
    if (event.active && !hasSeenBirthdayVersion(event.version)) {
      setModalOpen(true);
    }
  }, [event.active, event.version]);

  useEffect(() => {
    const openModal = () => setModalOpen(true);
    const openWrapped = () => setWrappedOpen(true);
    window.addEventListener('ubt-open-birthday-modal', openModal);
    window.addEventListener('ubt-open-wrapped-modal', openWrapped);
    return () => {
      window.removeEventListener('ubt-open-birthday-modal', openModal);
      window.removeEventListener('ubt-open-wrapped-modal', openWrapped);
    };
  }, []);

  return (
    <>
      {modalOpen && (
        <FounderBirthdayModal
          event={event}
          claimed={claimed}
          onClaimed={refresh}
          onOpenWrapped={() => {
            markSeenBirthdayVersion(event.version);
            setModalOpen(false);
            setWrappedOpen(true);
          }}
          onClose={() => {
            markSeenBirthdayVersion(event.version);
            setModalOpen(false);
          }}
        />
      )}
      {wrappedOpen && <SquadWrappedModal onClose={() => setWrappedOpen(false)} />}
    </>
  );
};

/** Dashboard Festive Banner + Community 100,000 Raid Bar + Founder Trigger Button (for admin). */
export const FounderBirthdayBanner: React.FC = () => {
  const { currentUser, setActiveTab } = useApp();
  const { event, claimed } = useFounderEvent();
  const [language] = useShellLanguage();
  const [adminOpen, setAdminOpen] = useState(false);
  const t = (kk: string, ru: string) => (language === 'ru' ? ru : kk);
  const isFounder = isFounderUser(currentUser.email);

  const pct = Math.min(100, Math.round((event.communityAnswers / Math.max(1, event.communityGoal)) * 100));

  if (!event.active && !isFounder) return null;

  return (
    <>
      <section className="bd-banner" aria-label="Founder Birthday Celebration">
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
          <div style={{ maxWidth: 560 }}>
            <div className="bd-kicker">
              <Cake size={13} />
              {event.active
                ? t('🎂 МЕРЕКЕЛІК РЕЖИМ ҚОСУЛЫ · FOUNDER’S BIRTHDAY DROP', '🎂 ПРАЗДНИЧНЫЙ РЕЖИМ LIVE · FOUNDER’S BIRTHDAY DROP')
                : t('👑 FOUNDER ПУЛЬТІ · ТЕК САҒАН КӨРІНЕДІ', '👑 ПУЛЬТ ОСНОВАТЕЛЯ · ВИДИШЬ ТОЛЬКО ТЫ')}
            </div>
            <h2 style={{ margin: '6px 0 4px', fontSize: 19, fontWeight: 900, color: '#ffffff' }}>
              {event.active
                ? language === 'ru'
                  ? event.titleRu
                  : event.titleKk
                : t('🎂 «МОЙ ДЕНЬ РОЖДЕНИЯ» батырмасы іске қосуға дайын!', '🎂 Кнопка «МОЙ ДЕНЬ РОЖДЕНИЯ» готова к запуску!')}
            </h2>
            <p style={{ margin: 0, fontSize: 13, color: '#dfd5c3', lineHeight: 1.45 }}>
              {event.active
                ? language === 'ru'
                  ? event.messageRu
                  : event.messageKk
                : t(
                    'Бассаң — бүкіл платформаға мерекелік хабарландыру, 3D сыйлық капсуласы және 100 000 рейд бірден шығады.',
                    'Нажми кнопку справа — и у всех пользователей платформы мгновенно появится поздравление, 3D-подарок, Stories-легенда и общий рейд!',
                  )}
            </p>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {event.active && (
              <>
                <button
                  type="button"
                  className="bd-gold-btn"
                  onClick={() => window.dispatchEvent(new Event('ubt-open-birthday-modal'))}
                >
                  <Gift size={15} />
                  <span>{claimed ? t('🎁 Сыйлықтарым', '🎁 Мои подарки') : t('🎁 3D Сыйлықты алу', '🎁 Открыть 3D-подарок')}</span>
                </button>
                <button
                  type="button"
                  className="bd-ghost"
                  onClick={() => window.dispatchEvent(new Event('ubt-open-wrapped-modal'))}
                >
                  <Sparkles size={15} />
                  <span>{t('🎬 Моя Легенда', '🎬 Моя Легенда')}</span>
                </button>
              </>
            )}
            {isFounder && (
              <button type="button" className="bd-gold-btn" onClick={() => setAdminOpen(true)}>
                <Cake size={15} />
                <span>{event.active ? '⚙️ Пульт ДР' : '🎂 МОЙ ДЕНЬ РОЖДЕНИЯ'}</span>
              </button>
            )}
          </div>
        </div>

        {event.active && (
          <div style={{ display: 'grid', gap: 6 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12, fontWeight: 700, flexWrap: 'wrap', gap: 6 }}>
              <span style={{ color: '#ffe074' }}>
                ⚡ {t('ЖАЛПЫ ПЛАТФОРМА РЕЙДІ: 100 000 дұрыс жауап', 'ОБЩИЙ РЕЙД ПЛАТФОРМЫ: 100 000 правильных ответов')}
              </span>
              <span style={{ color: '#5ef2c6' }}>
                {event.communityAnswers.toLocaleString()} / {event.communityGoal.toLocaleString()} ({pct}%)
              </span>
            </div>
            <div className="bd-raid-track">
              <div className="bd-raid-fill" style={{ width: `${pct}%` }} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 11.5, color: 'rgba(251,246,236,0.68)', flexWrap: 'wrap', gap: 8 }}>
              <span>🏆 25% — +500 XP · 50% — ❄️ Жаңа жыл 3D · 100% — 👑 Алтын Founder тақырыбы!</span>
              <button
                type="button"
                className="bd-ghost"
                style={{ padding: '5px 10px', fontSize: 11.5 }}
                onClick={() => setActiveTab('st_curator')}
              >
                🔥 {t('Үлес қосу (СТ Куратор)', 'Внести вклад (СТ Куратор)')} →
              </button>
            </div>
          </div>
        )}
      </section>

      {adminOpen && <FounderAdminTriggerModal onClose={() => setAdminOpen(false)} />}
    </>
  );
};
