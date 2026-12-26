import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  CalendarPlus,
  CheckCircle2,
  ClipboardCheck,
  Download,
  Globe2,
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
import { loadSubjectQuestions } from '../../../data/subjects/registry';
import type { SubjectQuestion } from '../../../data/subjects/types';
import { saveBlock } from '../../subjects/progress';
import { PhysicsMotionLab } from '../../physicsAcademy/components/PhysicsMotionLab';
import { GeoEarthMapLab } from '../../geoAcademy/components/GeoEarthMapLab';
import { Geo3DLithosphereLab } from '../../geoAcademy/components/Geo3DLithosphereLab';
import { LESSON_01_LITHOSPHERE } from '../../geoAcademy/data/lesson01Lithosphere';
import {
  loadParagraphHomework,
  saveParagraphHomework,
  syncHomeworkToTaskHub,
} from '../homeworkService';
import { downloadParagraphOfflineHtml, openPrintableParagraphKit } from '../paragraphPdfExport';
import type { BilingualParagraph, CourseLang, CourseSubject } from '../types';
import '../../physicsAcademy/physicsAcademy.css';

type ParaTab = 'textbook' | 'interactive' | 'homework' | 'quiz' | 'flashcards' | 'notebook';

interface ParagraphLessonStudioProps {
  subject: CourseSubject;
  gradeParagraphs: BilingualParagraph[];
  initialParagraphId: string;
  initialLanguage: CourseLang;
  onClose: () => void;
}

const NOTES_KEY = (id: string) => `ubt_para_notes_v1_${id}`;
const BM_KEY = (id: string) => `ubt_para_bm_v1_${id}`;

