// "Моя Легенда SQUAD 2026" — Spotify Wrapped-style 4-slide interactive story + 1080x1920 PNG Stories card download!
import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Download, Sparkles, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useShellLanguage } from '../../components/shell/navigation';

export const SquadWrappedModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { currentUser } = useApp();
  const [language] = useShellLanguage();
  const t = (kk: string, ru: string) => (language === 'ru' ? ru : kk);
  const [slide, setSlide] = useState(0);

  const stats = useMemo(() => {
    const xp = Number(currentUser.xp) || 1250;
    const streak = Math.max(1, Number(currentUser.streak) || 3);
    const estScore = Math.min(140, Math.max(94, 96 + Math.floor(xp / 180) + Math.min(14, streak * 2)));
    const archetype =
      xp >= 3000
        ? { titleKk: 'Алтын Грант Стратегі 👑', titleRu: 'Золотой Стратег Гранта 👑', code: 'APEX · TOP 3%' }
        : xp >= 1000
          ? { titleKk: 'Түнгі ҰБТ Снайпері ⚡', titleRu: 'Ночной Снайпер ЕНТ ⚡', code: 'ELITE · TOP 10%' }
          : { titleKk: 'Жас SQUAD Батыры 🔥', titleRu: 'Восходящий Батыр SQUAD 🔥', code: 'RISING · 2026' };
    return { xp, streak, estScore, archetype, name: currentUser.name || 'SQUAD Студент' };
  }, [currentUser]);

  const slides = [
    {
      kicker: 'FOUNDER’S BIRTHDAY EDITION · 01 / 04',
      bg: 'radial-gradient(120% 90% at 85% 10%, rgba(243,201,105,0.38), transparent 58%), linear-gradient(160deg, #17120a, #0b0907)',
      title: t(`Сәлем, ${stats.name}!`, `Привет, ${stats.name}!`),
      big: stats.archetype.code,
      body: t(
        `Сенің платформадағы архетипің: ${stats.archetype.titleKk}. Сен ҰБТ SQUAD тарихының бір бөлігісің!`,
        `Твой архетип на платформе: ${stats.archetype.titleRu}. Ты часть истории ҰБТ SQUAD!`,
      ),
    },
    {
      kicker: 'ТВОЯ ЭНЕРГИЯ · 02 / 04',
      bg: 'radial-gradient(120% 90% at 15% 15%, rgba(94,242,198,0.34), transparent 58%), linear-gradient(160deg, #091d1d, #070d12)',
      title: t('Тәртіп пен отты стрик', 'Дисциплина и огненный стрик'),
      big: `${stats.xp.toLocaleString()} XP`,
      body: t(
        `Қатарынан ${stats.streak} күн дайындық! Әр тест пен СТ сені арманыңдағы университетке жақындатады.`,
        `${stats.streak} дн. подряд в строю! Каждый тест и сдача СТ приближают тебя к заветному гранту.`,
      ),
    },
    {
      kicker: 'ПРОГНОЗ ГРАНТА 2026 · 03 / 04',
      bg: 'radial-gradient(120% 90% at 85% 85%, rgba(124,212,255,0.34), transparent 58%), linear-gradient(160deg, #0b192b, #080c14)',
      title: t('Сенің әлеуетті ҰБТ траекторияң', 'Твоя траектория ЕНТ 2026'),
      big: `${stats.estScore} / 140`,
      body: t(
        'Осы қарқынмен 16 пән конспектісі + СТ Куратор арқылы 125–140 балл алуға барлық мүмкіндігің бар!',
        'С этим темпом, 16 предметами и СТ Куратором у тебя есть все шансы пробить 125–140 баллов!',
      ),
    },
    {
      kicker: 'ПЕЧАТЬ ОСНОВАТЕЛЯ · 04 / 04',
      bg: 'radial-gradient(110% 80% at 50% 20%, rgba(255,214,102,0.42), transparent 62%), linear-gradient(160deg, #21180b, #0d0a06)',
      title: t('Туған күн карточкаң дайын! 🎂', 'Твоя карточка для Stories готова! 🎂'),
      big: '👑 OVR 100',
      body: t(
        'Төмендегі батырманы басып, Instagram Stories / TikTok-қа арналған 1080×1920 карточканы жүктеп ал да, @ubtsquad белгіле!',
        'Нажми кнопку ниже, скачай стильную 1080×1920 карточку для Instagram Stories / TikTok и поделись с друзьями!',
      ),
    },
  ];

  const downloadStoryPng = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1920;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Obsidian & Champagne Gold Story Background
    const bg = ctx.createLinearGradient(0, 0, 1080, 1920);
    bg.addColorStop(0, '#1c150a');
    bg.addColorStop(0.5, '#0f0d0a');
    bg.addColorStop(1, '#081722');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1080, 1920);

    // Glows
    const g1 = ctx.createRadialGradient(840, 320, 20, 840, 320, 560);
    g1.addColorStop(0, 'rgba(243,201,105,0.45)');
    g1.addColorStop(1, 'transparent');
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, 1080, 1920);

    const g2 = ctx.createRadialGradient(220, 1520, 20, 220, 1520, 540);
    g2.addColorStop(0, 'rgba(94,242,198,0.28)');
    g2.addColorStop(1, 'transparent');
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, 1080, 1920);

    // Royal Frame
    ctx.strokeStyle = 'rgba(243,201,105,0.55)';
    ctx.lineWidth = 6;
    ctx.strokeRect(56, 56, 968, 1808);

    // Header
    ctx.fillStyle = '#f3c969';
    ctx.font = '800 34px Manrope, sans-serif';
    ctx.fillText('ҰБТ SQUAD · FOUNDER’S BIRTHDAY DROP 2026', 110, 180);

    ctx.fillStyle = '#ffffff';
    ctx.font = '800 78px Unbounded, Manrope, sans-serif';
    ctx.fillText('МОЯ ЛЕГЕНДА', 110, 320);
    ctx.fillStyle = '#f3c969';
    ctx.fillText('SQUAD ’26', 110, 415);

    // Student Name Box
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fillRect(110, 500, 860, 240);
    ctx.strokeStyle = 'rgba(243,201,105,0.4)';
    ctx.lineWidth = 3;
    ctx.strokeRect(110, 500, 860, 240);

    ctx.fillStyle = '#b9ab92';
    ctx.font = '700 30px Manrope, sans-serif';
    ctx.fillText('УЧЕНИК / ОҚУШЫ', 155, 575);
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 58px Unbounded, Manrope, sans-serif';
    ctx.fillText(stats.name.slice(0, 20), 155, 665);

    // Metrics
    const boxes = [
      { label: 'АРХЕТИП', val: stats.archetype.code, y: 810 },
      { label: 'НАКОПЛЕНО XP', val: `${stats.xp.toLocaleString()} XP`, y: 1030 },
      { label: 'ПРОГНОЗ ЕНТ', val: `${stats.estScore} / 140`, y: 1250 },
    ];
    for (const b of boxes) {
      ctx.fillStyle = 'rgba(243,201,105,0.12)';
      ctx.fillRect(110, b.y, 860, 175);
      ctx.fillStyle = '#f3c969';
      ctx.font = '800 26px Manrope, sans-serif';
      ctx.fillText(b.label, 155, b.y + 62);
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 62px Unbounded, Manrope, sans-serif';
      ctx.fillText(b.val, 155, b.y + 138);
    }

    // Footer Seal
    ctx.fillStyle = '#5ef2c6';
    ctx.font = '800 34px Manrope, sans-serif';
    ctx.fillText('👑 FOUNDER BIRTHDAY BADGE · OVR 100', 110, 1610);
    ctx.fillStyle = 'rgba(255,255,255,0.68)';
    ctx.font = '600 30px Manrope, sans-serif';
    ctx.fillText('ubt-squad · Пойми сам. Расти вместе.', 110, 1740);

    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = `ubt-squad-legend-${Date.now()}.png`;
    a.click();
  };

  const cur = slides[slide];

  return (
    <div className="bd-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="bd-wrapped" style={{ background: cur.bg }} role="dialog" aria-modal="true" aria-label="Моя Легенда SQUAD">
        <div className="bd-wrapped-bars">
          {slides.map((_, i) => (
            <span key={i} className="bd-wrapped-bar" data-active={i <= slide || undefined} />
          ))}
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span className="bd-kicker">{cur.kicker}</span>
          <button type="button" className="bd-icon-close" onClick={onClose} aria-label="Закрыть">
            <X size={18} />
          </button>
        </div>

        <div className="bd-wrapped-center">
          <p className="bd-wrapped-title">{cur.title}</p>
          <div className="bd-wrapped-big">{cur.big}</div>
          <p className="bd-wrapped-body">{cur.body}</p>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              type="button"
              className="bd-ghost"
              disabled={slide === 0}
              onClick={() => setSlide((s) => Math.max(0, s - 1))}
            >
              <ChevronLeft size={16} />
            </button>
            <button
              type="button"
              className="bd-ghost"
              disabled={slide === slides.length - 1}
              onClick={() => setSlide((s) => Math.min(slides.length - 1, s + 1))}
            >
              <ChevronRight size={16} />
            </button>
          </div>

          <button type="button" className="bd-gold-btn" onClick={downloadStoryPng}>
            <Download size={16} />
            <span>{t('Stories-ке жүктеу (PNG)', 'Скачать в Stories (PNG)')}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
