import React, { useEffect, useRef, useState } from 'react';
import { Highlighter, StickyNote, Trash2 } from 'lucide-react';

type Tone = 'yellow' | 'green' | 'pink';
interface Mark {
  id: string;
  p: number;
  start: number;
  end: number;
  tone: Tone;
  note: string;
}

// The student's own marks stay on this device, per topic.
const KEY = 'ubt_library_marks_v1';

function load(topic: string): Mark[] {
  try {
    return (JSON.parse(localStorage.getItem(KEY) || '{}')[topic] as Mark[]) || [];
  } catch {
    return [];
  }
}

function save(topic: string, marks: Mark[]) {
  try {
    const all = JSON.parse(localStorage.getItem(KEY) || '{}');
    all[topic] = marks;
    localStorage.setItem(KEY, JSON.stringify(all));
  } catch {}
}

/** Text offset of a DOM point inside a paragraph, counting through marks. */
function offsetIn(root: HTMLElement, node: Node, offset: number) {
  const range = document.createRange();
  range.selectNodeContents(root);
  range.setEnd(node, offset);
  return range.toString().length;
}

function Paragraph({ text, index, marks, fresh, onPick }: { text: string; index: number; marks: Mark[]; fresh: string | null; onPick: (id: string) => void }) {
  const mine = marks.filter(mk => mk.p === index).sort((a, b) => a.start - b.start);
  const parts: React.ReactNode[] = [];
  let at = 0;
  for (const mk of mine) {
    if (mk.start > at) parts.push(text.slice(at, mk.start));
    parts.push(
      <mark key={mk.id} className="lb-hl" data-tone={mk.tone} data-fresh={mk.id === fresh} data-note={!!mk.note} onClick={() => onPick(mk.id)}>
        {text.slice(mk.start, mk.end)}
      </mark>,
    );
    at = mk.end;
  }
  if (at < text.length) parts.push(text.slice(at));
  return <p data-p={index}>{parts}</p>;
}

/**
 * Plain-words paragraphs the student can mark like a real book: select text,
 * pick a marker colour or add a note; marks and notes are listed underneath.
 */
export function Highlights({ topic, paragraphs }: { topic: string; paragraphs: string[] }) {
  const [marks, setMarks] = useState<Mark[]>(() => load(topic));
  const [tool, setTool] = useState<{ p: number; start: number; end: number; top: number; left: number } | null>(null);
  const [active, setActive] = useState<string | null>(null);
  const [fresh, setFresh] = useState<string | null>(null);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => save(topic, marks), [topic, marks]);

  const readSelection = () => {
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed || !sel.rangeCount || !box.current) return setTool(null);
    const range = sel.getRangeAt(0);
    const startP = (range.startContainer.parentElement ?? null)?.closest<HTMLElement>('[data-p]');
    const endP = (range.endContainer.parentElement ?? null)?.closest<HTMLElement>('[data-p]');
    if (!startP || startP !== endP || !box.current.contains(startP)) return setTool(null);
    const start = offsetIn(startP, range.startContainer, range.startOffset);
    const end = offsetIn(startP, range.endContainer, range.endOffset);
    if (end - start < 2) return setTool(null);
    const r = range.getBoundingClientRect();
    const b = box.current.getBoundingClientRect();
    setTool({ p: Number(startP.dataset.p), start, end, top: r.top - b.top - 52, left: Math.max(0, Math.min(r.left - b.left + r.width / 2 - 110, b.width - 220)) });
  };

  const add = (tone: Tone, withNote = false) => {
    if (!tool) return;
    const id = `${Date.now()}`;
    // A new mark replaces any it overlaps, so marks never nest.
    setMarks(prev => [...prev.filter(mk => mk.p !== tool.p || mk.end <= tool.start || mk.start >= tool.end), { id, p: tool.p, start: tool.start, end: tool.end, tone, note: '' }]);
    setFresh(id);
    setTool(null);
    window.getSelection()?.removeAllRanges();
    if (withNote) setActive(id);
  };

  const update = (id: string, note: string) => setMarks(prev => prev.map(mk => (mk.id === id ? { ...mk, note } : mk)));
  const remove = (id: string) => {
    setMarks(prev => prev.filter(mk => mk.id !== id));
    setActive(null);
  };

  const ordered = [...marks].sort((a, b) => a.p - b.p || a.start - b.start);

  return (
    <div className="lb-hl-box" ref={box} onMouseUp={readSelection} onTouchEnd={() => setTimeout(readSelection, 30)} onKeyUp={readSelection}>
      {paragraphs.map((text, i) => (
        <Paragraph key={i} text={text} index={i} marks={marks} fresh={fresh} onPick={id => setActive(active === id ? null : id)} />
      ))}

      {tool && (
        <div className="lb-hl-tool" style={{ top: tool.top, left: tool.left }} onMouseUp={e => e.stopPropagation()}>
          <button type="button" data-tone="yellow" onClick={() => add('yellow')} aria-label="Сары маркер">
            <Highlighter size={16} />
          </button>
          <button type="button" data-tone="green" onClick={() => add('green')} aria-label="Жасыл маркер" />
          <button type="button" data-tone="pink" onClick={() => add('pink')} aria-label="Қызғылт маркер" />
          <button type="button" className="lb-hl-note-btn" onClick={() => add('yellow', true)}>
            <StickyNote size={16} />
            Ескерту
          </button>
        </div>
      )}

      {ordered.length > 0 && (
        <aside className="lb-notes" aria-label="Менің белгілерім">
          <h4>Менің белгілерім</h4>
          <ul>
            {ordered.map(mk => (
              <li key={mk.id} data-tone={mk.tone} data-open={active === mk.id}>
                <button type="button" className="lb-notes-quote" onClick={() => setActive(active === mk.id ? null : mk.id)}>
                  «{paragraphs[mk.p]?.slice(mk.start, mk.end)}»
                </button>
                {active === mk.id ? (
                  <div className="lb-notes-edit">
                    <textarea
                      autoFocus
                      value={mk.note}
                      placeholder="Өз сөзіңмен жаз: бұл неге маңызды?"
                      onChange={e => update(mk.id, e.target.value)}
                      aria-label="Ескерту"
                    />
                    <button type="button" onClick={() => remove(mk.id)} aria-label="Белгіні өшіру">
                      <Trash2 size={16} />
                    </button>
                  </div>
                ) : (
                  mk.note && <p>{mk.note}</p>
                )}
              </li>
            ))}
          </ul>
        </aside>
      )}
      {ordered.length === 0 && <p className="lb-hl-hint">Мәтінді белгілеп, маркермен бояуға немесе ескерту жазуға болады.</p>}
    </div>
  );
}
