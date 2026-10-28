import React, { useState } from 'react';
import { ArrowLeft, BookOpen, Check, Clapperboard, Copy, Infinity as Forever, ListChecks, Lock, LogIn, MessageCircle, PartyPopper, RefreshCw, Sparkles, Wallet } from 'lucide-react';
import { BrandGlyph } from '../../components/shell/BrandMark';
import { m, spring, useReducedMotion } from '../../design/motion/Motion';
import { LIBRARY_AUTHOR } from './books';
import { libraryStats } from './content';
import { KASPI_NUMBER, LIBRARY_PRICE, copyKaspiNumber, whatsappLink, type LibraryAccess } from './libraryAccess';
import './checkout.css';

/**
 * The library checkout: one price, what you get, and three steps — transfer on
 * Kaspi, send the receipt on WhatsApp, check that access opened.
 */
export function LibraryCheckout({ access, onBack }: { access: LibraryAccess; onBack?: () => void }) {
  const reduce = useReducedMotion();
  const stats = libraryStats();
  const [copied, setCopied] = useState(false);
  const [checking, setChecking] = useState(false);
  const [checked, setChecked] = useState(false);

  const copy = () => {
    copyKaspiNumber();
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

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
          <h2>Кітапхананы толық аш</h2>
          <m.p className="pay-price" initial={reduce ? false : { scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ ...spring.bouncy, delay: reduce ? 0 : 0.15 }}>
            {LIBRARY_PRICE} <span>₸</span>
          </m.p>
          <p className="pay-once">
            <Forever size={16} />
            Бір рет төлейсің — мәңгілікке сенікі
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
          <div className="pay-method" aria-label="Төлем тәсілі">
            <span className="pay-method-icon">
              <Wallet size={20} />
            </span>
            <span>
              <strong>Kaspi аударымы</strong>
              <small>Телефон нөміріне аудару</small>
            </span>
            <Check className="pay-method-tick" size={18} />
          </div>

          <ol className="pay-steps">
            <li>
              <span className="pay-step-num">1</span>
              <div>
                <strong>Kaspi-ге {LIBRARY_PRICE} ₸ аудар</strong>
                <button type="button" className="pay-copy" onClick={copy}>
                  <span>{KASPI_NUMBER}</span>
                  {copied ? <Check size={16} /> : <Copy size={16} />}
                  <em>{copied ? 'Көшірілді' : 'Көшіру'}</em>
                </button>
              </div>
            </li>
            <li>
              <span className="pay-step-num">2</span>
              <div>
                <strong>Чекті WhatsApp-қа жібер</strong>
                <a className="pay-btn pay-btn-wa" href={whatsappLink(access.email)} target="_blank" rel="noreferrer">
                  <MessageCircle size={18} />
                  Чекті жіберу
                </a>
              </div>
            </li>
            <li>
              <span className="pay-step-num">3</span>
              <div>
                <strong>Рұқсат ашылғанын тексер</strong>
                <button type="button" className="pay-btn pay-btn-main" onClick={check} disabled={checking}>
                  <RefreshCw size={18} className={checking ? 'pay-spin' : undefined} />
                  {checking ? 'Тексеріп жатырмыз…' : 'Тексеру'}
                </button>
                {checked && access.status === 'locked' && (
                  <p className="pay-wait">Әзірге ашылмады. Админ чекті көрген соң аккаунтыңды ашады — кейін тағы тексер.</p>
                )}
              </div>
            </li>
          </ol>

          <p className="pay-fine">
            Төлем осы аккаунтқа байланады: <b>{access.email ?? 'аккаунтың'}</b>. Админ рұқсатты қолмен ашады.
          </p>
        </m.div>
      )}

      <footer className="pay-foot">
        <BrandGlyph size={14} />© 2026 ҰБТ SQUAD · Автор: {LIBRARY_AUTHOR}
      </footer>
    </section>
  );
}
