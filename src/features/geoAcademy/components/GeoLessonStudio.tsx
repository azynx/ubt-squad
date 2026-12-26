import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  Download,
  FileText,
  Globe2,
  Home,
  Layers,
  NotebookPen,
  Printer,
  RotateCcw,
  Scale,
  ShieldCheck,
  Sparkles,
  Target,
  XCircle,
} from 'lucide-react';
import ubtLogo from '../../../assets/brand/logo-mark.webp';
import iqLabLogo from '../../../assets/brand/iqlab-history.jpg';
import { useApp } from '../../../context/AppContext';
import { saveBlock } from '../../subjects/progress';
import { markTopicRead } from '../../subjects/StudyMode';
import { BenchmarkHomeworkPanel } from '../../courseAcademy/components/BenchmarkHomeworkPanel';
import type { GeoDifficulty, GeoExamQuestion, GeoLang, GeoLessonModule } from '../types';
import { GeoEarthMapLab } from './GeoEarthMapLab';
import { Geo3DLithosphereLab } from './Geo3DLithosphereLab';
import { downloadGeoStudyKitHtml, openPrintableGeoStudyKit } from '../geoPdfExport';
import '../geoAcademy.css';

type StudioTab = 'textbook' | 'labs' | 'homework' | 'notebook' | 'practice' | 'flashcards';

const NOTES_STORAGE_KEY = 'ubt_geo_notebook_v1';
const BOOKMARKS_STORAGE_KEY = 'ubt_geo_fact_bookmarks_v1';
const FLASH_MASTERED_KEY = 'ubt_geo_flash_mastered_v1';

function shuffle<T>(arr: readonly T[]): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

interface GeoLessonStudioProps {
  lesson: GeoLessonModule;
  initialLanguage?: GeoLang;
  onClose: () => void;
}

