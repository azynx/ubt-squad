import React, { useEffect, useRef } from 'react';
import { Check, X } from 'lucide-react';
import { useAppearance, type AccentChoice, type LightBg, type RevealOrigin, type ThemeChoice } from './theme';
import './appearance.css';

type Lang = 'kk' | 'ru';

interface Swatch {
  bg: string;
  rail: string;
  card: string;
  text: string;
  muted: string;
  stars?: boolean;
  /** Torn navy paper strips (light theme). */
  torn?: boolean;
}

const THEME_OPTIONS: Array<{ id: ThemeChoice; kk: string; ru: string; noteKk: string; noteRu: string; swatch: Swatch }> = [
  {
    id: 'newyear', kk: '❄️ Жаңа жыл 3D', ru: '❄️ Новогодняя 3D', noteKk: 'Тірі қар, солтүстік шұғыла · әдепкі', noteRu: '3D-снегопад, северное сияние и огни · по умолчанию',
    swatch: { bg: 'radial-gradient(120% 80% at 15% 0%, #14635d, transparent 58%), radial-gradient(90% 70% at 88% 12%, #6d4714, transparent 52%), #07131d', rail: '#0b1c2a', card: '#11273a', text: '#f0f8ff', muted: '#97bed6', stars: true },
  },
  {
    id: 'gold', kk: '👑 Алтын Founder · Glass', ru: '👑 Золото Основателя · Glass', noteKk: 'Жылы обсидиан-янтарь әйнек + сұйық алтын', noteRu: 'Тёплое янтарное стекло + жидкое золото',
    swatch: { bg: 'radial-gradient(115% 85% at 80% 10%, #a57242, transparent 58%), radial-gradient(90% 80% at 12% 85%, #6a4a33, transparent 58%), #1e1611', rail: 'rgba(42,30,22,0.85)', card: 'rgba(250,243,234,0.18)', text: '#fcf7f0', muted: '#d4bfa6' },
  },
  {
    id: 'auto', kk: 'Жүйе бойынша', ru: 'Как в системе', noteKk: 'Құрылғыға қарай ақ не қараңғы', noteRu: 'Светлая или тёмная по устройству',
    swatch: { bg: 'linear-gradient(135deg, #eeebe4 0 50%, #121212 50% 100%)', rail: 'transparent', card: 'rgb(128 128 128 / 0.35)', text: '#8a857c', muted: '#8a857c' },
  },
  {
    id: 'dark', kk: 'Қараңғы', ru: 'Тёмная', noteKk: 'Классикалық түнгі дәптер', noteRu: 'Классическая ночная тетрадь',
    swatch: { bg: '#121212', rail: '#1a1a1a', card: '#232323', text: '#f5f2ea', muted: '#a09a90' },
  },
  {
    id: 'light', kk: 'Ақ', ru: 'Светлая', noteKk: 'Анимациясы бар 5 фон: қағаз, бұлт, мәрмәр…', noteRu: '5 живых фонов: бумага, облака, мрамор…',
    swatch: { bg: '#eeebe4', rail: '#faf9f6', card: '#faf9f6', text: '#25231f', muted: '#5f5a51', torn: true },
  },
  {
    id: 'focus', kk: 'Фокус', ru: 'Фокус', noteKk: 'Тыныш түстер, ірі мәтін, анимациясыз', noteRu: 'Спокойные цвета, крупный текст, без анимаций',
    swatch: { bg: '#f6f1e7', rail: '#efe9dc', card: '#e9e2d3', text: '#221e19', muted: '#5a5348' },
  },
  {
    id: 'galaxy', kk: 'Галактика', ru: 'Галактика', noteKk: 'Түнгі ғарыш, жұмсақ жұлдыздар', noteRu: 'Ночной космос, мягкие звёзды',
    swatch: { bg: 'radial-gradient(120% 90% at 90% 0%, #3b2a8c, transparent 60%), #0b0d26', rail: '#121539', card: '#1a1d48', text: '#eef0ff', muted: '#a2a7d6', stars: true },
  },
];

/** Centre of the pressed option: the new look grows from there. */
const originOf = (e: React.MouseEvent<HTMLElement>): RevealOrigin => {
  const r = e.currentTarget.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
};

const BG_OPTIONS: Array<{ id: LightBg; kk: string; ru: string }> = [
  { id: 'paper', kk: 'Қағаз', ru: 'Бумага' },
  { id: 'clouds', kk: 'Бұлттар', ru: 'Облака' },
  { id: 'marble', kk: 'Мәрмәр', ru: 'Мрамор' },
  { id: 'silk', kk: 'Жібек', ru: 'Шёлк' },
  { id: 'classic', kk: 'Классика', ru: 'Классика' },
];

const ACCENT_OPTIONS: Array<{ id: AccentChoice; kk: string; ru: string; color: string }> = [
  { id: 'yellow', kk: 'Сары', ru: 'Жёлтый', color: '#ffe14d' },
  { id: 'pink', kk: 'Қызғылт', ru: 'Розовый', color: '#ff7ac6' },
  { id: 'blue', kk: 'Көк', ru: 'Голубой', color: '#7cb7ff' },
  { id: 'violet', kk: 'Күлгін', ru: 'Сиреневый', color: '#b89cff' },
  { id: 'orange', kk: 'Қызғылт сары', ru: 'Оранжевый', color: '#ff8a3d' },
  { id: 'mint', kk: 'Жалбыз', ru: 'Мятный', color: '#5fe0cf' },
];

