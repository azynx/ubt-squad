import React, { useEffect, useRef, useState } from 'react';
import { Cake, Check, ChevronDown, Copy, Crown, Flame, LogOut, Palette, Settings, Snowflake, User, Users } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { FriendStatus } from '../types';
import { SquadVerificationBadge } from './common/SquadVerificationBadge';
import { UserAvatar } from './common/UserAvatar';
import { BrandMark } from './shell/BrandMark';
import { useShellLanguage } from './shell/navigation';
import { useUiLocale, type UiLocale } from '../features/i18n/locale';
import { useMemesEnabled } from '../features/memes/memeBus';
import { useAppearance } from '../design/theme/theme';
import { FounderAdminTriggerModal, isFounderUser } from '../features/birthday/FounderBirthdayModal';

const UserProfileModal = React.lazy(() => import('./profile/UserProfileModal').then(m => ({ default: m.UserProfileModal })));
const CreatorProfileModal = React.lazy(() => import('./flow/CreatorProfileModal').then(m => ({ default: m.CreatorProfileModal })));
const AppearancePanel = React.lazy(() => import('../design/theme/AppearancePanel'));
const AdminVerificationModal = React.lazy(() => import('./admin/AdminVerificationModal').then(m => ({ default: m.AdminVerificationModal })));

const LOCALES: ReadonlyArray<[UiLocale, string]> = [['kk', 'Қазақша'], ['ru', 'Русский'], ['en', 'English']];

// 'resting' is written at runtime although FriendStatus does not list it (pre-existing type drift).
const STATUS_COPY: Record<'online' | 'studying' | 'resting', { kk: string; ru: string; text: string }> = {
  online: { kk: 'Онлайн', ru: 'Онлайн', text: 'Онлайн дайындықта' },
  studying: { kk: 'Оқудамын', ru: 'Учусь', text: 'Тест талдап отырмын' },
  resting: { kk: 'Демалыс', ru: 'Отдыхаю', text: 'Тынығып жатырмын' },
};

