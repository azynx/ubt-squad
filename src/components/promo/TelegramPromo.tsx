import React, { useState } from 'react';
import { Send, X } from 'lucide-react';
import logo from '../../assets/brand/iqlab-history.jpg';
import './promo.css';

export const TELEGRAM_CHANNEL = 'https://t.me/iqlab4u';
const HIDE_KEY = 'ubt-tg-promo-hidden-until';

const hiddenNow = () => {
  try { return Number(localStorage.getItem(HIDE_KEY) ?? 0) > Date.now(); } catch { return false; }
};

/** Announcement card for our Telegram channel; a tap opens the channel. Can be hidden for a week. */
export function TelegramPromo({ compact = false }: { compact?: boolean }) {
  const [hidden, setHidden] = useState(hiddenNow);
  if (hidden) return null;
  const hide = () => {
    try { localStorage.setItem(HIDE_KEY, String(Date.now() + 7 * 864e5)); } catch { /* storage blocked: hidden until reload */ }
    setHidden(true);
  };
  return (
    <aside className="tg-promo" data-compact={compact || undefined} aria-label="Біздің Telegram арнамыз">
      <a className="tg-promo-link" href={TELEGRAM_CHANNEL} target="_blank" rel="noreferrer">
        <img className="tg-promo-logo" src={logo} alt="IQ LAB History" width={64} height={64} loading="lazy" />
        <span className="tg-promo-text">
          <small>Біздің Telegram арна · @iqlab4u</small>
          <strong>IQ LAB · @iqlab4u</strong>
          <span>ҰБТ-ға арналған басты Telegram арнамыз @iqlab4u. Жазыл да, жаңа разборларды бірінші болып көр!</span>
        </span>
        <span className="tg-promo-btn"><Send size={16} aria-hidden="true" />Арнаға кіру</span>
      </a>
      <button type="button" className="tg-promo-x" onClick={hide} aria-label="Хабарландыруды жасыру"><X size={16} /></button>
    </aside>
  );
}