function ThemePreview({ swatch, accent }: { swatch: Swatch; accent: string }) {
  return (
    <span className="ap-preview" style={{ background: swatch.bg }} aria-hidden="true">
      {swatch.stars && <span className="ap-preview-stars" />}
      {swatch.torn && <span className="ap-preview-torn" />}
      <span className="ap-preview-rail" style={{ background: swatch.rail }}>
        <i style={{ background: accent }} />
        <i style={{ background: swatch.muted }} />
        <i style={{ background: swatch.muted }} />
      </span>
      <span className="ap-preview-body">
        <b style={{ background: swatch.text }} />
        <s style={{ background: swatch.muted }} />
        <span className="ap-preview-card" style={{ background: swatch.card }}>
          <em style={{ background: accent }} />
          <s style={{ background: swatch.muted }} />
        </span>
      </span>
    </span>
  );
}

export function AppearancePanel({ language, onClose }: { language: Lang; onClose: () => void }) {
  const { theme, resolved, accent, bg, setTheme, setAccent, update } = useAppearance();
  const t = (kk: string, ru: string) => (language === 'ru' ? ru : kk);
  const dialogRef = useRef<HTMLDivElement>(null);
  const accentColor = ACCENT_OPTIONS.find((a) => a.id === accent)?.color ?? '#ffe14d';

  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    dialogRef.current?.querySelector<HTMLElement>('[aria-checked="true"]')?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeRef.current();
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      previous?.focus?.();
    };
  }, []);

  // Arrow keys move between options of one radio group.
  const onRadioKeys = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.key)) return;
    const items = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="radio"]'));
    const i = items.indexOf(document.activeElement as HTMLButtonElement);
    if (i < 0) return;
    e.preventDefault();
    const next = items[(i + (e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length];
    next.focus();
    next.click();
  };

  return (
    <div className="ap-overlay" onPointerDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={dialogRef} className="ap-dialog" role="dialog" aria-modal="true" aria-labelledby="ap-title">
        <header className="ap-head">
          <h2 id="ap-title">{t('Безендіру', 'Оформление')}</h2>
          <button type="button" className="ap-close" onClick={onClose} aria-label={t('Жабу', 'Закрыть')}>
            <X aria-hidden="true" />
          </button>
        </header>

        <p className="ap-label" id="ap-theme-label">
          {t('Тақырып', 'Тема')}
          <button
            type="button"
            style={{
              marginLeft: 10,
              padding: '4px 10px',
              borderRadius: 999,
              border: '1px solid rgba(255,224,116,0.45)',
              background: 'rgba(255,224,116,0.14)',
              color: 'var(--b-yellow-fg, #ffe074)',
              fontSize: 11,
              fontWeight: 800,
              cursor: 'pointer',
            }}
            onClick={() => {
              window.dispatchEvent(new Event('ubt-summon-santa'));
              onClose();
            }}
          >
            🎅 {t('3D Сантаны шақыру', 'Вызвать 3D Санту')}
          </button>
        </p>
        <div className="ap-themes" role="radiogroup" aria-labelledby="ap-theme-label" onKeyDown={onRadioKeys}>
          {THEME_OPTIONS.map((option) => {
            const active = theme === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={active}
                tabIndex={active ? 0 : -1}
                className="ap-theme"
                onClick={(e) => setTheme(option.id, originOf(e))}
              >
                <ThemePreview swatch={option.swatch} accent={accentColor} />
                <span className="ap-theme-copy">
                  <strong>
                    {t(option.kk, option.ru)}
                    {active && <Check aria-hidden="true" />}
                  </strong>
                  <small>{t(option.noteKk, option.noteRu)}</small>
                </span>
              </button>
            );
          })}
        </div>

        <p className="ap-label" id="ap-bg-label">{t('Ақ тақырыптың фоны', 'Фон светлой темы')}</p>
        <div className="ap-bgs" role="radiogroup" aria-labelledby="ap-bg-label" onKeyDown={onRadioKeys}>
          {BG_OPTIONS.map((option) => {
            const active = resolved === 'light' && bg === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={active}
                tabIndex={active || (resolved !== 'light' && option.id === bg) ? 0 : -1}
                className="ap-bg"
                onClick={(e) => update({ bg: option.id, theme: resolved !== 'light' ? 'light' : undefined }, originOf(e))}
              >
                <span className={`ap-bg-thumb ap-bg-thumb--${option.id}`} aria-hidden="true">
                  {option.id === 'paper' && <span className="ap-preview-torn" />}
                  {active && <Check />}
                </span>
                <span className="ap-bg-name">{t(option.kk, option.ru)}</span>
              </button>
            );
          })}
        </div>

        <p className="ap-label" id="ap-accent-label">{t('Акцент түсі', 'Цвет акцента')}</p>
        <div className="ap-accents" role="radiogroup" aria-labelledby="ap-accent-label" onKeyDown={onRadioKeys}>
          {ACCENT_OPTIONS.map((option) => {
            const active = accent === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={active}
                tabIndex={active ? 0 : -1}
                className="ap-accent"
                title={t(option.kk, option.ru)}
                onClick={(e) => setAccent(option.id, originOf(e))}
              >
                <span className="ap-accent-dot" style={{ background: option.color }} aria-hidden="true">
                  {active && <Check />}
                </span>
                <span className="ap-accent-name">{t(option.kk, option.ru)}</span>
              </button>
            );
          })}
        </div>

        <p className="ap-hint">{t('Таңдау осы құрылғыда сақталады.', 'Выбор сохраняется на этом устройстве.')}</p>
      </div>
    </div>
  );
}

export default AppearancePanel;
