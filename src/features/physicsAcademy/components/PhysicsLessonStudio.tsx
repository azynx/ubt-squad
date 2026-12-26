import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  Award,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Download,
  FileText,
  FlaskConical,
  Home,
  Layers,
  NotebookPen,
  Printer,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import ubtLogo from '../../../assets/brand/logo-mark.webp';
import iqLabLogo from '../../../assets/brand/iqlab-history.jpg';
import { useApp } from '../../../context/AppContext';
import { saveBlock } from '../../subjects/progress';
import { BenchmarkHomeworkPanel } from '../../courseAcademy/components/BenchmarkHomeworkPanel';
import type { BiText, PhysExamQuestion, PhysLang, PhysLessonData } from '../types';
import { PhysicsMotionLab } from './PhysicsMotionLab';
import { downloadPhysicsOfflineHtml, openPrintablePhysicsStudyKit } from '../physicsPdfExport';
import '../physicsAcademy.css';

type StudioTab = 'textbook' | 'simulator' | 'homework' | 'exam' | 'flashcards' | 'notebook';

interface PhysicsLessonStudioProps {
  lesson: PhysLessonData;
  initialLanguage: PhysLang;
  onClose: () => void;
}

const NOTES_KEY = (id: string) => `ubt_phys_notes_v1_${id}`;
const BOOKMARKS_KEY = (id: string) => `ubt_phys_fact_bm_v1_${id}`;
const KNOWN_FC_KEY = (id: string) => `ubt_phys_fc_known_v1_${id}`;

