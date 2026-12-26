import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft, ArrowRight, Bookmark, BookOpen, Brain, Check, CheckCircle2,
  ClipboardList, Download, FileText, List, PlayCircle, Sparkles, Video, X,
} from 'lucide-react';
import type { KonspektTopic, LessonBlock, SubjectContent, SubjectQuestion } from '../../data/subjects/types';
import { AudioConspectBar, useConspectAudio, type AudioSectionChunk } from './AudioConspectBar';
import { FactBankSection } from './FactBankTrainer';
import { exportLessonPdf } from './pdfExport';
import {
  KonspektView, estimateMinutes, readComfortPrefs, saveComfortPrefs,
  type ReaderFontSize, type ReaderTheme, type StudyMode,
} from './StudyMode';
import { VideoCard } from './VideoCard';
import { Visual } from './Visual';

type TabId = 'notes' | 'facts' | 'lessons' | 'video' | 'test';

const THEME_OPTIONS: { id: ReaderTheme; label: string; swatch: string }[] = [
  { id: 'paper', label: 'Ақ қағаз', swatch: '#fbfaf6' },
  { id: 'notebook', label: 'Жылы дәптер', swatch: '#f4efe4' },
  { id: 'sepia', label: 'Сепия', swatch: '#ede3d2' },
  { id: 'night', label: 'Түнгі сия', swatch: '#111317' },
];

const FONT_OPTIONS: { id: ReaderFontSize; label: string }[] = [
  { id: 'sm', label: 'S' },
  { id: 'md', label: 'M' },
  { id: 'lg', label: 'L' },
  { id: 'xl', label: 'XL' },
];

/**
 * Full-viewport «ДӘПТЕР · Оқулық Студиясы» Topic Workspace:
 * - Calm Paper default (#FBFAF6) + Aa comfort theme & font-size popover
 * - Audio Conspect player (Конспектіні тыңдау) + per-section playback
 * - Collapsible TOC, «Ең бастысы», rich bolded textbook prose & tables, inline trainers
 * - Numbered 01..N ҰБТ Fact-Bank drill tab & inline section
 * - Branded «ҰБТ SQUAD» PDF download button
 */