export const ParagraphLessonStudio: React.FC<ParagraphLessonStudioProps> = ({
  subject,
  gradeParagraphs,
  initialParagraphId,
  initialLanguage,
  onClose,
}) => {
  const { rewardSubjectLesson, rewardSubjectTest } = useApp();
  const [lang, setLang] = useState<CourseLang>(initialLanguage);
  const [currentId, setCurrentId] = useState<string>(initialParagraphId);
  const [tab, setTab] = useState<ParaTab>('textbook');
  const [mobileTocOpen, setMobileTocOpen] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth > 900 : true,
  );

  const t = (kk: string, ru: string) => (lang === 'ru' ? ru : kk);

  const curIdx = Math.max(
    0,
    gradeParagraphs.findIndex((p) => p.id === currentId),
  );
  const pair = gradeParagraphs[curIdx] || gradeParagraphs[0];
  const rawPara = (lang === 'ru' ? pair.ru : pair.kk) || pair.kk;
  const para = {
    ...rawPara,
    sourceLabel: rawPara.sourceLabel || rawPara.sourceBook || '',
    theoryBlocks: rawPara.theoryBlocks?.length
      ? rawPara.theoryBlocks
      : (rawPara.sections || []).map((s) => s.text.replace(/\*\*/g, '')),
    keyTerms:
      rawPara.keyTerms ||
      (rawPara.sections || []).flatMap((s) => (s.terms || []).map(([term, def]) => ({ term, def }))),
    facts: rawPara.facts?.length
      ? rawPara.facts
      : (rawPara.factBank || []).map(([prompt, answer], i) => ({
          no: String(i + 1).padStart(2, '0'),
          prompt,
          answer: answer.replace(/\*\*/g, ''),
          sourceRef: rawPara.sourceBook || '',
        })),
    flashcards: rawPara.flashcards || [],
    homework: rawPara.homework || { checklist: [], textbookTasks: [], untPrompt: '' },
  };

  // Homework state per paragraph
  const [checkedSteps, setCheckedSteps] = useState<number[]>([]);
  const [writtenHw, setWrittenHw] = useState('');
  const [hwSubmitted, setHwSubmitted] = useState(false);
  const [hwSyncedMsg, setHwSyncedMsg] = useState('');

  // Personal notes & fact bookmarks per paragraph
  const [notes, setNotes] = useState('');
  const [bookmarks, setBookmarks] = useState<string[]>([]);

  // Flashcards state
  const [fcIdx, setFcIdx] = useState(0);
  const [fcFlipped, setFcFlipped] = useState(false);
  const [knownFcs, setKnownFcs] = useState<string[]>([]);

  // Quiz state (real platform questions + paragraph fact-check questions)
  const [subjectBank, setSubjectBank] = useState<SubjectQuestion[]>([]);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizChecked, setQuizChecked] = useState(false);

  useEffect(() => {
    void loadSubjectQuestions(subject).then((qs) => setSubjectBank(qs || []));
  }, [subject]);

  // Reload per-paragraph state whenever currentId changes
  useEffect(() => {
    const savedHw = loadParagraphHomework(pair.id);
    setCheckedSteps(savedHw?.checkedSteps || []);
    setWrittenHw(savedHw?.writtenAnswer || '');
    setHwSubmitted(Boolean(savedHw?.submitted));
    setHwSyncedMsg('');

    try {
      setNotes(localStorage.getItem(NOTES_KEY(pair.id)) || '');
      const bm = localStorage.getItem(BM_KEY(pair.id));
      setBookmarks(bm ? JSON.parse(bm) : ['01', '02']);
    } catch {
      setNotes('');
      setBookmarks(['01', '02']);
    }
    setFcIdx(0);
    setFcFlipped(false);
    setKnownFcs([]);
    setQuizAnswers({});
    setQuizChecked(false);
  }, [pair.id]);

  // Auto-save notes
  useEffect(() => {
    try {
      localStorage.setItem(NOTES_KEY(pair.id), notes);
    } catch {
      /* ignore */
    }
  }, [notes, pair.id]);

  useEffect(() => {
    try {
      localStorage.setItem(BM_KEY(pair.id), JSON.stringify(bookmarks));
    } catch {
      /* ignore */
    }
  }, [bookmarks, pair.id]);

  // Build paragraph-specific quiz questions: match keywords against real ҰБТ question bank + fallback fact questions
  const quizItems = useMemo(() => {
    const titleWords = para.title
      .toLowerCase()
      .replace(/[^а-яәғқңөұүһіёa-z0-9\s]/gi, ' ')
      .split(/\s+/)
      .filter((w) => w.length >= 4);

    const matched: Array<{
      id: string;
      prompt: string;
      options: string[];
      correctIndex: number;
      explanation: string;
      source: string;
    }> = [];

    if (subjectBank.length > 0 && titleWords.length > 0) {
      const scored = subjectBank
        .filter((q) => !Array.isArray(q.answer) && q.options.length >= 3)
        .map((q) => {
          const hay = `${q.text} ${q.explanation || ''}`.toLowerCase();
          const score = titleWords.reduce((acc, w) => acc + (hay.includes(w) ? 1 : 0), 0);
          return { q, score };
        })
        .filter((x) => x.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, 6);

      for (const { q } of scored) {
        matched.push({
          id: `bank_${q.id}`,
          prompt: q.text,
          options: q.options,
          correctIndex: typeof q.answer === 'number' ? q.answer : 0,
          explanation: q.explanation || para.sourceLabel,
          source: t('ҰБТ ресми тест банкі', 'Банк вопросов ҰБТ'),
        });
      }
    }

    // Add paragraph-derived definition checks so EVERY paragraph has at least 5 interactive questions!
    const poolFacts = para.facts.filter((f) => f.answer.length >= 25);
    for (let i = 0; i < poolFacts.length && matched.length < 6; i++) {
      const target = poolFacts[i];
      const distractors = poolFacts
        .filter((_, idx) => idx !== i)
        .slice(0, 3)
        .map((d) => d.answer.slice(0, 130) + (d.answer.length > 130 ? '…' : ''));
      if (distractors.length < 2) continue;
      const correctText = target.answer.slice(0, 130) + (target.answer.length > 130 ? '…' : '');
      const opts = [correctText, ...distractors];
      // deterministic rotation by i
      const shift = i % opts.length;
      const rotated = [...opts.slice(shift), ...opts.slice(0, shift)];
      const correctIdx = rotated.indexOf(correctText);
      matched.push({
        id: `fact_q_${pair.id}_${i}`,
        prompt: `${target.prompt} (${t('§' + para.paragraphNum + ' оқулық бойынша', 'по учебнику §' + para.paragraphNum)})`,
        options: rotated,
        correctIndex: correctIdx,
        explanation: target.answer,
        source: target.sourceRef,
      });
    }

    return matched;
  }, [para, pair.id, subjectBank, lang]);

  const quizScore = useMemo(() => {
    const total = quizItems.length;
    const correct = quizItems.filter((q) => quizAnswers[q.id] === q.correctIndex).length;
    return { total, correct, pct: total ? Math.round((correct / total) * 100) : 0 };
  }, [quizItems, quizAnswers]);

  const toggleHwStep = (idx: number) => {
    const next = checkedSteps.includes(idx) ? checkedSteps.filter((x) => x !== idx) : [...checkedSteps, idx];
    setCheckedSteps(next);
    saveParagraphHomework({
      paragraphId: pair.id,
      subject,
      grade: pair.grade,
      paragraphNum: pair.paragraphNum,
      title: para.title,
      checkedSteps: next,
      writtenAnswer: writtenHw,
      submitted: hwSubmitted,
    });
  };

  const handleSubmitHomework = async () => {
    const allSteps = para.homework.checklist.map((_, i) => i);
    setCheckedSteps(allSteps);
    setHwSubmitted(true);
    saveParagraphHomework({
      paragraphId: pair.id,
      subject,
      grade: pair.grade,
      paragraphNum: pair.paragraphNum,
      title: para.title,
      checkedSteps: allSteps,
      writtenAnswer: writtenHw,
      submitted: true,
      submittedAt: new Date().toISOString(),
    });
    saveBlock(subject, `hw_${pair.id}`, 100);
    rewardSubjectLesson(subject, `hw_${pair.id}`);
    await syncHomeworkToTaskHub({
      paragraphId: pair.id,
      subject,
      grade: pair.grade,
      paragraphNum: pair.paragraphNum,
      title: para.title,
      done: true,
      lang,
    });
    setHwSyncedMsg(
      t(
        '✓ Үй тапсырмасы тапсырылды, XP берілді және сол жақтағы «Task» бөліміне сақталды!',
        '✓ Домашнее задание сдано, начислен XP и синхронизировано с разделом «Task»!',
      ),
    );
  };

  const handleAddHomeworkToTask = async () => {
    await syncHomeworkToTaskHub({
      paragraphId: pair.id,
      subject,
      grade: pair.grade,
      paragraphNum: pair.paragraphNum,
      title: para.title,
      done: hwSubmitted,
      lang,
    });
    setHwSyncedMsg(
      t(
        '📅 Осы параграфтың үй тапсырмасы сол жақтағы «Task» тізіміне қосылды!',
        '📅 Домашнее задание этого параграфа добавлено в твой список «Task»!',
      ),
    );
  };

  const handleSubmitQuiz = () => {
    setQuizChecked(true);
    saveBlock(subject, `para_quiz_${pair.id}`, quizScore.pct);
    rewardSubjectTest(subject, `para_quiz_${pair.id}`, quizScore.correct, quizScore.total);
  };

  const accentBg =
    subject === 'physics'
      ? 'linear-gradient(135deg, #0b1120 0%, #172554 55%, #0c4a6e 100%)'
      : subject === 'history'
        ? 'linear-gradient(135deg, #271507 0%, #78350f 55%, #b45309 100%)'
        : subject === 'biology'
          ? 'linear-gradient(135deg, #052e16 0%, #14532d 55%, #15803d 100%)'
          : 'linear-gradient(135deg, #062825 0%, #0f4c4c 55%, #134e4a 100%)';

  const curFc = para.flashcards[fcIdx] || para.flashcards[0];

  return (
    <div className="phys-studio">
      {/* Top Studio Bar */}
      <header className="phys-topbar">
        <div className="phys-topbar-left">
          <button type="button" className="phys-btn" onClick={onClose}>
            <ArrowLeft size={15} /> {t('Курс картасына', 'К списку параграфов')}
          </button>
          <span className="phys-brand-lockup">
            <img src={ubtLogo} alt="UBT SQUAD" />
            <span>UBT SQUAD</span>
            <span className="phys-brand-x">×</span>
            <img src={iqLabLogo} alt="IQ LAB" />
            <span>IQ LAB</span>
          </span>
        </div>

        <nav className="phys-tabs">
          <button type="button" className={`phys-tab-btn ${tab === 'textbook' ? 'phys-tab-btn--active' : ''}`} onClick={() => setTab('textbook')}>
            <BookOpen size={14} /> {t('Оқулық', 'Учебник')}
          </button>
          <button type="button" className={`phys-tab-btn ${tab === 'interactive' ? 'phys-tab-btn--active' : ''}`} onClick={() => setTab('interactive')}>
            {subject === 'physics' ? <Activity size={14} /> : subject === 'geography' ? <Globe2 size={14} /> : <Sparkles size={14} />}{' '}
            {subject === 'physics'
              ? t('Симулятор', 'Симулятор')
              : subject === 'geography'
                ? t('Карта & 3D', 'Карта и 3D')
                : subject === 'history'
                  ? t('Хронология', 'Хронология')
                  : t('Факт-Лаб', 'Факт-Лаб')}
          </button>
          <button
            type="button"
            className={`phys-tab-btn ${tab === 'homework' ? 'phys-tab-btn--active' : ''}`}
            onClick={() => setTab('homework')}
            style={hwSubmitted ? { color: '#059669' } : undefined}
          >
            <Home size={14} /> {t('Үй тапсырмасы', 'Домашнее задание')} {hwSubmitted ? '✓' : ''}
          </button>
          <button type="button" className={`phys-tab-btn ${tab === 'quiz' ? 'phys-tab-btn--active' : ''}`} onClick={() => setTab('quiz')}>
            <ClipboardCheck size={14} /> {t(`ҰБТ Тест (${quizItems.length})`, `Тест ҰБТ (${quizItems.length})`)}
          </button>
          <button type="button" className={`phys-tab-btn ${tab === 'flashcards' ? 'phys-tab-btn--active' : ''}`} onClick={() => setTab('flashcards')}>
            <Layers size={14} /> {t(`Карточка (${knownFcs.length}/${para.flashcards.length})`, `Карточки (${knownFcs.length}/${para.flashcards.length})`)}
          </button>
          <button type="button" className={`phys-tab-btn ${tab === 'notebook' ? 'phys-tab-btn--active' : ''}`} onClick={() => setTab('notebook')}>
            <NotebookPen size={14} /> {t('Дәптер', 'Тетрадь')}
          </button>
        </nav>

        <div className="phys-topbar-actions">
          <button type="button" className="phys-btn" onClick={() => setLang((l) => (l === 'kk' ? 'ru' : 'kk'))}>
            {lang === 'kk' ? 'ҚАЗ → РУС' : 'РУС → ҚАЗ'}
          </button>
          <button
            type="button"
            className="phys-btn phys-btn--primary"
            onClick={() => openPrintableParagraphKit(para, subject, lang, writtenHw, notes)}
          >
            <Printer size={14} /> PDF
          </button>
          <button
            type="button"
            className="phys-btn"
            onClick={() => downloadParagraphOfflineHtml(para, subject, lang, writtenHw, notes)}
          >
            <Download size={14} /> HTML
          </button>
        </div>
      </header>

      <div className="phys-shell">
        {/* Left Sidebar: All Paragraphs of This Grade (collapsible on phones so lesson is visible immediately!) */}
        <aside className="phys-sidebar" style={mobileTocOpen ? undefined : { maxHeight: 'none' }}>
          <div>
            <button
              type="button"
              onClick={() => setMobileTocOpen((v) => !v)}
              style={{
                width: '100%',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                background: 'none',
                border: 'none',
                padding: 0,
                cursor: 'pointer',
              }}
            >
              <span className="phys-sidebar-label" style={{ marginBottom: 0 }}>
                {pair.grade} {t('сынып · Барлық параграфтар', 'класс · Все параграфы')} ({gradeParagraphs.length})
              </span>
              <span style={{ fontSize: 12, fontWeight: 800, color: '#1d4ed8' }}>
                {mobileTocOpen ? '▲' : '▼'}
              </span>
            </button>
            {mobileTocOpen && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 3, marginTop: 8 }}>
                {gradeParagraphs.map((item) => {
                  const loc = lang === 'ru' ? item.ru : item.kk;
                  const active = item.id === pair.id;
                  const doneHw = Boolean(loadParagraphHomework(item.id)?.submitted);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={`phys-toc-item ${active ? 'phys-toc-item--active' : ''}`}
                      onClick={() => {
                        setCurrentId(item.id);
                        setTab('textbook');
                        if (typeof window !== 'undefined' && window.innerWidth <= 900) {
                          setMobileTocOpen(false);
                        }
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                    >
                      <span className="phys-toc-num" style={doneHw ? { background: '#d1fae5', color: '#065f46' } : undefined}>
                        §{item.paragraphNum}
                      </span>
                      <span style={{ flex: 1 }}>{(loc || item.kk).title}</span>
                      {doneHw && <span style={{ color: '#059669', fontWeight: 900 }}>✓</span>}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </aside>

        {/* Main Content */}
        <main className="phys-main">
          {/* Paragraph Hero Header */}
          <section className="phys-hero-spread" style={{ background: accentBg }}>
            <div className="phys-hero-badge-row">
              <span className="phys-pill">
                ✦ {pair.grade} {t('сынып', 'класс')} · §{para.paragraphNum}
              </span>
              <span className="phys-pill">📘 {para.sourceLabel}</span>
              <span className="phys-pill">📝 {para.wordCount} {t('сөз (толық параграф)', 'слов (полный параграф)')}</span>
              {hwSubmitted && (
                <span className="phys-pill" style={{ background: 'rgba(16, 185, 129, 0.28)', borderColor: '#34d399', color: '#a7f3d0' }}>
                  ✓ {t('Үй тапсырмасы орындалды', 'Домашнее задание сдано')}
                </span>
              )}
            </div>
            <h1 className="phys-hero-title">
              §{para.paragraphNum}. {para.title}
            </h1>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
              <button type="button" className="phys-btn phys-btn--primary" onClick={() => setTab('homework')}>
                <Home size={14} /> {t('Үй тапсырмасын ашу', 'Перейти к домашнему заданию')}
              </button>
              <button
                type="button"
                className="phys-btn"
                style={{ background: 'rgba(255,255,255,0.1)', color: '#ffffff', borderColor: 'rgba(255,255,255,0.22)' }}
                onClick={() => setTab('quiz')}
              >
                <ClipboardCheck size={14} /> {t('ҰБТ мини-тест', 'Пройти тест ҰБТ')}
              </button>
              {curIdx > 0 && (
                <button
                  type="button"
                  className="phys-btn"
                  style={{ background: 'rgba(255,255,255,0.08)', color: '#e2e8f0', borderColor: 'rgba(255,255,255,0.18)', marginLeft: 'auto' }}
                  onClick={() => setCurrentId(gradeParagraphs[curIdx - 1].id)}
                >
                  ← §{gradeParagraphs[curIdx - 1].paragraphNum}
                </button>
              )}
              {curIdx < gradeParagraphs.length - 1 && (
                <button
                  type="button"
                  className="phys-btn"
                  style={{ background: 'rgba(255,255,255,0.12)', color: '#ffffff', borderColor: 'rgba(255,255,255,0.25)' }}
                  onClick={() => setCurrentId(gradeParagraphs[curIdx + 1].id)}
                >
                  {t('Келесі', 'Следующий')} §{gradeParagraphs[curIdx + 1].paragraphNum} <ArrowRight size={14} />
                </button>
              )}
            </div>
          </section>

          {/* === TAB 1: FULL TEXTBOOK PARAGRAPH === */}
          {tab === 'textbook' && (
            <>
              <article className="phys-card">
                <div className="phys-chapter-head">
                  <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                    <span className="phys-chapter-num">§{para.paragraphNum}</span>
                    <div>
                      <h2 className="phys-chapter-title">{t('Толық оқулық теориясы (қысқартылмаған)', 'Полная теория параграфа (по официальному учебнику)')}</h2>
                      <p className="phys-chapter-sub">{para.sourceLabel}</p>
                    </div>
                  </div>
                </div>

                <div className="phys-prose">
                  {para.theoryBlocks.map((block, i) => (
                    <p key={i}>{block}</p>
                  ))}
                </div>

                {para.keyTerms.length > 0 && (
                  <div className="phys-table-wrap">
                    <table className="phys-table">
                      <thead>
                        <tr>
                          <th style={{ width: '28%' }}>{t('Термин / Ұғым', 'Термин / Понятие')}</th>
                          <th>{t('Оқулықтағы анықтамасы', 'Определение из учебника')}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {para.keyTerms.map((kt, idx) => (
                          <tr key={idx}>
                            <td><strong>{kt.term}</strong></td>
                            <td>{kt.def}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                <div className="phys-citations">
                  <span className="phys-cite-chip phys-cite-chip--verified">
                    <ShieldCheck size={12} /> {para.sourceLabel}
                  </span>
                </div>
              </article>

              {/* Fact Base for this paragraph */}
              <section className="phys-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                  <div>
                    <h2 className="phys-chapter-title">
                      {t(`§${para.paragraphNum} ҰБТ-ға дайындық факт-базасы (${para.facts.length} дерек)`, `База фактов ҰБТ по §${para.paragraphNum} (${para.facts.length} фактов)`)}
                    </h2>
                    <p className="phys-chapter-sub">{t('Түпнұсқа оқулықтан іріктелген басты фактілер мен заңдылықтар', 'Ключевые факты, определения и числа прямо из учебника')}</p>
                  </div>
                  <button type="button" className="phys-btn phys-btn--primary" onClick={() => setTab('homework')}>
                    <Sparkles size={14} /> {t('Үй тапсырмасын орындау →', 'Выполнить ДЗ →')}
                  </button>
                </div>

                <div style={{ display: 'grid', gap: 8 }}>
                  {para.facts.map((f) => {
                    const saved = bookmarks.includes(f.no);
                    return (
                      <div key={f.no} className="phys-fact-row">
                        <span className="phys-fact-num">{f.no}</span>
                        <div>
                          <strong style={{ fontSize: 13.5, display: 'block', marginBottom: 2 }}>{f.prompt}</strong>
                          <div style={{ fontSize: 13, color: '#1e293b', lineHeight: 1.5 }}>{f.answer}</div>
                          <span style={{ fontSize: 11, color: '#64748b' }}>📘 {f.sourceRef}</span>
                        </div>
                        <button
                          type="button"
                          className="phys-btn"
                          onClick={() =>
                            setBookmarks((prev) => (prev.includes(f.no) ? prev.filter((x) => x !== f.no) : [...prev, f.no]))
                          }
                        >
                          {saved ? <BookmarkCheck size={15} color="#1d4ed8" /> : <Bookmark size={15} />}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </section>
            </>
          )}

          {/* === TAB 2: INTERACTIVE LAB (PHYSICS SIMULATOR / GEO MAP+3D / HISTORY TIMELINE / BIOLOGY LAB) === */}
          {tab === 'interactive' && (
            subject === 'physics' ? (
              <PhysicsMotionLab language={lang} />
            ) : subject === 'geography' ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                <GeoEarthMapLab
                  points={LESSON_01_LITHOSPHERE.mapPoints}
                  language={lang}
                />
                <Geo3DLithosphereLab language={lang} />
              </div>
            ) : (
              <section className="phys-card" style={{ display: 'grid', gap: 14 }}>
                <h2 className="phys-chapter-title">
                  {subject === 'history'
                    ? t(`⏳ §${para.paragraphNum} Тарихи хронология және негізгі даталар`, `⏳ §${para.paragraphNum} Хронологическая лента и ключевые даты`)
                    : t(`🧬 §${para.paragraphNum} Биология: негізгі фактілер мен заңдылықтар`, `🧬 §${para.paragraphNum} Биология: ключевые факты и закономерности`)}
                </h2>
                <p className="phys-chapter-sub">
                  {t(
                    'Оқулық параграфынан тікелей алынған нақты деректер (ҰБТ-да жиі кездесетін фактілер):',
                    'Проверенные факты и хронология прямо из параграфа учебника (частые вопросы ЕНТ):',
                  )}
                </p>
                <div style={{ display: 'grid', gap: 10 }}>
                  {para.facts.map((f) => {
                    const yearMatch = f.answer.match(/\b(1\d{3}|20\d{2}|[5-9]\d{2})\b/);
                    return (
                      <div
                        key={f.no}
                        style={{
                          display: 'grid',
                          gridTemplateColumns: yearMatch ? '96px 1fr' : '44px 1fr',
                          gap: 12,
                          alignItems: 'start',
                          padding: '12px 14px',
                          borderRadius: 14,
                          background: '#f8fafc',
                          border: '1px solid #e2e8f0',
                        }}
                      >
                        <span
                          style={{
                            fontWeight: 900,
                            fontSize: 13,
                            padding: '4px 10px',
                            borderRadius: 999,
                            textAlign: 'center',
                            background: subject === 'history' ? '#fef3c7' : '#dcfce7',
                            color: subject === 'history' ? '#92400e' : '#166534',
                          }}
                        >
                          {yearMatch ? `${yearMatch[1]} ж.` : `#${f.no}`}
                        </span>
                        <div>
                          <div style={{ fontSize: 14.5, color: '#0f172a', lineHeight: 1.5 }}>{f.answer}</div>
                          <small style={{ color: '#64748b', fontSize: 12 }}>📚 {f.sourceRef}</small>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            )
          )}

          {/* === TAB 3: HOMEWORK (ҮЙ ТАПСЫРМАСЫ / ДОМАШНЕЕ ЗАДАНИЕ) === */}
          {tab === 'homework' && (
            <section className="phys-card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 10 }}>
                <div>
                  <h2 className="phys-chapter-title">
                    📝 {t(`§${para.paragraphNum} Үй тапсырмасы (Домашнее задание)`, `Домашнее задание по §${para.paragraphNum}`)}
                  </h2>
                  <p className="phys-chapter-sub">
                    {t(
                      'Оқулықтағы нақты жаттығулар + ҰБТ бекіту тапсырмасы. Тапсырған соң «Task» бөліміне автоматты түрде жазылады.',
                      'Реальные упражнения из учебника + задание формата ҰБТ. После сдачи автоматически синхронизируется с разделом «Task».',
                    )}
                  </p>
                </div>
                <button type="button" className="phys-btn" onClick={() => void handleAddHomeworkToTask()}>
                  <CalendarPlus size={14} /> {t('Task тізіміне қосу', 'Добавить в Task')}
                </button>
              </div>

              {/* 1. Structured Homework Checklist */}
              <div style={{ padding: 14, borderRadius: 14, background: '#f8fbff', border: '1px solid #bfdbfe', display: 'flex', flexDirection: 'column', gap: 8 }}>
                <strong style={{ fontSize: 13.5, color: '#1e3a8a' }}>
                  1. {t('Орындау чек-листі', 'Чек-лист выполнения')} ({checkedSteps.length}/{para.homework.checklist.length})
                </strong>
                {para.homework.checklist.map((step, idx) => {
                  const checked = checkedSteps.includes(idx);
                  return (
                    <label
                      key={idx}
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: 9,
                        fontSize: 13.5,
                        cursor: 'pointer',
                        color: checked ? '#059669' : '#1e293b',
                        textDecoration: checked ? 'line-through' : 'none',
                      }}
                    >
                      <input type="checkbox" checked={checked} onChange={() => toggleHwStep(idx)} style={{ marginTop: 3 }} />
                      <span>{step}</span>
                    </label>
                  );
                })}
              </div>

              {/* 2. Real Textbook Exercises extracted from this exact § */}
              <div style={{ padding: 15, borderRadius: 14, background: '#fffbeb', border: '1px solid #fde68a', display: 'flex', flexDirection: 'column', gap: 8 }}>
                <strong style={{ fontSize: 14, color: '#92400e' }}>
                  2. {t('Оқулықтан нақты сұрақтар мен жаттығулар', 'Вопросы и упражнения из учебника')} ({para.sourceLabel})
                </strong>
                <ol style={{ margin: 0, paddingLeft: 20, fontSize: 13.5, lineHeight: 1.6, color: '#1e293b' }}>
                  {para.homework.textbookTasks.map((task, idx) => (
                    <li key={idx} style={{ marginBottom: 6 }}>{task}</li>
                  ))}
                </ol>
              </div>

              {/* 3. Written ҰБТ Homework Solution Box */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <strong style={{ fontSize: 14 }}>
                  3. {t('Жазбаша жауап / ҰБТ-ға қорытынды', 'Письменный ответ / Вывод к ҰБТ')}
                </strong>
                <div style={{ fontSize: 13, color: '#475569' }}>{para.homework.untPrompt}</div>
                <textarea
                  value={writtenHw}
                  onChange={(e) => {
                    const val = e.target.value;
                    setWrittenHw(val);
                    saveParagraphHomework({
                      paragraphId: pair.id,
                      subject,
                      grade: pair.grade,
                      paragraphNum: pair.paragraphNum,
                      title: para.title,
                      checkedSteps,
                      writtenAnswer: val,
                      submitted: hwSubmitted,
                    });
                  }}
                  rows={6}
                  placeholder={t(
                    'Есептердің шешімін, анықтамаларды және 3 басты қорытындыңды осында жаз...',
                    'Запиши здесь решения упражнений, определения и 3 главных вывода по параграфу...',
                  )}
                  style={{
                    width: '100%',
                    padding: 13,
                    borderRadius: 12,
                    border: '1.5px solid #bfdbfe',
                    fontFamily: 'inherit',
                    fontSize: 13.5,
                    lineHeight: 1.55,
                  }}
                />
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <button type="button" className="phys-btn phys-btn--primary" onClick={() => void handleSubmitHomework()}>
                  <CheckCircle2 size={15} />{' '}
                  {hwSubmitted
                    ? t('Үй тапсырмасы тапсырылды ✓ (Жаңарту)', 'ДЗ сдано ✓ (Обновить)')
                    : t('Үй тапсырмасын тапсыру (+XP)', 'Сдать домашнее задание (+XP)')}
                </button>
                <button
                  type="button"
                  className="phys-btn"
                  onClick={() => openPrintableParagraphKit(para, subject, lang, writtenHw, notes)}
                >
                  <Printer size={14} /> {t('Үй тапсырмасымен бірге PDF', 'PDF с домашним заданием')}
                </button>
              </div>

              {hwSyncedMsg && (
                <div style={{ padding: '10px 14px', borderRadius: 11, background: '#ecfdf5', border: '1px solid #a7f3d0', color: '#065f46', fontSize: 13, fontWeight: 700 }}>
                  {hwSyncedMsg}
                </div>
              )}
            </section>
          )}

          {/* === TAB 4: ҰБТ QUIZ === */}
          {tab === 'quiz' && (
            <section className="phys-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <h2 className="phys-chapter-title">
                {t(`§${para.paragraphNum} бойынша ҰБТ бақылау тесті`, `Контрольный тест ҰБТ по §${para.paragraphNum}`)}
              </h2>
              {quizItems.map((q, idx) => {
                const picked = quizAnswers[q.id];
                const ok = quizChecked && picked === q.correctIndex;
                return (
                  <div
                    key={q.id}
                    style={{
                      padding: 15,
                      borderRadius: 13,
                      border: `1.5px solid ${quizChecked ? (ok ? '#10b981' : '#ef4444') : '#dbe3f0'}`,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 9,
                    }}
                  >
                    <div style={{ fontSize: 14, fontWeight: 700 }}>
                      #{idx + 1}. {q.prompt}
                    </div>
                    <div style={{ display: 'grid', gap: 6 }}>
                      {q.options.map((opt, oi) => {
                        const isSel = picked === oi;
                        const isAns = oi === q.correctIndex;
                        return (
                          <button
                            key={oi}
                            type="button"
                            onClick={() => !quizChecked && setQuizAnswers((p) => ({ ...p, [q.id]: oi }))}
                            style={{
                              textAlign: 'left',
                              padding: '9px 12px',
                              borderRadius: 10,
                              border: `1.5px solid ${
                                quizChecked
                                  ? isAns
                                    ? '#059669'
                                    : isSel
                                      ? '#dc2626'
                                      : '#e2e8f0'
                                  : isSel
                                    ? '#1d4ed8'
                                    : '#dbe3f0'
                              }`,
                              background: quizChecked
                                ? isAns
                                  ? '#ecfdf5'
                                  : isSel
                                    ? '#fef2f2'
                                    : '#ffffff'
                                : isSel
                                  ? '#eff6ff'
                                  : '#ffffff',
                              fontSize: 13,
                              cursor: quizChecked ? 'default' : 'pointer',
                            }}
                          >
                            <strong>{String.fromCharCode(65 + oi)}.</strong> {opt}
                          </button>
                        );
                      })}
                    </div>
                    {quizChecked && (
                      <div style={{ fontSize: 12.5, background: '#f8fafc', padding: '8px 10px', borderRadius: 8 }}>
                        <strong>{t('Түсіндірме:', 'Пояснение:')}</strong> {q.explanation}{' '}
                        <span style={{ color: '#64748b' }}>({q.source})</span>
                      </div>
                    )}
                  </div>
                );
              })}

              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <button type="button" className="phys-btn phys-btn--primary" onClick={handleSubmitQuiz}>
                  <CheckCircle2 size={14} /> {t('Тестті тексеру', 'Проверить тест')}
                </button>
                {quizChecked && (
                  <>
                    <button
                      type="button"
                      className="phys-btn"
                      onClick={() => {
                        setQuizAnswers({});
                        setQuizChecked(false);
                      }}
                    >
                      <RotateCcw size={14} /> {t('Қайта тапсыру', 'Заново')}
                    </button>
                    <strong style={{ color: '#0f172a', fontSize: 14 }}>
                      {t('Нәтиже:', 'Результат:')} {quizScore.correct}/{quizScore.total} ({quizScore.pct}%)
                    </strong>
                  </>
                )}
              </div>
            </section>
          )}

          {/* === TAB 5: FLASHCARDS === */}
          {tab === 'flashcards' && curFc && (
            <section className="phys-card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2 className="phys-chapter-title">{t('Параграф карточкалары', 'Карточки параграфа')}</h2>
                <span style={{ fontWeight: 800, color: '#1d4ed8' }}>
                  {fcIdx + 1}/{para.flashcards.length} · {t('Білемін:', 'Знаю:')} {knownFcs.length}
                </span>
              </div>
              <div className="phys-flash-wrap">
                <div
                  className={`phys-flash-card ${fcFlipped ? 'phys-flash-card--flipped' : ''}`}
                  onClick={() => setFcFlipped((f) => !f)}
                >
                  <div style={{ fontSize: 11.5, fontWeight: 800, opacity: 0.75 }}>
                    {fcFlipped ? t('ЖАУАП', 'ОТВЕТ') : t('СҰРАҚ / ҰҒЫМ', 'ВОПРОС / ПОНЯТИЕ')}
                  </div>
                  <div style={{ fontSize: 18, fontWeight: 800, lineHeight: 1.45, textAlign: 'center', padding: '18px 0' }}>
                    {fcFlipped ? curFc.back : curFc.front}
                  </div>
                  <div style={{ fontSize: 11.5, opacity: 0.75 }}>📘 {curFc.sourceRef}</div>
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'center', gap: 8 }}>
                <button
                  type="button"
                  className="phys-btn"
                  onClick={() => {
                    setFcFlipped(false);
                    setFcIdx((i) => (i - 1 + para.flashcards.length) % para.flashcards.length);
                  }}
                >
                  ← {t('Алдыңғы', 'Назад')}
                </button>
                <button
                  type="button"
                  className="phys-btn phys-btn--primary"
                  onClick={() => {
                    setKnownFcs((p) => (p.includes(curFc.id) ? p : [...p, curFc.id]));
                    setFcFlipped(false);
                    setFcIdx((i) => (i + 1) % para.flashcards.length);
                  }}
                >
                  <CheckCircle2 size={14} /> {t('Білемін ✓', 'Знаю ✓')}
                </button>
                <button
                  type="button"
                  className="phys-btn"
                  onClick={() => {
                    setFcFlipped(false);
                    setFcIdx((i) => (i + 1) % para.flashcards.length);
                  }}
                >
                  {t('Келесі', 'Дальше')} →
                </button>
              </div>
            </section>
          )}

          {/* === TAB 6: NOTEBOOK === */}
          {tab === 'notebook' && (
            <section className="phys-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <h2 className="phys-chapter-title">{t(`§${para.paragraphNum} Жеке дәптер`, `Личная тетрадь по §${para.paragraphNum}`)}</h2>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={7}
                placeholder={t('Осы параграф бойынша жеке конспектіңді жаз...', 'Запиши свой личный конспект по этому параграфу...')}
                style={{ width: '100%', padding: 13, borderRadius: 12, border: '1.5px solid #bfdbfe', fontFamily: 'inherit', fontSize: 13.5 }}
              />
              <div>
                <strong style={{ display: 'block', marginBottom: 8 }}>{t('Сақталған фактілер', 'Сохранённые факты')} ({bookmarks.length})</strong>
                <div style={{ display: 'grid', gap: 8 }}>
                  {para.facts
                    .filter((f) => bookmarks.includes(f.no))
                    .map((f) => (
                      <div key={f.no} className="phys-fact-row">
                        <span className="phys-fact-num">{f.no}</span>
                        <div>
                          <strong style={{ fontSize: 13 }}>{f.prompt}</strong>
                          <div style={{ fontSize: 12.5, color: '#334155' }}>{f.answer}</div>
                        </div>
                        <button type="button" className="phys-btn" onClick={() => setBookmarks((p) => p.filter((x) => x !== f.no))}>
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
// ai-studio-resync: 2026-12-14
