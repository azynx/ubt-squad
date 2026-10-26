import React, { useEffect, useRef, useState } from 'react';
import { Bookmark, Menu, UserCheck, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { UserAvatar } from './common/UserAvatar';
import { NAV_GROUPS, TAB_BAR, isNavItemActive, useShellLanguage, type NavItem } from './shell/navigation';
import { BrandMark } from './shell/BrandMark';

const CreatorProfileModal = React.lazy(() => import('./flow/CreatorProfileModal').then(m => ({ default: m.CreatorProfileModal })));
const FollowersListModal = React.lazy(() => import('./flow/FollowersListModal').then(m => ({ default: m.FollowersListModal })));

export const Sidebar: React.FC = () => {
  const { activeTab, setActiveTab, mistakes, challenges, currentUser } = useApp();
  const [language] = useShellLanguage();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isFollowersOpen, setIsFollowersOpen] = useState(false);
  const [profileId, setProfileId] = useState<string | null>(null);
  const menuRef = useRef<HTMLDialogElement>(null);
  const menuTrigger = useRef<HTMLButtonElement>(null);
  const t = (kk: string, ru: string) => (language === 'ru' ? ru : kk);

  const counters = {
    mistakes: mistakes.filter((m) => !(m as { resolved?: boolean }).resolved).length,
    challenges: challenges.filter((c) => c.status === 'pending').length,
  };

  useEffect(() => {
    const dialog = menuRef.current;
    if (!dialog) return;
    if (isMenuOpen && !dialog.open) dialog.showModal();
    if (!isMenuOpen && dialog.open) {
      dialog.close();
      menuTrigger.current?.focus();
    }
  }, [isMenuOpen]);

  const go = (tabId: string) => {
    setIsMenuOpen(false);
    setActiveTab(tabId);
    document.getElementById('sq-main')?.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  };

  const openMyProfile = () => {
    setIsMenuOpen(false);
    setProfileId(currentUser.id || null);
    setIsProfileOpen(true);
  };

  const renderItem = (item: NavItem, variant: 'rail' | 'sheet') => {
    const Icon = item.icon;
    const active = isNavItemActive(item, activeTab);
    const count = item.counter ? counters[item.counter] : 0;
    return (
      <li key={item.id}>
        <button
          type="button"
          id={variant === 'rail' ? `nav-item-${item.id}` : undefined}
          className="sq-nav-item"
          aria-current={active ? 'page' : undefined}
          onClick={() => go(item.id)}
        >
          <span className="b-bubble sq-nav-bubble" data-state={active ? 'filled' : 'empty'} aria-hidden="true" />
          <Icon className="sq-nav-icon" aria-hidden="true" />
          <span className="sq-nav-label">{t(item.kk, item.ru)}</span>
          {count > 0 && (
            <span className="sq-nav-count b-num" aria-label={t(`${count} жаңа`, `${count} новых`)}>
              {count}
            </span>
          )}
        </button>
      </li>
    );
  };

  const groups = (variant: 'rail' | 'sheet') =>
    NAV_GROUPS.map((group) => (
      <div className="sq-nav-group" key={group.id}>
        {group.kk && <p className="sq-nav-heading">{t(group.kk, group.ru)}</p>}
        <ul>{group.items.map((item) => renderItem(item, variant))}</ul>
      </div>
    ));

  return (
    <>
      {/* Desktop rail */}
      <aside className="sq-rail" aria-label={t('Негізгі навигация', 'Основная навигация')}>
        <button type="button" className="sq-rail-brand" onClick={() => go('dashboard')} aria-label="ҰБТ SQUAD — басты бет">
          <BrandMark />
        </button>
        <nav className="sq-rail-nav">{groups('rail')}</nav>
        <p className="sq-rail-motto">{t('Өзің түсін. Бірге өс.', 'Пойми сам. Расти вместе.')}</p>
      </aside>

      {/* Mobile tab bar */}
      <nav className="sq-tabbar" aria-label={t('Негізгі бөлімдер', 'Основные разделы')}>
        {TAB_BAR.map((item) => {
          const Icon = item.icon;
          const active = !isMenuOpen && isNavItemActive(item, activeTab);
          return (
            <button
              key={item.id}
              type="button"
              id={`mobile-nav-${item.id}`}
              className="sq-tab"
              aria-current={active ? 'page' : undefined}
              onClick={() => go(item.id)}
            >
              <Icon aria-hidden="true" />
              <span>{t(item.kk, item.ru)}</span>
            </button>
          );
        })}
        <button
          ref={menuTrigger}
          type="button"
          id="mobile-nav-menu"
          className="sq-tab"
          aria-haspopup="dialog"
          aria-expanded={isMenuOpen}
          onClick={() => setIsMenuOpen(true)}
        >
          <Menu aria-hidden="true" />
          <span>{t('Мәзір', 'Меню')}</span>
        </button>
      </nav>

      {/* Mobile full menu */}
      <dialog
        ref={menuRef}
        className="sq-sheet"
        aria-label={t('Барлық бөлімдер', 'Все разделы')}
        onCancel={(e) => {
          e.preventDefault();
          setIsMenuOpen(false);
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) setIsMenuOpen(false);
        }}
      >
        <div className="sq-sheet-inner">
          <div className="sq-sheet-head">
            <button type="button" className="sq-sheet-me" onClick={openMyProfile}>
              <UserAvatar avatar={currentUser.avatar} name={currentUser.name} size="md" />
              <span>
                <strong>{currentUser.name}</strong>
                <small className="b-num">{(currentUser.xp ?? 0).toLocaleString()} XP · {t('Профиль', 'Профиль')} →</small>
              </span>
            </button>
            <button type="button" className="sq-icon-btn" onClick={() => setIsMenuOpen(false)} aria-label={t('Жабу', 'Закрыть')}>
              <X aria-hidden="true" />
            </button>
          </div>
          <nav className="sq-sheet-nav">
            {groups('sheet')}
            <div className="sq-nav-group">
              <p className="sq-nav-heading">FLOW</p>
              <ul>
                <li>
                  <button type="button" className="sq-nav-item" onClick={openMyProfile}>
                    <span className="b-bubble sq-nav-bubble" data-state="empty" aria-hidden="true" />
                    <Bookmark className="sq-nav-icon" aria-hidden="true" />
                    <span className="sq-nav-label">{t('Сақталған PULSE', 'Сохранённые PULSE')}</span>
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    className="sq-nav-item"
                    onClick={() => {
                      setIsMenuOpen(false);
                      setIsFollowersOpen(true);
                    }}
                  >
                    <span className="b-bubble sq-nav-bubble" data-state="empty" aria-hidden="true" />
                    <UserCheck className="sq-nav-icon" aria-hidden="true" />
                    <span className="sq-nav-label">{t('Жазылымдар', 'Подписки')}</span>
                  </button>
                </li>
              </ul>
            </div>
          </nav>
        </div>
      </dialog>

      <React.Suspense fallback={null}>
        {isProfileOpen && currentUser.id && (
          <CreatorProfileModal
            isOpen={isProfileOpen}
            onClose={() => setIsProfileOpen(false)}
            creatorId={profileId || currentUser.id}
            onSelectPost={() => {
              setIsProfileOpen(false);
              setActiveTab('flow');
            }}
          />
        )}
        {isFollowersOpen && currentUser.id && (
          <FollowersListModal
            isOpen={isFollowersOpen}
            onClose={() => setIsFollowersOpen(false)}
            userId={currentUser.id}
            userName={currentUser.name || ''}
            initialTab="following"
            onSelectCreator={(creatorId: string) => {
              setIsFollowersOpen(false);
              setProfileId(creatorId);
              setIsProfileOpen(true);
            }}
          />
        )}
      </React.Suspense>
    </>
  );
};
