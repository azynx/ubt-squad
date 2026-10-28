import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight, Play, RotateCcw } from 'lucide-react';
import { BrandGlyph } from '../../components/shell/BrandMark';
import { AnimatePresence, Burst, m, spring, useReducedMotion } from '../../design/motion/Motion';
import { LIBRARY_AUTHOR, type BookEntry } from './books';
import { CAST_NAMES, CastRow, Scene, slotOf } from './ComicArt';
import type { Bilingual, Comic, ComicLang, ComicPage, ComicPanel } from './content/types';
import './comic.css';

const LANG_KEY = 'ubt_library_comic_lang_v1';
const COPYRIGHT_YEAR = 2026;

const UI = {
  back: { kk: 'Мазмұнға оралу', ru: 'К содержанию' },
  kicker: { kk: 'Комикс-қайталау', ru: 'Комикс-повторение' },
  start: { kk: 'Оқуды бастау', ru: 'Начать читать' },
  prev: { kk: 'Алдыңғы', ru: 'Назад' },
  next: { kk: 'Келесі', ru: 'Далее' },
  again: { kk: 'Басынан', ru: 'Сначала' },
  remember: { kk: 'Есіңде сақта', ru: 'Запомни' },
  check: { kk: 'Тез тексер!', ru: 'Быстрая проверка!' },
  reveal: { kk: 'Жауабын көру үшін бас', ru: 'Нажми, чтобы увидеть ответ' },
  topics: { kk: 'Бұл комикстегі тақырыптар', ru: 'Темы в этом комиксе' },
  tap: { kk: 'Кейіпкерді бассаң, ол секіреді', ru: 'Нажми на героя — он подпрыгнет' },
  rights: { kk: 'Барлық құқықтар қорғалған', ru: 'Все права защищены' },
  author: { kk: 'Автор', ru: 'Автор' },
  page: { kk: 'бет', ru: 'стр.' },
} satisfies Record<string, Bilingual>;

function readLang(): ComicLang {
  try {
    return localStorage.getItem(LANG_KEY) === 'ru' ? 'ru' : 'kk';
  } catch {
    return 'kk';
  }
}

/** © line printed on every comic page. */
function Copyright({ lang, page, total }: { lang: ComicLang; page: number; total: number }) {
  return (
    <footer className="cm-foot">
      <span className="cm-foot-brand">
        <BrandGlyph size={14} />© {COPYRIGHT_YEAR} ҰБТ SQUAD
      </span>
      <span className="cm-foot-rights">
        {UI.author[lang]}: {LIBRARY_AUTHOR}. {UI.rights[lang]}.
      </span>
      <span className="cm-foot-page">
        {page} / {total} {UI.page[lang]}
      </span>
    </footer>
  );
}

function PanelView({ panel, index, lang }: { panel: ComicPanel; index: number; lang: ComicLang }) {
  const reduce = useReducedMotion();
  const start = reduce ? 0 : index * 0.35;
  const speaking = panel.bubbles.map(b => b.who);
  return (
    <m.figure
      className="cm-panel"
      data-wide={!!panel.wide}
      data-sfx={!!panel.sfx}
      data-caption={!!panel.caption}
      initial={reduce ? false : { opacity: 0, y: 26, rotate: index % 2 ? 1.5 : -1.5, scale: 0.94 }}
      animate={{ opacity: 1, y: 0, rotate: 0, scale: 1 }}
      transition={{ ...spring.soft, delay: start }}
    >
      <div className="cm-art">
        <Scene id={panel.scene} />
        <div className="cm-top">
          {panel.caption && (
            <m.p className="cm-caption" initial={reduce ? false : { opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: start + 0.2 }}>
              {panel.caption[lang]}
            </m.p>
          )}
          {panel.bubbles.map((b, i) => {
            const x = slotOf(panel.cast, b.who);
            const side = x < 40 ? 'left' : x > 60 ? 'right' : 'center';
            return (
              <m.div
                key={i}
                className="cm-bubble"
                data-kind={b.kind ?? 'say'}
                data-side={side}
                initial={reduce ? false : { opacity: 0, scale: 0.3, y: 14 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ ...spring.bouncy, delay: start + 0.45 + i * 0.5 }}
              >
                <span className="cm-who">{CAST_NAMES[b.who][lang]}</span>
                {b.say[lang]}
              </m.div>
            );
          })}
        </div>
        {panel.sfx && (
          <m.span
            className="cm-sfx"
            initial={reduce ? false : { opacity: 0, scale: 0.2, rotate: -30 }}
            animate={{ opacity: 1, scale: 1, rotate: -8 }}
            transition={{ ...spring.bouncy, delay: start + 0.3 }}
          >
            {panel.sfx[lang]}
            <Burst fire={reduce ? false : `${index}-${lang}`} count={10} />
          </m.span>
        )}
        <CastRow cast={panel.cast} mood={panel.mood} speaking={speaking} delay={start + 0.1} />
      </div>
      {panel.fact && (
        <figcaption className="cm-fact">
          <b>{UI.remember[lang]}</b>
          {panel.fact[lang]}
        </figcaption>
      )}
    </m.figure>
  );
}

