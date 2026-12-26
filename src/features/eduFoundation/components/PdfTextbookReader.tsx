import { createPortal } from 'react-dom';
import pdfWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import './ReadingDesk.css';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Copy,
  Crown,
  FileText,
  Highlighter,
  Loader2,
  MousePointer2,
  PanelLeft,

  Pause,
  Play,
  SlidersHorizontal,
  Search,
  Sparkles,
  StickyNote,
  Trash2,

  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import * as pdfjsLib from 'pdfjs-dist';
import type { DigitalBook } from '../data/officialBooksCatalog';
import {
  deleteBookAnnotation,
  eduApiFetch,
  loadBookAnnotations,
  saveBookAnnotation,
  saveReadingProgress,
  type HighlightColor,
  type LibraryAnnotation,
} from '../services/eduFirebaseService';
import { ProGate, usePro } from '../../unt/gate';
import '../eduFoundation.css';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

const HIGHLIGHT_SWATCHES: { id: HighlightColor; labelKk: string; labelRu: string; hex: string }[] = [
  { id: 'yellow', labelKk: 'Сары', labelRu: 'Жёлтый', hex: '#fef08a' },
  { id: 'blue', labelKk: 'Көк', labelRu: 'Синий', hex: '#bae6fd' },
  { id: 'green', labelKk: 'Жасыл', labelRu: 'Зелёный', hex: '#bbf7d0' },
  { id: 'orange', labelKk: 'Қызғылт-сары', labelRu: 'Оранжевый', hex: '#fed7aa' },
  { id: 'pink', labelKk: 'Қызғылт', labelRu: 'Розовый', hex: '#fbcfe8' },
  { id: 'purple', labelKk: 'Күлгін', labelRu: 'Фиолетовый', hex: '#e9d5ff' },
];

interface OutlineChapter {
  title: string;
  pageNumber: number;
  endPage?: number;
}

interface PdfTextbookReaderProps {
  book: DigitalBook;
  initialPage?: number;
  language?: 'kk' | 'ru';
  onClose: () => void;
  onProgressChange?: (page: number, total: number) => void;
}