export const PhysicsLessonStudio: React.FC<PhysicsLessonStudioProps> = ({
  lesson,
  initialLanguage,
  onClose,
}) => {
  const { rewardSubjectLesson, rewardSubjectTest } = useApp();
  const [lang, setLang] = useState<PhysLang>(initialLanguage);
  const [tab, setTab] = useState<StudioTab>('textbook');
  const [activeChapterId, setActiveChapterId] = useState<string>(lesson.chapters[0]?.id || '');

  const t = (kk: string, ru: string) => (lang === 'ru' ? ru : kk);
  const pick = (b: BiText) => (lang === 'ru' ? b.ru : b.kk);

  // Personal notebook & fact bookmarks (persisted in localStorage)
  const [notes, setNotes] = useState<string>(() => {
    try {
      return localStorage.getItem(NOTES_KEY(lesson.id)) || '';
    } catch {
      return '';
    }
  });
  const [bookmarkedFacts, setBookmarkedFacts] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(BOOKMARKS_KEY(lesson.id));
      return raw ? JSON.parse(raw) : ['01', '09', '12'];
    } catch {
      return ['01', '09', '12'];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(NOTES_KEY(lesson.id), notes);
    } catch {
      /* ignore */
    }
  }, [notes, lesson.id]);

  useEffect(() => {
    try {
      localStorage.setItem(BOOKMARKS_KEY(lesson.id), JSON.stringify(bookmarkedFacts));
    } catch {
      /* ignore */
    }
  }, [bookmarkedFacts, lesson.id]);

  const toggleFactBookmark = (no: string) => {
    setBookmarkedFacts((prev) => (prev.includes(no) ? prev.filter((x) => x !== no) : [...prev, no]));
  };

  // Practical calculation inputs
  const [pracInputs, setPracInputs] = useState<Record<string, string>>({});
  const [pracChecked, setPracChecked] = useState<Record<string, boolean>>({});
  const [pracHints, setPracHints] = useState<Record<string, boolean>>({});

  // Tiered A / B / C ҰБТ Exam state
  const [levelFilter, setLevelFilter] = useState<'ALL' | 'A' | 'B' | 'C'>('ALL');
  const [answers, setAnswers] = useState<Record<string, number[]>>({});
  const [examSubmitted, setExamSubmitted] = useState(false);

  const visibleQuestions = useMemo(
    () => (levelFilter === 'ALL' ? lesson.examQuestions : lesson.examQuestions.filter((q) => q.level === levelFilter)),
    [lesson.examQuestions, levelFilter],
  );

  const toggleExamAnswer = (q: PhysExamQuestion, idx: number) => {
    if (examSubmitted) return;
    setAnswers((prev) => {
      const cur = prev[q.id] || [];
      if (q.kind === 'single') return { ...prev, [q.id]: [idx] };
      if (q.kind === 'multi') {
        const next = cur.includes(idx) ? cur.filter((x) => x !== idx) : [...cur, idx].sort((a, b) => a - b);
        return { ...prev, [q.id]: next };
      }
      // order: append or remove from end / toggle
      if (cur.includes(idx)) return { ...prev, [q.id]: cur.filter((x) => x !== idx) };
      return { ...prev, [q.id]: [...cur, idx] };
    });
  };

  const isQuestionCorrect = (q: PhysExamQuestion): boolean => {
    const picked = answers[q.id] || [];
    if (picked.length !== q.correctIndices.length) return false;
    if (q.kind === 'order') {
      return picked.every((v, i) => v === q.correctIndices[i]);
    }
    const sortedPicked = [...picked].sort((a, b) => a - b);
    const sortedAns = [...q.correctIndices].sort((a, b) => a - b);
    return sortedPicked.every((v, i) => v === sortedAns[i]);
  };

  const examScore = useMemo(() => {
    const total = visibleQuestions.length;
    const correct = visibleQuestions.filter(isQuestionCorrect).length;
    const weakSubtopics = Array.from(
      new Set(visibleQuestions.filter((q) => !isQuestionCorrect(q)).map((q) => pick(q.subtopic))),
    );
    return { total, correct, pct: total ? Math.round((correct / total) * 100) : 0, weakSubtopics };
  }, [visibleQuestions, answers, lang]);

  const handleSubmitExam = () => {
    setExamSubmitted(true);
    saveBlock('physics', `phys_academy_${lesson.id}`, examScore.pct);
    rewardSubjectLesson('physics', `phys_academy_${lesson.id}`);
    rewardSubjectTest('physics', `phys_academy_test_${lesson.id}`, examScore.correct, examScore.total);
  };

  // Flashcards state
  const [fcIdx, setFcIdx] = useState(0);
  const [fcFlipped, setFcFlipped] = useState(false);
  const [knownFcs, setKnownFcs] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(KNOWN_FC_KEY(lesson.id));
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(KNOWN_FC_KEY(lesson.id), JSON.stringify(knownFcs));
    } catch {
      /* ignore */
    }
  }, [knownFcs, lesson.id]);

  const curFc = lesson.flashcards[fcIdx] || lesson.flashcards[0];

  const scrollToSection = (id: string) => {
    setTab('textbook');
    setActiveChapterId(id);
    window.setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  return (
    <div className="phys-studio">
      {/* Sticky Top Navigation */}
      <header className="phys-topbar">
        <div className="phys-topbar-left">
          <button type="button" className="phys-btn" onClick={onClose}>
            <ArrowLeft size={15} /> {t('Физика картасына', 'К карте физики')}
          </button>
          <span className="phys-brand-lockup">
            <img src={ubtLogo} alt="UBT SQUAD" />
            <span>UBT SQUAD</span>
            <span className="phys-brand-x">×</span>
            <img src={iqLabLogo} alt="IQ LAB" />
            <span>IQ LAB</span>
          </span>
        </div>

        <nav className="phys-tabs" aria-label={t('Сабақ бөлімдері', 'Разделы урока')}>
          <button type="button" className={`phys-tab-btn ${tab === 'textbook' ? 'phys-tab-btn--active' : ''}`} onClick={() => setTab('textbook')}>
            <BookOpen size={14} /> {t('Оқулық', 'Учебник')}
          </button>
          <button type="button" className={`phys-tab-btn ${tab === 'simulator' ? 'phys-tab-btn--active' : ''}`} onClick={() => setTab('simulator')}>
            <Activity size={14} /> {t('Симулятор & Графиктер', 'Симулятор и Графики')}
          </button>
          <button type="button" className={`phys-tab-btn ${tab === 'homework' ? 'phys-tab-btn--active' : ''}`} onClick={() => setTab('homework')}>
            <Home size={14} /> {t('Үй тапсырмасы', 'Домашнее задание')}
          </button>
          <button type="button" className={`phys-tab-btn ${tab === 'exam' ? 'phys-tab-btn--active' : ''}`} onClick={() => setTab('exam')}>
            <ClipboardCheck size={14} /> {t('Практикум & ҰБТ A/B/C', 'Практикум и ҰБТ A/B/C')}
          </button>
          <button type="button" className={`phys-tab-btn ${tab === 'flashcards' ? 'phys-tab-btn--active' : ''}`} onClick={() => setTab('flashcards')}>
            <Layers size={14} /> {t(`Карточка (${knownFcs.length}/${lesson.flashcards.length})`, `Карточки (${knownFcs.length}/${lesson.flashcards.length})`)}
          </button>
          <button type="button" className={`phys-tab-btn ${tab === 'notebook' ? 'phys-tab-btn--active' : ''}`} onClick={() => setTab('notebook')}>
            <NotebookPen size={14} /> {t(`Жеке дәптер (${bookmarkedFacts.length})`, `Тетрадь (${bookmarkedFacts.length})`)}
          </button>
        </nav>

        <div className="phys-topbar-actions">
          <button
            type="button"
            className="phys-btn"
            onClick={() => setLang((l) => (l === 'kk' ? 'ru' : 'kk'))}
            title={t('Тілді ауыстыру', 'Переключить язык')}
          >
            {lang === 'kk' ? 'ҚАЗ → РУС' : 'РУС → ҚАЗ'}
          </button>
          <button
            type="button"
            className="phys-btn phys-btn--primary"
            onClick={() => openPrintablePhysicsStudyKit(lesson, lang, notes)}
          >
            <Printer size={14} /> {t('PDF База', 'PDF База')}
          </button>
          <button
            type="button"
            className="phys-btn"
            onClick={() => downloadPhysicsOfflineHtml(lesson, lang, notes)}
            title={t('Офлайн HTML базасын жүктеу', 'Скачать офлайн HTML-базу')}
          >
            <Download size={14} /> HTML
          </button>
        </div>
      </header>

      <div className="phys-shell">
        {/* Left Finnish Textbook Outline Sidebar */}
        <aside className="phys-sidebar">
          <div>
            <div className="phys-sidebar-label">{t('1.1 Сабақ мазмұны', 'Оглавление урока 1.1')}</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              {lesson.chapters.map((ch) => (
                <button
                  key={ch.id}
                  type="button"
                  className={`phys-toc-item ${tab === 'textbook' && activeChapterId === ch.id ? 'phys-toc-item--active' : ''}`}
                  onClick={() => scrollToSection(ch.id)}
                >
                  <span className="phys-toc-num">{ch.index}</span>
                  <span>{pick(ch.title)}</span>
                </button>
              ))}
              <button type="button" className="phys-toc-item" onClick={() => scrollToSection('phys-editions')}>
                <span className="phys-toc-num" style={{ background: '#fef3c7', color: '#92400e' }}>⚖</span>
                <span>{t('5 оқулық салыстыруы + қателер', 'Сравнение 5 изданий + опечатки')}</span>
              </button>
              <button type="button" className="phys-toc-item" onClick={() => scrollToSection('phys-facts')}>
                <span className="phys-toc-num" style={{ background: '#e0f2fe', color: '#0369a1' }}>25</span>
                <span>{t('01–25 Факт & Формула базасы', 'База фактов 01–25')}</span>
              </button>
            </div>
          </div>

          <div style={{ borderTop: '1px solid #eef2f9', paddingTop: 12 }}>
            <div className="phys-sidebar-label">{t('Интерактивті құралдар', 'Интерактивные модули')}</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <button type="button" className="phys-btn phys-btn--dark" style={{ justifyContent: 'center' }} onClick={() => setTab('simulator')}>
                <FlaskConical size={14} /> {t('Симуляторды ашу', 'Открыть симулятор')}
              </button>
              <button type="button" className="phys-btn" style={{ justifyContent: 'center' }} onClick={() => setTab('exam')}>
                <Award size={14} /> {t('ҰБТ A/B/C емтиханы', 'Экзамен ҰБТ A/B/C')}
              </button>
            </div>
          </div>

          <div style={{ borderTop: '1px solid #eef2f9', paddingTop: 12, fontSize: 11.5, color: '#475569', lineHeight: 1.5 }}>
            <strong style={{ color: '#0f172a', display: 'flex', alignItems: 'center', gap: 5, marginBottom: 4 }}>
              <ShieldCheck size={14} color="#059669" /> {t('100% нақты оқулықтар', '100% реальные учебники')}
            </strong>
            {pick(lesson.gradesMerged)}
          </div>
        </aside>

        {/* Main Content Canvas */}
        <main className="phys-main">
          {/* === TAB 1: EDITORIAL TEXTBOOK SPREAD === */}
          {tab === 'textbook' && (
            <>
              <section className="phys-hero-spread">
                <div className="phys-hero-badge-row">
                  <span className="phys-pill">✦ {t(`${lesson.week}-апта · Сабақ ${lesson.code}`, `Неделя ${lesson.week} · Урок ${lesson.code}`)}</span>
                  <span className="phys-pill">⏱ ~{lesson.estimatedMinutes} мин</span>
                  <span className="phys-pill">📘 {pick(lesson.gradesMerged)}</span>
                </div>
                <h1 className="phys-hero-title">{pick(lesson.title)}</h1>
                <p className="phys-hero-sub">{pick(lesson.subtitle)}</p>

                <div className="phys-intro-grid">
                  <div className="phys-intro-card">
                    <h4>{t('Неге бұл тақырып маңызды?', 'Почему тема критична для ҰБТ?')}</h4>
                    <p style={{ margin: 0, fontSize: 12.5, lineHeight: 1.55, color: '#f1f5f9' }}>{pick(lesson.intro.whyImportant)}</p>
                  </div>
                  <div className="phys-intro-card">
                    <h4>{t('Сабақ соңында меңгересің', 'Чему научишься')}</h4>
                    <ul>
                      {lesson.intro.youWillLearn.map((it, idx) => (
                        <li key={idx}>{pick(it)}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="phys-intro-card">
                    <h4>{t('Келесі тақырыптармен байланыс', 'Связь со следующими темами')}</h4>
                    <ul>
                      {lesson.intro.nextLinks.map((it, idx) => (
                        <li key={idx}>{pick(it)}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </section>

              {/* 6 Deep Theory Chapters */}
              {lesson.chapters.map((ch) => (
                <article key={ch.id} id={ch.id} className="phys-card">
                  <div className="phys-chapter-head">
                    <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                      <span className="phys-chapter-num">{ch.index}</span>
                      <div>
                        <h2 className="phys-chapter-title">{pick(ch.title)}</h2>
                        <p className="phys-chapter-sub">{pick(ch.subtitle)}</p>
                      </div>
                    </div>
                  </div>

                  <div className="phys-prose">
                    {ch.paragraphs.map((p, i) => (
                      <p key={i}>{pick(p)}</p>
                    ))}
                  </div>

                  {ch.formulas && ch.formulas.length > 0 && (
                    <div className="phys-formula-grid">
                      {ch.formulas.map((f, idx) => (
                        <div key={idx} className="phys-formula-card">
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                            <strong style={{ fontSize: 13 }}>{pick(f.name)}</strong>
                            <span className="phys-formula-unit">{f.siUnit}</span>
                          </div>
                          <div className="phys-formula-eq">{f.formula}</div>
                          <span style={{ fontSize: 12, color: '#334155', lineHeight: 1.45 }}>{pick(f.variables)}</span>
                          {f.untTip && (
                            <span style={{ fontSize: 11.5, fontWeight: 700, color: '#0369a1', marginTop: 2 }}>
                              ✦ {pick(f.untTip)}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {ch.table && (
                    <div className="phys-table-wrap">
                      <table className="phys-table">
                        <thead>
                          <tr>
                            {ch.table.headers.map((h, hi) => (
                              <th key={hi}>{pick(h)}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {ch.table.rows.map((row, ri) => (
                            <tr key={ri}>
                              {row.map((cell, ci) => (
                                <td key={ci}>{pick(cell)}</td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {ch.callout && (
                    <div className={`phys-callout phys-callout--${ch.callout.kind}`}>
                      <strong style={{ display: 'block', marginBottom: 4, fontSize: 13.5 }}>{pick(ch.callout.title)}</strong>
                      <div style={{ fontSize: 13.5, lineHeight: 1.55 }}>{pick(ch.callout.body)}</div>
                    </div>
                  )}

                  <div className="phys-citations">
                    {ch.citations.map((c, ci) => (
                      <span key={ci} className={`phys-cite-chip phys-cite-chip--${c.status}`}>
                        {c.status === 'verified' ? '✓' : '⚖'} {pick(c.label)}
                      </span>
                    ))}
                  </div>
                </article>
              ))}

              {/* Real Cross-Edition Comparisons & Textbook Errata */}
              <section id="phys-editions" className="phys-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <AlertTriangle size={22} color="#d97706" />
                  <div>
                    <h2 className="phys-chapter-title">
                      {t('Оқулықтарды салыстыру және табылған нақты қателіктер (Errata)', 'Сравнение 5 учебных изданий и реальные опечатки учебников РК')}
                    </h2>
                    <p className="phys-chapter-sub">
                      {t('UBT SQUAD × IQ LAB редакциясы 2019–2025 жылғы түпнұсқа PDF/EPUB беттерінен тексерді', 'Проверено редакцией UBT SQUAD × IQ LAB по оригинальным страницам PDF/EPUB')}
                    </p>
                  </div>
                </div>
                {lesson.editionComparisons.map((ed) => (
                  <div key={ed.id} className="phys-edition-card">
                    <strong style={{ fontSize: 15, color: '#92400e' }}>{pick(ed.title)}</strong>
                    <div className="phys-edition-grid">
                      {ed.editions.map((e, i) => (
                        <div key={i} className="phys-edition-col">
                          <div style={{ fontWeight: 800, color: '#1e3a8a', marginBottom: 4, fontSize: 12 }}>{pick(e.source)}</div>
                          <div>{pick(e.claim)}</div>
                        </div>
                      ))}
                    </div>
                    <div style={{ fontSize: 13, color: '#475569' }}>
                      <strong>{t('Айырмашылық себебі:', 'Почему различаются:')}</strong> {pick(ed.whyDifferent)}
                    </div>
                    <div style={{ padding: '9px 12px', borderRadius: 10, background: '#ecfdf5', border: '1px solid #a7f3d0', fontSize: 13, color: '#065f46' }}>
                      <strong>✦ {t('ҰБТ-да қалай белгілеу керек:', 'Что нужно знать на ҰБТ:')}</strong> {pick(ed.untTakeaway)}
                    </div>
                  </div>
                ))}
              </section>

              {/* 4-Step Memory Algorithm + Summary */}
              <section className="phys-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <h2 className="phys-chapter-title">{pick(lesson.memorySchema.title)}</h2>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 10 }}>
                  {lesson.memorySchema.steps.map((st) => (
                    <div key={st.badge} style={{ padding: 14, borderRadius: 13, background: '#f8fbff', border: '1px solid #bfdbfe' }}>
                      <span style={{ fontSize: 11, fontWeight: 900, color: '#1d4ed8', fontFamily: 'monospace' }}>STEP {st.badge}</span>
                      <div style={{ fontWeight: 800, fontSize: 14, margin: '4px 0' }}>{pick(st.title)}</div>
                      <div style={{ fontSize: 12.5, color: '#334155', lineHeight: 1.5 }}>{pick(st.detail)}</div>
                    </div>
                  ))}
                </div>
                <div style={{ padding: 14, borderRadius: 13, background: '#0f172a', color: '#f8fafc' }}>
                  <strong style={{ display: 'block', marginBottom: 6, color: '#38bdf8', fontSize: 13 }}>
                    ✦ {t('Сабақтың 5 басты қорытындысы', '5 главных выводов урока')}
                  </strong>
                  <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, lineHeight: 1.6 }}>
                    {lesson.summaryBullets.map((b, i) => (
                      <li key={i}>{pick(b)}</li>
                    ))}
                  </ul>
                </div>
              </section>

              {/* 01–25 High-Density Fact Base */}
              <section id="phys-facts" className="phys-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                  <div>
                    <h2 className="phys-chapter-title">{t('01–25 Факт және Формула базасы (ҰБТ шпаргалкасы)', 'База 01–25 фактов и формул (формат ҰБТ)')}</h2>
                    <p className="phys-chapter-sub">{t('Кез келген фактіні «Жеке дәптерге» сақтап қой', 'Отметь важные факты — они попадут в твою «Личную тетрадь»')}</p>
                  </div>
                  <button type="button" className="phys-btn phys-btn--primary" onClick={() => setTab('simulator')}>
                    <Sparkles size={14} /> {t('Енді симуляторда тексер →', 'Проверить в симуляторе →')}
                  </button>
                </div>

                <div style={{ display: 'grid', gap: 8 }}>
                  {lesson.factBase.map((row) => {
                    const saved = bookmarkedFacts.includes(row.no);
                    return (
                      <div key={row.no} className="phys-fact-row">
                        <span className="phys-fact-num">{row.no}</span>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 7, flexWrap: 'wrap' }}>
                            <strong style={{ fontSize: 13.5 }}>{pick(row.prompt)}</strong>
                            <span style={{ fontSize: 10.5, fontWeight: 800, padding: '1px 7px', borderRadius: 999, background: '#eff6ff', color: '#1d4ed8' }}>
                              {pick(row.tag)}
                            </span>
                          </div>
                          <div style={{ fontSize: 13, color: '#1e293b', lineHeight: 1.5 }}>
                            {pick(row.answer)}{' '}
                            {row.formula && (
                              <code style={{ background: '#e0f2fe', color: '#0369a1', padding: '1px 6px', borderRadius: 5, fontWeight: 800 }}>
                                {row.formula}
                              </code>
                            )}
                          </div>
                          <span style={{ fontSize: 11, color: '#64748b' }}>📘 {row.sourceRef}</span>
                        </div>
                        <button
                          type="button"
                          className="phys-btn"
                          style={{
                            padding: '6px 9px',
                            background: saved ? '#eff6ff' : '#ffffff',
                            borderColor: saved ? '#1d4ed8' : '#dbe3f0',
                            color: saved ? '#1d4ed8' : '#64748b',
                          }}
                          onClick={() => toggleFactBookmark(row.no)}
                          title={t('Дәптерге сақтау', 'Сохранить в тетрадь')}
                        >
                          {saved ? <BookmarkCheck size={15} /> : <Bookmark size={15} />}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </section>
            </>
          )}

          {/* === TAB 2: INTERACTIVE SIMULATOR & LIVE GRAPHS === */}
          {tab === 'simulator' && <PhysicsMotionLab language={lang} />}

          {/* === TAB 2.5: HOMEWORK (ҮЙ ТАПСЫРМАСЫ / ДОМАШНЕЕ ЗАДАНИЕ) === */}
          {tab === 'homework' && (
            <BenchmarkHomeworkPanel
              lessonId={lesson.id}
              subject="physics"
              grade={10}
              paragraphNum="1–6"
              title={pick(lesson.title)}
              language={lang}
              checklist={[
                t('Барлық 6 бөлімдегі формулалар мен ХБЖ бірліктерін (v, a, g, ω, ε, a_τ, a_n, R_A) дәптерге жазу', 'Выписать все формулы и единицы СИ из 6 разделов (v, a, g, ω, ε, a_τ, a_n, R_A)'),
                t('5 оқулық салыстыруындағы баспа қателерін (Мектеп 14–15 б., 17 б. №6) белгілеп жаттау', 'Запомнить все 5 сравнений учебников и опечаток (Мектеп с. 14–15, с. 17 №6)'),
                t('Симуляторда «Еркін түсу (1:3:5)» және 30°/60° баллистика тәжірибелерін тексеру', 'Проверить в симуляторе закон Галилея 1:3:5 и парные углы 30°/60°'),
              ]}
              textbookTasks={[
                t('9 кл. Арман-ПВ (18-б., №2): Тікұшақ солтүстікке 40 км, сосын 90° бұрылып 30 км ұшты. Жолы мен орын ауыстыруын есепте.', '9 кл. Арман-ПВ (с. 18, №2): Вертолёт пролетел 40 км на север и 30 км под 90°. Найди путь и перемещение.'),
                t('9 кл. Арман-ПВ (32-б., Тапсырма 1): Еркін түскен дене 1-секундта 5 м жүрсе, 3-ші және 5-ші секундта қанша метр өтеді?', '9 кл. Арман-ПВ (с. 32, Зад. 1): Если за 1-ю секунду тело пролетело 5 м, сколько оно пролетит за 3-ю и 5-ю секунды?'),
                t('10 кл. Мектеп (16-б.): Ұзындығы 5 м авто 90 км/сағ жылдамдықпен 50 м жүк колоннасын (72 км/сағ) қанша секундта басып озады?', '10 кл. Мектеп (с. 16): Авто длиной 5 м (90 км/ч) обгоняет колонну длиной 50 м (72 км/ч). Найди время обгона.'),
                t('10 кл. Арман-ПВ (34-б.): 60° бұрышпен v₀ = 20 м/с жылдамдықпен лақтырылған дененің төбесіндегі қисықтық радиусын R_A тап.', '10 кл. Арман-ПВ (с. 34): Найди радиус кривизны R_A в вершине траектории при v₀ = 20 м/с, α = 60° (g = 10).'),
              ]}
              untPrompt={t(
                'Қысқаша жазбаша шешімді және кинематикада өзің ең жиі шатасатын 2 формуланы төменге жазып, үй тапсырмасын тапсыр.',
                'Запиши краткие решения задач выше и 2 формулы кинематики, которые чаще всего забываются на ҰБТ, затем сдай ДЗ.',
              )}
            />
          )}

          {/* === TAB 3: PRACTICAL LAB + TIERED A/B/C ҰБТ EXAM === */}
          {tab === 'exam' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              {/* Practical Calculation Labs */}
              <section className="phys-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <h2 className="phys-chapter-title">{t('Практикум: нақты сандық есептеулер (Оқулықтардан)', 'Практикум: числовые расчётные задачи (из учебников)')}</h2>
                {lesson.practicals.map((pr) => {
                  const rawVal = pracInputs[pr.id] || '';
                  const numVal = Number(rawVal.replace(',', '.'));
                  const isChecked = !!pracChecked[pr.id];
                  const isOk =
                    isChecked &&
                    pr.numericAnswer !== undefined &&
                    !Number.isNaN(numVal) &&
                    Math.abs(numVal - pr.numericAnswer) <= (pr.tolerance ?? 0.5);
                  return (
                    <div key={pr.id} style={{ padding: 16, borderRadius: 14, border: '1px solid #dbe3f0', background: '#f8fbff', display: 'flex', flexDirection: 'column', gap: 10 }}>
                      <strong style={{ fontSize: 15, color: '#1e3a8a' }}>{pick(pr.title)}</strong>
                      <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.55 }}>{pick(pr.prompt)}</p>

                      {pr.dataTable && (
                        <div className="phys-table-wrap" style={{ margin: 0 }}>
                          <table className="phys-table">
                            <thead>
                              <tr>{pr.dataTable.headers.map((h, i) => <th key={i}>{pick(h)}</th>)}</tr>
                            </thead>
                            <tbody>
                              {pr.dataTable.rows.map((r, ri) => (
                                <tr key={ri}>{r.map((c, ci) => <td key={ci}>{pick(c)}</td>)}</tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}

                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                        <input
                          type="text"
                          value={rawVal}
                          onChange={(e) => {
                            setPracInputs((p) => ({ ...p, [pr.id]: e.target.value }));
                            setPracChecked((p) => ({ ...p, [pr.id]: false }));
                          }}
                          placeholder={t(`Жауапты енгіз (${pr.unit || ''})`, `Введи число (${pr.unit || ''})`)}
                          style={{ padding: '8px 12px', borderRadius: 9, border: '1.5px solid #93c5fd', width: 170, fontSize: 14, fontWeight: 700 }}
                        />
                        {pr.unit && <span style={{ fontWeight: 800, color: '#475569' }}>{pr.unit}</span>}
                        <button
                          type="button"
                          className="phys-btn phys-btn--primary"
                          onClick={() => setPracChecked((p) => ({ ...p, [pr.id]: true }))}
                        >
                          {t('Тексеру', 'Проверить')}
                        </button>
                        {pr.formulaHint && (
                          <button
                            type="button"
                            className="phys-btn"
                            onClick={() => setPracHints((p) => ({ ...p, [pr.id]: !p[pr.id] }))}
                          >
                            {t('Формула кеңесі', 'Подсказка формулы')}
                          </button>
                        )}
                      </div>

                      {pracHints[pr.id] && pr.formulaHint && (
                        <div style={{ padding: '7px 10px', borderRadius: 8, background: '#e0f2fe', color: '#0369a1', fontFamily: 'monospace', fontSize: 12.5, fontWeight: 700 }}>
                          {pr.formulaHint}
                        </div>
                      )}

                      {isChecked && (
                        <div style={{ padding: '10px 12px', borderRadius: 10, background: isOk ? '#ecfdf5' : '#fef2f2', border: `1px solid ${isOk ? '#a7f3d0' : '#fecaca'}`, fontSize: 13 }}>
                          <strong style={{ color: isOk ? '#065f46' : '#991b1b' }}>
                            {isOk
                              ? t(`✓ Дәл таптың! Жауап: ${pr.numericAnswer} ${pr.unit || ''}`, `✓ Точно! Ответ: ${pr.numericAnswer} ${pr.unit || ''}`)
                              : t(`✗ Дұрыс жауап: ${pr.numericAnswer} ${pr.unit || ''}`, `✗ Правильный ответ: ${pr.numericAnswer} ${pr.unit || ''}`)}
                          </strong>
                          <div style={{ marginTop: 4, color: '#1e293b' }}>{pick(pr.explanation)}</div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </section>

              {/* Tiered A / B / C ҰБТ Exam */}
              <section className="phys-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                  <div>
                    <h2 className="phys-chapter-title">{t('ҰБТ деңгейлік емтиханы (A / B / C · 12 тапсырма)', 'Уровневый экзамен ҰБТ (A / B / C · 12 заданий)')}</h2>
                    <p className="phys-chapter-sub">{t('Бір жауапты, көп жауапты және реттілік орнату тапсырмалары — барлығы оқулық дәлелімен', 'Одиночный выбор, множественный выбор и порядок — все с доказательствами из учебников')}</p>
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    {(['ALL', 'A', 'B', 'C'] as const).map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        className={`phys-btn ${levelFilter === lvl ? 'phys-btn--primary' : ''}`}
                        onClick={() => {
                          setLevelFilter(lvl);
                          setExamSubmitted(false);
                        }}
                      >
                        {lvl === 'ALL' ? t('Барлығы (12)', 'Все (12)') : `${t('Деңгей', 'Уровень')} ${lvl}`}
                      </button>
                    ))}
                  </div>
                </div>

                {visibleQuestions.map((q, qIdx) => {
                  const picked = answers[q.id] || [];
                  const correct = examSubmitted && isQuestionCorrect(q);
                  return (
                    <div
                      key={q.id}
                      style={{
                        padding: 16,
                        borderRadius: 14,
                        border: `1.5px solid ${examSubmitted ? (correct ? '#10b981' : '#ef4444') : '#dbe3f0'}`,
                        background: '#ffffff',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 10,
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                          <span style={{ padding: '2px 8px', borderRadius: 6, background: q.level === 'C' ? '#7c3aed' : q.level === 'B' ? '#0284c7' : '#059669', color: '#fff', fontSize: 11, fontWeight: 800 }}>
                            {t('Деңгей', 'Уровень')} {q.level}
                          </span>
                          <span style={{ fontSize: 12, fontWeight: 700, color: '#475569' }}>
                            #{qIdx + 1} · {pick(q.subtopic)}
                          </span>
                        </div>
                        <span style={{ fontSize: 11, fontWeight: 700, color: '#64748b' }}>
                          {q.kind === 'multi'
                            ? t('Көп жауапты', 'Несколько ответов')
                            : q.kind === 'order'
                              ? t('Өсу ретімен бас (1→4)', 'Нажимай по порядку (1→4)')
                              : t('1 дұрыс жауап', '1 верный ответ')}
                        </span>
                      </div>

                      <div style={{ fontSize: 14.5, fontWeight: 700, lineHeight: 1.5 }}>{pick(q.prompt)}</div>

                      <div style={{ display: 'grid', gap: 7 }}>
                        {q.options.map((opt, oi) => {
                          const isSel = picked.includes(oi);
                          const orderPos = q.kind === 'order' ? picked.indexOf(oi) : -1;
                          const isAns = q.correctIndices.includes(oi);
                          return (
                            <button
                              key={oi}
                              type="button"
                              onClick={() => toggleExamAnswer(q, oi)}
                              style={{
                                textAlign: 'left',
                                padding: '10px 13px',
                                borderRadius: 11,
                                border: `1.5px solid ${
                                  examSubmitted
                                    ? isAns
                                      ? '#059669'
                                      : isSel
                                        ? '#dc2626'
                                        : '#e2e8f0'
                                    : isSel
                                      ? '#1d4ed8'
                                      : '#dbe3f0'
                                }`,
                                background: examSubmitted
                                  ? isAns
                                    ? '#ecfdf5'
                                    : isSel
                                      ? '#fef2f2'
                                      : '#ffffff'
                                  : isSel
                                    ? '#eff6ff'
                                    : '#ffffff',
                                fontSize: 13.5,
                                fontWeight: isSel ? 700 : 500,
                                cursor: examSubmitted ? 'default' : 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                gap: 8,
                              }}
                            >
                              <span>
                                <strong style={{ marginRight: 8, color: '#1d4ed8' }}>{String.fromCharCode(65 + oi)}.</strong>
                                {pick(opt)}
                              </span>
                              {orderPos >= 0 && (
                                <span style={{ padding: '2px 8px', borderRadius: 999, background: '#1d4ed8', color: '#fff', fontSize: 11, fontWeight: 800 }}>
                                  #{orderPos + 1}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>

                      {examSubmitted && (
                        <div style={{ padding: '10px 12px', borderRadius: 10, background: '#f8fafc', border: '1px solid #cbd5e1', fontSize: 12.5, lineHeight: 1.55 }}>
                          <div><strong>{t('Талдау:', 'Разбор:')}</strong> {pick(q.explanation)}</div>
                          <div style={{ color: '#065f46', marginTop: 3 }}><strong>✓ {t('Оқулық дәлелі:', 'Источник:')}</strong> {pick(q.proof)}</div>
                          <div style={{ color: '#b45309', marginTop: 3 }}><strong>⚠ {t('Жиі қате:', 'Типичная ошибка:')}</strong> {pick(q.typicalMistake)}</div>
                        </div>
                      )}
                    </div>
                  );
                })}

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button type="button" className="phys-btn phys-btn--primary" onClick={handleSubmitExam}>
                      <CheckCircle2 size={15} /> {t('Емтиханды тексеру және сақтау', 'Проверить экзамен и сохранить прогресс')}
                    </button>
                    {examSubmitted && (
                      <button
                        type="button"
                        className="phys-btn"
                        onClick={() => {
                          setAnswers({});
                          setExamSubmitted(false);
                        }}
                      >
                        <RotateCcw size={14} /> {t('Қайта тапсыру', 'Пройти заново')}
                      </button>
                    )}
                  </div>

                  {examSubmitted && (
                    <div style={{ padding: '10px 14px', borderRadius: 12, background: '#0f172a', color: '#ffffff', fontSize: 13.5, fontWeight: 800 }}>
                      {t('Нәтиже:', 'Результат:')} {examScore.correct}/{examScore.total} ({examScore.pct}%)
                      {examScore.weakSubtopics.length > 0 && (
                        <div style={{ fontSize: 11.5, fontWeight: 500, color: '#fcd34d', marginTop: 3 }}>
                          {t('Қайталау керек:', 'Повторить темы:')} {examScore.weakSubtopics.join(', ')}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </section>
            </div>
          )}

          {/* === TAB 4: ACTIVE-RECALL FLASHCARDS === */}
          {tab === 'flashcards' && (
            <section className="phys-card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                <div>
                  <h2 className="phys-chapter-title">{t('Белсенді еске түсіру карточкалары (15 формула мен тұзақ)', 'Карточки активного запоминания (15 формул и ловушек)')}</h2>
                  <p className="phys-chapter-sub">{t('Жауапты көру үшін карточканы бас', 'Нажми на карточку, чтобы перевернуть')}</p>
                </div>
                <span style={{ fontWeight: 800, color: '#1d4ed8', fontSize: 13 }}>
                  {fcIdx + 1} / {lesson.flashcards.length} · {t('Меңгерілді:', 'Выучено:')} {knownFcs.length}
                </span>
              </div>

              <div className="phys-flash-wrap">
                <div
                  className={`phys-flash-card ${fcFlipped ? 'phys-flash-card--flipped' : ''}`}
                  onClick={() => setFcFlipped((f) => !f)}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 11.5, fontWeight: 800, opacity: 0.78 }}>
                    <span>{curFc.category.toUpperCase()}</span>
                    <span>{fcFlipped ? t('ЖАУАП', 'ОТВЕТ') : t('СҰРАҚ / ФОРМУЛА', 'ВОПРОС / ФОРМУЛА')}</span>
                  </div>
                  <div style={{ fontSize: 20, fontWeight: 800, lineHeight: 1.4, textAlign: 'center', padding: '18px 0' }}>
                    {fcFlipped ? pick(curFc.back) : pick(curFc.front)}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, opacity: 0.75 }}>
                    <span>📘 {curFc.sourceRef}</span>
                    <span>{t('Аудару үшін бас ↻', 'Нажми, чтобы перевернуть ↻')}</span>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="phys-btn"
                  onClick={() => {
                    setFcFlipped(false);
                    setFcIdx((i) => (i - 1 + lesson.flashcards.length) % lesson.flashcards.length);
                  }}
                >
                  ← {t('Алдыңғы', 'Назад')}
                </button>
                <button
                  type="button"
                  className="phys-btn phys-btn--primary"
                  onClick={() => {
                    setKnownFcs((prev) => (prev.includes(curFc.id) ? prev : [...prev, curFc.id]));
                    setFcFlipped(false);
                    setFcIdx((i) => (i + 1) % lesson.flashcards.length);
                  }}
                >
                  <CheckCircle2 size={14} /> {t('Білемін ✓', 'Знаю ✓')}
                </button>
                <button
                  type="button"
                  className="phys-btn"
                  onClick={() => {
                    setFcFlipped(false);
                    setFcIdx((i) => (i + 1) % lesson.flashcards.length);
                  }}
                >
                  {t('Келесі', 'Дальше')} →
                </button>
              </div>
            </section>
          )}

          {/* === TAB 5: PERSONAL STUDY NOTEBOOK === */}
          {tab === 'notebook' && (
            <section className="phys-card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                <div>
                  <h2 className="phys-chapter-title">{t('Жеке физика дәптері (автосақтау)', 'Личная тетрадь по физике (автосохранение)')}</h2>
                  <p className="phys-chapter-sub">{t('Жазбаларың PDF базаға да автоматты түрде қосылады', 'Твои заметки автоматически включаются в скачиваемый PDF')}</p>
                </div>
                <button type="button" className="phys-btn phys-btn--primary" onClick={() => openPrintablePhysicsStudyKit(lesson, lang, notes)}>
                  <FileText size={14} /> {t('Дәптермен бірге PDF ашу', 'Экспорт PDF с заметками')}
                </button>
              </div>

              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={7}
                placeholder={t(
                  'Өз формулаларыңды, есептегі қателеріңді немесе мұғалімге сұрақтарыңды осында жаз...',
                  'Записывай здесь свои формулы, ошибки из пробников или вопросы учителю...',
                )}
                style={{
                  width: '100%',
                  padding: 14,
                  borderRadius: 12,
                  border: '1.5px solid #bfdbfe',
                  fontFamily: 'inherit',
                  fontSize: 14,
                  lineHeight: 1.6,
                  resize: 'vertical',
                }}
              />

              <div>
                <h3 style={{ margin: '0 0 8px', fontSize: 15 }}>
                  {t(`Таңдалған маңызды фактілер (${bookmarkedFacts.length})`, `Закладки из базы фактов (${bookmarkedFacts.length})`)}
                </h3>
                <div style={{ display: 'grid', gap: 8 }}>
                  {lesson.factBase
                    .filter((f) => bookmarkedFacts.includes(f.no))
                    .map((f) => (
                      <div key={f.no} className="phys-fact-row">
                        <span className="phys-fact-num">{f.no}</span>
                        <div>
                          <strong style={{ fontSize: 13.5 }}>{pick(f.prompt)}</strong>
                          <div style={{ fontSize: 13, color: '#334155' }}>{pick(f.answer)}</div>
                        </div>
                        <button type="button" className="phys-btn" onClick={() => toggleFactBookmark(f.no)}>
                          ✕
                        </button>
                      </div>
                    ))}
                </div>
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  );
};
