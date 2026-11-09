import React, { useState } from 'react';
import { ArrowLeft, BookOpen, Clapperboard, Crown, Infinity as Forever, ListChecks, Lock, LogIn, PartyPopper, RefreshCw, Sparkles } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { BrandGlyph } from '../../components/shell/BrandMark';
import { m, spring, useReducedMotion } from '../../design/motion/Motion';
import { LIBRARY_AUTHOR } from './books';
import { libraryStats } from './content';
import type { LibraryAccess } from './libraryAccess';
import './checkout.css';

/**
 * The library checkout: one price, what you get, and three steps — transfer on
 * Kaspi, send the receipt on WhatsApp, check that access opened.
 */
export function LibraryCheckout({ access, onBack }: { access: LibraryAccess; onBack?: () => void }) {
  const reduce = useReducedMotion();
  const stats = libraryStats();
  const { setActiveTab } = useApp();
  const [checking, setChecking] = useState(false);
  const [checked, setChecked] = useState(false);

  const check = () => {
    setChecking(true);
    access.refresh();
    // The hook re-reads access; if it opens, this page is replaced by the topic.
    setTimeout(() => {
      setChecking(false);
      setChecked(true);
    }, 1600);
  };

  const perks = [
    { icon: <BookOpen size={18} />, text: `${stats.topics} дайын тақырып: карта, фото, уақыт сызығы` },
    { icon: <ListChecks size={18} />, text: `${stats.tasks} тапсырма A, B, C деңгейлерімен` },
    { icon: <Clapperboard size={18} />, text: `${stats.comics} комикс-қайталау, қазақша және орысша` },
    { icon: <Sparkles size={18} />, text: 'Жаңа тақырыптар мен кітаптар — қосымша ақысыз' },
  ];

  const appear = (i: number) => ({
    initial: reduce ? false : { opacity: 0, y: 16 },
    animate: { opacity: 1, y: 0 },
    transition: { ...spring.soft, delay: reduce ? 0 : 0.08 * i },
  });

  return (
    <section className="lb-page pay" aria-label="Кітапхананы ашу">
      {onBack && (
        <button type="button" className="lb-back" onClick={onBack}>
          <ArrowLeft size={16} />
          Мазмұнға оралу
        </button>
      )}

      <m.div className="pay-card" {...appear(0)}>
        <div className="pay-hero">
          <span className="pay-badge">
            <Lock size={13} />
            Ерте қолжетімділік
          </span>
          <h2>Кітапхана Pro-да ашық</h2>
          <m.p className="pay-price" initial={reduce ? false : { scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ ...spring.bouncy, delay: reduce ? 0 : 0.15 }}>
            2 490 <span>₸ / ай</span>
          </m.p>
          <p className="pay-once">
            <Forever size={16} />
            Pro-мен бірге: пробный ҰБТ, толық талдау, шексіз тренажерлер
          </p>
        </div>

        <ul className="pay-perks">
          {perks.map((p, i) => (
            <m.li key={p.text} {...appear(i + 1)}>
              <span className="pay-perk-icon">{p.icon}</span>
              {p.text}
            </m.li>
          ))}
        </ul>
      </m.div>

      {access.status === 'open' ? (
        <m.div className="pay-card pay-guest pay-done" {...appear(3)}>
          <PartyPopper size={24} />
          <div>
            <strong>Кітапхана ашық!</strong>
            <p>Кез келген тақырып пен комиксті аша бер. Сәттілік, ҰБТ-да кездесеміз!</p>
          </div>
        </m.div>
      ) : access.status === 'guest' ? (
        <m.div className="pay-card pay-guest" {...appear(3)}>
          <LogIn size={22} />
          <div>
            <strong>Алдымен аккаунтыңа кір</strong>
            <p>Төлем аккаунтыңа байланады: кірген соң осы бетке орал.</p>
          </div>
        </m.div>
      ) : (
        <m.div className="pay-card" {...appear(3)}>
          <ol className="pay-steps">
            <li>
              <span className="pay-step-num">1</span>
              <div>
                <strong>Pro жазылымын таңда</strong>
                <button type="button" className="pay-btn pay-btn-main" onClick={() => setActiveTab('subscription')}>
                  <Crown size={18} />
                  Тарифтерді көру
                </button>
              </div>
            </li>
            <li>
              <span className="pay-step-num">2</span>
              <div>
                <strong>Pro қосылған соң кітапхана өзі ашылады</strong>
                <button type="button" className="pay-btn" onClick={check} disabled={checking}>
                  <RefreshCw size={18} className={checking ? 'pay-spin' : undefined} />
                  {checking ? 'Тексеріп жатырмыз…' : 'Тексеру'}
                </button>
                {checked && access.status === 'locked' && <p className="pay-wait">Әзірге ашылмады. Pro төлемі расталған соң қайта тексер.</p>}
              </div>
            </li>
          </ol>
          <p className="pay-fine">Бұрын кітапханаға бөлек төлегендердің рұқсаты сақталады.</p>
        </m.div>
      )}

      <footer className="pay-foot">
        <BrandGlyph size={14} />© 2026 ҰБТ SQUAD · Автор: {LIBRARY_AUTHOR}
      </footer>
    </section>
  );
}