export const Navbar: React.FC = () => {
  const { currentGroup, currentUser, isAuthenticated, updateMyStatus, logout, setActiveTab, addXpNotification } = useApp();
  const [language] = useShellLanguage();
  const [locale, setLocale] = useUiLocale();
  const [memesOn, setMemesOn] = useMemesEnabled();
  const t = (kk: string, ru: string) => (language === 'ru' ? ru : kk);

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [isViewProfileOpen, setIsViewProfileOpen] = useState(false);
  const [isAdminVerificationOpen, setIsAdminVerificationOpen] = useState(false);
  const [isAppearanceOpen, setIsAppearanceOpen] = useState(false);
  const [isFounderBdayOpen, setIsFounderBdayOpen] = useState(false);
  const { resolved: activeTheme, setTheme } = useAppearance();
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const isAdmin = isFounderUser(currentUser.email);

  useEffect(() => {
    if (!isMenuOpen) return;
    const onPointer = (e: PointerEvent) => {
      if (!menuRef.current?.contains(e.target as Node) && !triggerRef.current?.contains(e.target as Node)) setIsMenuOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsMenuOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    menuRef.current?.querySelector<HTMLElement>('button')?.focus();
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [isMenuOpen]);

  const handleCopyCode = () => {
    navigator.clipboard?.writeText(currentGroup.inviteCode).catch(() => {});
    setCopiedCode(true);
    addXpNotification(0, `${t('Шақыру коды көшірілді', 'Код приглашения скопирован')}: ${currentGroup.inviteCode}`);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const closeAnd = (fn: () => void) => () => {
    setIsMenuOpen(false);
    fn();
  };

  const handle = `@${currentUser.username?.replace('@', '') || (currentUser.name || 'user').toLowerCase().replace(/[^a-z0-9_]/g, '')}`;

  return (
    <>
      <header className="sq-topbar">
        <button type="button" className="sq-topbar-brand" onClick={() => setActiveTab('dashboard')}>
          <BrandMark />
        </button>

        <div className="sq-topbar-group">
          <span className="sq-topbar-group-name">{currentGroup.name}</span>
          {isAuthenticated && currentGroup.inviteCode && (
            <button type="button" className="sq-code" onClick={handleCopyCode} title={t('Шақыру кодын көшіру', 'Скопировать код приглашения')}>
              <span>{t('Код', 'Код')}</span>
              <strong className="b-num">{currentGroup.inviteCode}</strong>
              {copiedCode ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
              <span className="b-visually-hidden" aria-live="polite">{copiedCode ? t('Көшірілді', 'Скопировано') : ''}</span>
            </button>
          )}
        </div>

        <div className="sq-topbar-meta">
          <button
            type="button"
            className="sq-meta sq-meta--hide-sm"
            style={{
              cursor: 'pointer',
              borderColor: activeTheme === 'newyear' ? '#7cd4ff' : undefined,
              color: activeTheme === 'newyear' ? '#7cd4ff' : undefined,
            }}
            onClick={() => setTheme(activeTheme === 'newyear' ? 'dark' : 'newyear')}
            title={t('❄️ Жаңа жыл 3D тақырыбын қосу/өшіру', '❄️ Вкл/выкл 3D Новогоднюю тему')}
          >
            <Snowflake size={14} aria-hidden="true" />
            <span className="sq-meta--wide">{activeTheme === 'newyear' ? '3D ON' : '❄️ 3D'}</span>
          </button>
          {isAdmin && (
            <button
              type="button"
              className="sq-meta sq-meta--bday"
              style={{
                cursor: 'pointer',
                background: 'linear-gradient(135deg, #ffe074, #e5a832)',
                color: '#161108',
                borderColor: '#ffe074',
                fontWeight: 900,
              }}
              onClick={() => setIsFounderBdayOpen(true)}
              title={t('🎂 Туған күнім', '🎂 Мой ДР')}
            >
              <Cake size={14} aria-hidden="true" />
              <span className="sq-bday-label">{t('🎂 Туған күнім', '🎂 Мой ДР')}</span>
            </button>
          )}
          {isAuthenticated && (
            <>
              {currentGroup.daysUntilUbt > 0 && (
                <span className="sq-meta sq-meta--wide">
                  {t('ҰБТ-ға', 'До ЕНТ')} <strong className="b-num">{currentGroup.daysUntilUbt}</strong> {t('күн', 'дн.')}
                </span>
              )}
              <span className="sq-meta sq-meta--streak" title={t('Күн қатарынан', 'Дней подряд')}>
                <Flame aria-hidden="true" />
                <strong className="b-num">{currentUser.streak}</strong>
                <span className="b-visually-hidden">{t('күн қатарынан', 'дней подряд')}</span>
              </span>
              <span className="sq-meta sq-meta--xp sq-meta--hide-sm">
                <strong className="b-num">{(currentUser.xp ?? 0).toLocaleString()}</strong> XP
              </span>
            </>
          )}

          <div className="sq-account">
            <button
              ref={triggerRef}
              type="button"
              className="sq-account-trigger"
              aria-haspopup="menu"
              aria-expanded={isMenuOpen}
              onClick={() => setIsMenuOpen((open) => !open)}
            >
              <UserAvatar avatar={currentUser.avatar} name={currentUser.name} size="sm" />
              <span className="sq-account-name">{currentUser.name}</span>
              <ChevronDown aria-hidden="true" />
              <span className="b-visually-hidden">{t('Аккаунт мәзірі', 'Меню аккаунта')}</span>
            </button>

            {isMenuOpen && (
              <div ref={menuRef} className="sq-account-menu" role="menu" aria-label={t('Аккаунт', 'Аккаунт')}>
                <button type="button" role="menuitem" className="sq-account-card" onClick={closeAnd(() => setIsViewProfileOpen(true))}>
                  <UserAvatar avatar={currentUser.avatar} name={currentUser.name} size="lg" />
                  <span>
                    <strong>
                      {currentUser.name}
                      <SquadVerificationBadge isVerified={currentUser.isVerified} verificationType={currentUser.verificationType} size="xs" />
                    </strong>
                    <small>{handle}</small>
                    <small>{currentUser.bio || currentUser.statusText || t('ҰБТ-ға дайындық үстінде', 'Готовлюсь к ЕНТ')}</small>
                  </span>
                </button>

                <div className="sq-account-actions">
                  <button type="button" role="menuitem" onClick={closeAnd(() => setIsViewProfileOpen(true))}>
                    <User aria-hidden="true" /> {t('Профиль және PULSE', 'Профиль и PULSE')}
                  </button>
                  <button type="button" role="menuitem" onClick={closeAnd(() => setIsEditProfileOpen(true))}>
                    <Settings aria-hidden="true" /> {t('Профильді өңдеу', 'Редактировать профиль')}
                  </button>
                  <button type="button" role="menuitem" onClick={closeAnd(() => setIsAppearanceOpen(true))}>
                    <Palette aria-hidden="true" /> {t('Безендіру: тақырып, түс', 'Оформление: тема и цвет')}
                  </button>
                  <button type="button" role="menuitem" onClick={closeAnd(() => setActiveTab('admin'))}>
                    <Users aria-hidden="true" /> {t('Сквад және мүшелер', 'Сквад и участники')}
                  </button>
                  {isAdmin && (
                    <>
                      <button type="button" role="menuitem" onClick={closeAnd(() => setIsFounderBdayOpen(true))}>
                        <Cake aria-hidden="true" /> {t('🎂 МОЙ ДЕНЬ РОЖДЕНИЯ (Запуск)', '🎂 МОЙ ДЕНЬ РОЖДЕНИЯ (Запуск)')}
                      </button>
                      <button type="button" role="menuitem" onClick={closeAnd(() => setIsAdminVerificationOpen(true))}>
                        <Crown aria-hidden="true" /> {t('Верификация (Founder)', 'Верификация (Founder)')}
                      </button>
                    </>
                  )}
                </div>

                <p className="sq-account-label">{t('Күйім', 'Мой статус')}</p>
                <div className="sq-segment" role="group" aria-label={t('Күйім', 'Мой статус')}>
                  {(Object.keys(STATUS_COPY) as Array<keyof typeof STATUS_COPY>).map((status) => (
                    <button
                      key={status}
                      type="button"
                      aria-pressed={(currentUser.status as string) === status}
                      onClick={closeAnd(() => updateMyStatus(status as FriendStatus, STATUS_COPY[status].text))}
                    >
                      <span className="b-bubble" data-state={(currentUser.status as string) === status ? 'filled' : 'empty'} aria-hidden="true" />
                      {t(STATUS_COPY[status].kk, STATUS_COPY[status].ru)}
                    </button>
                  ))}
                </div>

                <p className="sq-account-label">{t('Интерфейс тілі', 'Язык интерфейса')}</p>
                <div className="sq-segment sq-segment--langs" role="group" aria-label={t('Интерфейс тілі', 'Язык интерфейса')}>
                  {LOCALES.map(([lang, label]) => (
                    <button key={lang} type="button" lang={lang} translate="no" aria-pressed={locale === lang} onClick={() => setLocale(lang)}>
                      <span className="b-bubble" data-state={locale === lang ? 'filled' : 'empty'} aria-hidden="true" />
                      {label}
                    </button>
                  ))}
                </div>

                <p className="sq-account-label">{t('Мемдер', 'Мемы')}</p>
                <div className="sq-segment" role="group" aria-label={t('Мемдер', 'Мемы')}>
                  {([true, false] as const).map((on) => (
                    <button key={String(on)} type="button" aria-pressed={memesOn === on} onClick={() => setMemesOn(on)}>
                      <span className="b-bubble" data-state={memesOn === on ? 'filled' : 'empty'} aria-hidden="true" />
                      {on ? t('Қосулы', 'Вкл') : t('Өшірулі', 'Выкл')}
                    </button>
                  ))}
                </div>

                <button type="button" role="menuitem" className="sq-logout" onClick={closeAnd(() => logout())}>
                  <LogOut aria-hidden="true" /> {t('Жүйеден шығу', 'Выйти')}
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {isFounderBdayOpen && <FounderAdminTriggerModal onClose={() => setIsFounderBdayOpen(false)} />}
      <React.Suspense fallback={null}>
        {isEditProfileOpen && <UserProfileModal isOpen={isEditProfileOpen} onClose={() => setIsEditProfileOpen(false)} />}
        {isViewProfileOpen && currentUser.id && (
          <CreatorProfileModal
            isOpen={isViewProfileOpen}
            onClose={() => setIsViewProfileOpen(false)}
            creatorId={currentUser.id}
            onSelectPost={() => {
              setIsViewProfileOpen(false);
              setActiveTab('flow');
            }}
          />
        )}
        {isAppearanceOpen && <AppearancePanel language={language} onClose={() => setIsAppearanceOpen(false)} />}
        {isAdminVerificationOpen && (
          <AdminVerificationModal isOpen={isAdminVerificationOpen} onClose={() => setIsAdminVerificationOpen(false)} />
        )}
      </React.Suspense>
    </>
  );
};
