import React, { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  BookOpen,
  Clock,
  ExternalLink,
  FileText,
  Filter,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { OFFICIAL_DIGITAL_BOOKS, type DigitalBook } from '../data/officialBooksCatalog';
import {
  loadAllReadingProgress,
  saveReadingProgress,
  type BookReadingProgress,
} from '../services/eduFirebaseService';
import { PdfTextbookReader } from './PdfTextbookReader';
import '../eduFoundation.css';

const SUBJECT_TINTS: Record<string, string> = {
  geography: '#fde073',
  physics: '#bce4ff',
  math: '#d9c6ff',
  cs: '#b9f3cf',
  russian_lang: '#ffd6b8',
  kazakh_lang: '#b9f3cf',
  kazakh_literature: '#ffc9de',
  history: '#fde073',
  biology: '#b9f3cf',
  chemistry: '#bce4ff',
};

interface DigitalLibraryHubProps {
  language?: 'kk' | 'ru';
  initialSubject?: string;
  initialBookId?: string;
  onOpenAuthorShelf?: () => void;
}

export const DigitalLibraryHub: React.FC<DigitalLibraryHubProps> = ({
  language = 'kk',
  initialSubject = 'all',
  initialBookId,
  onOpenAuthorShelf,
}) => {
  const t = (kk: string, ru: string) => (language === 'ru' ? ru : kk);

  const [query, setQuery] = useState('');
  const [subjectFilter, setSubjectFilter] = useState<string>(initialSubject);
  const [gradeFilter, setGradeFilter] = useState<string>('all');
  const [langFilter, setLangFilter] = useState<string>('all');
  const [publisherFilter, setPublisherFilter] = useState<string>('all');
  const [viewFilter, setViewFilter] = useState<'all' | 'recent' | 'saved'>('all');

  const [progressMap, setProgressMap] = useState<Record<string, BookReadingProgress>>({});
  const [selectedBookDetails, setSelectedBookDetails] = useState<DigitalBook | null>(null);
  const [activeReaderBook, setActiveReaderBook] = useState<DigitalBook | null>(() =>
    initialBookId ? OFFICIAL_DIGITAL_BOOKS.find((b) => b.id === initialBookId) || null : null,
  );

  useEffect(() => {
    void loadAllReadingProgress().then(setProgressMap);
  }, []);

  const subjects = useMemo(() => {
    const map = new Map<string, { id: string; kk: string; ru: string }>();
    for (const b of OFFICIAL_DIGITAL_BOOKS) {
      if (!map.has(b.subjectId)) map.set(b.subjectId, { id: b.subjectId, kk: b.subjectKk, ru: b.subjectRu });
    }
    return Array.from(map.values());
  }, []);

  const publishers = useMemo(
    () => Array.from(new Set(OFFICIAL_DIGITAL_BOOKS.map((b) => b.publisher))).sort(),
    [],
  );

  const filteredBooks = useMemo(() => {
    const q = query.trim().toLowerCase();
    return OFFICIAL_DIGITAL_BOOKS.filter((b) => {
      if (!b.authorized) return false;
      if (subjectFilter !== 'all' && b.subjectId !== subjectFilter) return false;
      if (gradeFilter !== 'all' && String(b.grade) !== gradeFilter) return false;
      if (langFilter !== 'all' && b.language !== langFilter) return false;
      if (publisherFilter !== 'all' && b.publisher !== publisherFilter) return false;
      if (viewFilter === 'saved' && !progressMap[b.id]?.saved) return false;
      if (viewFilter === 'recent' && !progressMap[b.id]?.updatedAt) return false;
      if (q) {
        const hay = `${b.title} ${b.authors} ${b.publisher} ${b.subjectKk} ${b.subjectRu} ${b.publicationYear}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    }).sort((a, b) => {
      if (viewFilter === 'recent') {
        return (progressMap[b.id]?.updatedAt || '').localeCompare(progressMap[a.id]?.updatedAt || '');
      }
      return a.grade - b.grade || a.title.localeCompare(b.title);
    });
  }, [query, subjectFilter, gradeFilter, langFilter, publisherFilter, viewFilter, progressMap]);

  const recentBooks = useMemo(
    () =>
      OFFICIAL_DIGITAL_BOOKS.filter((b) => progressMap[b.id]?.updatedAt)
        .sort((a, b) => (progressMap[b.id]?.updatedAt || '').localeCompare(progressMap[a.id]?.updatedAt || ''))
        .slice(0, 3),
    [progressMap],
  );

  const toggleSaveBook = async (book: DigitalBook) => {
    const cur = progressMap[book.id];
    const next = await saveReadingProgress(book.id, { saved: !cur?.saved });
    setProgressMap((prev) => ({ ...prev, [book.id]: next }));
  };

  if (activeReaderBook) {
    const prog = progressMap[activeReaderBook.id];
    return (
      <div className="edu-root" style={{ padding: 14 }}>
        <PdfTextbookReader
          book={activeReaderBook}
          initialPage={prog?.lastPage || 1}
          language={language}
          onClose={() => {
            setActiveReaderBook(null);
            void loadAllReadingProgress().then(setProgressMap);
          }}
          onProgressChange={(lastPage, totalPages) => {
            setProgressMap((prev) => ({
              ...prev,
              [activeReaderBook.id]: {
                bookId: activeReaderBook.id,
                userId: prev[activeReaderBook.id]?.userId || 'local',
                lastPage,
                totalPages,
                percent: Math.round((lastPage / Math.max(1, totalPages)) * 100),
                saved: prev[activeReaderBook.id]?.saved || false,
                updatedAt: new Date().toISOString(),
              },
            }));
          }}
        />
      </div>
    );
  }

  return (
    <div className="edu-root">
      <div className="edu-shell">
        <header className="edu-topbar">
          <div>
            <span className="edu-kicker">
              <BookOpen size={13} />
              {t('ҚР Оқу-ағарту министрлігі · Ресми PDF каталогы', 'МОН РК · Официальный PDF-каталог 5–11 кл.')}
            </span>
            <h1 className="edu-title">{t('Цифрлық кітапхана', 'Цифровая библиотека')}</h1>
            <p className="edu-subtitle">
              {t(
                `${OFFICIAL_DIGITAL_BOOKS.length} ресми тексерілген мектеп оқулығы. Кітапты тікелей платформада оқып, маркермен бояп, ЖИ-Мұғалімнен түсіндірме алыңыз.`,
                `${OFFICIAL_DIGITAL_BOOKS.length} официальных проверенных школьных PDF-учебников. Читайте прямо в UBT SQUAD, выделяйте текст маркерами и спрашивайте ИИ-Учителя.`,
              )}
            </p>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {onOpenAuthorShelf && (
              <button type="button" className="edu-btn edu-btn--ghost" onClick={onOpenAuthorShelf}>
                <Sparkles size={15} />
                {t('Авторлық кітаптар SQUAD', 'Авторские книги SQUAD')}
              </button>
            )}
          </div>
        </header>

        {/* Resume Reading Strip */}
        {recentBooks.length > 0 && (
          <section style={{ marginBottom: 22 }} aria-label={t('Оқуды жалғастыру', 'Продолжить чтение')}>
            <span className="edu-kicker" style={{ marginBottom: 10 }}>
              <Clock size={13} /> {t('Соңғы оқылғандар', 'Продолжить чтение')}
            </span>
            <div className="edu-courses-grid" style={{ marginBottom: 0 }}>
              {recentBooks.map((book) => {
                const p = progressMap[book.id];
                return (
                  <div
                    key={book.id}
                    className="edu-course-card"
                    style={{ '--card-tint': SUBJECT_TINTS[book.subjectId] || '#fde073', padding: 16 } as React.CSSProperties}
                  >
                    <div>
                      <span className="edu-course-tag">
                        {t(book.subjectKk, book.subjectRu)} · {book.grade} {t('сынып', 'кл.')}
                      </span>
                      <h3 className="edu-course-title" style={{ fontSize: 16 }}>{book.title}</h3>
                      <div className="edu-course-meta">
                        {t('Бет', 'Стр.')} {p?.lastPage || 1} / {p?.totalPages || '—'} ({p?.percent || 0}%)
                      </div>
                      <div className="edu-progress-bar">
                        <div className="edu-progress-fill" style={{ width: `${p?.percent || 0}%` }} />
                      </div>
                    </div>
                    <button type="button" className="edu-btn edu-btn--coral edu-btn--sm" onClick={() => setActiveReaderBook(book)}>
                      {t('Жалғастыру', 'Продолжить')}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* View Tabs */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
          {([
            ['all', t(`Барлық оқулықтар (${OFFICIAL_DIGITAL_BOOKS.length})`, `Все учебники (${OFFICIAL_DIGITAL_BOOKS.length})`)],
            ['recent', t('Жуырда ашылғандар', 'Недавно открытые')],
            ['saved', t('Сақталғандар', 'Сохранённые')],
          ] as const).map(([id, label]) => (
            <button key={id} type="button" className="edu-chip" aria-pressed={viewFilter === id} onClick={() => setViewFilter(id)}>
              {label}
            </button>
          ))}
        </div>

        {/* Search & Faceted Filters */}
        <div className="edu-filter-bar" role="search">
          <div style={{ position: 'relative' }}>
            <Search size={15} style={{ position: 'absolute', left: 12, top: 12, color: 'var(--edu-text-muted)' }} />
            <input
              type="search"
              className="edu-input"
              style={{ paddingLeft: 36 }}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('Атауы, автор, баспа немесе жыл бойынша іздеу...', 'Поиск по названию, автору, издательству, году...')}
            />
          </div>

          <select className="edu-select" value={subjectFilter} onChange={(e) => setSubjectFilter(e.target.value)} aria-label={t('Пән', 'Предмет')}>
            <option value="all">{t('Барлық пәндер', 'Все предметы')}</option>
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {t(s.kk, s.ru)}
              </option>
            ))}
          </select>

          <select className="edu-select" value={gradeFilter} onChange={(e) => setGradeFilter(e.target.value)} aria-label={t('Сынып', 'Класс')}>
            <option value="all">{t('Барлық сыныптар (5–11)', 'Все классы (5–11)')}</option>
            {[5, 6, 7, 8, 9, 10, 11].map((g) => (
              <option key={g} value={String(g)}>
                {g} {t('сынып', 'класс')}
              </option>
            ))}
          </select>

          <select className="edu-select" value={langFilter} onChange={(e) => setLangFilter(e.target.value)} aria-label={t('Тіл', 'Язык')}>
            <option value="all">{t('Барлық тілдер', 'Все языки')}</option>
            <option value="kk">Қазақша</option>
            <option value="ru">Русский</option>
          </select>

          <select className="edu-select" value={publisherFilter} onChange={(e) => setPublisherFilter(e.target.value)} aria-label={t('Баспа', 'Издательство')}>
            <option value="all">{t('Барлық баспалар', 'Все издательства')}</option>
            {publishers.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </div>

        {/* Results Count */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, fontSize: 13, color: 'var(--edu-text-muted)' }}>
          <span>
            <Filter size={13} style={{ display: 'inline', marginRight: 5 }} />
            {t('Табылды:', 'Найдено:')} <strong>{filteredBooks.length}</strong> PDF
          </span>
          {(query || subjectFilter !== 'all' || gradeFilter !== 'all' || langFilter !== 'all' || publisherFilter !== 'all') && (
            <button
              type="button"
              className="edu-btn edu-btn--ghost edu-btn--sm"
              onClick={() => {
                setQuery('');
                setSubjectFilter('all');
                setGradeFilter('all');
                setLangFilter('all');
                setPublisherFilter('all');
                setViewFilter('all');
              }}
            >
              {t('Сүзгіні тазалау', 'Сбросить фильтры')}
            </button>
          )}
        </div>

        {/* Books Grid */}
        {filteredBooks.length === 0 ? (
          <div className="edu-panel" style={{ textAlign: 'center', padding: 42 }}>
            <strong>{t('Оқулық табылмады', 'Учебники не найдены')}</strong>
            <p style={{ color: 'var(--edu-text-muted)', marginTop: 6 }}>
              {t('Басқа сүзгіні немесе іздеу сөзін таңдап көріңіз.', 'Попробуйте изменить фильтры или поисковый запрос.')}
            </p>
          </div>
        ) : (
          <div className="edu-books-grid">
            {filteredBooks.map((book) => {
              const prog = progressMap[book.id];
              const tint = SUBJECT_TINTS[book.subjectId] || '#f1eee6';
              return (
                <article key={book.id} className="edu-book-card">
                  <div className="edu-book-spine" style={{ background: tint }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                      <span className="edu-course-tag">
                        {book.grade} {t('сынып', 'кл.')} · {book.language === 'kk' ? 'ҚАЗ' : 'РУС'}
                      </span>
                      <button
                        type="button"
                        onClick={() => void toggleSaveBook(book)}
                        style={{ background: '#ffffffcc', border: '1px solid #141519', borderRadius: 8, width: 30, height: 30, display: 'grid', placeItems: 'center', cursor: 'pointer' }}
                        aria-label={t('Сақтау', 'Сохранить')}
                      >
                        <Bookmark size={14} fill={prog?.saved ? '#141519' : 'none'} />
                      </button>
                    </div>
                    <div style={{ marginTop: 12 }}>
                      <div style={{ fontSize: 11.5, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'rgba(20,21,25,0.7)' }}>
                        {t(book.subjectKk, book.subjectRu)}
                      </div>
                      <h3 style={{ margin: '4px 0 0', fontSize: 16, fontWeight: 800, lineHeight: 1.25, color: '#141519' }}>
                        {book.title}
                      </h3>
                    </div>
                  </div>

                  <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 8, flex: 1 }}>
                    <div style={{ fontSize: 12.5, color: 'var(--edu-text-muted)', lineHeight: 1.45 }}>
                      <div><strong>{t('Авторлар:', 'Авторы:')}</strong> {book.authors}</div>
                      <div><strong>{t('Баспа:', 'Издательство:')}</strong> {book.publisher} · {book.publicationYear}</div>
                      <div><strong>PDF:</strong> {(book.fileSizeBytes / (1024 * 1024)).toFixed(1)} MB</div>
                    </div>

                    {prog && prog.percent > 0 && (
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, fontWeight: 700 }}>
                          <span>{t('Оқу прогресі', 'Прогресс')}</span>
                          <span>{prog.percent}%</span>
                        </div>
                        <div className="edu-progress-bar">
                          <div className="edu-progress-fill" style={{ width: `${prog.percent}%` }} />
                        </div>
                      </div>
                    )}

                    <div style={{ display: 'flex', gap: 8, marginTop: 'auto', paddingTop: 6 }}>
                      <button type="button" className="edu-btn edu-btn--sm" style={{ flex: 1 }} onClick={() => setActiveReaderBook(book)}>
                        <FileText size={14} />
                        {prog?.lastPage ? t(`Оқу (${prog.lastPage}-б.)`, `Читать (с.${prog.lastPage})`) : t('Оқу', 'Читать PDF')}
                      </button>
                      <button type="button" className="edu-btn edu-btn--ghost edu-btn--sm" onClick={() => setSelectedBookDetails(book)}>
                        {t('Толығырақ', 'Инфо')}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Book Details Modal */}
        {selectedBookDetails && (
          <div className="edu-modal-backdrop" onClick={(e) => e.target === e.currentTarget && setSelectedBookDetails(null)}>
            <div className="edu-modal" role="dialog" aria-modal="true" aria-label={selectedBookDetails.title}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, marginBottom: 16 }}>
                <div>
                  <span className="edu-badge edu-badge--free">
                    {t('Ресми рұқсат етілген PDF', 'Официальный авторизованный PDF')}
                  </span>
                  <h2 style={{ margin: '8px 0 4px', fontSize: 22, fontWeight: 800 }}>{selectedBookDetails.title}</h2>
                  <div style={{ fontSize: 13.5, color: 'var(--edu-text-muted)' }}>
                    {t(selectedBookDetails.subjectKk, selectedBookDetails.subjectRu)} · {selectedBookDetails.grade} {t('сынып', 'класс')} · {selectedBookDetails.language === 'kk' ? 'Қазақша' : 'Русский'}
                  </div>
                </div>
                <button type="button" className="edu-btn edu-btn--ghost edu-btn--sm" onClick={() => setSelectedBookDetails(null)}>
                  <X size={16} />
                </button>
              </div>

              <dl style={{ display: 'grid', gridTemplateColumns: '140px 1fr', gap: '10px 14px', fontSize: 13.5, margin: '0 0 20px', padding: 16, background: '#f9f8f4', borderRadius: 12, border: '1px solid rgba(20,21,25,0.1)' }}>
                <dt style={{ color: 'var(--edu-text-muted)', fontWeight: 700 }}>{t('Авторлар', 'Авторы')}</dt>
                <dd style={{ margin: 0 }}>{selectedBookDetails.authors}</dd>
                <dt style={{ color: 'var(--edu-text-muted)', fontWeight: 700 }}>{t('Баспа', 'Издательство')}</dt>
                <dd style={{ margin: 0 }}>{selectedBookDetails.publisher}</dd>
                <dt style={{ color: 'var(--edu-text-muted)', fontWeight: 700 }}>{t('Шыққан жылы', 'Год издания')}</dt>
                <dd style={{ margin: 0 }}>{selectedBookDetails.publicationYear}</dd>
                <dt style={{ color: 'var(--edu-text-muted)', fontWeight: 700 }}>{t('Өлшемі', 'Размер PDF')}</dt>
                <dd style={{ margin: 0 }}>{(selectedBookDetails.fileSizeBytes / (1024 * 1024)).toFixed(2)} MB</dd>
                <dt style={{ color: 'var(--edu-text-muted)', fontWeight: 700 }}>{t('Ресми каталог', 'Официальный источник')}</dt>
                <dd style={{ margin: 0 }}>
                  <a href={selectedBookDetails.sourceUrl} target="_blank" rel="noreferrer" style={{ color: '#2563eb', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    gov.kz / {selectedBookDetails.publisher} <ExternalLink size={13} />
                  </a>
                </dd>
              </dl>

              <div style={{ display: 'flex', gap: 10 }}>
                <button
                  type="button"
                  className="edu-btn edu-btn--coral"
                  style={{ flex: 1 }}
                  onClick={() => {
                    const b = selectedBookDetails;
                    setSelectedBookDetails(null);
                    setActiveReaderBook(b);
                  }}
                >
                  <BookOpen size={16} />
                  {t('PDF Ридерде ашу', 'Открыть в PDF-ридере')}
                </button>
                <button type="button" className="edu-btn edu-btn--ghost" onClick={() => void toggleSaveBook(selectedBookDetails)}>
                  <Bookmark size={16} />
                  {progressMap[selectedBookDetails.id]?.saved ? t('Сақталған', 'В сохранённых') : t('Сақтау', 'Сохранить')}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
