import React, { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, LazyMotion, domAnimation, m, useReducedMotion } from 'motion/react';
import confetti from 'canvas-confetti';
import { ArrowRight, Bot, Bug, Crown, Gamepad2, Rocket, Sparkles, Terminal, X } from 'lucide-react';
import { onMajorUpdateOpen } from './bus';
import './majorUpdate.css';

export const MAJOR_UPDATE_ID = '2026-11-26-python-studio';
const SEEN_STORAGE_KEY = 'sq_major_update_seen_v1';

function hasSeenUpdate(): boolean {
  try {
    return localStorage.getItem(SEEN_STORAGE_KEY) === MAJOR_UPDATE_ID;
  } catch {
    return false;
  }
}

function markUpdateSeen(): void {
  try {
    localStorage.setItem(SEEN_STORAGE_KEY, MAJOR_UPDATE_ID);
  } catch {
    // ignore
  }
}

export function MajorUpdateModal({
  language,
  ready,
  canAutoOpen,
  onGo,
}: {
  language: 'kk' | 'ru';
  ready: boolean;
  canAutoOpen: boolean;
  onGo: (tab: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const reducedMotion = useReducedMotion();
  const tr = (kk: string, ru: string) => (language === 'ru' ? ru : kk);

  const triggerBurst = useCallback(() => {
    if (reducedMotion) return;
    try {
      confetti({ particleCount: 55, spread: 75, origin: { y: 0.55 } });
    } catch {
      // ignore in headless/canvasless environments
    }
  }, [reducedMotion]);

  const dismiss = useCallback(() => {
    markUpdateSeen();
    setOpen(false);
  }, []);

  const handleLaunch = () => {
    markUpdateSeen();
    setOpen(false);
    onGo('python_course');
  };

  useEffect(() => {
    return onMajorUpdateOpen(() => {
      setOpen(true);
      triggerBurst();
    });
  }, [triggerBurst]);

  useEffect(() => {
    if (!ready || !canAutoOpen || hasSeenUpdate()) return;
    if (typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('shell-preview')) return;
    const timer = window.setTimeout(() => {
      if (!hasSeenUpdate()) {
        setOpen(true);
        triggerBurst();
      }
    }, 800);
    return () => window.clearTimeout(timer);
  }, [ready, canAutoOpen, triggerBurst]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') dismiss();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, dismiss]);

  const features = [
    {
      icon: Terminal,
      color: '#22d3ee',
      title: tr('Тікелей Python IDE', 'Встроенная Python IDE'),
      desc: tr('Түсті подсветка, Tab/Ctrl+Enter, авто-тесттер және жады отладчигі', 'Подсветка синтаксиса, авто-тесты и пошаговый отладчик переменных'),
    },
    {
      icon: Gamepad2,
      color: '#fb7185',
      title: tr('Ойындар жасау (GameDev)', 'Создавай игры на Python'),
      desc: tr('Canvas графикасы және Neon Snake / Pong аркадаларын кодыңмен басқар', 'Рисуй графику на Canvas и запускай свои играбельные мини-аркады'),
    },
    {
      icon: Bot,
      color: '#a855f7',
      title: tr('ЖИ & Машиналық оқыту', 'ИИ и Machine Learning'),
      desc: tr('ҰБТ балын болжайтын ML-модель және NLP чат-бот құрастыр', 'Обучи ML-модель прогноза ЕНТ и создай NLP-бота с живым графиком'),
    },
    {
      icon: Crown,
      color: '#fbbf24',
      title: tr('1–2 сабақ ТЕГІН · Толық курс Pro-да', 'Уроки 1–2 бесплатно · Весь курс в Pro'),
      desc: tr('Алғашқы 2 сабақты тегін көр, қалған 13 сабақ Pro жазылымыңда дайын', 'Стартуй бесплатно, а все 15 уроков и босс-проект уже в подписке Pro'),
    },
  ];

  return (
    <LazyMotion features={domAnimation}>
      <AnimatePresence>
        {open && (
          <m.div
            className="mu-overlay"
            role="presentation"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reducedMotion ? 0 : 0.22 }}
            onClick={(e) => {
              if (e.target === e.currentTarget) dismiss();
            }}
          >
            <m.div
              className="mu-card"
              role="dialog"
              aria-modal="true"
              aria-labelledby="mu-title"
              initial={reducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.92, y: 24 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: 12 }}
              transition={{ type: 'spring', stiffness: 320, damping: 26 }}
            >
              <div className="mu-orb" aria-hidden="true" />
              <button type="button" className="mu-close" onClick={dismiss} aria-label={tr('Жабу', 'Закрыть')}>
                <X size={18} />
              </button>

              <span className="mu-badge">
                <Rocket size={13} />
                <span>{tr('Ірі жаңарту · UBT SQUAD', 'Крупное обновление · UBT SQUAD')}</span>
              </span>

              <h2 id="mu-title" className="mu-title">
                {tr(
                  'Python Studio: Нөлден Ойындар мен ИИ жасауға дейін!',
                  'Запуск Python Studio: От нуля до создания игр и ИИ!',
                )}
              </h2>

              <p className="mu-lead">
                {tr(
                  'Енді UBT SQUAD ішінде тікелей код жазып, қатені лезде отладчикпен тауып, ойын және ЖИ-жобаларды іске қоса аласың!',
                  'Теперь прямо внутри платформы работает полноценная среда разработки: пиши код на Python, смотри память в отладчике, собирай игры и обучай ИИ!',
                )}
              </p>

              <div className="mu-terminal" aria-hidden="true">
                <div className="mu-terminal-dots">
                  <span style={{ background: '#fb7185' }} />
                  <span style={{ background: '#fbbf24' }} />
                  <span style={{ background: '#34d399' }} />
                </div>
                <div>
                  <span style={{ color: '#c084fc' }}>game</span>.setup(mode=
                  <span style={{ color: '#86efac' }}>&quot;snake&quot;</span>, title=
                  <span style={{ color: '#86efac' }}>&quot;UBT Arcade&quot;</span>)
                </div>
                <div>
                  <span style={{ color: '#22d3ee' }}>model</span> = ai.train_linear([2, 6, 10], [70, 105, 138]){' '}
                  <span style={{ color: '#64748b' }}># R² = 1.0 · Ready!</span>
                </div>
              </div>

              <div className="mu-grid">
                {features.map((f, i) => {
                  const Icon = f.icon;
                  return (
                    <m.div
                      key={f.title}
                      className="mu-feat"
                      initial={reducedMotion ? undefined : { opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: reducedMotion ? 0 : 0.08 * (i + 1) }}
                    >
                      <Icon size={18} style={{ color: f.color, flexShrink: 0, marginTop: 2 }} />
                      <div>
                        <strong>{f.title}</strong>
                        <span>{f.desc}</span>
                      </div>
                    </m.div>
                  );
                })}
              </div>

              <div className="mu-foot">
                <button type="button" className="mu-skip" onClick={dismiss}>
                  {tr('Кейінірек', 'Позже')}
                </button>
                <button type="button" className="mu-cta" onClick={handleLaunch}>
                  <Sparkles size={15} />
                  <span>{tr('Python Studio-ны ашу · Тегін бастау', 'Открыть Python Studio · 2 урока бесплатно')}</span>
                  <ArrowRight size={15} />
                </button>
              </div>
            </m.div>
          </m.div>
        )}
      </AnimatePresence>
    </LazyMotion>
  );
}
