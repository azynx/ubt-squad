import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Clapperboard, Lock, PenLine, X } from 'lucide-react';
import { BrandGlyph } from '../../components/shell/BrandMark';
import { AnimatePresence, m, spring, useReducedMotion } from '../../design/motion/Motion';
import { BookCover } from './BookCover';
import { LIBRARY_AUTHOR, LIBRARY_EDITION, type BookEntry, type LibraryBook } from './books';
import { LEVELS, type SelfLevel } from './libraryPlan';
import { comicFor, topicContent } from './content';
import { ComicReader } from './ComicReader';
import { LibraryCheckout } from './LibraryCheckout';
import type { LibraryAccess } from './libraryAccess';
import { PageFoot, TopicPage } from './TopicPage';

/** A topic page or a recap comic that has been written. */
const isReady = (book: LibraryBook, entry: BookEntry) => !!(entry.kind === 'comic' ? comicFor(book.id, entry.part) : topicContent(book.id, entry.number));

type Phase = 'fly' | 'open' | 'read';

function TitlePage({ book, level }: { book: LibraryBook; level?: SelfLevel }) {
  return (
    <section className="lb-page lb-title-page" data-book={book.id} aria-label="Титул беті">
      <div className="lb-title-mark">
        <BrandGlyph size={44} />
        <span>ҰБТ SQUAD</span>
      </div>
      <h2>{book.title}</h2>
      <p className="lb-title-blurb">{book.blurb}</p>
      <dl className="lb-title-meta">
        <div>
          <dt>Автор</dt>
          <dd>{LIBRARY_AUTHOR}</dd>
        </div>
        <div>
          <dt>Басылым</dt>
          <dd>{LIBRARY_EDITION}</dd>
        </div>
        <div>
          <dt>Тақырып</dt>
          <dd>{book.topicCount} тақырып, {book.parts.length} бөлім</dd>
        </div>
        {level && (
          <div>
            <dt>Деңгейің</dt>
            <dd>{LEVELS.find(l => l.id === level)?.label}</dd>
          </div>
        )}
      </dl>
      <PageFoot page={1} />
    </section>
  );
}

