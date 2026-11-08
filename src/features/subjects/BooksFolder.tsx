import React, { useMemo, useState } from 'react';
import { ArrowLeft, BookOpen, Flame, Plus, Trash2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { LIBRARY_AUTHOR, LIBRARY_BOOKS } from '../library/books';

// Reading tracker. Kept in this browser (per-viewer progress).
const KEY = 'ubt-reading-v1';

interface Book { id: string; title: string; author: string; pages: number; current: number; own?: boolean }
interface Reading { goal: number; books: Book[]; log: Record<string, number> }

/** The three study books of «Кітапхана». A book ends with its last recap comic (six pages). */
const BASE: Book[] = LIBRARY_BOOKS.map((b) => ({
  id: `lib-${b.id}`, title: b.title, author: LIBRARY_AUTHOR, current: 0,
  pages: Math.max(...b.parts.flatMap((p) => p.entries.map((e) => e.page))) + 5,
}));
const COVERS = ['#ff9600', '#1cb0f6', '#ce82ff', '#58cc02', '#ff4b4b', '#00b8a9'];
const COVER_ICONS = ['🏛️', '📊', '📖', '📗', '📘', '📕'];

const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
function load(): Reading {
  try {
    const raw = localStorage.getItem(KEY);
    const r = raw ? (JSON.parse(raw) as Reading) : null;
    if (r) {
      const known = new Set(r.books.map((b) => b.id));
      return { goal: r.goal || 10, log: r.log || {}, books: [...r.books, ...BASE.filter((b) => !known.has(b.id))] };
    }
  } catch { /* fall through to defaults */ }
  return { goal: 10, books: BASE, log: {} };
}

function streakOf(log: Record<string, number>) {
  let n = 0;
  const d = new Date();
  if (!log[today(d)]) d.setDate(d.getDate() - 1); // today not read yet: the streak still counts until midnight
  while (log[today(d)] > 0) { n++; d.setDate(d.getDate() - 1); }
  return n;
}

export function BooksFolder({ onBack }: { onBack: () => void }) {
  const { setActiveTab } = useApp();
  const [state, setState] = useState<Reading>(load);
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ title: '', author: '', pages: '' });
  const [logFor, setLogFor] = useState<string | null>(null);
  const [pagesInput, setPagesInput] = useState('10');

  const save = (next: Reading) => {
    setState(next);
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* not remembered */ }
  };
  const readToday = state.log[today()] ?? 0;
  const streak = streakOf(state.log);
  const week = useMemo(() => Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const pages = state.log[today(d)] ?? 0;
    return { key: today(d), label: ['Жс', 'Дс', 'Сс', 'Ср', 'Бс', 'Жм', 'Сб'][d.getDay()], pages };
  }), [state.log]);

  const addPages = (bookId: string | null, pages: number) => {
    if (!(pages > 0)) return;
    const log = { ...state.log, [today()]: (state.log[today()] ?? 0) + pages };
    const books = state.books.map((b) => (b.id === bookId ? { ...b, current: Math.min(b.pages, b.current + pages) } : b));
    save({ ...state, log, books });
    setLogFor(null);
  };
  const addBook = (e: React.FormEvent) => {
    e.preventDefault();
    const pages = Number(form.pages);
    if (!form.title.trim() || !(pages > 0)) return;
    save({ ...state, books: [...state.books, { id: `own-${Date.now()}`, title: form.title.trim(), author: form.author.trim(), pages, current: 0, own: true }] });
    setForm({ title: '', author: '', pages: '' });
    setAdding(false);
  };

  return (
    <div className="ln-page" style={{ '--ln-accent': '#ff9600' } as React.CSSProperties}>
      <button type="button" className="ln-back" onClick={onBack}><ArrowLeft size={18} aria-hidden="true" />Папкалар</button>
      <div className="ln-head">
        <div><span className="ln-kicker">Күнделікті оқу</span><h1>Кітаптар</h1></div>
      </div>

      <section className="ln-card ln-today" aria-label="Бүгінгі оқу">
        <div className="ln-ring" style={{ '--p': Math.min(1, readToday / state.goal) } as React.CSSProperties}>
          <div><strong>{readToday}</strong><small>/ {state.goal} бет</small></div>
        </div>
        <div style={{ display: 'grid', gap: 12 }}>
          <div className="ln-row">
            <span className="ln-streak"><Flame size={20} fill="currentColor" aria-hidden="true" />{streak} күн қатарынан</span>
            <label className="ln-row" style={{ gap: 6, color: 'var(--ln-muted)', fontWeight: 700, fontSize: 13 }}>
              Күндік мақсат
              <select className="ln-input" style={{ width: 'auto', minHeight: 36, padding: '4px 8px' }} value={state.goal}
                onChange={(e) => save({ ...state, goal: Number(e.target.value) })}>
                {[5, 10, 15, 20, 30, 50].map((n) => <option key={n} value={n}>{n} бет</option>)}
              </select>
            </label>
          </div>
          <div className="ln-week" aria-label="Соңғы 7 күн">
            {week.map((d) => (
              <span key={d.key} className="ln-day" data-read={d.pages > 0 || undefined} data-goal={d.pages >= state.goal || undefined} title={`${d.pages} бет`}>
                <i />{d.label}
              </span>
            ))}
          </div>
          <div className="ln-row">
            <button type="button" className="ln-btn" onClick={() => addPages(null, state.goal)}>Бүгін {state.goal} бет оқыдым</button>
            {readToday > 0 && <span style={{ color: 'var(--ln-muted)', fontWeight: 700, fontSize: 14 }}>{readToday >= state.goal ? 'Бүгінгі мақсат орындалды! 🎉' : `Тағы ${state.goal - readToday} бет қалды`}</span>}
          </div>
        </div>
      </section>

      <div className="ln-head">
        <h2 className="ln-side-title" style={{ margin: 0, fontSize: 20 }}>Менің кітаптарым</h2>
        <button type="button" className="ln-btn ln-btn--ghost" onClick={() => setAdding((a) => !a)} aria-expanded={adding}><Plus size={18} aria-hidden="true" />Кітап қосу</button>
      </div>

      {adding && (
        <form className="ln-card ln-form" onSubmit={addBook}>
          <div className="ln-form-row">
            <label className="ln-label">Кітап атауы<input className="ln-input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required autoFocus /></label>
            <label className="ln-label">Авторы<input className="ln-input" value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} /></label>
            <label className="ln-label">Беттер саны<input className="ln-input" type="number" min={1} inputMode="numeric" value={form.pages} onChange={(e) => setForm({ ...form, pages: e.target.value })} required /></label>
          </div>
          <div className="ln-row"><button type="submit" className="ln-btn">Қосу</button><button type="button" className="ln-btn ln-btn--ghost" onClick={() => setAdding(false)}>Болдырмау</button></div>
        </form>
      )}

      <div className="ln-books">
        {state.books.map((b, i) => (
          <article key={b.id} className="ln-card ln-book">
            <span className="ln-cover" style={{ '--c': COVERS[i % COVERS.length] } as React.CSSProperties} aria-hidden="true">{COVER_ICONS[i % COVER_ICONS.length]}</span>
            <div className="ln-book-text">
              <strong>{b.title}</strong>
              <small>{b.author || 'Авторы көрсетілмеген'} · {b.pages} бет</small>
              <div className="ln-bar" style={{ height: 10 }}><i style={{ width: `${(b.current / b.pages) * 100}%` }} /></div>
              <small>{b.current >= b.pages ? 'Оқылып бітті ✓' : `${b.current}-бет · ${Math.round((b.current / b.pages) * 100)}%`}</small>
            </div>
            <div className="ln-book-actions">
              {logFor === b.id ? (
                <form className="ln-row" onSubmit={(e) => { e.preventDefault(); addPages(b.id, Number(pagesInput)); }}>
                  <input className="ln-input" style={{ width: 90, minHeight: 40 }} type="number" min={1} inputMode="numeric" aria-label="Оқылған бет" value={pagesInput} onChange={(e) => setPagesInput(e.target.value)} autoFocus />
                  <button type="submit" className="ln-btn">Сақтау</button>
                </form>
              ) : (
                <button type="button" className="ln-btn" onClick={() => { setLogFor(b.id); setPagesInput(String(state.goal)); }} disabled={b.current >= b.pages}>+ Оқыған беттер</button>
              )}
              {b.id.startsWith('lib-') && (
                <button type="button" className="ln-btn ln-btn--ghost" onClick={() => setActiveTab('library')}><BookOpen size={16} aria-hidden="true" />Ашу</button>
              )}
              {b.own && (
                <button type="button" className="ln-btn ln-btn--ghost" aria-label={`${b.title} кітабын өшіру`} onClick={() => save({ ...state, books: state.books.filter((x) => x.id !== b.id) })}><Trash2 size={16} aria-hidden="true" /></button>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