export function TopicWorkspace({
  subjectId,
  subjectName,
  sectionName,
  gradeLabel,
  paragraphLabel,
  topicId,
  topicName,
  topicIndex,
  totalTopics,
  mode,
  konspekt,
  topic,
  done,
  scores,
  isRead,
  isBookmarked,
  questions,
  hasPrev,
  hasNext,
  prevName,
  nextName,
  courseLang,
  onToggleCourseLang,
  onMarkRead,
  onToggleRead,
  onToggleBookmark,
  onLesson,
  onTest,
  onPrev,
  onNext,
  onClose,
}: {
  subjectId?: string;
  subjectName: string;
  sectionName: string;
  gradeLabel?: string;
  paragraphLabel?: string;
  topicId: string;
  topicName: string;
  topicIndex: number;
  totalTopics: number;
  mode: StudyMode;
  konspekt?: KonspektTopic;
  topic: SubjectContent['topics'][string] | undefined;
  done: Set<string>;
  scores: Map<string, number>;
  isRead: boolean;
  isBookmarked: boolean;
  questions: SubjectQuestion[];
  hasPrev: boolean;
  hasNext: boolean;
  prevName?: string;
  nextName?: string;
  courseLang?: 'kk' | 'ru';
  onToggleCourseLang?: () => void;
  onMarkRead: () => void;
  onToggleRead: () => void;
  onToggleBookmark: () => void;
  onLesson: (b: LessonBlock) => void;
  onTest: (qs: SubjectQuestion[]) => void;
  onPrev: () => void;
  onNext: () => void;
  onClose: () => void;
}) {
  const blocks = topic?.blocks ?? [];
  const videos = topic?.videos ?? [];
  const cards = blocks.flatMap((b) => b.steps.flatMap((s) => (s.kind === 'card' ? [{ block: b.title, ...s }] : [])));
  const hasNotes = !!konspekt || cards.length > 0;
  const factCount = konspekt?.factBank?.length ?? 0;
  const passed = blocks.filter((b) => done.has(b.id)).length;
  const nextBlock = blocks.find((b) => !done.has(b.id)) ?? blocks[0];
  const testCount = Math.min(15, questions.length);
  const minutes = estimateMinutes(konspekt, blocks.length);
  const sources = konspekt?.sources?.length ? konspekt.sources : topic?.sources ?? [];

  const initialTab: TabId = mode === 'duo' && blocks.length ? 'lessons' : hasNotes ? 'notes' : blocks.length ? 'lessons' : 'test';
  const [tab, setTab] = useState<TabId>(initialTab);
  const [recallMode, setRecallMode] = useState(false);
  const [comfort, setComfort] = useState(readComfortPrefs);
  const [aaOpen, setAaOpen] = useState(false);
  const [tocDrawerOpen, setTocDrawerOpen] = useState(false);
  const [scrollPct, setScrollPct] = useState(0);
  const [activeSec, setActiveSec] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);
  const autoMarkedRef = useRef(false);

  const audioChunks = useMemo<AudioSectionChunk[]>(() => {
    const list: AudioSectionChunk[] = [];
    if (konspekt?.keyTakeaways?.length) {
      list.push({
        id: 'takeaways',
        title: 'Ең бастысы',
        text: konspekt.keyTakeaways.join(' '),
      });
    }
    konspekt?.sections.forEach((sec, idx) => {
      list.push({
        id: `sec-${idx}`,
        title: sec.heading,
        text: sec.text,
      });
    });
    return list;
  }, [konspekt]);

  const audioLang: 'kk-KZ' | 'ru-RU' =
    courseLang === 'ru'
      ? 'ru-RU'
      : courseLang === 'kk'
        ? 'kk-KZ'
        : subjectId === 'russian_lang' || subjectId === 'russian_literature'
          ? 'ru-RU'
          : 'kk-KZ';
  const audio = useConspectAudio(audioChunks, audioLang);
  const activeAudioTitle = audioChunks.find((c) => c.id === audio.playingId)?.title;

  useEffect(() => {
    setTab(mode === 'duo' && blocks.length ? 'lessons' : hasNotes ? 'notes' : blocks.length ? 'lessons' : 'test');
    setScrollPct(0);
    setActiveSec(0);
    setAaOpen(false);
    setTocDrawerOpen(false);
    autoMarkedRef.current = false;
    audio.stop();
    scrollRef.current?.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [topicId]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (aaOpen) setAaOpen(false);
        else if (tocDrawerOpen) setTocDrawerOpen(false);
        else onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
      audio.stop();
    };
  }, [onClose, aaOpen, tocDrawerOpen]); // eslint-disable-line react-hooks/exhaustive-deps

  const updateComfort = (patch: Partial<{ theme: ReaderTheme; fontSize: ReaderFontSize }>) => {
    const next = { ...comfort, ...patch };
    setComfort(next);
    saveComfortPrefs(next);
  };

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const max = el.scrollHeight - el.clientHeight;
    const pct = max > 40 ? Math.min(100, Math.round((el.scrollTop / max) * 100)) : 100;
    setScrollPct(pct);

    if (tab === 'notes' && pct >= 70 && !autoMarkedRef.current) {
      autoMarkedRef.current = true;
      onMarkRead();
    }

    if (tab === 'notes' && konspekt?.sections.length) {
      let current = 0;
      const topOffset = el.getBoundingClientRect().top + 140;
      for (let i = 0; i < konspekt.sections.length; i++) {
        const node = el.querySelector(`#kp-sec-${i}`);
        if (node && node.getBoundingClientRect().top <= topOffset) current = i;
      }
      setActiveSec(current);
    }
  };

  const jumpToSection = (index: number) => {
    setTocDrawerOpen(false);
    const el = scrollRef.current;
    const target = el?.querySelector(`#kp-sec-${index}`);
    if (el && target) {
      const top = (target as HTMLElement).offsetTop - 20;
      el.scrollTo({ top, behavior: 'smooth' });
      setActiveSec(index);
    }
  };

  const handleDownloadPdf = () => {
    if (!konspekt) return;
    exportLessonPdf({
      subjectName,
      gradeLabel: gradeLabel || 'ҰБТ 2026',
      chapterTitle: sectionName,
      paragraphLabel,
      title: topicName,
      keyTakeaways: konspekt.keyTakeaways,
      sections: konspekt.sections,
      factBank: konspekt.factBank,
      examTips: konspekt.examTips,
      sources,
      questions,
    });
  };

  const tabs: { id: TabId; label: string; badge?: string; disabled?: boolean; icon: React.ElementType }[] = [
    { id: 'notes', label: 'Конспект', badge: konspekt ? `${konspekt.sections.length}` : undefined, icon: FileText },
    ...(factCount > 0 ? [{ id: 'facts' as const, label: 'Факт-кесте', badge: `${factCount}`, icon: Sparkles }] : []),
    { id: 'lessons', label: 'Тренажер', badge: blocks.length ? `${passed}/${blocks.length}` : undefined, disabled: !blocks.length, icon: PlayCircle },
    ...(videos.length ? [{ id: 'video' as const, label: 'Видео', badge: `${videos.length}`, icon: Video }] : []),
    { id: 'test', label: 'Тест', badge: questions.length ? `${testCount}` : undefined, disabled: !questions.length, icon: ClipboardList },
  ];

  return (
    <div
      className="ws-overlay dp-reader"
      data-reader-theme={comfort.theme}
      role="dialog"
      aria-modal="true"
      aria-label={topicName}
    >
      <header className="ws-topbar">
        <div className="ws-topbar-inner">
          <button type="button" className="ws-back" onClick={onClose}>
            <ArrowLeft size={18} aria-hidden="true" />
            <span>{subjectName}</span>
          </button>

          <div className="ws-tabs" role="tablist" aria-label="Тақырып бөлімдері">
            {tabs.map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={tab === t.id}
                  disabled={t.disabled}
                  className="ws-tab"
                  onClick={() => setTab(t.id)}
                >
                  <Icon size={15} aria-hidden="true" />
                  <span>{t.label}</span>
                  {t.badge && <small>{t.badge}</small>}
                </button>
              );
            })}
          </div>

          <div className="ws-top-actions">
            <span className="ws-counter" title="Тақырып нөмірі">{topicIndex + 1}/{totalTopics}</span>

            {onToggleCourseLang && (
              <button
                type="button"
                className="dp-aa-btn"
                onClick={onToggleCourseLang}
                title={courseLang === 'ru' ? 'Қазақша нұсқаға ауысу' : 'Переключить на русский учебник'}
                style={{ fontSize: 12, padding: '0 10px', width: 'auto', letterSpacing: '0.02em' }}
              >
                {courseLang === 'ru' ? 'РУС → ҚАЗ' : 'ҚАЗ → РУС'}
              </button>
            )}

            {konspekt && (
              <>
                <button
                  type="button"
                  className="ws-icon-btn"
                  data-on={recallMode || undefined}
                  onClick={() => setRecallMode((v) => !v)}
                  aria-label="Өзіңді тексер (терминдер мен даталарды жасыру)"
                  title="Өзіңді тексер"
                >
                  <Brain size={17} />
                </button>

                <div className="dp-aa-wrap">
                  <button
                    type="button"
                    className="dp-aa-btn"
                    data-on={aaOpen || undefined}
                    onClick={() => setAaOpen((v) => !v)}
                    aria-expanded={aaOpen}
                    aria-label="Қаріп пен тақырып түсін баптау"
                  >
                    Aa
                  </button>
                  {aaOpen && (
                    <div className="dp-aa-popover" role="dialog" aria-label="Оқу режимін баптау">
                      <div className="dp-aa-group">
                        <span>Қағаз беті</span>
                        <div className="dp-theme-row">
                          {THEME_OPTIONS.map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              className="dp-theme-chip"
                              data-active={comfort.theme === opt.id || undefined}
                              onClick={() => updateComfort({ theme: opt.id })}
                            >
                              <i style={{ background: opt.swatch }} aria-hidden="true" />
                              <small>{opt.label}</small>
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="dp-aa-group">
                        <span>Мәтін өлшемі</span>
                        <div className="dp-font-row">
                          {FONT_OPTIONS.map((f) => (
                            <button
                              key={f.id}
                              type="button"
                              data-active={comfort.fontSize === f.id || undefined}
                              onClick={() => updateComfort({ fontSize: f.id })}
                            >
                              {f.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  className="dp-top-pdf"
                  onClick={handleDownloadPdf}
                  title="ҰБТ SQUAD форматында PDF жүктеу"
                >
                  <Download size={15} aria-hidden="true" />
                  <span>PDF</span>
                </button>
              </>
            )}

            <button
              type="button"
              className="ws-icon-btn"
              data-on={isBookmarked || undefined}
              onClick={onToggleBookmark}
              aria-label={isBookmarked ? 'Таңдаулыдан алу' : 'Таңдаулыға сақтау'}
            >
              <Bookmark size={17} fill={isBookmarked ? 'currentColor' : 'none'} />
            </button>

            {!!konspekt?.sections.length && (
              <button
                type="button"
                className="ws-icon-btn dp-toc-mobile-btn"
                onClick={() => setTocDrawerOpen(true)}
                aria-label="Мазмұнын ашу"
              >
                <List size={17} />
              </button>
            )}

            <div className="ws-nav-arrows">
              <button type="button" className="ws-icon-btn" disabled={!hasPrev} onClick={onPrev} aria-label="Алдыңғы тақырып">
                <ArrowLeft size={17} />
              </button>
              <button type="button" className="ws-icon-btn" disabled={!hasNext} onClick={onNext} aria-label="Келесі тақырып">
                <ArrowRight size={17} />
              </button>
            </div>
          </div>
        </div>
        <div className="ws-progress-track" aria-hidden="true">
          <i style={{ width: `${tab === 'notes' ? scrollPct : blocks.length ? Math.round((passed / blocks.length) * 100) : 0}%` }} />
        </div>
      </header>

      {tocDrawerOpen && konspekt && (
        <div className="dp-drawer-backdrop" onClick={() => setTocDrawerOpen(false)}>
          <div className="dp-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="dp-drawer-head">
              <strong>Тақырып мазмұны</strong>
              <button type="button" onClick={() => setTocDrawerOpen(false)} aria-label="Жабу">
                <X size={18} />
              </button>
            </div>
            <ol className="ws-toc">
              {konspekt.sections.map((s, i) => (
                <li key={i}>
                  <button
                    type="button"
                    className="ws-toc-item"
                    data-active={activeSec === i || undefined}
                    onClick={() => jumpToSection(i)}
                  >
                    <span>{i + 1}</span>
                    <span>{s.heading}</span>
                  </button>
                </li>
              ))}
              {factCount > 0 && (
                <li>
                  <button
                    type="button"
                    className="ws-toc-item"
                    onClick={() => {
                      setTocDrawerOpen(false);
                      setTab('facts');
                    }}
                  >
                    <span>№</span>
                    <span>ҰБТ Факт-кестесі ({factCount})</span>
                  </button>
                </li>
              )}
            </ol>
          </div>
        </div>
      )}

      <div className="ws-scroll" ref={scrollRef} onScroll={handleScroll}>
        <div className="ws-layout" data-sidebar={(tab === 'notes' && !!konspekt?.sections.length) || undefined}>
          {tab === 'notes' && !!konspekt?.sections.length && (
            <aside className="ws-rail" aria-label="Мазмұны және құралдар">
              <div className="ws-rail-card">
                <span className="ln-kicker">Тақырып мазмұны</span>
                <ol className="ws-toc">
                  {konspekt.sections.map((s, i) => (
                    <li key={i}>
                      <button
                        type="button"
                        className="ws-toc-item"
                        data-active={activeSec === i || undefined}
                        onClick={() => jumpToSection(i)}
                      >
                        <span>{i + 1}</span>
                        <span>{s.heading}</span>
                      </button>
                    </li>
                  ))}
                  {factCount > 0 && (
                    <li>
                      <button
                        type="button"
                        className="ws-toc-item"
                        onClick={() => document.getElementById('kp-sec-facts')?.scrollIntoView({ behavior: 'smooth' })}
                      >
                        <span>№</span>
                        <span>ҰБТ Факт-кестесі ({factCount})</span>
                      </button>
                    </li>
                  )}
                </ol>
              </div>

              <div className="ws-rail-card ws-tools-card">
                <span className="ln-kicker">Оқу құралдары</span>
                <button
                  type="button"
                  className="ws-tool-btn"
                  data-on={recallMode || undefined}
                  onClick={() => setRecallMode((v) => !v)}
                >
                  <Brain size={16} aria-hidden="true" />
                  <span>
                    <strong>Өзіңді тексер</strong>
                    <small>{recallMode ? 'Кілт сөздер жасырылды — басып аш' : 'Термин, дата, формула жасыру'}</small>
                  </span>
                </button>
                <button type="button" className="ws-tool-btn" onClick={handleDownloadPdf}>
                  <Download size={16} aria-hidden="true" />
                  <span>
                    <strong>PDF жүктеу (ҰБТ SQUAD)</strong>
                    <small>Оқулық конспект + {factCount || 'ҰБТ'} факт</small>
                  </span>
                </button>
              </div>

              {blocks.length > 0 && (
                <div className="ws-rail-card">
                  <span className="ln-kicker">Бекіту сабақтары ({passed}/{blocks.length})</span>
                  <div className="ws-rail-lessons">
                    {blocks.map((b, i) => (
                      <button key={b.id} type="button" className="ws-rail-lesson" data-done={done.has(b.id) || undefined} onClick={() => onLesson(b)}>
                        <span>{done.has(b.id) ? <Check size={13} strokeWidth={3} /> : i + 1}</span>
                        <small>{b.title}</small>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </aside>
          )}

          <main className="ws-main">
            <header className="ws-hero">
              <div className="ws-hero-kicker">
                {gradeLabel && <span className="dp-grade-tag">{gradeLabel}</span>}
                {paragraphLabel && <span className="dp-para-tag">{paragraphLabel}</span>}
                <span>{sectionName}</span>
              </div>
              <h1>{topicName}</h1>
              <p className="dp-meta-line">
                {konspekt?.updatedAt || '2026 оқу бағдарламасы'} · {questions.length} сұрақ · ~{minutes} мин
                {videos.length ? ` · ${videos.length} бейне` : ''}
                {blocks.length ? ` · ${blocks.length} интерактив` : ''}
                {factCount > 0 ? ` · ${factCount} факт` : ''}
              </p>

              {tab === 'notes' && !!konspekt && (
                <AudioConspectBar
                  minutes={minutes}
                  supported={audio.supported}
                  playingId={audio.playingId}
                  activeTitle={activeAudioTitle}
                  rate={audio.rate}
                  onTogglePlay={() => audio.toggleChunk()}
                  onCycleRate={audio.cycleRate}
                  onStop={audio.stop}
                />
              )}

              <div className="ws-hero-badges">
                {isRead && <span className="ws-badge ws-badge--ok"><Check size={13} strokeWidth={3} />Конспект оқылды</span>}
                {blocks.length > 0 && (
                  <span className="ws-badge">
                    <PlayCircle size={13} />{passed}/{blocks.length} тренажер
                  </span>
                )}
                {questions.length > 0 && (
                  <span className="ws-badge">
                    <ClipboardList size={13} />{questions.length} ҰБТ сұрағы
                  </span>
                )}
                {konspekt && (
                  <button type="button" className="dp-hero-pdf-btn" onClick={handleDownloadPdf}>
                    <Download size={13} aria-hidden="true" />
                    <span>PDF жүктеу · ҰБТ SQUAD</span>
                  </button>
                )}
              </div>
            </header>

            {tab === 'notes' && (
              <article className="ws-article">
                {konspekt ? (
                  <KonspektView
                    topic={konspekt}
                    recallMode={recallMode}
                    fontScale={comfort.fontSize}
                    playingAudioId={audio.playingId}
                    onPlayAudioChunk={audio.toggleChunk}
                    onJumpSection={jumpToSection}
                    inlineBlocks={blocks}
                    onOpenFullLesson={onLesson}
                    paragraphLabel={paragraphLabel}
                  />
                ) : cards.length > 0 ? (
                  <div className="gm-notes">
                    {cards.map((c, i) => (
                      <section key={i} className="sm-section">
                        {(i === 0 || cards[i - 1].block !== c.block) && <span className="ln-kicker">{c.block}</span>}
                        {c.title && <h3><span className="sm-no">{i + 1}</span><span>{c.title}</span></h3>}
                        <p>{c.text}</p>
                        {c.visual && <Visual visual={c.visual} />}
                      </section>
                    ))}
                  </div>
                ) : (
                  <div className="sm-empty">
                    <strong>Конспект дайындалуда</strong>
                    <p>Бұл тақырыптың толық конспекті жақында қосылады.</p>
                  </div>
                )}

                {!!sources.length && (
                  <p className="ln-sources ws-sources">
                    <BookOpen size={14} aria-hidden="true" />
                    <span>Оқулық дереккөздері: {sources.join('; ')}</span>
                  </p>
                )}

                <div className="ws-dock">
                  <button
                    type="button"
                    className="ws-read-btn"
                    data-done={isRead || undefined}
                    onClick={onToggleRead}
                  >
                    <CheckCircle2 size={19} aria-hidden="true" />
                    <span>{isRead ? 'Конспект оқылды ✓' : 'Оқып біттім деп белгілеу'}</span>
                  </button>
                  {nextBlock ? (
                    <button type="button" className="gm-btn" onClick={() => onLesson(nextBlock)}>
                      <PlayCircle size={20} aria-hidden="true" />
                      <span>
                        Толық тренажерді өту
                        <small>{nextBlock.title}</small>
                      </span>
                    </button>
                  ) : questions.length > 0 ? (
                    <button type="button" className="gm-btn" onClick={() => onTest(questions)}>
                      <ClipboardList size={20} aria-hidden="true" />
                      <span>
                        Тақырып тестін тапсыру
                        <small>{testCount} сұрақ · ҰБТ форматы</small>
                      </span>
                    </button>
                  ) : null}
                </div>
              </article>
            )}

            {tab === 'facts' && !!konspekt?.factBank?.length && (
              <article className="ws-article">
                <FactBankSection facts={konspekt.factBank} paragraphLabel={paragraphLabel} defaultHidden />
              </article>
            )}

            {tab === 'lessons' && (
              <section className="ws-panel">
                <div className="ws-panel-head">
                  <h2>Интерактивті тренажерлер</h2>
                  <p>Қысқа теория, тәжірибе және қате кетсе — ИИ-тәлімгердің бірден түсіндіруі.</p>
                </div>
                {blocks.length > 0 ? (
                  <div className="ws-lesson-grid">
                    {blocks.map((b, i) => {
                      const finished = done.has(b.id);
                      const best = scores.get(b.id);
                      const isNext = b === nextBlock;
                      return (
                        <button
                          key={b.id}
                          type="button"
                          className="ws-lesson-card"
                          data-done={finished || undefined}
                          data-next={isNext || undefined}
                          onClick={() => onLesson(b)}
                        >
                          <span className="gm-lesson-dot">
                            {finished ? <Check size={16} strokeWidth={3} /> : i + 1}
                          </span>
                          <span className="ws-lesson-info">
                            <strong>{b.title}</strong>
                            <small>{b.goal}</small>
                          </span>
                          <span className="ws-lesson-right">
                            {finished && best !== undefined ? <b>{best}%</b> : null}
                            <em>{finished ? 'Қайталау' : isNext ? 'Бастау →' : '~1 мин'}</em>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="sm-empty">
                    <strong>Сабақтар дайындалуда</strong>
                    <p>Әзірге конспект пен тест бөлімдерін пайдалан.</p>
                  </div>
                )}

                {questions.length > 0 && (
                  <div className="ws-after-lessons">
                    <button type="button" className="gm-btn gm-btn--wide" onClick={() => onTest(questions)}>
                      <ClipboardList size={20} aria-hidden="true" />
                      <span>
                        Тақырыпты тестпен бекіту
                        <small>{testCount} сұрақ · ҰБТ форматында</small>
                      </span>
                    </button>
                  </div>
                )}
              </section>
            )}

            {tab === 'video' && (
              <section className="ws-panel">
                <div className="ws-panel-head">
                  <h2>Видеосабақтар</h2>
                  <p>Тақырып бойынша тексерілген тегін оқу видеолары.</p>
                </div>
                <div className="gm-sheet-videos">
                  {videos.map((v, i) => <VideoCard key={v.youtubeId} video={v} autoPlay={i === 0} />)}
                </div>
              </section>
            )}

            {tab === 'test' && (
              <section className="ws-panel ws-test-panel">
                <div className="ws-test-card">
                  <span className="ws-test-orb" aria-hidden="true">📝</span>
                  <h2>Тақырыптық ҰБТ тесті</h2>
                  <p>
                    Осы тақырып бойынша базада <b>{questions.length}</b> тексерілген сұрақ бар.
                    Әр тапсырыста <b>{testCount}</b> кездейсоқ сұрақ беріліп, әр жауапқа толық түсіндірме шығады.
                  </p>
                  <button type="button" className="gm-btn gm-btn--wide" disabled={!questions.length} onClick={() => onTest(questions)}>
                    <ClipboardList size={20} aria-hidden="true" />
                    <span>Тестті бастау · {testCount} сұрақ</span>
                  </button>
                </div>
              </section>
            )}

            {(hasPrev || hasNext) && (
              <nav className="ws-pager" aria-label="Көршілес тақырыптар">
                {hasPrev ? (
                  <button type="button" className="ws-pager-card" onClick={onPrev}>
                    <small><ArrowLeft size={13} />Алдыңғы тақырып</small>
                    <strong>{prevName}</strong>
                  </button>
                ) : <span />}
                {hasNext ? (
                  <button type="button" className="ws-pager-card ws-pager-card--next" onClick={onNext}>
                    <small>Келесі тақырып<ArrowRight size={13} /></small>
                    <strong>{nextName}</strong>
                  </button>
                ) : <span />}
              </nav>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
// ai-studio-resync: 2026-12-14