function ContentsPage({ book, locked, onOpen }: { book: LibraryBook; locked: boolean; onOpen: (entry: BookEntry) => void }) {
  return (
    <section className="lb-page lb-contents" aria-label="Мазмұны">
      <h2 className="lb-contents-head">Мазмұны</h2>
      {book.parts.map(part => (
        <div className="lb-part" id={part.id} key={part.id}>
          <h3>
            <span className="lb-part-roman">{part.roman}</span>
            {part.title}
          </h3>
          <ol>
            {part.entries.map(entry => (
              <li key={entry.page}>
                <button
                  type="button"
                  className="lb-entry"
                  data-kind={entry.kind}
                  data-ready={isReady(book, entry)}
                  onClick={() => onOpen(entry)}
                >
                  <span className="lb-entry-num">{entry.kind === 'comic' ? <Clapperboard size={14} aria-label="Комикс" /> : `§${entry.number}`}</span>
                  <span className="lb-entry-title">
                    {entry.kind === 'comic' ? `Комикс: ${entry.title}` : entry.title}
                    {isReady(book, entry) && <span className="lb-ready">дайын</span>}
                    {isReady(book, entry) && locked && <Lock className="lb-lock" size={14} aria-label="Төлемнен кейін ашылады" />}
                  </span>
                  <span className="lb-leader" aria-hidden="true" />
                  <span className="lb-entry-page">{entry.page}</span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      ))}
      <PageFoot page={3} />
    </section>
  );
}

const TOPIC_PLAN = ['Қарапайым тілмен түсіндіру', 'Визуал: карта, график немесе сызба', 'Қызық факт', 'Тапсырмалар: A, B, C деңгейі'];
const COMIC_PLAN = ['Өткен тақырыптар бір оқиғада', 'Күлкілі сәттер мен қарапайым сөздер', 'Кейін қайта ашып, қайталауға болады'];

function EntryPage({ entry, onBack }: { entry: BookEntry; onBack: () => void }) {
  const isComic = entry.kind === 'comic';
  return (
    <section className="lb-page lb-entry-page-view" aria-label={entry.title}>
      <button type="button" className="lb-back" onClick={onBack}>
        <ArrowLeft size={16} />
        Мазмұнға оралу
      </button>
      <p className="lb-entry-kicker">{isComic ? 'Комикс-қайталау' : `§${entry.number}`}</p>
      <h2>{entry.title}</h2>
      <p className="lb-writing">
        <PenLine size={16} />
        Бұл бет жазылып жатыр
      </p>
      <p className="lb-entry-lead">{isComic ? 'Бөлімнің соңында осы комикс шығады:' : 'Бұл бетте мыналар болады:'}</p>
      <ul className="lb-plan">
        {(isComic ? COMIC_PLAN : TOPIC_PLAN).map(item => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <PageFoot page={entry.page} />
    </section>
  );
}

/**
 * The opened book. The cover flies from its spot on the shelf to the middle of
 * the screen, swings open, and the title page and contents take over.
 */
export function OpenBook({ book, from, level, access, onClose }: { book: LibraryBook; from: DOMRect; level?: SelfLevel; access: LibraryAccess; onClose: () => void }) {
  const reduce = useReducedMotion();
  const [phase, setPhase] = useState<Phase>(reduce ? 'read' : 'fly');
  const [entry, setEntry] = useState<BookEntry | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const rightRef = useRef<HTMLDivElement>(null);
  const written = entry ? topicContent(book.id, entry.number) : undefined;
  const comic = entry?.kind === 'comic' ? comicFor(book.id, entry.part) : undefined;
  // Written pages are paid: until access opens, the checkout stands in their place.
  const locked = access.status !== 'open';
  const paywalled = (!!written || !!comic) && locked;
  const wide = (!!written || !!comic) && !locked;

  // Closed-book size in the middle of the screen; the shelf cover scales up to it.
  const width = Math.min(300, window.innerWidth * 0.62);
  const flyFrom = {
    x: from.left + from.width / 2 - window.innerWidth / 2,
    y: from.top + from.height / 2 - window.innerHeight / 2,
    scale: from.width / width,
  };

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  useEffect(() => {
    if (phase === 'read') closeRef.current?.focus();
  }, [phase]);

  // Turning pages walks the written entries in book order.
  const readable = book.parts.flatMap(part => part.entries).filter(e => isReady(book, e));
  const at = entry ? readable.indexOf(entry) : -1;

  // On phones the pages are stacked, so bring the right-hand page into view.
  const showRight = (next: BookEntry | null) => {
    setEntry(next);
    requestAnimationFrame(() => rightRef.current?.scrollIntoView({ block: 'start' }));
  };

  return (
    <div className="lb-overlay" role="dialog" aria-modal="true" aria-label={book.title}>
      <m.div className="lb-scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} onClick={onClose} />
      <AnimatePresence mode="wait">
        {phase !== 'read' ? (
          <m.div key="closed" className="lb-stage" exit={{ opacity: 0, transition: { duration: 0.18 } }}>
            <m.div
              className="lb-closed"
              style={{ width }}
              initial={flyFrom}
              animate={{ x: 0, y: 0, scale: 1 }}
              transition={spring.soft}
              onAnimationComplete={() => setPhase(p => (p === 'fly' ? 'open' : p))}
            >
              <div className="lb-closed-inside">
                <BrandGlyph size={36} />
                <strong>{book.title}</strong>
                <span>{LIBRARY_AUTHOR}</span>
              </div>
              <m.div
                className="lb-swing"
                initial={{ rotateY: 0 }}
                animate={{ rotateY: phase === 'open' ? -168 : 0 }}
                transition={{ duration: 0.75, ease: [0.45, 0, 0.2, 1] }}
                onAnimationComplete={() => {
                  if (phase === 'open') setPhase('read');
                }}
              >
                <div className="lb-swing-front">
                  <BookCover id={book.id} title={book.title} />
                </div>
                <div className="lb-swing-back" />
              </m.div>
            </m.div>
          </m.div>
        ) : (
          <m.div
            key="read"
            className="lb-reader"
            initial={reduce ? false : { opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            onClick={e => {
              if (e.target === e.currentTarget) onClose();
            }}
          >
            {/* A written topic or comic takes the whole spread; everything else keeps the title page on the left. */}
            <div className="lb-spread" data-wide={wide}>
              <button ref={closeRef} type="button" className="lb-close" onClick={onClose} aria-label="Кітапты жабу">
                <X size={20} />
              </button>
              {!wide && <TitlePage book={book} level={level} />}
              <div className="lb-right" ref={rightRef}>
                {entry && paywalled ? (
                  <LibraryCheckout access={access} onBack={() => showRight(null)} />
                ) : entry && written ? (
                  <TopicPage key={entry.page} bookId={book.id} entry={entry} content={written} prev={readable[at - 1]} next={readable[at + 1]} onOpen={showRight} onBack={() => showRight(null)} />
                ) : entry && comic ? (
                  <ComicReader
                    comic={comic}
                    entry={entry}
                    topics={book.parts[(entry.part ?? 1) - 1].entries.filter(e => e.kind === 'topic')}
                    onBack={() => showRight(null)}
                  />
                ) : entry ? (
                  <EntryPage entry={entry} onBack={() => showRight(null)} />
                ) : (
                  <ContentsPage book={book} locked={locked} onOpen={showRight} />
                )}
                {!entry && (
                  <nav className="lb-tabs" aria-label="Бөлімдер">
                    {book.parts.map(part => (
                      <button
                        key={part.id}
                        type="button"
                        title={part.title}
                        aria-label={`${part.roman} бөлім: ${part.title}`}
                        onClick={() => document.getElementById(part.id)?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })}
                      >
                        {part.roman}
                      </button>
                    ))}
                  </nav>
                )}
              </div>
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
}