export const PdfTextbookReader: React.FC<PdfTextbookReaderProps> = ({
  book,
  initialPage,
  language = 'kk',
  onClose,
  onProgressChange,
}) => {
  const t = (kk: string, ru: string) => (language === 'ru' ? ru : kk);
  const { pro } = usePro();

  const [pdfDoc, setPdfDoc] = useState<pdfjsLib.PDFDocumentProxy | null>(null);
  const [loadingDoc, setLoadingDoc] = useState(true);
  const [docError, setDocError] = useState<string | null>(null);
  const progressKey = 'squad.reader.' + book.id;
  const [pageNum, setPageNum] = useState(() => {
    if (initialPage) return Math.max(1, initialPage);
    try { return Math.max(1, parseInt(localStorage.getItem(progressKey) || '1',10) || 1); }
    catch { return 1; }
  });
  const [tools, setTools] = useState(false);
  const [paper, setPaper] = useState(false);
  const [width, setWidth] = useState(0);
  const stage = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [pageDraft, setPageDraft] = useState('');
  useEffect(() => {
    const el = stage.current!;
    const observer = new ResizeObserver(([entry]) => setWidth(Math.floor(entry.contentRect.width)));
    observer.observe(el);
    const old = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const desk = dialog.current!;
    desk.showModal();
    return () => {
      observer.disconnect();
      document.body.style.overflow = old;
      desk.close();
    };
  }, []);
  useEffect(() => {
    setPageDraft(String(pageNum));
    stage.current?.scrollTo({top:0});
    setSelectedText('');
    setAiReply(null);
    setAiError(null);
    setPageTextCache('');
    setLeftOpen(false);
    setRightOpen(false);
    setSearchOpen(false);
    window.speechSynthesis?.cancel();
    setIsSpeaking(false);
    setAudioProgress(0);
  }, [pageNum]);
  function goToPage(value: number) {
    const page = Math.max(1,Math.min(numPages,Math.trunc(value) || pageNum));
    setPageDraft(String(page));
    setPageNum(page);
  }

  const [numPages, setNumPages] = useState(1);
  const [scale, setScale] = useState(1);
  const [renderingPage, setRenderingPage] = useState(false);

  const [leftOpen, setLeftOpen] = useState(false);
  const [rightOpen, setRightOpen] = useState(false);
  const [leftTab, setLeftTab] = useState<'study' | 'markers'>('study');
  const [studySubTab, setStudySubTab] = useState<'definitions' | 'mindmap' | 'questions'>('definitions');
  const [activeTool, setActiveTool] = useState<'select' | 'highlight' | 'note'>('select');
  const [colorFilter, setColorFilter] = useState<HighlightColor | 'all'>('all');

  const [annotations, setAnnotations] = useState<LibraryAnnotation[]>([]);
  const [chapters, setChapters] = useState<OutlineChapter[]>([]);
  const [pageTextCache, setPageTextCache] = useState<string>('');

  // Audio player state (orange pill Ref Image 1 using browser SpeechSynthesis)
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [audioProgress, setAudioProgress] = useState(0);

  // In-book search
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searching, setSearching] = useState(false);
  const [searchHits, setSearchHits] = useState<Array<{ page: number; excerpt: string }>>([]);

  // Floating AI Explanation & Highlight Popover (Ref Image 1)
  const [selectedText, setSelectedText] = useState('');
  const [noteDraft, setNoteDraft] = useState('');
  const [showNoteInput, setShowNoteInput] = useState(false);
  const [aiBusy, setAiBusy] = useState(false);
  const [aiReply, setAiReply] = useState<{ text: string; citations?: string[] } | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);
  const [proGateReason, setProGateReason] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const textLayerRef = useRef<HTMLDivElement | null>(null);
  const renderTaskRef = useRef<pdfjsLib.RenderTask | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0 });
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [book.id]);

  // 1. Load PDF document
  useEffect(() => {
    let cancelled = false;
    let loadedDoc: pdfjsLib.PDFDocumentProxy | null = null;
    setLoadingDoc(true);
    setDocError(null);

    const url = `/api/edu/library/pdf/${encodeURIComponent(book.id)}`;
    const loadingTask = pdfjsLib.getDocument({ url, withCredentials: false, rangeChunkSize: 1024 * 1024 });

    loadingTask.promise
      .then(async (doc) => {
        if (cancelled) {
          void doc.destroy();
          return;
        }
        loadedDoc = doc;
        setPdfDoc(doc);
        setNumPages(doc.numPages);
        setPageNum((prev) => Math.min(Math.max(1, prev), doc.numPages));
        setLoadingDoc(false);

        try {
          const outline = await doc.getOutline();
          if (!cancelled && outline && outline.length > 0) {
            const resolved: OutlineChapter[] = [];
            for (const item of outline.slice(0, 20)) {
              let destPage = 1;
              try {
                const dest = typeof item.dest === 'string' ? await doc.getDestination(item.dest) : item.dest;
                if (Array.isArray(dest) && dest[0]) {
                  destPage = (await doc.getPageIndex(dest[0])) + 1;
                }
              } catch {}
              resolved.push({ title: item.title, pageNumber: destPage });
            }
            setChapters(resolved);
          } else if (!cancelled) {
            const step = Math.max(12, Math.ceil(doc.numPages / 8));
            const fallback: OutlineChapter[] = [];
            for (let p = 1, idx = 1; p <= doc.numPages; p += step, idx++) {
              const end = Math.min(doc.numPages, p + step - 1);
              fallback.push({
                title: idx === 1 ? t('Мазмұны және кіріспе', 'Содержание и введение') : t(`${idx}-тарау`, `Глава ${idx}`),
                pageNumber: p,
                endPage: end,
              });
            }
            setChapters(fallback);
          }
        } catch {}
      })
      .catch(() => {
        if (!cancelled) {
          setDocError(t('PDF оқулықты жүктеу мүмкін болмады.', 'Не удалось загрузить PDF-учебник.'));
          setLoadingDoc(false);
        }
      });

    return () => {
      cancelled = true;
      void loadingTask.destroy();
      if (loadedDoc) void loadedDoc.destroy();
    };
  }, [book.id]);

  // 2. Load annotations from Firebase
  useEffect(() => {
    let active = true;
    void loadBookAnnotations(book.id).then((list) => {
      if (active) setAnnotations(list);
    });
    return () => {
      active = false;
    };
  }, [book.id]);

  // 3. Save reading progress to Firebase
  useEffect(() => {
    if (!pdfDoc || numPages <= 0) return;
    try { localStorage.setItem(progressKey, String(pageNum)); } catch { /* private browsing */ }
    const timer = setTimeout(() => {
      void saveReadingProgress(book.id, { lastPage: pageNum, totalPages: numPages });
      onProgressChange?.(pageNum, numPages);
    }, 600);
    return () => clearTimeout(timer);
  }, [book.id, pageNum, numPages, pdfDoc, onProgressChange]);

  // 4. Render active PDF page + selectable text layer
  useEffect(() => {
    if (!pdfDoc || !width || !canvasRef.current) return;
    let cancelled = false;
    setRenderingPage(true);

    pdfDoc
      .getPage(pageNum)
      .then(async (page) => {
        if (cancelled || !canvasRef.current) return;
        const fit = Math.min(width, 920) / page.getViewport({ scale: 1 }).width;
        const viewport = page.getViewport({ scale: fit * scale });
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const dpr = Math.min(2, Math.sqrt(12000000 / (viewport.width * viewport.height)));
        const panel = stage.current;
        const scrollRatio = panel && canvas.clientHeight ? panel.scrollTop / canvas.clientHeight : 0;
        canvas.width = Math.floor(viewport.width * dpr);
        canvas.height = Math.floor(viewport.height * dpr);
        canvas.style.width = `${Math.floor(viewport.width)}px`;
        canvas.style.height = `${Math.floor(viewport.height)}px`;

        if (panel) {
          panel.scrollLeft = (panel.scrollWidth - panel.clientWidth) / 2;
          panel.scrollTop = scrollRatio * viewport.height;
        }
        if (renderTaskRef.current) {
          try { renderTaskRef.current.cancel(); } catch {}
        }


        const task = page.render({ canvasContext: ctx, viewport, canvas, transform: [dpr,0,0,dpr,0,0] });
        renderTaskRef.current = task;
        await task.promise;

        const textContent = await page.getTextContent();
        if (cancelled) return;
        const items = textContent.items as Array<{ str?: string; transform?: number[] }>;
        setPageTextCache(items.map((it) => it.str || '').join(' ').replace(/\s+/g, ' ').trim());

        const layer = textLayerRef.current;
        if (layer) {
          layer.innerHTML = '';
          layer.style.width = `${Math.floor(viewport.width)}px`;
          layer.style.height = `${Math.floor(viewport.height)}px`;
          const frag = document.createDocumentFragment();
          for (const item of items) {
            if (!item.str || !item.transform) continue;
            const tx = pdfjsLib.Util.transform(viewport.transform, item.transform);
            const fontHeight = Math.hypot(tx[2], tx[3]);
            if (fontHeight < 4) continue;
            const span = document.createElement('span');
            span.textContent = item.str;
            span.style.left = `${tx[4]}px`;
            span.style.top = `${tx[5] - fontHeight}px`;
            span.style.fontSize = `${fontHeight}px`;
            frag.appendChild(span);
          }
          layer.appendChild(frag);
        }
        setRenderingPage(false);
      })
      .catch(() => {
        if (!cancelled) {
          setRenderingPage(false);
          setDocError(t('Бетті ашу мүмкін болмады.', 'Не удалось отобразить страницу.'));
        }
      });

    return () => {
      cancelled = true;
    };
  }, [pdfDoc, pageNum, scale, width]);

  // Toggle Web Speech audio reading of current page (Ref Image 1 orange player)
  const toggleAudioRead = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }
    const text = (selectedText || pageTextCache).slice(0, 1200);
    if (!text) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = book.language === 'kk' ? 'kk-KZ' : 'ru-RU';
    utter.onend = () => {
      setIsSpeaking(false);
      setAudioProgress(100);
    };
    utter.onboundary = (ev) => {
      if (text.length > 0) setAudioProgress(Math.min(100, Math.round((ev.charIndex / text.length) * 100)));
    };
    setAudioProgress(5);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utter);
  };

  const handleStageMouseUp = useCallback(() => {
    const sel = window.getSelection()?.toString().trim() || '';
    if (sel.length >= 6) {
      setSelectedText(sel.slice(0, 1200));
      setAiReply(null);
      setAiError(null);
    }
  }, []);

  const isCurrentBookmarked = useMemo(
    () => annotations.some((a) => a.type === 'bookmark' && a.pageNumber === pageNum),
    [annotations, pageNum],
  );

  const toggleBookmark = async () => {
    const existing = annotations.find((a) => a.type === 'bookmark' && a.pageNumber === pageNum);
    if (existing) {
      await deleteBookAnnotation(book.id, existing.id);
      setAnnotations((prev) => prev.filter((a) => a.id !== existing.id));
    } else {
      const saved = await saveBookAnnotation({
        bookId: book.id,
        pageNumber: pageNum,
        selectedText: pageTextCache.slice(0, 110),
        type: 'bookmark',
        color: 'orange',
        note: t(`${pageNum}-бет бетбелгісі`, `Закладка на стр. ${pageNum}`),
      });
      setAnnotations((prev) => [saved, ...prev]);
    }
  };

  const handleSaveHighlight = async (color: HighlightColor) => {
    if (!selectedText) return;
    const saved = await saveBookAnnotation({
      bookId: book.id,
      pageNumber: pageNum,
      selectedText,
      type: noteDraft.trim() ? 'note' : 'highlight',
      color,
      note: noteDraft.trim(),
    });
    setAnnotations((prev) => [saved, ...prev]);
    setNoteDraft('');
    setShowNoteInput(false);
  };

  const handleDeleteAnnotation = async (id: string) => {
    await deleteBookAnnotation(book.id, id);
    setAnnotations((prev) => prev.filter((a) => a.id !== id));
  };

  const handleAskBookAi = async (
    mode: 'book_assistant' | 'explain_again' = 'book_assistant',
    explainStyle?: 'simple' | 'examples' | 'exam',
    customPrompt?: string,
  ) => {
    const excerpt = selectedText || pageTextCache.slice(0, 1400);
    if (!excerpt && !customPrompt) return;
    setAiBusy(true);
    setAiError(null);
    try {
      const res = await eduApiFetch('/api/edu/ai-teacher/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode,
          explainStyle,
          language,
          subject: language === 'ru' ? book.subjectRu : book.subjectKk,
          question: customPrompt || t('Осы оқулық үзіндісін қарапайым түсіндіріп бер.', 'Объясни этот выделенный фрагмент учебника ясно и понятно.'),
          contextExcerpt: excerpt,
          bookTitle: book.title,
          pageNumber: pageNum,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 402 || data?.code === 'PRO_REQUIRED') {
        setProGateReason(data?.error || t('Бұл режим PRO жазылымында ашылады.', 'Этот режим доступен в PRO подписке.'));
        setAiBusy(false);
        return;
      }
      if (!res.ok) {
        setAiError(data?.error || t('ЖИ жауабын алу мүмкін болмады.', 'Не удалось получить объяснение ИИ.'));
      } else {
        setAiReply({
          text: String(data.reply || ''),
          citations: [`${book.title} · ${t('бет', 'стр.')} ${pageNum}`],
        });
      }
    } catch {
      setAiError(t('Байланыс қатесі.', 'Ошибка соединения.'));
    } finally {
      setAiBusy(false);
    }
  };

  const runPdfSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pdfDoc || !searchQuery.trim()) return;
    setSearching(true);
    const needle = searchQuery.trim().toLowerCase();
    const hits: Array<{ page: number; excerpt: string }> = [];
    for (let p = 1; p <= Math.min(pdfDoc.numPages, 120); p++) {
      try {
        const page = await pdfDoc.getPage(p);
        const content = await page.getTextContent();
        const text = (content.items as Array<{ str?: string }>).map((i) => i.str || '').join(' ');
        const idx = text.toLowerCase().indexOf(needle);
        if (idx !== -1) {
          hits.push({ page: p, excerpt: `…${text.slice(Math.max(0, idx - 30), idx + needle.length + 45).trim()}…` });
          if (hits.length >= 16) break;
        }
      } catch {}
    }
    setSearchHits(hits);
    setSearching(false);
  };

  const filteredAnnotations = useMemo(
    () => (colorFilter === 'all' ? annotations : annotations.filter((a) => a.color === colorFilter)),
    [annotations, colorFilter],
  );

  return createPortal(
    <dialog ref={dialog} className="edu-root reading-desk" aria-label={book.title}
      onCancel={e=>{e.preventDefault();onClose();}}
      onKeyDown={e=>{
        if ((e.target as HTMLElement).closest('input,textarea,select,[contenteditable]')) return;
        if (e.key==='ArrowRight') goToPage(pageNum+1);
        if (e.key==='ArrowLeft') goToPage(pageNum-1);
      }}>
      <div className="edu-reader-shell" data-paper={paper}>
        <header className="desk-header">
          <button onClick={onClose} aria-label={t('Артқа','Назад')}><ArrowLeft size={20}/></button>
          <strong>{book.title}</strong>
          <button aria-pressed={isCurrentBookmarked} onClick={()=>void toggleBookmark()} aria-label={t('Бетбелгі','Закладка')}><Bookmark size={18} fill={isCurrentBookmarked?'currentColor':'none'}/></button>
          <button aria-pressed={rightOpen} onClick={()=>{setRightOpen(v=>!v);setLeftOpen(false);}} aria-label={t('Мазмұны','Оглавление')}><BookOpen size={19}/></button>
          <button aria-expanded={tools} onClick={()=>{setTools(!tools);setSearchOpen(false);setLeftOpen(false);}} aria-label={t('Құралдар','Инструменты')}><SlidersHorizontal size={18}/></button>
        </header>
        {tools && <div className="edu-reader-tools">
          <button className="edu-tool-icon" aria-pressed={paper} onClick={()=>setPaper(!paper)}>{t('Қағаз','Бумага')}</button>
          <button className="edu-tool-icon" onClick={toggleAudioRead}>{isSpeaking ? <Pause size={16}/> : <Play size={16}/>} {audioProgress}%</button>
        <button type="button" className={`edu-tool-icon ${activeTool === 'select' ? 'edu-tool-icon--active' : ''}`} onClick={() => setActiveTool('select')} title={t('Мәтінді белгілеу', 'Выделение текста')}>
          <MousePointer2 size={15} />
        </button>
        <button
          type="button"
          className={`edu-tool-icon ${activeTool === 'highlight' ? 'edu-tool-icon--active' : ''}`}
          onClick={() => {
            setActiveTool('highlight');
            setRightOpen(false); setLeftOpen(true);
            setLeftTab('markers');
          }}
          title={t('Маркерлер', 'Маркеры')}
        >
          <Highlighter size={15} />
        </button>
        <button
          type="button"
          className={`edu-tool-icon ${activeTool === 'note' ? 'edu-tool-icon--active' : ''}`}
          onClick={() => {
            setActiveTool('note');
            setSelectedText(pageTextCache.slice(0, 140) || `${book.title}, p.${pageNum}`);
            setShowNoteInput(true);
          }}
          title={t('Жазба қосу', 'Добавить заметку')}
        >
          <StickyNote size={15} />
        </button>
        <button type="button" className={`edu-tool-icon ${searchOpen ? 'edu-tool-icon--active' : ''}`} onClick={() => setSearchOpen((v) => !v)} title={t('Іздеу', 'Поиск')}>
          <Search size={15} />
        </button>
        <button
          type="button"
          className="edu-tool-icon edu-tool-icon--active"
          onClick={() => {
            if (!selectedText && pageTextCache) setSelectedText(pageTextCache.slice(0, 400));
            void handleAskBookAi('book_assistant');
          }}
        >
          <Sparkles size={14} /> AI
        </button>

        <div style={{ marginLeft: 'auto', display: 'flex', gap: 4 }}>
          <button type="button" className="edu-tool-icon" onClick={() => {setRightOpen(false); setLeftOpen((v) => !v);}} title="Study Card">
            <PanelLeft size={15} />
          </button>
        </div>
      </div>}

      {/* Inline PDF Text Search */}
      {searchOpen && (
        <div style={{ padding: '10px 16px', background: '#ffffff', borderBottom: '1px solid #eceef2' }}>
          <form onSubmit={runPdfSearch} style={{ display: 'flex', gap: 8 }}>
            <input type="search" className="edu-input" style={{ minHeight: 34 }} value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder={t('Кітап ішінен термин іздеу...', 'Поиск слова или термина в PDF...')} />
            <button type="submit" className="edu-btn edu-btn--sm" disabled={searching}>{searching ? <Loader2 size={14} className="animate-spin" /> : t('Іздеу', 'Найти')}</button>
          </form>
          {searchHits.length > 0 && (
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
              {searchHits.map((h, i) => (
                <button key={i} type="button" className="edu-chip" style={{ minHeight: 28, fontSize: 11.5 }} onClick={() => setPageNum(h.page)}>
                  <strong>{t('Бет', 'Стр.')} {h.page}:</strong> {h.excerpt.slice(0, 44)}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 3-Pane Body (Ref Image 1) */}
      <div className="edu-reader-body" data-left={leftOpen ? 'open' : 'closed'} data-right={rightOpen ? 'open' : 'closed'}>
        {/* LEFT RAIL: Floating Study Card + Markers */}
        {leftOpen && (
          <aside className="edu-study-rail">
            <div className="edu-study-card-box">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong style={{ fontSize: 14 }}>Study Card</strong>
                <div style={{ display: 'flex', gap: 4 }}>
                  <button type="button" className={`edu-tool-icon ${leftTab === 'study' ? 'edu-tool-icon--active' : ''}`} style={{ height: 26, fontSize: 11 }} onClick={() => setLeftTab('study')}>
                    Card
                  </button>
                  <button type="button" className={`edu-tool-icon ${leftTab === 'markers' ? 'edu-tool-icon--active' : ''}`} style={{ height: 26, fontSize: 11 }} onClick={() => setLeftTab('markers')}>
                    {t('Белгі', 'Метки')} ({annotations.length})
                  </button>
                </div>
              </div>

              {leftTab === 'study' ? (
                <>
                  <div className="edu-study-tabs">
                    {(['definitions', 'mindmap', 'questions'] as const).map((sub) => (
                      <button
                        key={sub}
                        type="button"
                        className={`edu-study-tab ${studySubTab === sub ? 'edu-study-tab--active' : ''}`}
                        onClick={() => setStudySubTab(sub)}
                      >
                        {sub === 'definitions' ? 'Definitions' : sub === 'mindmap' ? 'Mindmap' : 'Questions'}
                      </button>
                    ))}
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <div style={{ padding: 12, borderRadius: 10, background: '#f8f9fb', border: '1px solid #eceef2' }}>
                      <strong style={{ fontSize: 12.5, display: 'block', marginBottom: 4 }}>
                        {t(book.subjectKk, book.subjectRu)} · {t('Бет', 'Стр.')} {pageNum}
                      </strong>
                      <p style={{ margin: '0 0 10px', fontSize: 12, color: '#4b5563', lineHeight: 1.5 }}>
                        {studySubTab === 'definitions'
                          ? t('Ағымдағы беттегі негізгі терминдер мен анықтамаларды ЖИ арқылы шығару.', 'Автоматически извлечь ключевые термины и определения с этой страницы.')
                          : studySubTab === 'mindmap'
                          ? t('Осы тақырыптың логикалық құрылымы мен байланыстарын жасау.', 'Построить структурную схему связей (Mindmap) по текущему материалу.')
                          : t('Осы бет бойынша ҰБТ-ға арналған 3 тексеру сұрағын құрастыру.', 'Сгенерировать 3 проверочных вопроса формата ҰБТ по этой странице.')}
                      </p>
                      <button
                        type="button"
                        className="edu-btn edu-btn--sm"
                        style={{ width: '100%' }}
                        onClick={() => {
                          const map = {
                            definitions: t('Осы беттен 4 негізгі термин мен анықтаманы шығарып бер.', 'Выпиши 4 главных термина и определения с этой страницы.'),
                            mindmap: t('Осы беттің қысқаша Mindmap құрылымын жаса.', 'Сделай структурированный Mindmap по этой странице.'),
                            questions: t('Осы бет бойынша 3 тексеру сұрағын бер.', 'Составь 3 проверочных вопроса по этой странице.'),
                          };
                          void handleAskBookAi('book_assistant', undefined, map[studySubTab]);
                        }}
                      >
                        <Sparkles size={13} /> {t('ЖИ арқылы құру', 'Создать по стр.')} {pageNum}
                      </button>
                    </div>

                    <div style={{ padding: 12, borderRadius: 10, background: '#f8f9fb', border: '1px solid #eceef2', fontSize: 12, color: '#4b5563' }}>
                      <strong style={{ display: 'block', color: '#18181b', marginBottom: 3 }}>{t('Авторлар және баспа', 'Метаданные учебника')}</strong>
                      {book.authors} — {book.publisher} ({book.publicationYear})
                    </div>
                  </div>
                </>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                    <button type="button" className={`edu-chip ${colorFilter === 'all' ? 'edu-chip--active' : ''}`} style={{ minHeight: 26, fontSize: 11, padding: '0 8px' }} onClick={() => setColorFilter('all')}>
                      {t('Барлығы', 'Все')}
                    </button>
                    {HIGHLIGHT_SWATCHES.map((sw) => (
                      <button
                        key={sw.id}
                        type="button"
                        className="edu-hl-dot"
                        style={{ background: sw.hex, outline: colorFilter === sw.id ? '2px solid #18181b' : 'none', outlineOffset: 2 }}
                        onClick={() => setColorFilter((c) => (c === sw.id ? 'all' : sw.id))}
                      />
                    ))}
                  </div>
                  {filteredAnnotations.length === 0 ? (
                    <p style={{ margin: 0, fontSize: 12, color: '#6b7280', lineHeight: 1.5 }}>
                      {t('Мәтінді белгілеп маркермен боясаңыз, барлық жазбалар Firebase-ке сақталып осында шығады.', 'Выделите текст на странице для маркера или заметки — всё сохраняется в Firebase.')}
                    </p>
                  ) : (
                    filteredAnnotations.map((ann) => {
                      const sw = HIGHLIGHT_SWATCHES.find((s) => s.id === ann.color)?.hex || '#fef08a';
                      return (
                        <div key={ann.id} style={{ padding: 10, borderRadius: 10, background: '#f8f9fb', borderLeft: `4px solid ${sw}` }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                            <button type="button" onClick={() => setPageNum(ann.pageNumber)} style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', fontSize: 11.5, fontWeight: 800, color: '#2563eb' }}>
                              {ann.type === 'bookmark' ? '🔖 ' : ''}{t('Бет', 'Стр.')} {ann.pageNumber}
                            </button>
                            <button type="button" onClick={() => void handleDeleteAnnotation(ann.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af' }}>
                              <Trash2 size={13} />
                            </button>
                          </div>
                          {ann.selectedText && <div style={{ fontSize: 11.5, background: sw, padding: '3px 6px', borderRadius: 5, marginBottom: 4 }}>“{ann.selectedText.slice(0, 120)}”</div>}
                          {ann.note && <div style={{ fontSize: 12, fontWeight: 600 }}>{ann.note}</div>}
                        </div>
                      );
                    })
                  )}
                </div>
              )}
            </div>
          </aside>
        )}

        {/* CENTER STAGE: PDF Canvas + Floating AI Explanation Card */}
        <div ref={stage} className="edu-reader-stage" onMouseUp={handleStageMouseUp}>
          {(selectedText || aiReply || aiBusy || aiError) && (
            <div className="edu-ai-popover" role="dialog" aria-label="AI Explanation">
              {/* Top Icon Action Row (Ref Image 1) */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 12px', borderBottom: '1px solid #eceef2', background: '#fafafa' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="edu-tool-icon"
                    onClick={() => navigator.clipboard?.writeText(selectedText)}
                    title={t('Көшіру', 'Копировать')}
                  >
                    <Copy size={14} />
                  </button>
                  <button type="button" className="edu-tool-icon" onClick={() => setShowNoteInput((v) => !v)} title={t('Жазба', 'Заметка')}>
                    <StickyNote size={14} />
                  </button>
                  {HIGHLIGHT_SWATCHES.slice(0, 5).map((sw) => (
                    <button key={sw.id} type="button" className="edu-hl-dot" style={{ background: sw.hex }} onClick={() => void handleSaveHighlight(sw.id)} title={t(sw.labelKk, sw.labelRu)} />
                  ))}
                  <button type="button" className="edu-tool-icon edu-tool-icon--active" disabled={aiBusy} onClick={() => void handleAskBookAi('book_assistant')}>
                    <Sparkles size={14} /> AI
                  </button>
                </div>
                <button
                  type="button"
                  className="edu-tool-icon"
                  onClick={() => { setSelectedText(''); setAiReply(null); setAiError(null); setShowNoteInput(false); }}
                >
                  <X size={15} />
                </button>
              </div>

              <div style={{ padding: '12px 16px' }}>
                {showNoteInput && (
                  <div style={{ display: 'flex', gap: 6, marginBottom: 10 }}>
                    <input className="edu-input" style={{ minHeight: 34 }} value={noteDraft} onChange={(e) => setNoteDraft(e.target.value)} placeholder={t('Жеке жазба...', 'Личная заметка...')} />
                    <button type="button" className="edu-btn edu-btn--coral edu-btn--sm" onClick={() => void handleSaveHighlight('yellow')}>{t('Сақтау', 'Сохранить')}</button>
                  </div>
                )}

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                  <strong style={{ fontSize: 13.5, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <Sparkles size={14} /> AI Explanation
                  </strong>
                  <div style={{ display: 'flex', gap: 4 }}>
                    <button type="button" className="edu-chip" style={{ minHeight: 24, fontSize: 11, padding: '0 8px' }} onClick={() => void handleAskBookAi('explain_again', 'simple')}>{t('Қарапайым', 'Проще')}</button>
                    <button type="button" className="edu-chip" style={{ minHeight: 24, fontSize: 11, padding: '0 8px' }} onClick={() => void handleAskBookAi('explain_again', 'examples')}>{t('Мысалмен', 'Примеры')}</button>
                    <button type="button" className="edu-chip" style={{ minHeight: 24, fontSize: 11, padding: '0 8px' }} onClick={() => void handleAskBookAi('explain_again', 'exam')}>
                      {!pro && <Crown size={10} color="#d97706" />} ҰБТ
                    </button>
                  </div>
                </div>

                {aiBusy ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: '#6b7280', padding: '6px 0' }}>
                    <Loader2 size={15} className="animate-spin" /> {t('ЖИ түсіндіріп жатыр...', 'ИИ готовит объяснение...')}
                  </div>
                ) : aiError ? (
                  <div style={{ fontSize: 12.5, color: '#b91c1c' }}>{aiError}</div>
                ) : aiReply ? (
                  <>
                    <p style={{ margin: '0 0 8px', fontSize: 13.5, lineHeight: 1.65, color: '#18181b', whiteSpace: 'pre-wrap' }}>{aiReply.text}</p>
                    {aiReply.citations && (
                      <div style={{ fontSize: 11.5, color: '#0f766e', fontWeight: 700 }}>{aiReply.citations.join(' · ')}</div>
                    )}
                  </>
                ) : (
                  <p style={{ margin: 0, fontSize: 12.5, color: '#4b5563', lineHeight: 1.5 }}>
                    “{selectedText.slice(0, 190)}{selectedText.length > 190 ? '…' : ''}”
                  </p>
                )}
              </div>
            </div>
          )}

          {loadingDoc ? (
            <div style={{ padding: 64, textAlign: 'center', color: '#6b7280' }}>
              <Loader2 size={30} className="animate-spin" style={{ margin: '0 auto 10px' }} />
              <div style={{ fontWeight: 700 }}>{t('Ресми PDF жүктелуде...', 'Загрузка официального PDF...')}</div>
            </div>
          ) : docError ? (
            <div className="edu-panel" style={{ marginTop: 32, textAlign: 'center' }}>
              <a className="edu-btn" target="_blank" rel="noopener noreferrer" href={'/api/edu/library/pdf/' + encodeURIComponent(book.id)}>{t('PDF ашу','Открыть PDF отдельно')}</a>
              <p style={{ color: '#b91c1c', fontWeight: 700 }}>{docError}</p>
            </div>
          ) : (
            <div className="edu-pdf-page-wrap" style={{ opacity: renderingPage ? 0.9 : 1 }}>
              <canvas ref={canvasRef} style={{ display: 'block' }} />
              <div ref={textLayerRef} className="edu-pdf-text-layer" />
            </div>
          )}
        </div>

        {/* RIGHT RAIL: Chapters (Whole Book + Numbered Cards with Quiz & Summary — Ref Image 1) */}
        {rightOpen && (
          <aside className="edu-chapters-rail">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong style={{ fontSize: 14, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <BookOpen size={15} /> {t('Мазмұны','Оглавление')}
              </strong>
              <span style={{ fontSize: 12, color: '#6b7280', fontFamily: 'var(--edu-font-mono)' }}>{chapters.length}</span>
            </div>

            {/* Whole Book Card */}
            <div className="edu-chapter-card" style={{ background: '#ffffff', borderColor: '#d1d5db' }}>
              <div>
                <strong style={{ fontSize: 13.5 }}>{t('Кітап','Книга')}</strong>
                <div style={{ fontSize: 11.5, color: '#6b7280' }}>{chapters.length} {t('тарау', 'глав')} · {numPages} {t('бет', 'стр.')}</div>
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                <button type="button" className="edu-btn edu-btn--sm" style={{ flex: 1, fontSize: 11.5 }} onClick={() => void handleAskBookAi('book_assistant', undefined, t('Осы кітап бойынша ҰБТ мини-емтихан сұрақтарын жаса.', 'Составь мини-экзамен ҰБТ по этой странице.'))}>
                  Full Exam
                </button>
                <button type="button" className="edu-btn edu-btn--ghost edu-btn--sm" style={{ flex: 1, fontSize: 11.5 }} onClick={() => void handleAskBookAi('book_assistant', undefined, t('Осы беттің қысқаша мазмұнын (Summary) жаз.', 'Сделай краткое Summary этой страницы.'))}>
                  <FileText size={12} /> Summary
                </button>
              </div>
            </div>

            {/* Numbered Chapters */}
            {chapters.map((ch, idx) => (
              <div key={`${ch.pageNumber}-${idx}`} className="edu-chapter-card">
                <button
                  type="button"
                  onClick={() => setPageNum(ch.pageNumber)}
                  style={{ display: 'flex', alignItems: 'flex-start', gap: 10, background: 'none', border: 'none', padding: 0, textAlign: 'left', cursor: 'pointer', color: '#18181b' }}
                >
                  <span style={{ width: 22, height: 22, borderRadius: 6, background: '#eceef2', fontSize: 11, fontWeight: 800, display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                    {idx + 1}
                  </span>
                  <div>
                    <div style={{ fontSize: 12.5, fontWeight: 700, lineHeight: 1.3 }}>{ch.title}</div>
                    <div style={{ fontSize: 11, color: '#6b7280', marginTop: 2 }}>
                      {t('Бет', 'Стр.')} {ch.pageNumber}{ch.endPage ? `–${ch.endPage}` : ''}
                    </div>
                  </div>
                </button>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button
                    type="button"
                    className="edu-btn edu-btn--sm"
                    style={{ flex: 1, minHeight: 28, fontSize: 11.5 }}
                    onClick={() => {
                      setPageNum(ch.pageNumber);
                      void handleAskBookAi('book_assistant', undefined, `«${ch.title}» бөлімі бойынша Quiz сұрақтарын бер.`);
                    }}
                  >
                    Quiz
                  </button>
                  <button
                    type="button"
                    className="edu-btn edu-btn--ghost edu-btn--sm"
                    style={{ flex: 1, minHeight: 28, fontSize: 11.5 }}
                    onClick={() => {
                      setPageNum(ch.pageNumber);
                      void handleAskBookAi('book_assistant', undefined, `«${ch.title}» бөлімінің қысқаша Summary-ін жаз.`);
                    }}
                  >
                    Summary
                  </button>
                </div>
              </div>
            ))}
          </aside>
        )}

      </div>
      <footer className="desk-footer">
        <progress value={pageNum} max={numPages} aria-label={t('Оқу барысы','Прогресс чтения')}/>
        <button disabled={pageNum<=1} onClick={()=>goToPage(pageNum-1)} aria-label={t('Алдыңғы бет','Предыдущая страница')}><ChevronLeft size={20}/></button>
        <input inputMode="numeric" aria-label={t('Бет','Страница')} value={pageDraft}
          onFocus={e=>e.target.select()} onChange={e=>setPageDraft(e.target.value.replace(/[^0-9]/g,''))}
          onBlur={()=>goToPage(Number(pageDraft))} onKeyDown={e=>{if(e.key==='Enter')e.currentTarget.blur();}}/>
        <span>/ {numPages}</span>
        <button disabled={pageNum>=numPages} onClick={()=>goToPage(pageNum+1)} aria-label={t('Келесі бет','Следующая страница')}><ChevronRight size={20}/></button>
        <button disabled={scale<=0.6} onClick={()=>setScale(s=>Math.max(.6,+(s-.2).toFixed(1)))} aria-label={t('Кішірейту','Уменьшить')}><ZoomOut size={18}/></button>
        <button onClick={()=>setScale(1)} title={t('Ені бойынша','По ширине')}>{Math.round(scale*100)}%</button>
        <button disabled={scale>=2.4} onClick={()=>setScale(s=>Math.min(2.4,+(s+.2).toFixed(1)))} aria-label={t('Үлкейту','Увеличить')}><ZoomIn size={18}/></button>
      </footer>
      {proGateReason && <ProGate reason={proGateReason} onClose={() => setProGateReason(null)} />}
    </div>
    </dialog>, document.body
  );
};
