import React, { useEffect } from 'react';
import { ArrowRight, Check, Sparkles, X } from 'lucide-react';
import { PLATFORM_UPDATES, markLatestUpdateSeen, type PlatformUpdate } from './updates';
import './whatsNew.css';

export function WhatsNewModal({
  language,
  onNavigate,
  onClose,
}: {
  language: 'kk' | 'ru';
  onNavigate: (tab: string) => void;
  onClose: () => void;
}) {
  const t = (b: { kk: string; ru: string }) => (language === 'ru' ? b.ru : b.kk);
  const latest = PLATFORM_UPDATES[0];
  const previous = PLATFORM_UPDATES.slice(1);

  useEffect(() => {
    markLatestUpdateSeen();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
    };
  }, [onClose]);

  const openFeature = (u: PlatformUpdate) => {
    markLatestUpdateSeen();
    onClose();
    if (u.ctaTab) onNavigate(u.ctaTab);
  };

  return (
    <div className="wn-backdrop" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div
        className="wn-modal"
        role="dialog"
        aria-modal="true"
        aria-label={language === 'ru' ? 'Что нового на платформе' : 'Платформадағы жаңартулар'}
        style={{ '--wn-accent': latest.accent } as React.CSSProperties}
      >
        <header className="wn-head">
          <div className="wn-head-title">
            <span className="wn-kicker">
              <Sparkles size={14} aria-hidden="true" />
              {language === 'ru' ? 'Что нового в UBT SQUAD' : 'UBT SQUAD жаңартулары'}
            </span>
            <h2>{language === 'ru' ? 'Последние обновления' : 'Соңғы жаңартулар'}</h2>
          </div>
          <button
            type="button"
            className="wn-close"
            onClick={onClose}
            aria-label={language === 'ru' ? 'Закрыть' : 'Жабу'}
          >
            <X size={20} />
          </button>
        </header>

        <div className="wn-scroll">
          {/* Featured Latest Release */}
          <article className="wn-featured">
            <div className="wn-meta">
              <span className="wn-badge">{latest.version} · {t(latest.badge)}</span>
              <time>{t(latest.date)}</time>
            </div>

            <h3>{t(latest.title)}</h3>
            <p className="wn-summary">{t(latest.summary)}</p>

            {!!latest.stats?.length && (
              <div className="wn-stats">
                {latest.stats.map((st, i) => (
                  <div key={i} className="wn-stat">
                    <strong>{st.value}</strong>
                    <span>{t(st.label)}</span>
                  </div>
                ))}
              </div>
            )}

            <ul className="wn-highlights">
              {latest.highlights.map((h, i) => (
                <li key={i}>
                  <span className="wn-emoji" aria-hidden="true">{h.emoji}</span>
                  <div>
                    <strong>{t(h.title)}</strong>
                    <p>{t(h.text)}</p>
                  </div>
                </li>
              ))}
            </ul>

            <div className="wn-actions">
              {latest.ctaTab && latest.ctaLabel && (
                <button type="button" className="wn-cta" onClick={() => openFeature(latest)}>
                  <span>{t(latest.ctaLabel)}</span>
                  <ArrowRight size={18} aria-hidden="true" />
                </button>
              )}
              <button type="button" className="wn-dismiss" onClick={onClose}>
                <Check size={16} aria-hidden="true" />
                <span>{language === 'ru' ? 'Понятно, круто!' : 'Түсінікті, керемет!'}</span>
              </button>
            </div>
          </article>

          {/* Previous Releases Timeline */}
          {previous.length > 0 && (
            <section className="wn-history" aria-label={language === 'ru' ? 'История обновлений' : 'Алдыңғы жаңартулар'}>
              <span className="wn-history-label">
                {language === 'ru' ? 'Предыдущие обновления' : 'Алдыңғы жаңартулар'}
              </span>
              <div className="wn-timeline">
                {previous.map((u) => (
                  <article key={u.id} className="wn-item" style={{ '--wn-item-accent': u.accent } as React.CSSProperties}>
                    <div className="wn-item-head">
                      <span className="wn-item-ver">{u.version} · {t(u.badge)}</span>
                      <time>{t(u.date)}</time>
                    </div>
                    <h4>{t(u.title)}</h4>
                    <p>{t(u.summary)}</p>
                    <ul className="wn-item-list">
                      {u.highlights.map((h, k) => (
                        <li key={k}>
                          <span aria-hidden="true">{h.emoji}</span>
                          <span><b>{t(h.title)}</b> — {t(h.text)}</span>
                        </li>
                      ))}
                    </ul>
                    {u.ctaTab && u.ctaLabel && (
                      <button type="button" className="wn-item-link" onClick={() => openFeature(u)}>
                        {t(u.ctaLabel)} <ArrowRight size={14} aria-hidden="true" />
                      </button>
                    )}
                  </article>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
