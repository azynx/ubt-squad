import React, { useEffect, useRef, useState } from 'react';
import { KeyRound, Lock, X } from 'lucide-react';
import { MotionRoot, m, useReducedMotion } from '../../design/motion/Motion';
import { BookCover } from './BookCover';
import { LibraryAdmin } from './LibraryAdmin';
import { LibraryCheckout } from './LibraryCheckout';
import { useLibraryAccess } from './libraryAccess';
import { usePro } from '../unt/gate';
import { LIBRARY_BOOKS, UPCOMING_BOOKS, type LibraryBook } from './books';
import { LibraryOnboarding } from './LibraryOnboarding';
import { restDaysLabel, useLibraryPlan } from './libraryPlan';
import { OpenBook } from './OpenBook';
import { DigitalLibraryHub } from '../eduFoundation/components/DigitalLibraryHub';
import { useShellLanguage } from '../../components/shell/navigation';
import './library.css';

/** A centred sheet over the shelf for the checkout or the founder panel. */
function Sheet({ label, onClose, children }: { label: string; onClose: () => void; children: React.ReactNode }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div className="lb-pay-modal" role="dialog" aria-modal="true" aria-label={label} onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="lb-pay-sheet">
        <button type="button" className="lb-pay-close" onClick={onClose} aria-label="Жабу">
          <X size={18} />
        </button>
        {children}
      </div>
    </div>
  );
}

/** A dombyra leaning against the books: the one decoration on the shelf. */
function Dombyra() {
  return (
    <svg className="lb-dombyra" viewBox="0 0 60 200" aria-hidden="true">
      <path className="lb-dombyra-neck" d="M27 6 h6 v118 h-6 z" />
      <path className="lb-dombyra-head" d="M25 2 h10 l-1 12 h-8 z" />
      <path className="lb-dombyra-body" d="M30 116 C10 116 4 140 6 160 C8 184 20 196 30 196 C40 196 52 184 54 160 C56 140 50 116 30 116 Z" />
      <circle className="lb-dombyra-hole" cx="30" cy="150" r="5" />
      <path className="lb-dombyra-strings" d="M29 10 V186 M31 10 V186" />
    </svg>
  );
}

export function LibraryMain() {
  const [shellLang] = useShellLanguage();
  const [librarySection, setLibrarySection] = useState<'digital' | 'author'>('digital');
  const reduce = useReducedMotion();
  const { plan, skipped, savePlan, skip } = useLibraryPlan();
  const [editing, setEditing] = useState(false);
  const [open, setOpen] = useState<{ book: LibraryBook; from: DOMRect } | null>(null);
  const buttons = useRef<Partial<Record<string, HTMLButtonElement | null>>>({});
  const paidAccess = useLibraryAccess();
  const { pro } = usePro();
  // Pro opens the whole library; earlier one-time purchases stay open too.
  const access = pro && paidAccess.status !== 'open' ? { ...paidAccess, status: 'open' as const } : paidAccess;
  const [sheet, setSheet] = useState<'checkout' | 'admin' | null>(null);

  if (librarySection === 'digital') {
    return (
      <DigitalLibraryHub
        language={shellLang}
        onOpenAuthorShelf={() => setLibrarySection('author')}
      />
    );
  }

  const showQuiz = editing || (!plan && !skipped);
  const books = plan ? [...LIBRARY_BOOKS].sort((a, b) => Number(b.id === plan.mainBook) - Number(a.id === plan.mainBook)) : LIBRARY_BOOKS;

  const close = () => {
    const id = open?.book.id;
    setOpen(null);
    if (id) requestAnimationFrame(() => buttons.current[id]?.focus());
  };

  if (showQuiz) {
    return (
      <MotionRoot>
        <div className="lb-root">
          <LibraryOnboarding
            initial={plan}
            onDone={next => {
              savePlan(next);
              setEditing(false);
            }}
            onSkip={() => {
              skip();
              setEditing(false);
            }}
          />
        </div>
      </MotionRoot>
    );
  }

  return (
    <MotionRoot>
      <div className="lb-root">
        <header className="lb-head">
          <div>
            <h1>Кітапхана</h1>
            <p>ҰБТ SQUAD кітаптары. Кітапты таңда да, мазмұнын аш.</p>
          </div>
          <div className="lb-plan-note">
            <button type="button" className="lb-link" onClick={() => setLibrarySection('digital')}>
              ← Ресми PDF кітапхана (107)
            </button>
            {(access.status === 'locked' || access.status === 'guest') && (
              <button type="button" className="lb-unlock" onClick={() => setSheet('checkout')}>
                <Lock size={16} />
                Pro-мен толық ашу
              </button>
            )}
            {access.isAdmin && (
              <button type="button" className="lb-link" onClick={() => setSheet('admin')}>
                <KeyRound size={14} /> Рұқсаттар
              </button>
            )}
            {plan ? (
              <>
                <span>
                  Күніне {plan.minutes} минут, {restDaysLabel(plan.restDays)}
                </span>
                <button type="button" className="lb-link" onClick={() => setEditing(true)}>
                  Жоспарды өзгерту
                </button>
              </>
            ) : (
              <button type="button" className="b-btn" onClick={() => setEditing(true)}>
                Жоспар құру
              </button>
            )}
          </div>
        </header>

        <div className="lb-case">
          <div className="lb-shelf">
            <div className="lb-row">
              {books.map((book, i) => {
                const isMain = plan?.mainBook === book.id;
                return (
                  <m.div
                    key={book.id}
                    className="lb-slot"
                    initial={reduce ? false : { y: -40, opacity: 0 }}
                    animate={{ y: 0, opacity: open?.book.id === book.id ? 0 : 1 }}
                    transition={{ type: 'spring', stiffness: 380, damping: 24, delay: reduce ? 0 : 0.08 * i }}
                  >
                    <button
                      ref={el => {
                        buttons.current[book.id] = el;
                      }}
                      type="button"
                      className="lb-book"
                      aria-label={`${book.title} кітабын ашу`}
                      onClick={e => setOpen({ book, from: e.currentTarget.getBoundingClientRect() })}
                    >
                      <span className="lb-book-back" aria-hidden="true" />
                      <span className="lb-pages" aria-hidden="true" />
                      <BookCover id={book.id} title={book.title} />
                      {isMain && <span className="lb-main-sticker">Негізгі</span>}
                    </button>
                  </m.div>
                );
              })}
              <Dombyra />
            </div>
            <div className="lb-board" />
          </div>

          <div className="lb-shelf lb-shelf-soon">
            <div className="lb-row lb-row-spines">
              {UPCOMING_BOOKS.map(name => (
                <span key={name} className="lb-spine">
                  {name}
                </span>
              ))}
            </div>
            <div className="lb-board" />
            <p className="lb-soon-note">Бұл кітаптар жазылып жатыр.</p>
          </div>
        </div>

        {open && <OpenBook book={open.book} from={open.from} level={plan?.levels[open.book.id]} access={access} onClose={close} />}
        {sheet && (
          <Sheet label={sheet === 'admin' ? 'Кітапхана рұқсаттары' : 'Кітапхананы ашу'} onClose={() => setSheet(null)}>
            {sheet === 'admin' ? <LibraryAdmin /> : <LibraryCheckout access={access} />}
          </Sheet>
        )}
      </div>
    </MotionRoot>
  );
}
