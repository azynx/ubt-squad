import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUp,
  BookOpen,
  Check,
  CheckCircle2,
  Copy,
  Crown,
  GraduationCap,
  HelpCircle,
  Loader2,
  Moon,
  PanelLeft,
  Plus,
  RefreshCw,
  Snowflake,
  Sun,
  Target,
  ThumbsDown,
  ThumbsUp,
  Volume2,
  Zap,
} from 'lucide-react';
import { SUBJECTS } from '../../../data/subjects/meta';
import { OFFICIAL_DIGITAL_BOOKS } from '../data/officialBooksCatalog';
import { eduApiFetch } from '../services/eduFirebaseService';
import { ProGate, usePro } from '../../unt/gate';
import { useApp } from '../../../context/AppContext';
import { SubjectIllustration } from './SubjectIllustrations';
import '../eduFoundation.css';

export type AiMode = 'teacher' | 'explain_again' | 'book_assistant' | 'socratic' | 'exam_coach';
export type ExplainStyle = 'simple' | 'detailed' | 'step_by_step' | 'examples' | 'analogy' | 'exam';

interface ChatMessage {
  id: string;
  role: 'user' | 'ai';
  text: string;
  visual?: {
    kind: 'steps' | 'timeline' | 'comparison' | 'table';
    title: string;
    items: Array<{ label: string; detail: string }>;
  } | null;
  followUpQuestions?: string[];
  diagnosticQuestion?: {
    question: string;
    options: string[];
    answerIndex: number;
    explanation: string;
  } | null;
  citations?: Array<{ title: string; page?: number; verified: boolean }>;
  modelTier?: string;
  cached?: boolean;
}

const MODES: Array<{
  id: AiMode;
  kk: string;
  ru: string;
  shortKk: string;
  shortRu: string;
  proOnly?: boolean;
  icon: React.ComponentType<{ size?: number }>;
}> = [
  { id: 'teacher', kk: 'Мұғалім', ru: 'Учитель', shortKk: 'Мұғалім', shortRu: 'Учитель', icon: GraduationCap },
  { id: 'explain_again', kk: 'Басқаша түсіндір', ru: 'Объяснить иначе', shortKk: 'Басқаша', shortRu: 'Иначе', icon: RefreshCw },
  { id: 'book_assistant', kk: 'Оқулық PDF', ru: 'Учебник PDF', shortKk: 'Оқулық', shortRu: 'Учебник', icon: BookOpen },
  { id: 'socratic', kk: 'Сократ әдісі', ru: 'Сократический', shortKk: 'Сократ', shortRu: 'Сократ', proOnly: true, icon: HelpCircle },
  { id: 'exam_coach', kk: 'ҰБТ Коуч', ru: 'ҰБТ Коуч', shortKk: 'ҰБТ Коуч', shortRu: 'ҰБТ Коуч', proOnly: true, icon: Target },
];

const EXPLAIN_STYLES: Array<{ id: ExplainStyle; kk: string; ru: string; proOnly?: boolean }> = [
  { id: 'simple', kk: 'Қарапайым', ru: 'Просто' },
  { id: 'examples', kk: 'Мысалмен', ru: 'С примерами' },
  { id: 'step_by_step', kk: 'Қадамдап', ru: 'Пошагово', proOnly: true },
  { id: 'detailed', kk: 'Тереңдетіп', ru: 'Подробно', proOnly: true },
  { id: 'analogy', kk: 'Аналогиямен', ru: 'Аналогия', proOnly: true },
  { id: 'exam', kk: 'ҰБТ фокусы', ru: 'Для ҰБТ', proOnly: true },
];

