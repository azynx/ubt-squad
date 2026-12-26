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
  Plus,
  RefreshCw,
  Sun,
  Target,
  ThumbsDown,
  ThumbsUp,
  Volume2,
} from 'lucide-react';
import { SUBJECTS } from '../../../data/subjects/meta';
import { OFFICIAL_DIGITAL_BOOKS } from '../data/officialBooksCatalog';
import { eduApiFetch } from '../services/eduFirebaseService';
import { usePro } from '../../unt/gate';
import { useApp } from '../../../context/AppContext';
import '../eduFoundation.css';
import './Nova.css';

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
  { id: 'exam_coach', kk: 'ҰБТ Коуч', ru: 'ЕНТ Коуч', shortKk: 'ҰБТ Коуч', shortRu: 'ЕНТ Коуч', proOnly: true, icon: Target },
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

function defaultLanguage(): 'kk' | 'ru' {
  try { return localStorage.getItem('ubt_landing_language') === 'ru' ? 'ru' : 'kk'; }
  catch { return 'kk'; }
}

interface AiTeacherStudioProps {
  language?: 'kk' | 'ru';
  initialSubject?: string;
  initialPrompt?: string;
}

export const AiTeacherStudio: React.FC<AiTeacherStudioProps> = ({
  language = defaultLanguage(),
  initialSubject = 'geography',
  initialPrompt = '',
}) => {
  const t = (kk: string, ru: string) => (language === 'ru' ? ru : kk);
  const { pro } = usePro();
  const { setActiveTab } = useApp();

  const [subjectId, setSubjectId] = useState(initialSubject);
  const [mode, setMode] = useState<AiMode>('teacher');
  const [explainStyle, setExplainStyle] = useState<ExplainStyle>('simple');
  const [excerpt,setExcerpt] = useState('');
  const [selectedBookId, setSelectedBookId] = useState('');
  const [input, setInput] = useState(initialPrompt);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const gate = useRef<HTMLDialogElement>(null);
  const [proGateReason, setProGateReason] = useState<string | null>(null);
  useEffect(()=>{
    if (proGateReason) gate.current?.showModal();
    else gate.current?.close();
  },[proGateReason]);
  const [diagnosticAnswers, setDiagnosticAnswers] = useState<Record<string, number>>({});
  const [quota, setQuota] = useState<{ general: { remaining: number; limit: number }; bookAssistant: { remaining: number; limit: number } } | null>(null);

  const [surfaceTheme, setSurfaceTheme] = useState<'dark' | 'light'>('dark');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [rated, setRated] = useState<Record<string, 'up' | 'down'>>({});

  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const subjectObj = useMemo(() => SUBJECTS.find((s) => s.id === subjectId) || SUBJECTS[0], [subjectId]);
  const subjectBooks = useMemo(
    () => OFFICIAL_DIGITAL_BOOKS.filter((b) => b.subjectId === subjectId),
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
    const stream = bottomRef.current?.closest('.edu-ai-stream');
    if (stream) stream.scrollTop = messages.length ? stream.scrollHeight : 0;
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
    setError(null);
    setMode(nextMode);
    if(!messages.length) bottomRef.current?.closest('.edu-ai-stream')?.scrollTo(0,0);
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
    if (mode==='book_assistant' && !excerpt.trim() && !messages.length) {
      setError(t('Оқулықтан үзінді енгіз.','Добавь отрывок из учебника.'));
      bottomRef.current?.closest('.nova')?.querySelector<HTMLTextAreaElement>('.nova-excerpt')?.focus();
      return;
    }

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
          contextExcerpt: mode === 'book_assistant' ? excerpt.trim() : undefined,
          bookTitle: mode === 'book_assistant' && selectedBook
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

  const subjectName = t(subjectObj.kk,subjectObj.ru);
  const popularList = POPULAR_QUESTIONS[subjectId]?.[language] ?? [
    t(`${subjectName} пәнінен ҰБТ-ға дайындықты неден бастаймын?`,`С чего начать подготовку к ЕНТ по предмету «${subjectName}»?`),
    t('Бір үлгі тапсырманы шешу жолын көрсет.', 'Разбери типичное задание с примером решения.'),
    t('Қандай қателер жиі кездеседі?', 'Какие ошибки чаще всего встречаются на тесте?'),
    t('Білімімді тексеру үшін 3 сұрақ қой.', 'Задай три вопроса для самопроверки.'),
  ];
  const hints: Record<AiMode,string> = {
    teacher:t('Тақырыпты мысалмен түсіндіріп, ҰБТ тапсырмасымен байланыстырамын.','Объясню тему на примере и покажу, где она встречается на ЕНТ.'),
    explain_again:t('Түсінбеген жеріңді жаз да, түсіндіру тәсілін таңда.','Укажи, что осталось непонятно, и выбери способ объяснения.'),
    book_assistant:t('Оқулықтан үзінді көшіріп жібер. Негізгі ойды бірге талдайық.','Вставь отрывок из учебника. Разберём его основную мысль.'),
    socratic:t('Жауабын өзің табуың үшін бағыттаушы сұрақтар қоямын.','Задам наводящие вопросы, чтобы ты сам нашёл решение.'),
    exam_coach:t('Қателесуің мүмкін тұсты көрсетіп, ҰБТ форматында сұрақ беремін.','Покажу, где легко ошибиться, и дам вопрос в формате ЕНТ.'),
  };
  const active = MODES.find(m=>m.id===mode)!;
  const remaining = mode === 'book_assistant' ? quota?.bookAssistant : quota?.general;
  const suggestions = mode === 'book_assistant'
    ? [t('Осы үзіндінің негізгі ойын түсіндір','Объясни главную мысль отрывка'),t('Мәтін бойынша үш сұрақ құрастыр','Составь три вопроса по тексту')]
    : popularList;
  const modePicker = <div className="nova-modes" role="group" aria-label={t('Оқу режимдері','Режимы обучения')}>
    {MODES.map(m=><button key={m.id} title={hints[m.id]} aria-pressed={mode===m.id} data-mode={m.id} onClick={()=>selectMode(m.id)}>
      <m.icon size={22}/><span>{t(m.shortKk,m.shortRu)}</span>
      {m.proOnly && <small>PRO</small>}
    </button>)}
  </div>;

  return (
    <div className={`edu-ai-shell nova ${surfaceTheme==='light'?'edu-ai-shell--light':''}`}>
      <section className="edu-ai-main">
        <header className="nova-bar">
          <strong><SquadAiPrismIcon size={26}/>SQUAD AI</strong>
          <select value={subjectId} aria-label={t('Пән','Предмет')} disabled={busy} onChange={e=>{
            setSubjectId(e.target.value);setSelectedBookId('');setExcerpt('');setMessages([]);setError(null);
          }}>
            {SUBJECTS.map(s=><option key={s.id} value={s.id}>{t(s.kk,s.ru)}</option>)}
          </select>
          <button onClick={()=>setSurfaceTheme(surfaceTheme==='dark'?'light':'dark')} aria-label={t('Түсті өзгерту','Сменить тему')}>{surfaceTheme==='dark'?<Sun size={18}/>:<Moon size={18}/>}</button>
          <button className="nova-gold" onClick={()=>setActiveTab('subscription')}><Crown size={16}/> PRO</button>
        </header>
        <div className="edu-ai-stream">
          <div className="edu-ai-stream-inner">
            {messages.length === 0 ? (
              <div className="nova-welcome">
                <div className="nova-stage">
                  <svg className="nova-orb" viewBox="-110 -110 220 220" aria-hidden="true">
                    <defs>
                      <linearGradient id="novaGlow" gradientTransform="rotate(30 .5 .5)">
                        <stop stopColor="#81ffec"/><stop offset=".38" stopColor="#53bbff"/><stop offset=".67" stopColor="#936eff"/><stop offset="1" stopColor="#ffabf7"/>
                      </linearGradient>
                    </defs>
                    <g fill="none" stroke="url(#novaGlow)">
                      {Array.from({length:34},(_,i)=><ellipse key={i} rx={82+6*Math.cos(i*.36)} ry={40+11*Math.sin(i*.36)} transform={'rotate('+i*5.3+')'} strokeWidth="1.6"/>)}
                    </g>
                    <path d="M0 -28 Q4 -4 28 0 Q4 4 0 28 Q-4 4 -28 0 Q-4 -4 0 -28" fill="white"/>
                  </svg>
                  <div key={mode}>
                    <small>{subjectName} · {t(active.kk,active.ru)}</small>
                    <h2>{t('Нені талдаймыз?', 'Что разберём?')}</h2>
                    <p>{hints[mode]}</p>
                  </div>
                </div>
                {modePicker}
                <div className="nova-prompts">
                  {suggestions.map((q,i)=><button key={q} onClick={()=>{
                    setInput(q);textareaRef.current?.focus();
                  }}><span>0{i+1}</span>{q}<ArrowUp size={16}/></button>)}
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

            <div ref={bottomRef} />
          </div>
        </div>

        <div className="edu-ai-composer-dock">
          <div className="edu-ai-composer-shell">
            {error && <div className="nova-error" role="alert">{error}</div>}
            {!!messages.length && <div className="nova-switch">
              <select aria-label={t('Режим','Режим')} value={mode} onChange={e=>selectMode(e.target.value as AiMode)}>
                {MODES.map(m=><option key={m.id} value={m.id}>{t(m.kk,m.ru)}{m.proOnly?' · PRO':''}</option>)}
              </select>
              <button disabled={busy} onClick={()=>{setMessages([]);setError(null);setInput('');setExcerpt('');}}><Plus size={16}/>{t('Жаңа чат','Новый чат')}</button>
            </div>}
            {mode==='explain_again' && <div className="nova-styles">
              {EXPLAIN_STYLES.map(st=><button key={st.id} aria-pressed={st.id===explainStyle} onClick={()=>selectExplainStyle(st.id)}>
                {t(st.kk,st.ru)} {st.proOnly && <Crown size={13}/>}
              </button>)}
            </div>}
            {mode==='book_assistant' && subjectBooks.length>0 &&
              <select value={selectedBookId} aria-label={t('Оқулық','Учебник')} onChange={e=>{setSelectedBookId(e.target.value);setExcerpt('');}}>
                <option value="">{t('Оқулықты таңдау (міндетті емес)','Выбрать учебник (по желанию)')}</option>
                {subjectBooks.map(b=><option key={b.id} value={b.id}>{b.grade} · {b.language.toUpperCase()} · {b.title} · {b.publisher}</option>)}
              </select>}
            {mode==='book_assistant' && <textarea rows={2} maxLength={1800} value={excerpt}
              onChange={e=>{setExcerpt(e.target.value);setError(null);}} className="nova-excerpt"
              aria-label={t('Оқулықтан үзінді','Отрывок из учебника')}
              placeholder={t('Мұнда оқулықтан үзінді енгіз…','Вставь сюда отрывок из учебника…')}/>}
            <form className="edu-ai-composer" onSubmit={e=>{e.preventDefault();void sendQuestion();}}>
              <textarea ref={textareaRef} className="edu-ai-textarea" rows={1} value={input}
                onChange={e=>setInput(e.target.value)}
                onKeyDown={e=>{if(e.key==='Enter' && !e.shiftKey && !e.nativeEvent.isComposing){e.preventDefault();void sendQuestion();}}}
                placeholder={mode==='book_assistant'?t('Мәтін бойынша сұрағың…','Вопрос по тексту…'):t('Сұрағыңды жаз…','Напиши свой вопрос…')}/>
              <button type="submit" className="edu-ai-send-btn" disabled={busy||!input.trim()} aria-label={t('Жіберу','Отправить')}><ArrowUp size={20}/></button>
            </form>
            <div className="nova-info">
              <span>{t('ЖИ қателесуі мүмкін.','ИИ может ошибаться.')}</span>
              {remaining && <span>{t('Бүгін қалды','Осталось сегодня')} · {remaining.remaining}/{remaining.limit}</span>}
            </div>
          </div>
        </div>
      </section>

      <dialog className="nova-gate" ref={gate} onCancel={()=>setProGateReason(null)} aria-labelledby="nova-gate-heading">
        <Crown size={32}/>
        <h2 id="nova-gate-heading">SQUAD PRO</h2>
        <p>{proGateReason}</p>
        <button className="nova-gold" onClick={()=>{setProGateReason(null);setActiveTab('subscription');}}>{t('Тарифтерді салыстыру','Сравнить тарифы')}</button>
        <button onClick={()=>setProGateReason(null)}>{t('Чатқа оралу','Вернуться в чат')}</button>
      </dialog>
    </div>
  );
};