function QuizCard({ q, a, lang }: { q: Bilingual; a: Bilingual; lang: ComicLang }) {
  const [open, setOpen] = useState(false);
  return (
    <button type="button" className="cm-quiz-card" data-open={open} onClick={() => setOpen(o => !o)} aria-pressed={open}>
      <span className="cm-quiz-q">{q[lang]}</span>
      {open ? <span className="cm-quiz-a">{a[lang]}</span> : <span className="cm-quiz-hint">{UI.reveal[lang]}</span>}
    </button>
  );
}

function PageView({ page, lang }: { page: ComicPage; lang: ComicLang }) {
  return (
    <>
      <header className="cm-page-head">
        {page.topic && <span className="cm-topic-chip">§{page.topic}</span>}
        <h3>{page.title[lang]}</h3>
      </header>
      <div className="cm-grid">
        {page.panels.map((panel, i) => (
          <PanelView key={i} panel={panel} index={i} lang={lang} />
        ))}
      </div>
      {page.quiz && (
        <section className="cm-quiz" aria-label={UI.check[lang]}>
          <h4>{UI.check[lang]}</h4>
          <div className="cm-quiz-grid">
            {page.quiz.map((item, i) => (
              <QuizCard key={i} q={item.q} a={item.a} lang={lang} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}

function Cover({ comic, topics, lang, onStart, onJump }: { comic: Comic; topics: BookEntry[]; lang: ComicLang; onStart: () => void; onJump: (n: number) => void }) {
  const reduce = useReducedMotion();
  return (
    <div className="cm-cover">
      <div className="cm-cover-art">
        <Scene id="portal" />
        <m.h2
          className="cm-cover-title"
          initial={reduce ? false : { scale: 0.4, rotate: -12, opacity: 0 }}
          animate={{ scale: 1, rotate: -3, opacity: 1 }}
          transition={spring.bouncy}
        >
          {comic.title[lang]}
        </m.h2>
        <CastRow cast={comic.stars} speaking={[]} delay={0.25} />
      </div>
      <p className="cm-cover-blurb">{comic.blurb[lang]}</p>
      <p className="cm-cover-tip">{UI.tap[lang]}</p>
      <div className="cm-cover-topics">
        <span>{UI.topics[lang]}:</span>
        {topics.map(t => (
          <button key={t.number} type="button" onClick={() => onJump(t.number!)}>
            §{t.number} {t.title}
          </button>
        ))}
      </div>
      <button type="button" className="cm-start" onClick={onStart}>
        <Play size={18} />
        {UI.start[lang]}
      </button>
    </div>
  );
}

/**
 * A recap comic: cover first, then one page per topic, then a quick check.
 * Arrow keys and swipes turn pages; every page carries the © ҰБТ SQUAD line.
 */
export function ComicReader({ comic, entry, topics, onBack }: { comic: Comic; entry: BookEntry; topics: BookEntry[]; onBack: () => void }) {
  const reduce = useReducedMotion();
  const [lang, setLang] = useState<ComicLang>(readLang);
  const [[at, dir], setAt] = useState<[number, number]>([0, 1]);
  const topRef = useRef<HTMLElement>(null);
  const swipe = useRef<number | null>(null);
  const total = comic.pages.length + 1;

  const go = (next: number) => {
    const clamped = Math.max(0, Math.min(total - 1, next));
    if (clamped === at) return;
    setAt([clamped, clamped > at ? 1 : -1]);
    requestAnimationFrame(() => topRef.current?.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' }));
  };

  const goRef = useRef(go);
  goRef.current = go;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && e.target.closest('input, textarea')) return;
      if (e.key === 'ArrowRight') goRef.current(at + 1);
      if (e.key === 'ArrowLeft') goRef.current(at - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [at]);

  const pickLang = (next: ComicLang) => {
    setLang(next);
    try {
      localStorage.setItem(LANG_KEY, next);
    } catch {
      /* private mode: keep it for this visit only */
    }
  };

  const jumpToTopic = (n: number) => {
    const i = comic.pages.findIndex(p => p.topic === n);
    if (i >= 0) go(i + 1);
  };

  const page = at > 0 ? comic.pages[at - 1] : null;

  return (
    <article className="lb-page cm-reader" aria-label={entry.title} ref={topRef} lang={lang === 'kk' ? 'kk' : 'ru'}>
      <div className="cm-bar">
        <button type="button" className="lb-back" onClick={onBack}>
          <ArrowLeft size={16} />
          {UI.back[lang]}
        </button>
        <div className="cm-lang" role="group" aria-label="Тіл / Язык">
          <button type="button" aria-pressed={lang === 'kk'} onClick={() => pickLang('kk')}>
            ҚАЗ
          </button>
          <button type="button" aria-pressed={lang === 'ru'} onClick={() => pickLang('ru')}>
            РУС
          </button>
        </div>
      </div>
      <p className="lb-entry-kicker">{UI.kicker[lang]}</p>

      <div
        className="cm-stage"
        onPointerDown={e => {
          if (e.pointerType !== 'mouse') swipe.current = e.clientX;
        }}
        onPointerUp={e => {
          if (swipe.current === null) return;
          const dx = e.clientX - swipe.current;
          swipe.current = null;
          if (Math.abs(dx) > 70) go(at + (dx < 0 ? 1 : -1));
        }}
      >
        <AnimatePresence mode="wait" custom={dir} initial={false}>
          <m.div
            key={at}
            custom={dir}
            className="cm-sheet"
            initial={reduce ? { opacity: 0 } : { opacity: 0, x: dir * 80, rotateY: dir * -14 }}
            animate={{ opacity: 1, x: 0, rotateY: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, x: dir * -80, rotateY: dir * 14, transition: { duration: 0.18 } }}
            transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
          >
            {page ? <PageView page={page} lang={lang} /> : <Cover comic={comic} topics={topics} lang={lang} onStart={() => go(1)} onJump={jumpToTopic} />}
            <Copyright lang={lang} page={at + 1} total={total} />
          </m.div>
        </AnimatePresence>
      </div>

      <nav className="cm-nav" aria-label={UI.kicker[lang]}>
        <button type="button" onClick={() => go(at - 1)} disabled={at === 0}>
          <ChevronLeft size={18} />
          {UI.prev[lang]}
        </button>
        <span className="cm-dots" aria-hidden="true">
          {Array.from({ length: total }, (_, i) => (
            <i key={i} data-on={i === at} />
          ))}
        </span>
        {at < total - 1 ? (
          <button type="button" className="cm-next" onClick={() => go(at + 1)}>
            {UI.next[lang]}
            <ChevronRight size={18} />
          </button>
        ) : (
          <button type="button" onClick={() => go(0)}>
            <RotateCcw size={16} />
            {UI.again[lang]}
          </button>
        )}
      </nav>
    </article>
  );
}