const POPULAR_QUESTIONS: Record<string, { kk: string[]; ru: string[] }> = {
  geography: {
    kk: [
      'Қазақстанның физикалық-географиялық аудандарын қалай тез жаттауға болады?',
      'Циклон мен антициклонның айырмашылығы қандай?',
      'Литосфералық плиталар неге қозғалады?',
      'Қазақстанның басты өзен бассейндері қандай?',
    ],
    ru: [
      'Как быстро запомнить природные зоны Казахстана для ҰБТ?',
      'В чём отличие циклона от антициклона?',
      'Почему движутся литосферные плиты Земли?',
      'Назови главные речные бассейны Казахстана и их особенности',
    ],
  },
  physics: {
    kk: [
      'Ньютонның 2-заңы мен импульстің сақталу заңын қай кезде қолданамыз?',
      'Толық тізбек үшін Ом заңын қадамдап түсіндір',
      'Изопроцестер графиктерін қалай шатастырмай ажыратамын?',
      'Энергияның сақталу заңына ҰБТ есебін көрсет',
    ],
    ru: [
      'Когда применять 2-й закон Ньютона, а когда закон сохранения импульса?',
      'Объясни закон Ома для полной цепи пошагово',
      'Как не путать графики изопроцессов на ҰБТ?',
      'Разбери типовую задачу на закон сохранения энергии',
    ],
  },
  history: {
    kk: [
      'Қазақ хандығының құрылу себептері мен Қасым ханның реформалары',
      'Алашорда үкіметінің мақсаттары мен тарихи маңызы',
      'Жоңғар шапқыншылығы кезеңіндегі басты шайқастар',
      'Тәуке ханның «Жеті Жарғы» заңдар жинағы',
    ],
    ru: [
      'Причины образования Казахского ханства и реформы Касым хана',
      'Цели и историческое значение правительства Алаш-Орда',
      'Главные сражения казахско-джунгарской войны по датам',
      'Свод законов «Жеты Жаргы» Тауке хана',
    ],
  },
  math: {
    kk: [
      'Логарифмдік теңсіздіктерде ОДЗ қалай тексеріледі?',
      'Туындының геометриялық мағынасын қарапайым мысалмен түсіндір',
      'Тригонометриялық теңдеулердегі ҰБТ тұзақтары',
      'Арифметикалық және геометриялық прогрессия формулалары',
    ],
    ru: [
      'Как правильно проверять ОДЗ в логарифмических неравенствах?',
      'Объясни геометрический смысл производной на простом примере',
      'Главные ловушки тригонометрических уравнений на ҰБТ',
      'Формулы арифметической и геометрической прогрессии',
    ],
  },
};

/* Original UBT SQUAD Crystalline AI Emblem */
const SquadAiPrismIcon: React.FC<{ size?: number }> = ({ size = 26 }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
    <defs>
      <linearGradient id="sqPrismGrad" x1="4" y1="4" x2="28" y2="28" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#7cd4ff" />
        <stop offset="52%" stopColor="#818cf8" />
        <stop offset="100%" stopColor="#f0abfc" />
      </linearGradient>
    </defs>
    <path
      d="M16 3L20.1 11.9L29 16L20.1 20.1L16 29L11.9 20.1L3 16L11.9 11.9L16 3Z"
      fill="url(#sqPrismGrad)"
    />
    <circle cx="16" cy="16" r="3" fill="#ffffff" fillOpacity="0.92" />
  </svg>
);

/* 3-Layer Parallax Snowfall inside the Prompt Input Composer (matches platform snowfall) */
const SnowComposerCanvas: React.FC<{ active: boolean; breezeRef: React.MutableRefObject<number> }> = ({
  active,
  breezeRef,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!active) return;
    if (typeof window === 'undefined') return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = canvas.clientWidth || 640;
    let height = canvas.clientHeight || 116;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(120, rect.width);
      height = Math.max(70, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    ro?.observe(canvas);

    const flakes = Array.from({ length: 42 }, (_, i) => {
      const z = 0.35 + (i % 9) * 0.11;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        z,
        r: 0.9 + z * 1.85,
        vy: 0.28 + z * 0.72,
        vx: (Math.random() - 0.5) * 0.28,
        phase: Math.random() * Math.PI * 2,
        sparkle: i % 8 === 0,
      };
    });

    let raf = 0;
    let t = 0;

    const draw = () => {
      if (document.hidden) {
        raf = window.requestAnimationFrame(draw);
        return;
      }
      t += 0.016;
      breezeRef.current *= 0.96;
      ctx.clearRect(0, 0, width, height);

      // Subtle icy frost glow along the bottom rim of the composer
      const frost = ctx.createLinearGradient(0, height - 28, 0, height);
      frost.addColorStop(0, 'rgba(124, 212, 255, 0)');
      frost.addColorStop(1, 'rgba(186, 230, 253, 0.09)');
      ctx.fillStyle = frost;
      ctx.fillRect(0, height - 28, width, 28);

      for (const f of flakes) {
        f.y += f.vy;
        f.x += f.vx + Math.sin(t + f.phase) * 0.35 * f.z + breezeRef.current * f.z;
        if (f.y > height + 6) {
          f.y = -6;
          f.x = Math.random() * width;
        }
        if (f.x > width + 6) f.x = -6;
        if (f.x < -6) f.x = width + 6;

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        if (f.sparkle) {
          const glow = 0.38 + 0.45 * Math.sin(t * 2.8 + f.phase);
          ctx.fillStyle = `rgba(255, 232, 152, ${glow.toFixed(2)})`;
        } else {
          ctx.fillStyle = `rgba(232, 246, 255, ${(0.24 + f.z * 0.44).toFixed(2)})`;
        }
        ctx.fill();
      }

      raf = window.requestAnimationFrame(draw);
    };

    raf = window.requestAnimationFrame(draw);

    return () => {
      window.cancelAnimationFrame(raf);
      ro?.disconnect();
    };
  }, [active, breezeRef]);

  if (!active) return null;
  return <canvas ref={canvasRef} className="edu-ai-snow-canvas" aria-hidden="true" />;
};