export const GeoLessonStudio: React.FC<GeoLessonStudioProps> = ({
  lesson,
  initialLanguage = 'kk',
  onClose,
}) => {
  const { rewardSubjectLesson, rewardSubjectTest } = useApp();
  const [lang, setLang] = useState<GeoLang>(initialLanguage);
  const t = (kk: string, ru: string) => (lang === 'ru' ? ru : kk);
  const pick = (b: { kk: string; ru: string }) => (lang === 'ru' ? b.ru : b.kk);

  const [tab, setTab] = useState<StudioTab>('textbook');
  const [activeChapterId, setActiveChapterId] = useState(lesson.chapters[0]?.id || '');

  // Personal Notebook & Fact Bookmarks (persisted)
  const [notebookText, setNotebookText] = useState<string>(() => {
    try {
      return localStorage.getItem(`${NOTES_STORAGE_KEY}_${lesson.id}`) || '';
    } catch {
      return '';
    }
  });
  const [savedFacts, setSavedFacts] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(`${BOOKMARKS_STORAGE_KEY}_${lesson.id}`);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  // Practical Exercises state
  const [numericInputs, setNumericInputs] = useState<Record<string, string>>({});
  const [pracChoices, setPracChoices] = useState<Record<string, number>>({});
  const [pracChecked, setPracChecked] = useState<Record<string, boolean>>({});

  // Tiered A/B/C Knowledge Check Exam state
  const [levelFilter, setLevelFilter] = useState<'ALL' | GeoDifficulty>('ALL');
  const [examQuestions, setExamQuestions] = useState<GeoExamQuestion[]>(() => shuffle(lesson.examQuestions));
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number[]>>({});
  const [orderState, setOrderState] = useState<Record<string, number[]>>(() => {
    const init: Record<string, number[]> = {};
    for (const q of lesson.examQuestions) {
      if (q.kind === 'order') {
        init[q.id] = [2, 0, 3, 1].slice(0, q.options.length);
      }
    }
    return init;
  });
  const [examSubmitted, setExamSubmitted] = useState(false);

  // Flashcards state
  const [fcIndex, setFcIndex] = useState(0);
  const [fcFlipped, setFcFlipped] = useState(false);
  const [masteredFc, setMasteredFc] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(`${FLASH_MASTERED_KEY}_${lesson.id}`);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(`${NOTES_STORAGE_KEY}_${lesson.id}`, notebookText);
    } catch {}
  }, [notebookText, lesson.id]);

  useEffect(() => {
    try {
      localStorage.setItem(`${BOOKMARKS_STORAGE_KEY}_${lesson.id}`, JSON.stringify(savedFacts));
    } catch {}
  }, [savedFacts, lesson.id]);

  useEffect(() => {
    try {
      localStorage.setItem(`${FLASH_MASTERED_KEY}_${lesson.id}`, JSON.stringify(masteredFc));
    } catch {}
  }, [masteredFc, lesson.id]);

  const toggleBookmarkFact = (no: string) => {
    setSavedFacts((prev) => (prev.includes(no) ? prev.filter((x) => x !== no) : [...prev, no]));
  };

  const filteredExam = useMemo(
    () => (levelFilter === 'ALL' ? examQuestions : examQuestions.filter((q) => q.level === levelFilter)),
    [examQuestions, levelFilter],
  );

  const isQuestionCorrect = (q: GeoExamQuestion): boolean => {
    if (q.kind === 'order') {
      const cur = orderState[q.id] || [];
      return cur.length === q.correctIndices.length && cur.every((v, idx) => v === q.correctIndices[idx]);
    }
    const picked = [...(selectedAnswers[q.id] || [])].sort((a, b) => a - b);
    const target = [...q.correctIndices].sort((a, b) => a - b);
    return picked.length === target.length && picked.every((v, idx) => v === target[idx]);
  };

  const examScore = useMemo(() => {
    if (!examSubmitted) return null;
    const total = filteredExam.length;
    let correct = 0;
    const weakSubtopics: string[] = [];
    for (const q of filteredExam) {
      if (isQuestionCorrect(q)) {
        correct++;
      } else {
        const sub = pick(q.subtopic);
        if (!weakSubtopics.includes(sub)) weakSubtopics.push(sub);
      }
    }
    const pct = total ? Math.round((correct / total) * 100) : 0;
    return { correct, total, pct, weakSubtopics };
  }, [examSubmitted, filteredExam, selectedAnswers, orderState, lang]);

  const handleSubmitExam = () => {
    setExamSubmitted(true);
    let correct = 0;
    for (const q of filteredExam) {
      if (isQuestionCorrect(q)) correct++;
    }
    const pct = filteredExam.length ? Math.round((correct / filteredExam.length) * 100) : 0;
    saveBlock('geography', lesson.id, pct);
    markTopicRead(lesson.officialTopicId);
    void rewardSubjectTest('geography', `geo_benchmark_${lesson.id}`, correct, filteredExam.length);
  };

  const handleCompleteReading = () => {
    markTopicRead(lesson.officialTopicId);
    saveBlock('geography', `${lesson.id}_read`, 100);
    void rewardSubjectLesson('geography', `geo_benchmark_read_${lesson.id}`);
  };

  const resetExam = () => {
    setExamQuestions(shuffle(lesson.examQuestions));
    setSelectedAnswers({});
    setExamSubmitted(false);
  };

  const moveOrderItem = (qId: string, fromIdx: number, dir: -1 | 1) => {
    setOrderState((prev) => {
      const list = [...(prev[qId] || [])];
      const toIdx = fromIdx + dir;
      if (toIdx < 0 || toIdx >= list.length) return prev;
      [list[fromIdx], list[toIdx]] = [list[toIdx], list[fromIdx]];
      return { ...prev, [qId]: list };
    });
  };

  const jumpToSection = (id: string) => {
    setTab('textbook');
    setActiveChapterId(id);
    setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const currentCard = lesson.flashcards[fcIndex % lesson.flashcards.length];
  const progressPct = Math.min(
    100,
    Math.round(
      ((Object.keys(pracChecked).length / Math.max(1, lesson.practicalExercises.length)) * 30) +
        ((masteredFc.length / Math.max(1, lesson.flashcards.length)) * 30) +
        (examScore ? examScore.pct * 0.4 : 0),
    ),
  );

  return (
    <div className="geo-studio">
      {/* Top Editorial Bar with UBT SQUAD × IQ LAB Brand Lockup & Finnish Textbook Mode Tabs */}
      <header className="geo-topbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <button type="button" className="edu-btn edu-btn--ghost edu-btn--sm" onClick={onClose}>
            <ArrowLeft size={14} /> {t('География', 'География')}
          </button>

          <div className="geo-brand-lockup" title="UBT SQUAD × IQ LAB">
            <img src={ubtLogo} alt="UBT SQUAD" />
            <span>UBT SQUAD</span>
            <span className="geo-brand-x">×</span>
            <img src={iqLabLogo} alt="IQ LAB" />
            <span>IQ LAB</span>
          </div>

          <span style={{ fontSize: 12, fontWeight: 800, color: '#0f766e', background: '#ecfdf5', padding: '4px 10px', borderRadius: 999 }}>
            {t(`${lesson.weekNumber}-апта · Сабақ ${lesson.code}`, `Неделя ${lesson.weekNumber} · Урок ${lesson.code}`)}
          </span>
        </div>

        {/* Finnish Textbook Inspired Mode Tabs (Oppikirja / Labs / Oma kirja / Harjoituskirja / Cards) */}
        <nav className="geo-mode-tabs" aria-label={t('Сабақ бөлімдері', 'Режимы урока')}>
          {([
            ['textbook', BookOpen, t('Оқулық', 'Учебник')],
            ['labs', Globe2, t('Карта & 3D Лаб', 'Карта и 3D')],
            ['homework', Home, t('Үй тапсырмасы', 'Домашнее задание')],
            ['practice', Target, t('Практикум & ҰБТ', 'Практикум и ҰБТ')],
            ['flashcards', Layers, t(`Карточка (${masteredFc.length}/${lesson.flashcards.length})`, `Карточки (${masteredFc.length}/${lesson.flashcards.length})`)],
            ['notebook', NotebookPen, t('Жеке дәптер', 'Моя тетрадь')],
          ] as const).map(([id, Icon, label]) => (
            <button
              key={id}
              type="button"
              className={`geo-mode-tab ${tab === id ? 'geo-mode-tab--active' : ''}`}
              onClick={() => setTab(id)}
            >
              <Icon size={14} /> {label}
            </button>
          ))}
        </nav>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <div style={{ display: 'inline-flex', borderRadius: 999, border: '1px solid #d4d4d8', overflow: 'hidden' }}>
            {(['kk', 'ru'] as const).map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setLang(l)}
                style={{
                  border: 'none',
                  padding: '5px 10px',
                  fontSize: 11.5,
                  fontWeight: 800,
                  cursor: 'pointer',
                  background: lang === l ? '#18181b' : '#ffffff',
                  color: lang === l ? '#ffe066' : '#52525b',
                }}
              >
                {l === 'kk' ? 'ҚАЗ' : 'РУС'}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="edu-btn edu-btn--coral edu-btn--sm"
            onClick={() => openPrintableGeoStudyKit(lesson, lang)}
            title={t('UBT SQUAD × IQ LAB PDF Базасын ашу', 'Открыть PDF-базу UBT SQUAD × IQ LAB')}
          >
            <Printer size={14} /> {t('PDF База', 'PDF База')}
          </button>
          <button
            type="button"
            className="edu-btn edu-btn--ghost edu-btn--sm"
            onClick={() => downloadGeoStudyKitHtml(lesson, lang)}
            title={t('Офлайн файл ретінде жүктеу', 'Скачать автономный файл')}
          >
            <Download size={14} />
          </button>
        </div>
      </header>

      {/* Main Frame: Left Finnish Chapter Outline Rail + Right Editorial Content */}
      <div className="geo-body-grid">
        <aside className="geo-outline-rail">
          <div>
            <div className="geo-rail-group-title">{t('Тарау мазмұны', 'Главы учебника')}</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              {lesson.chapters.map((ch) => (
                <button
                  key={ch.id}
                  type="button"
                  className={`geo-rail-item ${tab === 'textbook' && activeChapterId === ch.id ? 'geo-rail-item--active' : ''}`}
                  onClick={() => jumpToSection(ch.id)}
                >
                  <span style={{ fontFamily: 'var(--geo-font-mono)', fontSize: 11, opacity: 0.8 }}>{ch.index}</span>
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{pick(ch.title)}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="geo-rail-group-title">{t('Оқу құралдары', 'Инструменты главы')}</div>
            <button type="button" className="geo-rail-item" onClick={() => jumpToSection('geo-edition-diffs')}>
              <Scale size={14} /> {t(`Оқулық салыстыру (${lesson.editionComparisons.length})`, `Сравнение изданий (${lesson.editionComparisons.length})`)}
            </button>
            <button type="button" className="geo-rail-item" onClick={() => setTab('labs')}>
              <Compass size={14} /> {t(`Карта (${lesson.mapPoints.length}) & 3D Лаб`, `Карта (${lesson.mapPoints.length}) и 3D`)}
            </button>
            <button type="button" className="geo-rail-item" onClick={() => jumpToSection('geo-fact-base')}>
              <FileText size={14} /> {t(`Факт-База 01–${lesson.factBase.length}`, `Факт-База 01–${lesson.factBase.length}`)}
            </button>
            <button type="button" className="geo-rail-item" onClick={() => setTab('practice')}>
              <ClipboardCheck size={14} /> {t(`ҰБТ Тест A/B/C (${lesson.examQuestions.length})`, `Тест ҰБТ A/B/C (${lesson.examQuestions.length})`)}
            </button>
          </div>

          {/* Mastery Progress Card */}
          <div style={{ padding: 13, borderRadius: 14, background: '#f8fafc', border: '1px solid #e2e8f0' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, fontWeight: 800, marginBottom: 6 }}>
              <span>{t('Меңгеру прогресі', 'Прогресс урока')}</span>
              <span style={{ color: '#0f766e' }}>{progressPct}%</span>
            </div>
            <div style={{ height: 7, borderRadius: 99, background: '#e2e8f0', overflow: 'hidden' }}>
              <div style={{ width: `${Math.max(8, progressPct)}%`, height: '100%', background: '#0f766e', transition: 'width 240ms' }} />
            </div>
            <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 4 }}>
              {lesson.qualityChecks.map((qc, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, color: '#334155' }}>
                  <ShieldCheck size={12} color="#0f766e" style={{ flexShrink: 0 }} />
                  <span>{pick(qc.label)}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Connected Next Topics Graph */}
          <div style={{ padding: 13, borderRadius: 14, background: '#f0fdfa', border: '1px solid #99f6e4' }}>
            <div style={{ fontSize: 10.5, fontWeight: 800, color: '#0f766e', textTransform: 'uppercase', marginBottom: 6 }}>
              {t('Келесі байланысқан сабақтар', 'Связь со следующими темами')}
            </div>
            {lesson.intro.nextConnections.map((nx) => (
              <div key={nx.lessonId} style={{ fontSize: 11.5, marginBottom: 6 }}>
                <strong style={{ display: 'block', color: '#115e59' }}>→ {pick(nx.title)}</strong>
                <span style={{ color: '#475569' }}>{pick(nx.linkReason).slice(0, 88)}…</span>
              </div>
            ))}
          </div>
        </aside>

        {/* Main Content Viewport */}
        <main className="geo-main-pane">
          {/* ═══════════════ TAB 1: EDITORIAL DIGITAL TEXTBOOK ═══════════════ */}
          {tab === 'textbook' && (
            <>
              {/* Hero Intro Spread */}
              <section className="geo-chapter-hero">
                <div className="geo-chapter-badge-num">{lesson.code}</div>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', fontSize: 12, fontWeight: 700, color: '#0f766e' }}>
                    <span>{pick(lesson.difficultyLabel)}</span>
                    <span>·</span>
                    <span>⏱ ~{lesson.estimatedMinutes} мин</span>
                    <span>·</span>
                    <span>📚 {lesson.sources.length} {t('ресми оқулық', 'официальных учебника')}</span>
                  </div>
                  <h1 className="geo-hero-title">{pick(lesson.title)}</h1>
                  <p style={{ margin: '0 0 14px', fontSize: 14.5, color: '#475569', lineHeight: 1.65 }}>
                    {pick(lesson.intro.whyImportant)}
                  </p>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 8 }}>
                    {lesson.intro.learningOutcomes.map((out, i) => (
                      <div key={i} style={{ display: 'flex', gap: 8, padding: '9px 11px', borderRadius: 11, background: '#f8fafc', border: '1px solid #e2e8f0', fontSize: 12.5, lineHeight: 1.45 }}>
                        <CheckCircle2 size={15} color="#0f766e" style={{ flexShrink: 0, marginTop: 2 }} />
                        <span>{pick(out)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </section>

              {/* Theory Chapters 01–06 (With Embedded 3D Lab after Ch.1 & Google Earth Map after Ch.5!) */}
              {lesson.chapters.map((ch) => (
                <React.Fragment key={ch.id}>
                  <article id={ch.id} className="geo-section-card">
                    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <span style={{ width: 38, height: 38, borderRadius: 11, background: '#18181b', color: '#ffe066', fontFamily: 'var(--geo-font-mono)', fontWeight: 800, display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                          {ch.index}
                        </span>
                        <div>
                          <div style={{ fontSize: 11.5, fontWeight: 800, color: '#0f766e', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                            {pick(ch.subtitle)}
                          </div>
                          <h2 style={{ margin: '2px 0 0', fontSize: 20, fontFamily: 'var(--geo-font-serif)', lineHeight: 1.25 }}>
                            {pick(ch.title)}
                          </h2>
                        </div>
                      </div>
                    </div>

                    <div className="geo-prose-cols">
                      {ch.paragraphs.map((p, pi) => (
                        <p key={pi}>{pick(p)}</p>
                      ))}
                    </div>

                    {ch.causeEffect && ch.causeEffect.length > 0 && (
                      <div style={{ padding: '14px 16px', borderRadius: 14, background: '#f0fdfa', border: '1px solid #99f6e4', display: 'grid', gap: 8 }}>
                        <strong style={{ fontSize: 11.5, color: '#0f766e', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                          🔗 {t('Себеп → Салдар байланысы', 'Причинно-следственные связи')}
                        </strong>
                        {ch.causeEffect.map((ce, idx) => (
                          <div key={idx} style={{ display: 'flex', alignItems: 'baseline', gap: 8, fontSize: 13.5, lineHeight: 1.5 }}>
                            <strong style={{ color: '#115e59' }}>{pick(ce.cause)}</strong>
                            <span style={{ color: '#0f766e', fontWeight: 900 }}>→</span>
                            <span style={{ color: '#334155' }}>{pick(ce.effect)}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    {ch.table && (
                      <div className="geo-table-wrap">
                        <div className="geo-table-cap">{pick(ch.table.caption)}</div>
                        <table className="geo-table">
                          <thead>
                            <tr>{ch.table.headers.map((h, hi) => <th key={hi}>{pick(h)}</th>)}</tr>
                          </thead>
                          <tbody>
                            {ch.table.rows.map((r, ri) => (
                              <tr key={ri}>{r.map((c, ci) => <td key={ci}>{pick(c)}</td>)}</tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}

                    {ch.terms && ch.terms.length > 0 && (
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 10 }}>
                        {ch.terms.map((tm, ti) => (
                          <div key={ti} style={{ padding: '11px 13px', borderRadius: 12, background: '#fafaf9', border: '1px solid #e4e2d8' }}>
                            <strong style={{ display: 'block', fontSize: 13.5, color: '#4f46e5', marginBottom: 3 }}>{pick(tm.term)}</strong>
                            <span style={{ fontSize: 13, color: '#3f3f46' }}>{pick(tm.def)}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    {ch.callout && (
                      <div style={{ padding: '13px 16px', borderRadius: 14, background: ch.callout.kind === 'unt_trap' ? '#fff7ed' : '#eef2ff', border: `1.5px solid ${ch.callout.kind === 'unt_trap' ? '#fdba74' : '#c7d2fe'}` }}>
                        <strong style={{ display: 'block', fontSize: 12.5, color: ch.callout.kind === 'unt_trap' ? '#c2410c' : '#3730a3', marginBottom: 4 }}>
                          {ch.callout.kind === 'unt_trap' ? '⚠️ ' : '📐 '}{pick(ch.callout.title)}
                        </strong>
                        <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.6, color: '#18181b' }}>{pick(ch.callout.body)}</p>
                      </div>
                    )}

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, paddingTop: 8, borderTop: '1px dashed #e4e2d8', fontSize: 11.5, color: '#64748b' }}>
                      <span>
                        📖 {ch.citations.map((c) => `${pick(c.label)} (${c.pages || ''})`).join(' · ')}
                      </span>
                      <span style={{ padding: '2px 8px', borderRadius: 999, background: '#ecfdf5', color: '#047857', fontWeight: 800 }}>
                        ✓ {t('Оқулықпен расталған', 'Подтверждено учебником')}
                      </span>
                    </div>
                  </article>

                  {/* Embed 3D Earth & Plate Tectonics Lab right after Chapter 03! */}
                  {ch.id === 'ch3-plates-tectonics' && <Geo3DLithosphereLab language={lang} />}

                  {/* Embed Google Earth Interactive Relief & Tectonics Map right after Chapter 05! */}
                  {ch.id === 'ch5-kazakhstan-relief' && <GeoEarthMapLab points={lesson.mapPoints} language={lang} />}
                </React.Fragment>
              ))}

              {/* CROSS-EDITION COMPARISON SECTION («Сравнение учебных изданий») */}
              <section id="geo-edition-diffs" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                  <div>
                    <span style={{ fontSize: 11, fontWeight: 800, color: '#4f46e5', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                      ⚖️ {t('БАСЫЛЫМДАР АРАСЫНДАҒЫ АЙЫРМАШЫЛЫҚТАР', 'СРАВНЕНИЕ УЧЕБНЫХ ИЗДАНИЙ')}
                    </span>
                    <h2 style={{ margin: '3px 0 0', fontFamily: 'var(--geo-font-serif)', fontSize: 22 }}>
                      {t('Алматыкітап (2023–2025) vs Мектеп (2024): Ештеңе жасырылмайды', 'Алматыкітап (2023–2025) vs Мектеп (2024): Прозрачный разбор')}
                    </h2>
                  </div>
                </div>

                {lesson.editionComparisons.map((diff) => (
                  <div key={diff.id} className="geo-diff-card">
                    <h3 style={{ margin: 0, fontSize: 16.5, fontWeight: 800, color: '#1e1b4b' }}>{pick(diff.title)}</h3>
                    <div className="geo-diff-grid">
                      {diff.editions.map((ed, idx) => (
                        <div key={idx} className="geo-diff-col">
                          <div style={{ fontSize: 11.5, fontWeight: 800, color: '#4f46e5', marginBottom: 4 }}>{pick(ed.source)}</div>
                          <div style={{ fontSize: 13.5, lineHeight: 1.5, color: '#18181b' }}>{pick(ed.claim)}</div>
                        </div>
                      ))}
                    </div>
                    <div style={{ fontSize: 13, color: '#475569' }}>
                      <strong>{t('Неліктен айырмашылық кездеседі:', 'Почему встречаются различия:')}</strong> {pick(diff.whyDifferent)}
                    </div>
                    <div style={{ padding: '10px 13px', borderRadius: 11, background: '#ecfdf5', border: '1px solid #a7f3d0', fontSize: 13.5, color: '#065f46' }}>
                      <strong>🎯 {t('ҰБТ-ға дайындық үшін:', 'Для подготовки к ҰБТ:')}</strong> {pick(diff.untTakeaway)}
                    </div>
                    {diff.editorialCheckNote && (
                      <div style={{ fontSize: 12, color: '#b45309', fontWeight: 700 }}>
                        🔍 {pick(diff.editorialCheckNote)}
                      </div>
                    )}
                  </div>
                ))}
              </section>

              {/* NUMBERED 01–25 FACT BASE (Modelled on 7(8) СЫНЫП 37-54 ПРИМЕР БАЗА.pdf!) */}
              <section id="geo-fact-base" className="geo-section-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                  <div>
                    <span style={{ fontSize: 11, fontWeight: 800, color: '#0f766e', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                      UBT SQUAD × IQ LAB · {t('ПРИМЕР БАЗА ФОРМАТЫ', 'ФОРМАТ БЫСТРОЙ БАЗЫ')}
                    </span>
                    <h2 style={{ margin: '3px 0 0', fontFamily: 'var(--geo-font-serif)', fontSize: 21 }}>
                      {t('01–25 Нақты оқулық факт-базасы', '01–25 Верифицированная факт-база из учебников')}
                    </h2>
                  </div>
                  <button type="button" className="edu-btn edu-btn--coral edu-btn--sm" onClick={() => openPrintableGeoStudyKit(lesson, lang)}>
                    <Printer size={14} /> {t('Осы базаны PDF жүктеу', 'Скачать базу в PDF')}
                  </button>
                </div>

                <div className="geo-fact-list">
                  {lesson.factBase.map((row) => {
                    const isSaved = savedFacts.includes(row.no);
                    return (
                      <div key={row.no} className="geo-fact-row">
                        <span className="geo-fact-num">{row.no}</span>
                        <span style={{ fontSize: 13.5, color: '#27272a' }}>{pick(row.prompt)}</span>
                        <div>
                          <strong style={{ fontSize: 13.5, color: '#0f766e', display: 'block' }}>{pick(row.answer)}</strong>
                          <span style={{ fontSize: 11, color: '#64748b' }}>{row.sourceRef}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleBookmarkFact(row.no)}
                          style={{ background: 'none', border: 'none', cursor: 'pointer', color: isSaved ? '#f96332' : '#94a3b8' }}
                          title={t('Жеке дәптерге сақтау', 'Сохранить в тетрадь')}
                        >
                          <Bookmark size={16} fill={isSaved ? '#f96332' : 'none'} />
                        </button>
                      </div>
                    );
                  })}
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, paddingTop: 12 }}>
                  <button type="button" className="edu-btn" onClick={handleCompleteReading}>
                    <Check size={15} /> {t('Теорияны оқып бітірдім (+XP)', 'Отметить теорию прочитанной (+XP)')}
                  </button>
                  <button type="button" className="edu-btn edu-btn--coral" onClick={() => setTab('practice')}>
                    {t('Практикум және ҰБТ A/B/C тестіне өту', 'Перейти к Практикуму и тесту ҰБТ A/B/C')} <ArrowRight size={15} />
                  </button>
                </div>
              </section>
            </>
          )}

          {/* ═══════════════ TAB 2: DEDICATED MAP & 3D LABS ═══════════════ */}
          {tab === 'labs' && (
            <>
              <GeoEarthMapLab points={lesson.mapPoints} language={lang} />
              <Geo3DLithosphereLab language={lang} />
            </>
          )}

          {/* ═══════════════ TAB 3: PRACTICAL EXERCISES & TIERED A/B/C ҰБТ TEST ═══════════════ */}
          {tab === 'practice' && (
            <>
              {/* Practical Calculations & Table Analysis */}
              <section className="geo-section-card">
                <h2 style={{ margin: 0, fontFamily: 'var(--geo-font-serif)', fontSize: 22 }}>
                  🧮 {t('Практикалық жұмыс (Есептер мен кестелік талдау)', 'Практическая работа (Расчёты и анализ таблиц)')}
                </h2>
                {lesson.practicalExercises.map((ex) => {
                  const isDone = pracChecked[ex.id];
                  const isCorrect =
                    ex.kind === 'calculation'
                      ? Number(numericInputs[ex.id]) === ex.numericAnswer
                      : pracChoices[ex.id] === ex.answerIndex;
                  return (
                    <div key={ex.id} style={{ padding: 18, borderRadius: 16, border: '1.5px solid #e4e2d8', background: '#fafaf9', display: 'flex', flexDirection: 'column', gap: 12 }}>
                      <strong style={{ fontSize: 15.5 }}>{pick(ex.title)}</strong>
                      <p style={{ margin: 0, fontSize: 14, lineHeight: 1.6 }}>{pick(ex.prompt)}</p>

                      {ex.dataTable && (
                        <div className="geo-table-wrap">
                          <div className="geo-table-cap">{pick(ex.dataTable.caption)}</div>
                          <table className="geo-table">
                            <thead><tr>{ex.dataTable.headers.map((h, i) => <th key={i}>{pick(h)}</th>)}</tr></thead>
                            <tbody>{ex.dataTable.rows.map((r, ri) => <tr key={ri}>{r.map((c, ci) => <td key={ci}>{pick(c)}</td>)}</tr>)}</tbody>
                          </table>
                        </div>
                      )}

                      {ex.kind === 'calculation' ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                          {ex.formulaHint && <code style={{ padding: '6px 10px', borderRadius: 8, background: '#eef2ff', color: '#3730a3', fontWeight: 700 }}>{ex.formulaHint}</code>}
                          <input
                            type="number"
                            className="edu-input"
                            style={{ width: 130 }}
                            value={numericInputs[ex.id] || ''}
                            onChange={(e) => {
                              setNumericInputs((p) => ({ ...p, [ex.id]: e.target.value }));
                              setPracChecked((p) => ({ ...p, [ex.id]: false }));
                            }}
                            placeholder={t('Жауап...', 'Ответ...')}
                          />
                          <span style={{ fontWeight: 800 }}>{ex.unit}</span>
                          <button type="button" className="geo-brilliant-btn-check" style={{ height: 38 }} onClick={() => setPracChecked((p) => ({ ...p, [ex.id]: true }))}>
                            {t('Тексеру', 'Проверить')}
                          </button>
                        </div>
                      ) : (
                        <div style={{ display: 'grid', gap: 8 }}>
                          {(ex.options || []).map((opt, oi) => (
                            <button
                              key={oi}
                              type="button"
                              onClick={() => {
                                setPracChoices((p) => ({ ...p, [ex.id]: oi }));
                                setPracChecked((p) => ({ ...p, [ex.id]: true }));
                              }}
                              style={{
                                padding: '10px 14px',
                                borderRadius: 11,
                                textAlign: 'left',
                                cursor: 'pointer',
                                fontWeight: 600,
                                fontSize: 13.5,
                                border: `1.5px solid ${pracChoices[ex.id] === oi ? '#18181b' : '#d4d4d8'}`,
                                background: isDone && oi === ex.answerIndex ? '#ecfdf5' : '#ffffff',
                                color: '#18181b',
                              }}
                            >
                              {pick(opt)}
                            </button>
                          ))}
                        </div>
                      )}

                      {isDone && (
                        <div style={{ padding: '10px 13px', borderRadius: 11, background: isCorrect ? '#ecfdf5' : '#fef2f2', color: isCorrect ? '#065f46' : '#991b1b', fontSize: 13.5, lineHeight: 1.55 }}>
                          <strong>{isCorrect ? `✓ ${t('Дұрыс!', 'Верно!')}` : `✕ ${t('Қате, түсіндірмені оқы:', 'Ошибка, разбор:')}`}</strong> {pick(ex.explanation)}
                        </div>
                      )}
                    </div>
                  );
                })}
              </section>

              {/* Tiered A / B / C ҰБТ Knowledge Check Test */}
              <section className="geo-section-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                  <div>
                    <span style={{ fontSize: 11, fontWeight: 800, color: '#f96332', textTransform: 'uppercase' }}>
                      {t('БІЛІМДІ ТЕКСЕРУ · АРАЛАСТЫРЫЛҒАН ҰБТ ТЕСТІ', 'ПРОВЕРКА ЗНАНИЙ · ЭКЗАМЕНАЦИОННЫЙ ТЕСТ ҰБТ')}
                    </span>
                    <h2 style={{ margin: '3px 0 0', fontFamily: 'var(--geo-font-serif)', fontSize: 22 }}>
                      {t('A (Базалық) · B (Орташа) · C (Күрделі ҰБТ)', 'Уровни A (Базовый) · B (Средний) · C (Сложный ҰБТ)')}
                    </h2>
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {(['ALL', 'A', 'B', 'C'] as const).map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        className={`geo-mode-tab ${levelFilter === lvl ? 'geo-mode-tab--active' : ''}`}
                        style={{ border: '1px solid #d4d4d8' }}
                        onClick={() => {
                          setLevelFilter(lvl);
                          setExamSubmitted(false);
                        }}
                      >
                        {lvl === 'ALL' ? t(`Барлығы (${lesson.examQuestions.length})`, `Все (${lesson.examQuestions.length})`) : `${lvl} ${t('деңгей', 'уровень')}`}
                      </button>
                    ))}
                    <button type="button" className="edu-btn edu-btn--ghost edu-btn--sm" onClick={resetExam}>
                      <RotateCcw size={13} /> {t('Араластыру', 'Перемешать')}
                    </button>
                  </div>
                </div>

                {examScore && (
                  <div style={{ padding: 18, borderRadius: 16, background: '#14161d', color: '#f8fafc', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14 }}>
                    <div>
                      <div style={{ fontSize: 12, color: '#94a3b8', fontWeight: 700 }}>{t('ТЕСТ НӘТИЖЕСІ (ПРОГРЕСС САҚТАЛДЫ)', 'РЕЗУЛЬТАТ ТЕСТА (ПРОГРЕСС СОХРАНЁН)')}</div>
                      <strong style={{ fontSize: 26, color: '#ffe066' }}>{examScore.correct} / {examScore.total} ({examScore.pct}%)</strong>
                      {examScore.weakSubtopics.length > 0 && (
                        <div style={{ fontSize: 12.5, color: '#fca5a5', marginTop: 4 }}>
                          {t('Қайталау керек тақырыпшалар:', 'Слабые подтемы для повторения:')} {examScore.weakSubtopics.join(' · ')}
                        </div>
                      )}
                    </div>
                    <button type="button" className="edu-btn edu-btn--coral edu-btn--sm" onClick={resetExam}>
                      {t('Қайта тапсыру', 'Пройти заново')}
                    </button>
                  </div>
                )}

                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  {filteredExam.map((q, qIdx) => {
                    const picked = selectedAnswers[q.id] || [];
                    const right = examSubmitted && isQuestionCorrect(q);
                    const lvlColor = q.level === 'A' ? '#10b981' : q.level === 'B' ? '#f59e0b' : '#ef4444';
                    return (
                      <div key={q.id} style={{ padding: 18, borderRadius: 16, border: `1.5px solid ${examSubmitted ? (right ? '#10b981' : '#ef4444') : '#e4e2d8'}`, background: '#ffffff' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, flexWrap: 'wrap' }}>
                          <span style={{ padding: '3px 9px', borderRadius: 7, background: lvlColor, color: '#fff', fontSize: 11, fontWeight: 800 }}>
                            {t(`${q.level}-деңгей`, `Уровень ${q.level}`)}
                          </span>
                          <span style={{ fontSize: 12, fontWeight: 700, color: '#64748b' }}>
                            {pick(q.subtopic)} · {q.kind === 'multi' ? t('Бірнеше жауап', 'Несколько ответов') : q.kind === 'order' ? t('Реттілік', 'Последовательность') : t('Бір жауап', 'Один ответ')}
                          </span>
                        </div>
                        <p style={{ margin: '0 0 12px', fontSize: 14.5, fontWeight: 700, lineHeight: 1.5 }}>
                          {qIdx + 1}. {pick(q.prompt)}
                        </p>

                        {q.kind === 'order' ? (
                          <div style={{ display: 'grid', gap: 7 }}>
                            {(orderState[q.id] || []).map((optIdx, pos) => (
                              <div key={optIdx} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, padding: '9px 12px', borderRadius: 10, background: '#f8fafc', border: '1px solid #d4d4d8' }}>
                                <span style={{ fontSize: 13.5, fontWeight: 600 }}><b>{pos + 1}.</b> {pick(q.options[optIdx])}</span>
                                <div style={{ display: 'flex', gap: 4 }}>
                                  <button type="button" disabled={examSubmitted || pos === 0} onClick={() => moveOrderItem(q.id, pos, -1)} style={{ padding: '3px 8px', borderRadius: 6, border: '1px solid #cbd5e1', background: '#fff', cursor: 'pointer' }}>↑</button>
                                  <button type="button" disabled={examSubmitted || pos === q.options.length - 1} onClick={() => moveOrderItem(q.id, pos, 1)} style={{ padding: '3px 8px', borderRadius: 6, border: '1px solid #cbd5e1', background: '#fff', cursor: 'pointer' }}>↓</button>
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div style={{ display: 'grid', gap: 7 }}>
                            {q.options.map((opt, oi) => {
                              const isSel = picked.includes(oi);
                              const isCorrOpt = q.correctIndices.includes(oi);
                              return (
                                <button
                                  key={oi}
                                  type="button"
                                  disabled={examSubmitted}
                                  onClick={() => {
                                    setSelectedAnswers((prev) => {
                                      if (q.kind === 'multi') {
                                        const cur = prev[q.id] || [];
                                        return { ...prev, [q.id]: cur.includes(oi) ? cur.filter((x) => x !== oi) : [...cur, oi] };
                                      }
                                      return { ...prev, [q.id]: [oi] };
                                    });
                                  }}
                                  style={{
                                    padding: '10px 13px',
                                    borderRadius: 11,
                                    textAlign: 'left',
                                    fontSize: 13.5,
                                    fontWeight: 600,
                                    cursor: examSubmitted ? 'default' : 'pointer',
                                    border: `1.5px solid ${
                                      examSubmitted
                                        ? isCorrOpt
                                          ? '#10b981'
                                          : isSel
                                          ? '#ef4444'
                                          : '#e4e4e7'
                                        : isSel
                                        ? '#18181b'
                                        : '#e4e4e7'
                                    }`,
                                    background: examSubmitted
                                      ? isCorrOpt
                                        ? '#ecfdf5'
                                        : isSel
                                        ? '#fef2f2'
                                        : '#ffffff'
                                      : isSel
                                      ? '#f1f5f9'
                                      : '#ffffff',
                                    color: '#18181b',
                                  }}
                                >
                                  <b>{String.fromCharCode(65 + oi)})</b> {pick(opt)}
                                </button>
                              );
                            })}
                          </div>
                        )}

                        {examSubmitted && (
                          <div style={{ marginTop: 12, padding: '12px 14px', borderRadius: 12, background: '#f8fafc', border: '1px solid #e2e8f0', fontSize: 13, lineHeight: 1.55, display: 'grid', gap: 6 }}>
                            <div style={{ fontWeight: 800, color: right ? '#059669' : '#dc2626', display: 'flex', alignItems: 'center', gap: 6 }}>
                              {right ? <CheckCircle2 size={15} /> : <XCircle size={15} />}
                              {right ? t('Дұрыс жауап!', 'Верный ответ!') : t('Қате — толық талдауды қара:', 'Ошибка — смотри разбор:')}
                            </div>
                            <div><b>{t('Түсіндіру:', 'Объяснение:')}</b> {pick(q.explanation)}</div>
                            <div style={{ color: '#0f766e' }}><b>📖 {t('Дәлел (Дереккөз):', 'Обоснование (Источник):')}</b> {pick(q.proof)}</div>
                            <div style={{ color: '#b45309' }}><b>⚠️ {t('Жиі жіберілетін қате:', 'Типичная ошибка:')}</b> {pick(q.typicalMistake)}</div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {!examSubmitted && (
                  <button type="button" className="geo-brilliant-btn-check" style={{ alignSelf: 'flex-start' }} onClick={handleSubmitExam}>
                    <Sparkles size={15} /> {t('Тестті аяқтау және тексеру', 'Завершить тест и проверить ответы')}
                  </button>
                )}
              </section>
            </>
          )}

          {/* ═══════════════ TAB 4: ACTIVE-RECALL FLASHCARDS ═══════════════ */}
          {tab === 'flashcards' && currentCard && (
            <section className="geo-section-card" style={{ alignItems: 'center' }}>
              <div style={{ textAlign: 'center' }}>
                <span style={{ fontSize: 11.5, fontWeight: 800, color: '#0f766e', textTransform: 'uppercase' }}>
                  ACTIVE RECALL · {fcIndex + 1} / {lesson.flashcards.length}
                </span>
                <h2 style={{ margin: '4px 0 0', fontFamily: 'var(--geo-font-serif)', fontSize: 22 }}>
                  {t('Оқулық негізіндегі флеш-карточкалар', 'Флеш-карточки по реальному учебнику')}
                </h2>
              </div>

              <div className="geo-flashcard-stage">
                <div
                  className={`geo-flashcard ${fcFlipped ? 'geo-flashcard--flipped' : ''}`}
                  onClick={() => setFcFlipped((v) => !v)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === ' ' || e.key === 'Enter') {
                      e.preventDefault();
                      setFcFlipped((v) => !v);
                    }
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ padding: '3px 10px', borderRadius: 999, background: '#18181b', color: '#ffe066', fontSize: 11, fontWeight: 800, textTransform: 'uppercase' }}>
                      {fcFlipped ? t('ЖАУАП', 'ОТВЕТ') : currentCard.category}
                    </span>
                    <span style={{ fontSize: 11.5, color: '#64748b' }}>📖 {currentCard.sourceRef}</span>
                  </div>

                  <div style={{ fontSize: fcFlipped ? 16 : 21, fontWeight: fcFlipped ? 600 : 800, lineHeight: 1.5, textAlign: 'center', margin: '18px 0' }}>
                    {fcFlipped ? pick(currentCard.back) : pick(currentCard.front)}
                  </div>

                  <div style={{ textAlign: 'center', fontSize: 12, color: '#64748b', fontWeight: 700 }}>
                    {t('Аудару үшін басыңыз (немесе Space)', 'Нажмите, чтобы перевернуть (или Space)')}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
                <button
                  type="button"
                  className="edu-btn edu-btn--ghost"
                  onClick={() => {
                    setFcIndex((i) => (i - 1 + lesson.flashcards.length) % lesson.flashcards.length);
                    setFcFlipped(false);
                  }}
                >
                  ← {t('Алдыңғы', 'Назад')}
                </button>
                <button
                  type="button"
                  className="edu-btn"
                  style={{ background: masteredFc.includes(currentCard.id) ? '#0f766e' : '#18181b' }}
                  onClick={() => {
                    setMasteredFc((prev) => (prev.includes(currentCard.id) ? prev : [...prev, currentCard.id]));
                    setFcIndex((i) => (i + 1) % lesson.flashcards.length);
                    setFcFlipped(false);
                  }}
                >
                  <Check size={15} /> {t('Жаттадым ✓', 'Запомнил ✓')}
                </button>
                <button
                  type="button"
                  className="edu-btn edu-btn--coral"
                  onClick={() => {
                    setFcIndex((i) => (i + 1) % lesson.flashcards.length);
                    setFcFlipped(false);
                  }}
                >
                  {t('Келесі →', 'Далее →')}
                </button>
              </div>
            </section>
          )}

          {/* ═══════════════ TAB 5: PERSONAL NOTEBOOK («OMA KIRJA / ЖЕКЕ ДӘПТЕР») ═══════════════ */}
          {tab === 'homework' && (
            <BenchmarkHomeworkPanel
              lessonId={lesson.id}
              subject="geography"
              grade={9}
              paragraphNum="8–11"
              title={pick(lesson.title)}
              language={lang}
              checklist={[
                t('Жердің ішкі қабаттары мен 7 ірі литосфералық плитаны дәптерге сызып белгілеу', 'Зарисовать внутренние слои Земли и выписать 7 крупных литосферных плит'),
                t('Қазақстанның ең биік нүктесі (Хан Тәңірі 6995 м) мен ең төмен ойпатын (Қарақия −132 м) картадан табу', 'Найти на карте Хан-Тенгри (6995 м) и впадину Каракия (−132 м), рассчитать амплитуду'),
                t('4 оқулықтағы геохронология мен тау жасалу кезеңдерін салыстыру (Кайнозой, Мезозой, Палеозой)', 'Сравнить геохронологию и эпохи горообразования по 4 учебникам РК'),
              ]}
              textbookTasks={[
                t('9 кл. Алматыкітап (2024, §8–9): Қазақстан аумағындағы ежелгі платформа мен жас платформаларды атап, олардың пайдалы қазбаларымен байланысын түсіндір.', '9 кл. Алматыкітап (2024, §8–9): Назови древние и молодые платформы на территории Казахстана и объясни их связь с полезными ископаемыми.'),
                t('8 кл. Алматыкітап (2025, §8–9): Эндогендік және экзогендік жер бедері түзуші күштердің айырмашылығын 3 мысалмен салыстыр.', '8 кл. Алматыкітап (2025, §8–9): Сравни эндогенные и экзогенные силы рельефообразования на 3 реальных примерах.'),
                t('7 кл. Алматыкітап (2025): Хан Тәңірі (6995 м) мен Қарақия ойпатының (−132 м) абсолют биіктіктер амплитудасын есепте.', '7 кл. Алматыкітап (2025): Рассчитай амплитуду высот между Хан-Тенгри (6995 м) и впадиной Каракия (−132 м).'),
              ]}
              untPrompt={t(
                'Оронимдер (Хан Тәңірі, Мұзтау, Бесбақан, Сарыарқа) мен геохронология кезеңдері бойынша қысқаша жазбаша жауап жазып, үй тапсырмасын тапсыр.',
                'Запиши краткие ответы на упражнения учебников и главные цифры Казахстана для ҰБТ, затем нажми «Сдать домашнее задание».',
              )}
            />
          )}

          {tab === 'notebook' && (
            <section className="geo-section-card">
              <h2 style={{ margin: 0, fontFamily: 'var(--geo-font-serif)', fontSize: 22 }}>
                📓 {t('Жеке дәптер (Сабақ бойынша жазбалар мен сақталған фактілер)', 'Моя тетрадь (Личные заметки и сохранённые факты)')}
              </h2>
              <textarea
                value={notebookText}
                onChange={(e) => setNotebookText(e.target.value)}
                rows={8}
                placeholder={t(
                  'Осы жерге өзіңнің қысқаша конспектіңді, формулаларды немесе қиын сұрақтарды жазып қой — автоматты түрде сақталады...',
                  'Запишите сюда свои заметки, формулы или сложные места — всё сохраняется автоматически...',
                )}
                style={{
                  width: '100%',
                  padding: 16,
                  borderRadius: 14,
                  border: '1.5px solid #d4d4d8',
                  fontFamily: 'var(--geo-font-ui)',
                  fontSize: 14,
                  lineHeight: 1.65,
                  resize: 'vertical',
                }}
              />

              <div>
                <h3 style={{ margin: '6px 0 10px', fontSize: 15.5 }}>
                  🔖 {t(`Сақталған фактілер (${savedFacts.length})`, `Сохранённые факты (${savedFacts.length})`)}
                </h3>
                {savedFacts.length === 0 ? (
                  <p style={{ color: '#64748b', fontSize: 13.5, margin: 0 }}>
                    {t('Оқулықтағы 01–25 Факт-Базасынан кез келген жолдың жанындағы белгіні басып сақтап ал.', 'Отметьте закладкой любой факт в Факт-Базе 01–25 в разделе «Учебник».')}
                  </p>
                ) : (
                  <div className="geo-fact-list">
                    {lesson.factBase
                      .filter((r) => savedFacts.includes(r.no))
                      .map((r) => (
                        <div key={r.no} className="geo-fact-row">
                          <span className="geo-fact-num">{r.no}</span>
                          <span>{pick(r.prompt)}</span>
                          <strong style={{ color: '#0f766e' }}>{pick(r.answer)}</strong>
                          <button type="button" onClick={() => toggleBookmarkFact(r.no)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#f96332' }}>
                            <Bookmark size={16} fill="#f96332" />
                          </button>
                        </div>
                      ))}
                  </div>
                )}
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  );
};
