import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Atom,
  BookOpen,
  CheckCircle2,
  Globe2,
  Home,
  Printer,
  Search,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import ubtLogo from '../../../assets/brand/logo-mark.webp';
import iqLabLogo from '../../../assets/brand/iqlab-history.jpg';
import { countSubmittedHomework, loadAllHomework } from '../homeworkService';
import type { BilingualParagraph, CourseLang, CourseManifest, CourseSubject } from '../types';
import '../../physicsAcademy/physicsAcademy.css';

interface SourceBookSummary {
  id: string;
  grade: number;
  language: 'kk' | 'ru';
  track?: string;
  publisher: string;
  year: number;
  authors: string;
  format: 'PDF' | 'EPUB';
  extractable: 'full_text' | 'image_scan' | 'unavailable';
}

interface FullCourseCurriculumBrowserProps {
  subject: CourseSubject;
  language: CourseLang;
  sourceCatalog: SourceBookSummary[];
  benchmarkTitle: { kk: string; ru: string };
  onOpenBenchmarkLesson: () => void;
  onOpenBenchmarkPdf: () => void;
  onOpenParagraph: (gradeParagraphs: BilingualParagraph[], paragraphId: string) => void;
}

export const FullCourseCurriculumBrowser: React.FC<FullCourseCurriculumBrowserProps> = ({
  subject,
  language,
  sourceCatalog,
  benchmarkTitle,
  onOpenBenchmarkLesson,
  onOpenBenchmarkPdf,
  onOpenParagraph,
}) => {
  const t = (kk: string, ru: string) => (language === 'ru' ? ru : kk);
  const [manifest, setManifest] = useState<CourseManifest | null>(null);
  const [selectedGrade, setSelectedGrade] = useState<number>(7);
  const [gradeCache, setGradeCache] = useState<Record<number, BilingualParagraph[]>>({});
  const [loadingGrade, setLoadingGrade] = useState(false);
  const [search, setSearch] = useState('');
  const [showSources, setShowSources] = useState(false);
  const [showAllGrid, setShowAllGrid] = useState(false);

  useEffect(() => {
    let active = true;
    fetch(`/courses/${subject}/manifest.json`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data: CourseManifest | null) => {
        if (active && data) setManifest(data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [subject]);

  const ensureGradeLoaded = async (grade: number): Promise<BilingualParagraph[]> => {
    if (gradeCache[grade]) return gradeCache[grade];
    setLoadingGrade(true);
    try {
      const res = await fetch(`/courses/${subject}/grade-${grade}.json`);
      const data: BilingualParagraph[] = res.ok ? await res.json() : [];
      setGradeCache((prev) => ({ ...prev, [grade]: data }));
      return data;
    } finally {
      setLoadingGrade(false);
    }
  };

  useEffect(() => {
    void ensureGradeLoaded(selectedGrade);
  }, [selectedGrade, subject]);

  const gradeInfo = manifest?.grades.find((g) => g.grade === selectedGrade);
  const hwMap = useMemo(() => loadAllHomework(), [selectedGrade, search]);
  const doneHwCount = countSubmittedHomework(subject);

  const visibleToc = useMemo(() => {
    const list = gradeInfo?.toc || [];
    const q = search.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (item) =>
        `§${item.paragraphNum}`.toLowerCase().includes(q) ||
        item.titleKk.toLowerCase().includes(q) ||
        item.titleRu.toLowerCase().includes(q),
    );
  }, [gradeInfo, search]);

  const fullTextBooks = sourceCatalog.filter((b) => b.extractable === 'full_text').length;
  const scanBooks = sourceCatalog.filter((b) => b.extractable === 'image_scan').length;
  const isPhysics = subject === 'physics';
  const bannerBg = isPhysics
    ? 'linear-gradient(135deg, #0b1120 0%, #172554 52%, #0c4a6e 100%)'
    : 'linear-gradient(135deg, #062825 0%, #0f4c4c 52%, #115e59 100%)';
  const accentColor = isPhysics ? '#38bdf8' : '#2dd4bf';
  const accentBtnBg = isPhysics ? '#1d4ed8' : '#0f766e';

  const handleLaunchParagraph = async (paragraphId: string) => {
    const list = await ensureGradeLoaded(selectedGrade);
    if (list.length > 0) {
      onOpenParagraph(list, paragraphId);
    }
  };

  return (
    <section className="phys-hub-banner" style={{ background: bannerBg }}>
      {/* Header with UBT SQUAD × IQ LAB Dual Logos */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 14 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 8 }}>
            <span className="phys-brand-lockup" style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.18)' }}>
              <img src={ubtLogo} alt="UBT SQUAD" />
              <span>UBT SQUAD</span>
              <span className="phys-brand-x">×</span>
              <img src={iqLabLogo} alt="IQ LAB" />
              <span>IQ LAB</span>
            </span>
            <span
              style={{
                padding: '4px 10px',
                borderRadius: 999,
                background: 'rgba(255,255,255,0.12)',
                border: `1px solid ${accentColor}`,
                color: accentColor,
                fontSize: 11.5,
                fontWeight: 800,
              }}
            >
              ✦ {t(
                `ТОЛЫҚ КУРС НӨЛДЕН · ${manifest?.totalParagraphs ?? '250+'} ЖЕКЕ ПАРАГРАФ (§1–§N) + ҮЙ ТАПСЫРМАСЫ`,
                `ПОЛНЫЙ КУРС С НУЛЯ · ${manifest?.totalParagraphs ?? '250+'} ОТДЕЛЬНЫХ ПАРАГРАФОВ (§1–§N) + ДЗ`,
              )}
            </span>
          </div>
          <h2 style={{ margin: '0 0 6px', fontSize: 21, fontWeight: 800, color: '#ffffff' }}>
            {isPhysics
              ? t('Физика 7–11 · Толық параграфтық курс (36 ресми оқулықтан)', 'Физика 7–11 · Полный попараграфный курс с нуля (из 36 учебников)')
              : t('География 7–11 · Толық параграфтық курс (31 ресми оқулықтан)', 'География 7–11 · Полный попараграфный курс с нуля (из 31 учебника)')}
          </h2>
          <p style={{ margin: 0, fontSize: 13, color: '#cbd5e1', maxWidth: 780, lineHeight: 1.55 }}>
            {t(
              'Ешқандай құлыпталған сабақ жоқ! 7, 8, 9, 10, 11-сыныптардың ӘРБІР параграфы (§1, §2, §3…) жеке толық сабақ ретінде ашылады: толық теория, ҰБТ факт-базасы, интерактив, тест, карточкалар және «Task» бөлімімен байланысқан ҮЙ ТАПСЫРМАСЫ!',
              'Никаких закрытых уроков! КАЖДЫЙ параграф (§1, §2, §3…) 7–11 классов открывается как отдельный полноценный урок: полная теория из учебника, база фактов ҰБТ, интерактив, тест, карточки и ДОМАШНЕЕ ЗАДАНИЕ с синхронизацией в «Task»!',
            )}
          </p>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" className="edu-btn edu-btn--coral" onClick={onOpenBenchmarkLesson}>
            {isPhysics ? <Atom size={16} /> : <Globe2 size={16} />}{' '}
            {language === 'ru' ? benchmarkTitle.ru : benchmarkTitle.kk} <ArrowRight size={15} />
          </button>
          <button
            type="button"
            className="edu-btn edu-btn--ghost"
            style={{ background: 'rgba(255,255,255,0.08)', color: '#ffffff', borderColor: 'rgba(255,255,255,0.22)' }}
            onClick={onOpenBenchmarkPdf}
          >
            <Printer size={15} /> PDF База
          </button>
          <button
            type="button"
            className="edu-btn edu-btn--ghost"
            style={{ background: 'rgba(255,255,255,0.08)', color: '#ffffff', borderColor: 'rgba(255,255,255,0.22)' }}
            onClick={() => setShowAllGrid((v) => !v)}
          >
            <Sparkles size={15} /> {showAllGrid ? t('Тізімді жинау', 'Свернуть каталог §') : t(`Барлық § іздеу (${manifest?.totalParagraphs ?? '250+'})`, `Поиск по всем § (${manifest?.totalParagraphs ?? '250+'})`)}
          </button>
          <button
            type="button"
            className="edu-btn edu-btn--ghost"
            style={{ background: 'rgba(255,255,255,0.08)', color: '#cbd5e1', borderColor: 'rgba(255,255,255,0.18)' }}
            onClick={() => setShowSources((v) => !v)}
          >
            <BookOpen size={15} /> {t(`Оқулықтар (${sourceCatalog.length})`, `Учебники (${sourceCatalog.length})`)}
          </button>
        </div>
      </div>

      {/* Expandable Full Paragraph Search Drawer (Duolingo path directly below ALREADY shows every individual §1, §2, §3!) */}
      {(showAllGrid || search.trim().length > 0) && (
        <>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            {[7, 8, 9, 10, 11].map((g) => {
              const gMeta = manifest?.grades.find((x) => x.grade === g);
              const active = selectedGrade === g;
              return (
                <button
                  key={g}
                  type="button"
                  onClick={() => {
                    setSelectedGrade(g);
                    setSearch('');
                  }}
                  style={{
                    padding: '7px 13px',
                    borderRadius: 999,
                    border: `1px solid ${active ? accentColor : 'rgba(255,255,255,0.18)'}`,
                    background: active ? accentBtnBg : 'rgba(255,255,255,0.06)',
                    color: '#ffffff',
                    fontSize: 12.5,
                    fontWeight: 800,
                    cursor: 'pointer',
                  }}
                >
                  {g} {t('сынып', 'класс')} {gMeta ? `(${gMeta.paragraphCount ?? gMeta.count ?? gMeta.toc.length} §)` : ''}
                </button>
              );
            })}

            <div style={{ position: 'relative', marginLeft: 'auto', minWidth: 210, flex: '1 1 210px', maxWidth: 320 }}>
              <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t('§ нөмірі немесе тақырып іздеу...', 'Поиск § или темы...')}
                style={{
                  width: '100%',
                  padding: '7px 11px 7px 31px',
                  borderRadius: 999,
                  border: '1px solid rgba(255,255,255,0.2)',
                  background: 'rgba(15,23,42,0.55)',
                  color: '#ffffff',
                  fontSize: 12.5,
                }}
              />
            </div>

            <span
              style={{
                padding: '5px 11px',
                borderRadius: 999,
                background: 'rgba(16, 185, 129, 0.18)',
                border: '1px solid rgba(52, 211, 153, 0.45)',
                color: '#a7f3d0',
                fontSize: 11.5,
                fontWeight: 800,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
              }}
            >
              <Home size={12} /> {t(`Орындалған ДЗ: ${doneHwCount}`, `Сдано ДЗ: ${doneHwCount}`)}
            </span>
          </div>

          {gradeInfo && (
            <div style={{ fontSize: 11.5, color: '#cbd5e1', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6 }}>
              <span>
                📘 <strong>{selectedGrade} {t('сынып дереккөздері:', 'класс источники:')}</strong>{' '}
                {gradeInfo.sourceBookKk || gradeInfo.kkSource}{' '}
                {(gradeInfo.sourceBookRu || gradeInfo.ruSource) &&
                (gradeInfo.sourceBookRu || gradeInfo.ruSource) !== (gradeInfo.sourceBookKk || gradeInfo.kkSource)
                  ? `· ${gradeInfo.sourceBookRu || gradeInfo.ruSource}`
                  : ''}
              </span>
              <span>
                {t(`Көрсетілді: ${visibleToc.length} параграф`, `Показано: ${visibleToc.length} параграфов`)}
              </span>
            </div>
          )}

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(235px, 1fr))',
              gap: 9,
              maxHeight: 290,
              overflowY: 'auto',
              paddingRight: 4,
            }}
          >
            {loadingGrade && visibleToc.length === 0 ? (
              <div style={{ color: '#cbd5e1', fontSize: 13, padding: 12 }}>
                {t('Параграфтар жүктелуде...', 'Загрузка параграфов учебника...')}
              </div>
            ) : (
              visibleToc.map((item) => {
                const doneHw = Boolean(hwMap[item.id]?.submitted);
                const title = language === 'ru' ? item.titleRu : item.titleKk;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => void handleLaunchParagraph(item.id)}
                    className="phys-week-card phys-week-card--ready"
                    style={{
                      textAlign: 'left',
                      cursor: 'pointer',
                      borderColor: doneHw ? '#34d399' : 'rgba(255,255,255,0.18)',
                      background: doneHw ? 'rgba(16, 185, 129, 0.2)' : 'rgba(255,255,255,0.07)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                      <span style={{ fontSize: 11.5, fontWeight: 900, color: accentColor, fontFamily: 'monospace' }}>
                        §{item.paragraphNum}
                      </span>
                      <span
                        style={{
                          fontSize: 10,
                          fontWeight: 800,
                          padding: '2px 7px',
                          borderRadius: 999,
                          background: doneHw ? '#059669' : 'rgba(255,255,255,0.12)',
                          color: '#ffffff',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 3,
                        }}
                      >
                        {doneHw ? (
                          <>
                            <CheckCircle2 size={10} /> {t('ДЗ ✓', 'ДЗ ✓')}
                          </>
                        ) : (
                          <>
                            <Sparkles size={10} /> {t('Ашық + ДЗ', 'Открыт + ДЗ')}
                          </>
                        )}
                      </span>
                    </div>
                    <strong style={{ fontSize: 13, lineHeight: 1.35, color: '#ffffff' }}>{title}</strong>
                    <span style={{ fontSize: 10.5, color: '#cbd5e1', marginTop: 'auto' }}>
                      {item.wordCount} {t('сөз', 'слов')} · {item.factsCount} {t('ҰБТ факт', 'фактов ҰБТ')} · {t('Үй тапсырмасы', 'ДЗ')}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </>
      )}

      {/* Expandable Audited Source Catalog */}
      {showSources && (
        <div style={{ padding: 14, borderRadius: 14, background: 'rgba(11, 17, 32, 0.85)', border: '1px solid rgba(255,255,255,0.14)', display: 'grid', gap: 8 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <strong style={{ fontSize: 13, color: accentColor, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <ShieldCheck size={15} /> {t(`Ресми оқулықтар каталогы (${sourceCatalog.length} кітап)`, `Аудит официальных учебников (${sourceCatalog.length} книг)`)}
            </strong>
            <span style={{ fontSize: 11.5, color: '#94a3b8' }}>
              {t(`${fullTextBooks} толық мәтінді · ${scanBooks} растрлық EPUB`, `${fullTextBooks} с текстом · ${scanBooks} растровых EPUB`)}
            </span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(245px, 1fr))', gap: 8 }}>
            {sourceCatalog.map((b) => (
              <div key={b.id} style={{ padding: '7px 10px', borderRadius: 10, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', fontSize: 11.5 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 6 }}>
                  <strong style={{ color: '#f8fafc' }}>
                    {b.grade} кл{b.track ? ` ${b.track}` : ''} · {b.publisher} ({b.year})
                  </strong>
                  <span style={{ fontSize: 10, fontWeight: 800, color: b.extractable === 'full_text' ? '#34d399' : '#fbbf24' }}>
                    {b.extractable === 'full_text' ? '✓ TEXT' : 'SCAN/OCR'}
                  </span>
                </div>
                <div style={{ color: '#cbd5e1' }}>{b.authors} ({b.language.toUpperCase()} · {b.format})</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};