interface AiTeacherStudioProps {
  language?: 'kk' | 'ru';
  initialSubject?: string;
  initialPrompt?: string;
}

export const AiTeacherStudio: React.FC<AiTeacherStudioProps> = ({
  language = 'kk',
  initialSubject = 'geography',
  initialPrompt = '',
}) => {
  const t = (kk: string, ru: string) => (language === 'ru' ? ru : kk);
  const { pro } = usePro();
  const { setActiveTab, currentUser } = useApp();

  const [subjectId, setSubjectId] = useState(initialSubject);
  const [mode, setMode] = useState<AiMode>('teacher');
  const [explainStyle, setExplainStyle] = useState<ExplainStyle>('simple');
  const [selectedBookId, setSelectedBookId] = useState('');
  const [input, setInput] = useState(initialPrompt);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [proGateReason, setProGateReason] = useState<string | null>(null);
  const [diagnosticAnswers, setDiagnosticAnswers] = useState<Record<string, number>>({});
  const [quota, setQuota] = useState<{ general: { remaining: number; limit: number } } | null>(null);

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [surfaceTheme, setSurfaceTheme] = useState<'dark' | 'light'>('dark');
  const [snowEnabled, setSnowEnabled] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [rated, setRated] = useState<Record<string, 'up' | 'down'>>({});

  const breezeRef = useRef(0);
  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const subjectObj = useMemo(() => SUBJECTS.find((s) => s.id === subjectId) || SUBJECTS[0], [subjectId]);
  const subjectBooks = useMemo(
    () => OFFICIAL_DIGITAL_BOOKS.filter((b) => b.subjectId === subjectId).slice(0, 14),
    [subjectId],
  );
  const selectedBook = useMemo(
    () => OFFICIAL_DIGITAL_BOOKS.find((b) => b.id === selectedBookId) || null,
    [selectedBookId],
  );

  const loadQuota = async () => {
    try {
      const r = await eduApiFetch('/api/edu/ai-teacher/quota');
      if (r.ok) setQuota(await r.json());
    } catch {}
  };

  useEffect(() => {
    void loadQuota();
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, busy]);

  // Auto-grow textarea cleanly
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = '46px';
    el.style.height = `${Math.min(156, el.scrollHeight)}px`;
  }, [input]);

  const selectMode = (nextMode: AiMode) => {
    const meta = MODES.find((m) => m.id === nextMode);
    if (meta?.proOnly && !pro) {
      setProGateReason(
        t(
          `«${meta.kk}» режимі PRO жазылымында ашылады. Мұғалім, Басқаша түсіндіру және Оқулық PDF режимдері тегін қолжетімді.`,
          `Режим «${meta.ru}» открывается в PRO. Режимы Учитель, Объяснить иначе и Учебник PDF доступны бесплатно.`,
        ),
      );
      return;
    }
    setMode(nextMode);
  };

  const selectExplainStyle = (style: ExplainStyle) => {
    const meta = EXPLAIN_STYLES.find((s) => s.id === style);
    if (meta?.proOnly && !pro) {
      setProGateReason(t(`«${meta.kk}» стилі PRO жазылымында ашылады.`, `Стиль «${meta.ru}» доступен в подписке PRO.`));
      return;
    }
    setExplainStyle(style);
  };

  const speakText = (text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text.slice(0, 900));
    u.lang = language === 'ru' ? 'ru-RU' : 'kk-KZ';
    window.speechSynthesis.speak(u);
  };

  const copyMessage = (id: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedId(id);
    setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1600);
  };

  const sendQuestion = async (overrideText?: string) => {
    const qText = (overrideText ?? input).trim();
    if (!qText || busy) return;

    setMessages((prev) => [...prev, { id: `u_${Date.now()}`, role: 'user', text: qText }]);
    if (!overrideText) setInput('');
    setBusy(true);
    setError(null);

    try {
      const res = await eduApiFetch('/api/edu/ai-teacher/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode,
          explainStyle: mode === 'explain_again' ? explainStyle : undefined,
          language,
          subject: language === 'ru' ? subjectObj.ru : subjectObj.kk,
          question: qText,
          bookTitle: selectedBook
            ? `${selectedBook.title} (${selectedBook.grade} ${t('сынып', 'кл.')}, ${selectedBook.publisher})`
            : undefined,
          history: messages.slice(-4).map((m) => ({ role: m.role, text: m.text })),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 402 || data?.code === 'PRO_REQUIRED') {
        setProGateReason(data?.error || t('PRO жазылымы қажет.', 'Требуется подписка PRO.'));
        setBusy(false);
        return;
      }
      if (!res.ok) {
        setError(data?.error || t('Қате шықты.', 'Произошла ошибка.'));
      } else {
        setMessages((prev) => [
          ...prev,
          {
            id: `a_${Date.now()}`,
            role: 'ai',
            text: String(data.reply || ''),
            visual: data.visual || null,
            followUpQuestions: data.followUpQuestions || [],
            diagnosticQuestion: data.diagnosticQuestion || null,
            citations: data.citations || [],
            modelTier: data.modelTier,
            cached: Boolean(data.cached),
          },
        ]);
        void loadQuota();
      }
    } catch {
      setError(t('Байланыс үзілді.', 'Ошибка соединения.'));
    } finally {
      setBusy(false);
    }
  };

  const popularList = POPULAR_QUESTIONS[subjectId]?.[language] || POPULAR_QUESTIONS.geography[language];
  const studentFirst = (currentUser.name || t('Оқушы', 'Ученик')).split(' ')[0];
  const activeModeMeta = MODES.find((m) => m.id === mode) || MODES[0];

  return (
    <div
      className={`edu-ai-shell ${surfaceTheme === 'light' ? 'edu-ai-shell--light' : ''} ${
        sidebarOpen ? '' : 'edu-ai-shell--collapsed'
      }`}
    >
      {/* Slim Atmospheric Sidebar */}
      <aside className="edu-ai-sidebar" aria-label={t('ЖИ-Ұстаз контексті', 'Контекст ИИ-Учителя')}>
        <button type="button" className="edu-ai-new-btn" onClick={() => setMessages([])}>
          <Plus size={15} /> {t('Жаңа диалог', 'Новый диалог')}
        </button>

        {/* Subject Context Switcher */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <span style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: '0.09em', color: 'var(--ai-muted)', textTransform: 'uppercase' }}>
            {t('Пән контексті', 'Контекст предмета')}
          </span>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '6px 10px',
              borderRadius: 12,
              background: 'var(--ai-surface)',
              border: '1px solid var(--ai-border)',
            }}
          >
            <SubjectIllustration subjectId={subjectId} size={28} />
            <select
              value={subjectId}
              onChange={(e) => {
                setSubjectId(e.target.value);
                setSelectedBookId('');
              }}
              style={{
                flex: 1,
                minWidth: 0,
                background: 'transparent',
                border: 'none',
                color: 'var(--ai-ink)',
                fontSize: 13,
                fontWeight: 700,
                cursor: 'pointer',
                outline: 'none',
              }}
              aria-label={t('Пән таңдау', 'Выбор предмета')}
            >
              {SUBJECTS.map((s) => (
                <option key={s.id} value={s.id} style={{ background: '#141720', color: '#ffffff' }}>
                  {t(s.kk, s.ru)}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Optional Official PDF Book Binding */}
        {subjectBooks.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: '0.09em', color: 'var(--ai-muted)', textTransform: 'uppercase' }}>
              {t('Ресми оқулық (PDF)', 'Официальный учебник')}
            </span>
            <select
              value={selectedBookId}
              onChange={(e) => {
                setSelectedBookId(e.target.value);
                if (e.target.value) setMode('book_assistant');
              }}
              style={{
                width: '100%',
                padding: '8px 10px',
                borderRadius: 11,
                background: 'var(--ai-surface)',
                color: 'var(--ai-ink)',
                border: '1px solid var(--ai-border)',
                fontSize: 12,
                outline: 'none',
              }}
            >
              <option value="" style={{ background: '#141720', color: '#ffffff' }}>
                {t('Автоматты (барлық база)', 'Автоматически (вся база)')}
              </option>
              {subjectBooks.map((b) => (
                <option key={b.id} value={b.id} style={{ background: '#141720', color: '#ffffff' }}>
                  {b.grade} {t('сын.', 'кл.')} · {b.title}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Curated Starter Prompts */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 4 }}>
          <span style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: '0.09em', color: 'var(--ai-muted)', textTransform: 'uppercase' }}>
            {t('Ұсынылған сұрақтар', 'Рекомендуемые вопросы')}
          </span>
          {popularList.map((pq, i) => (
            <button key={i} type="button" className="edu-ai-prompt-item" onClick={() => void sendQuestion(pq)}>
              {pq}
            </button>
          ))}
        </div>

        {/* Quota Footer Card */}
        <div
          style={{
            marginTop: 'auto',
            padding: '12px 13px',
            borderRadius: 14,
            background: 'var(--ai-surface)',
            border: '1px solid var(--ai-border)',
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12 }}>
            <span style={{ color: 'var(--ai-muted)', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <Zap size={13} color="#7cd4ff" /> {t('Күндік лимит', 'Лимит на сегодня')}
            </span>
            <strong style={{ fontFamily: 'var(--edu-font-mono)', fontSize: 12 }}>
              {quota ? `${quota.general.remaining}/${quota.general.limit}` : '8/8'}
            </strong>
          </div>
          {!pro && (
            <button
              type="button"
              className="edu-btn edu-btn--pro edu-btn--sm"
              style={{ width: '100%', borderRadius: 10 }}
              onClick={() => setActiveTab('subscription')}
            >
              <Crown size={13} /> {t('PRO ашу · Сократ + Коуч', 'Открыть PRO · Сократ + Коуч')}
            </button>
          )}
        </div>
      </aside>

      {/* Main Centered Intelligence Workspace */}
      <section className="edu-ai-main">
        {/* Clean Minimal Top Bar */}
        <header className="edu-ai-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button
              type="button"
              className="edu-ai-icon-btn"
              onClick={() => setSidebarOpen((v) => !v)}
              title={t('Бүйірлік панель', 'Боковая панель')}
              aria-label="Toggle sidebar"
            >
              <PanelLeft size={16} />
            </button>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <SquadAiPrismIcon size={20} />
              <strong style={{ fontSize: 14.5, letterSpacing: '-0.01em' }}>UBT SQUAD AI</strong>
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  padding: '2px 8px',
                  borderRadius: 999,
                  background: 'var(--ai-surface)',
                  border: '1px solid var(--ai-border)',
                  color: 'var(--ai-muted)',
                }}
              >
                {t(subjectObj.kk, subjectObj.ru)} · {t(activeModeMeta.shortKk, activeModeMeta.shortRu)}
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button
              type="button"
              className="edu-ai-icon-btn"
              onClick={() => setSurfaceTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
              title={surfaceTheme === 'dark' ? t('Жарық фон', 'Светлый фон') : t('Қараңғы фон', 'Тёмный фон')}
              aria-label="Toggle theme"
            >
              {surfaceTheme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
            </button>
            <button
              type="button"
              className="edu-btn edu-btn--pro edu-btn--sm"
              style={{ borderRadius: 999, padding: '0 14px' }}
              onClick={() => setActiveTab('subscription')}
            >
              <Crown size={12} /> {pro ? 'PRO' : t('PRO алу', 'Улучшить')}
            </button>
          </div>
        </header>

        {/* Conversation Canvas */}
        <div className="edu-ai-stream">
          <div className="edu-ai-stream-inner">
            {messages.length === 0 ? (
              <div className="edu-ai-hero">
                <div className="edu-ai-prism">
                  <SquadAiPrismIcon size={30} />
                </div>
                <h2 className="edu-ai-hero-title">
                  {t(`Сәлем, ${studentFirst}. Қай тақырыпты талдаймыз?`, `Привет, ${studentFirst}. Какую тему разберём сегодня?`)}
                </h2>
                <p style={{ margin: 0, maxWidth: 540, fontSize: 14, color: 'var(--ai-muted)', lineHeight: 1.6 }}>
                  {t(
                    'Ресми 5–11 сынып оқулықтарына сүйенетін жеке зияткерлік ұстаз. Кез келген формуланы, ережені немесе ҰБТ есебін сұра.',
                    'Личный академический интеллект на базе официальных учебников 5–11 классов. Спроси формулу, правило или разбор задачи ҰБТ.',
                  )}
                </p>

                <div className="edu-ai-starter-grid">
                  {popularList.slice(0, 4).map((pq, i) => (
                    <button key={i} type="button" className="edu-ai-starter-card" onClick={() => void sendQuestion(pq)}>
                      <span style={{ fontSize: 11, fontWeight: 800, color: 'var(--ai-accent)', letterSpacing: '0.04em' }}>
                        0{i + 1} · {t(subjectObj.kk, subjectObj.ru)}
                      </span>
                      <span>{pq}</span>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((msg) =>
                msg.role === 'user' ? (
                  <div key={msg.id} className="edu-ai-user-msg">
                    {msg.text}
                  </div>
                ) : (
                  <article key={msg.id} className="edu-ai-reply">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span
                        style={{
                          width: 28,
                          height: 28,
                          borderRadius: 9,
                          background: 'var(--ai-surface)',
                          border: '1px solid var(--ai-border)',
                          display: 'grid',
                          placeItems: 'center',
                          flexShrink: 0,
                        }}
                      >
                        <SquadAiPrismIcon size={16} />
                      </span>
                      <span style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--ai-muted)' }}>
                        UBT SQUAD AI
                        {msg.cached ? ' · ⚡ Instant' : ''}
                      </span>
                    </div>

                    <div className="edu-ai-reply-body">{msg.text}</div>

                    {msg.visual && msg.visual.items.length > 0 && (
                      <div
                        style={{
                          marginLeft: 38,
                          padding: '15px 17px',
                          borderRadius: 16,
                          background: 'var(--ai-surface)',
                          border: '1px solid var(--ai-border)',
                        }}
                      >
                        <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--ai-accent)', marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.07em' }}>
                          {msg.visual.title}
                        </div>
                        <div style={{ display: 'grid', gap: 9 }}>
                          {msg.visual.items.map((it, idx) => (
                            <div key={idx} style={{ display: 'grid', gridTemplateColumns: '64px 1fr', gap: 10, fontSize: 13.5, lineHeight: 1.5 }}>
                              <strong style={{ color: 'var(--ai-accent-2)', fontFamily: 'var(--edu-font-mono)' }}>{it.label}</strong>
                              <span style={{ color: 'var(--ai-ink-2)' }}>{it.detail}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {msg.citations && msg.citations.length > 0 && (
                      <div style={{ marginLeft: 38, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        {msg.citations.map((c, ci) => (
                          <span
                            key={ci}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 5,
                              padding: '4px 10px',
                              borderRadius: 999,
                              background: 'var(--ai-surface)',
                              border: '1px solid var(--ai-border)',
                              fontSize: 11.5,
                              color: 'var(--ai-muted)',
                            }}
                          >
                            <BookOpen size={11} /> {c.title}{c.page ? ` · ${t('бет', 'стр.')} ${c.page}` : ''}
                          </span>
                        ))}
                      </div>
                    )}

                    {msg.diagnosticQuestion && (
                      <div
                        style={{
                          marginLeft: 38,
                          padding: 15,
                          borderRadius: 16,
                          background: 'var(--ai-surface)',
                          border: '1px solid var(--ai-border-strong)',
                        }}
                      >
                        <div style={{ fontSize: 11, fontWeight: 800, color: '#34d399', marginBottom: 6, textTransform: 'uppercase' }}>
                          <CheckCircle2 size={12} style={{ display: 'inline', marginRight: 5 }} />
                          {t('Түсінуді тексеру', 'Проверка понимания')}
                        </div>
                        <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 10 }}>{msg.diagnosticQuestion.question}</div>
                        <div style={{ display: 'grid', gap: 7 }}>
                          {msg.diagnosticQuestion.options.map((opt, idx) => {
                            const picked = diagnosticAnswers[msg.id];
                            const answered = picked !== undefined;
                            const right = idx === msg.diagnosticQuestion!.answerIndex;
                            return (
                              <button
                                key={idx}
                                type="button"
                                disabled={answered}
                                onClick={() => setDiagnosticAnswers((p) => ({ ...p, [msg.id]: idx }))}
                                style={{
                                  padding: '9px 13px',
                                  borderRadius: 10,
                                  textAlign: 'left',
                                  border: '1px solid var(--ai-border)',
                                  background: !answered
                                    ? 'var(--ai-bg-subtle)'
                                    : right
                                    ? 'rgba(16,185,129,0.22)'
                                    : picked === idx
                                    ? 'rgba(239,68,68,0.22)'
                                    : 'var(--ai-bg-subtle)',
                                  color: 'var(--ai-ink)',
                                  cursor: answered ? 'default' : 'pointer',
                                  fontSize: 13.5,
                                }}
                              >
                                {opt}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Follow-ups & Editorial Actions */}
                    <div style={{ paddingLeft: 38, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        {(msg.followUpQuestions || []).map((fq, i) => (
                          <button
                            key={i}
                            type="button"
                            onClick={() => void sendQuestion(fq)}
                            style={{
                              padding: '5px 11px',
                              borderRadius: 999,
                              border: '1px solid var(--ai-border)',
                              background: 'var(--ai-surface)',
                              color: 'var(--ai-accent)',
                              fontSize: 12,
                              fontWeight: 600,
                              cursor: 'pointer',
                            }}
                          >
                            {fq}
                          </button>
                        ))}
                      </div>
                      <div style={{ display: 'flex', gap: 5 }}>
                        <button type="button" className="edu-ai-icon-btn" onClick={() => copyMessage(msg.id, msg.text)} title={t('Көшіру', 'Копировать')}>
                          {copiedId === msg.id ? <Check size={13} color="#34d399" /> : <Copy size={13} />}
                        </button>
                        <button type="button" className="edu-ai-icon-btn" onClick={() => speakText(msg.text)} title={t('Дауыстап оқу', 'Озвучить')}>
                          <Volume2 size={13} />
                        </button>
                        <button
                          type="button"
                          className="edu-ai-icon-btn"
                          onClick={() => setRated((p) => ({ ...p, [msg.id]: 'up' }))}
                          style={{ color: rated[msg.id] === 'up' ? '#34d399' : undefined }}
                          aria-label="Helpful"
                        >
                          <ThumbsUp size={13} />
                        </button>
                        <button
                          type="button"
                          className="edu-ai-icon-btn"
                          onClick={() => setRated((p) => ({ ...p, [msg.id]: 'down' }))}
                          style={{ color: rated[msg.id] === 'down' ? '#f87171' : undefined }}
                          aria-label="Not helpful"
                        >
                          <ThumbsDown size={13} />
                        </button>
                      </div>
                    </div>
                  </article>
                ),
              )
            )}

            {busy && (
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, color: 'var(--ai-muted)', fontSize: 13.5, paddingLeft: 4 }}>
                <Loader2 size={15} className="animate-spin" />
                {t('Тақырыпты талдап жауап дайындаудамын...', 'Анализирую тему и формирую разбор...')}
              </div>
            )}
            {error && <div style={{ color: '#f87171', fontSize: 13 }}>{error}</div>}
            <div ref={bottomRef} />
          </div>
        </div>

        {/* Bottom Floating Frosted-Glass Snowy Composer */}
        <div className="edu-ai-composer-dock">
          <div className="edu-ai-composer-shell">
            {mode === 'explain_again' && (
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', paddingLeft: 6 }}>
                {EXPLAIN_STYLES.map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => selectExplainStyle(st.id)}
                    className={`edu-ai-mode-pill ${explainStyle === st.id ? 'edu-ai-mode-pill--active' : ''}`}
                    style={{
                      background: explainStyle === st.id ? 'rgba(124,212,255,0.22)' : 'var(--ai-surface)',
                      color: 'var(--ai-ink)',
                      borderColor: explainStyle === st.id ? 'var(--ai-border-strong)' : 'var(--ai-border)',
                    }}
                  >
                    {st.proOnly && !pro ? '👑 ' : ''}{t(st.kk, st.ru)}
                  </button>
                ))}
              </div>
            )}

            <form
              className="edu-ai-composer"
              onPointerMove={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const nx = ((e.clientX - rect.left) / Math.max(1, rect.width)) - 0.5;
                breezeRef.current = nx * 1.1;
              }}
              onSubmit={(e) => {
                e.preventDefault();
                void sendQuestion();
              }}
            >
              {/* Live 3-Layer Falling Snow Canvas inside the Text Input Box */}
              <SnowComposerCanvas active={snowEnabled} breezeRef={breezeRef} />

              <div className="edu-ai-composer-inner">
                <textarea
                  ref={textareaRef}
                  className="edu-ai-textarea"
                  rows={1}
                  value={input}
                  onChange={(e) => {
                    setInput(e.target.value);
                    breezeRef.current = (Math.random() - 0.5) * 1.4;
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      void sendQuestion();
                    }
                  }}
                  placeholder={t(
                    `Кез келген сұрақты жаз (${subjectObj.kk})... Enter — жіберу`,
                    `Задайте любой вопрос по предмету (${subjectObj.ru})... Enter — отправить`,
                  )}
                />

                <div className="edu-ai-composer-bar">
                  <div className="edu-ai-mode-strip" role="group" aria-label={t('Оқыту режимдері', 'Режимы обучения')}>
                    {MODES.map((m) => {
                      const Icon = m.icon;
                      const active = mode === m.id;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          className={`edu-ai-mode-pill ${active ? 'edu-ai-mode-pill--active' : ''}`}
                          onClick={() => selectMode(m.id)}
                          title={`${t(m.kk, m.ru)}${m.proOnly ? ' (PRO)' : ' (FREE)'}`}
                        >
                          <Icon size={12} />
                          <span>{t(m.shortKk, m.shortRu)}</span>
                          {m.proOnly && <Crown size={10} color="#fbbf24" />}
                        </button>
                      );
                    })}
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                    <button
                      type="button"
                      onClick={() => setSnowEnabled((v) => !v)}
                      title={snowEnabled ? t('Қарды өшіру', 'Выключить снег') : t('Қарды қосу', 'Включить снег')}
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: 999,
                        border: `1px solid ${snowEnabled ? 'rgba(124,212,255,0.48)' : 'rgba(255,255,255,0.12)'}`,
                        background: snowEnabled ? 'rgba(124,212,255,0.16)' : 'rgba(255,255,255,0.05)',
                        color: snowEnabled ? '#7cd4ff' : '#94a3b8',
                        display: 'grid',
                        placeItems: 'center',
                        cursor: 'pointer',
                      }}
                      aria-label="Toggle snowfall"
                    >
                      <Snowflake size={14} />
                    </button>

                    <button
                      type="submit"
                      className="edu-ai-send-btn"
                      disabled={busy || !input.trim()}
                      aria-label={t('Жіберу', 'Отправить')}
                    >
                      <ArrowUp size={17} strokeWidth={2.6} />
                    </button>
                  </div>
                </div>
              </div>
            </form>
          </div>
        </div>
      </section>

      {proGateReason && <ProGate reason={proGateReason} onClose={() => setProGateReason(null)} />}
    </div>
  );
};
